/* Small, deterministic coding agents. No dynamic execution of retrieved text. */
;(function(root,make){
  const api=make()
  if(typeof module==='object'&&module.exports)module.exports=api
  root.Ferry=api
})(globalThis,function(){
'use strict'
const standards=[
  {key:'api-style-v2',text:'Contract conventions for catalog, parcels and returns: use a root array and a nullable, opaque continuation token. Preserve zero quantities and Unicode identifiers. Never infer a missing page token.'},
  {key:'migration-policy',text:'The service agent owns a scoped wire decision. A client must not borrow a record from another route or an older revision. Reviewers compare real examples to independently retrieved decisions. Leave failures unmerged.'}
]
const releases=[
 {unit:'catalog',name:'Stock search',tag:'ADR 17',story:'Show stock from the new list response without losing zero quantities.',
  wire:{list:'products',id:'sku',count:'units',cursor:'nextPage',query:'after'},
  rows:[['TEA-07',0],['豆-15',12],['BOX-90',1]]},
 {unit:'parcels',name:'Parcel history',tag:'ADR 23',story:'Keep every parcel visible when the carrier splits an order across pages.',
  wire:{list:'parcels',id:'trackingId',count:'pieces',cursor:'continuation',query:'pageToken'},
  rows:[['TR-008',1],['TR-東京',4],['TR-202',0]]},
 {unit:'returns',name:'Returns inbox',tag:'ADR 31',story:'Carry a supplier’s return lines across page boundaries without repeating the first page.',
  wire:{list:'claims',id:'caseId',count:'lineCount',cursor:'more',query:'resume'},
  rows:[['RT-01',3],['RT-02',0],['RT-Δ',2]]}
]
const legacy={list:'items',id:'id',count:'quantity',cursor:'next',query:'cursor'}
function adr(r,version=2){
 return {kind:'wire',version,unit:r.unit,state:'accepted',fields:version===2?r.wire:legacy,rule:r.story}
}
function memory(r,version=2){
 return {key:r.unit+'-v'+version,text:JSON.stringify(adr(r,version))}
}
function resolve(r,hits){
 // Allowlist the exact approved field vector for the release. Neither a
 // high retrieval score nor a record key can authorize arbitrary source.
 let selected=null,conflict=false
 const log=[]
 for(const h of hits){
   let row
   try{row=JSON.parse(h.text)}catch{}
   let reason='Reference only'
   if(row?.kind==='wire'){
     if(row.unit!==r.unit)reason='Different feature'
     else if(row.version!==2||row.state!=='accepted')reason='Stale or unapproved'
     else if(!row.fields||Object.keys(row.fields).length!==5||Object.keys(r.wire).some(k=>r.wire[k]!==row.fields[k])){
       conflict=true; reason='Conflicting schema'
     }else{selected=row.fields;reason='Approved v2 contract'}
   }
   log.push({key:String(h.key),reason})
 }
 return {fields:conflict?null:selected,log,conflict}
}
// These three pure functions are also emitted in the standalone JS artifact.
function respond(contract,rows,token){
  return {[contract.list]:rows.map(([id,quantity])=>({[contract.id]:id,[contract.count]:quantity})),[contract.cursor]:token}
}
function read(contract,payload){
  const items=payload[contract.list]
  if(!Array.isArray(items))throw new Error('Missing list '+contract.list)
  const next=payload[contract.cursor]
  if(!(next===null||typeof next==='string'))throw new Error('Missing token field '+contract.cursor)
  return {rows:items.map(item=>{
    const id=item[contract.id],quantity=item[contract.count]
    if(typeof id!=='string'||!Number.isSafeInteger(quantity)||quantity<0)throw new Error('Invalid row')
    return [id,quantity]
  }),next}
}
function request(contract,token){
  return token===null?'':'?'+contract.query+'='+encodeURIComponent(token)
}
const svc=(wire)=>'const schema = '+JSON.stringify(wire,null,2)+';\n'+respond.toString()+'\nconst send = (rows, next) => respond(schema, rows, next);'
const client=(wire)=>'// @ts-check\n/** @typedef {{rows: [string,number][], next: string|null}} Page */\nconst fields = '+JSON.stringify(wire,null,2)+';\n'+read.toString()+'\n'+request.toString()+'\n/** @returns {Page} */\nconst decode = payload => read(fields, payload);\nconst follow = next => request(fields, next);'
function casesFor(r){
  return [
    {name:'First page',rows:r.rows.slice(0,2),token:'v2/α+7=='},
    {name:'Final page',rows:r.rows.slice(2),token:null},
    {name:'Empty page',rows:[],token:null},
    {name:'Zero quantity',rows:[['零',0]],token:'next & more'}
  ]
}
function review(r,left,right){
  const cases=casesFor(r).map(c=>{
    const payload=respond(r.wire,c.rows,c.token)
    let pass=false,detail='No current reviewer decision'
    try{
      const out=read(left,payload)
      const expected=c.token===null?'':'?'+r.wire.query+'='+encodeURIComponent(c.token)
      pass=JSON.stringify(out.rows)===JSON.stringify(c.rows)&&out.next===c.token&&request(left,out.next)===expected
      detail=pass?'Rows and cursor round-trip':'The decoded values or next request differ'
    }catch(e){detail=e.message}
    return {...c,pass,detail,payload}
  })
  const agreement=!!right&&Object.keys(r.wire).every(k=>r.wire[k]===right[k]&&right[k]===left[k])
  return {cases,violations:cases.filter(c=>!c.pass).length,agreement}
}
function plan(r,consumerHits,reviewHits){
 const coder=resolve(r,consumerHits),reviewer=resolve(r,reviewHits)
 const used=coder.fields||legacy
 const summary=review(r,used,reviewer.fields)
 const ready=!!coder.fields&&summary.agreement&&!summary.violations
 const service=svc(r.wire),consumer=client(used)
 const merged=ready?['// Schema Ferry: '+r.unit+' v2','"use strict";',service,consumer,
   "if(typeof module==='object') module.exports={send,decode,follow};"].join('\n\n'):''
 return {ready,service,consumer,merged,used,coder,reviewer,...summary}
}
function reference(r,mode='shared'){
 const hits=[memory(r),memory(r,1),...standards]
 return plan(r,mode==='cold'?[]:mode==='stale'?hits.slice(1):hits,mode==='review'?[]:hits)
}
return {standards,releases,legacy,adr,memory,resolve,respond,read,request,plan,reference,casesFor}
})
