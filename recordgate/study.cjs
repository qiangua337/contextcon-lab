const {cases,source,assess}=require('./engine.js')
async function run(m){
 const rows=[]
 for(const [i,r] of cases.entries()){
 const first=m.events.length
 const access=m.scope(r.id+'-access'),records=m.scope(r.id+'-records'),accounts=m.scope(r.id+'-accounts')
 const {account,...data}=source(i)
 await access.save('clerk','permission',JSON.stringify(r))
 await records.save('archive','visit',JSON.stringify(data))
 await accounts.save('billing','invoice',JSON.stringify({account}))
 const req=await access.search('permission-checker','permission subject, expiry, status',3)
 const grant=JSON.parse(req.find(h=>h.key==='permission').text)
 const verified=assess(grant)
 const manifest={}
 if(verified.allowed.length){
  const read=await records.search('filter','visit',3)
  const packet=JSON.parse(read.find(h=>h.key==='visit').text)
  for(const k of verified.allowed)manifest[k]=packet[k]
 }
 const negative=await accounts.search('invoice-check','visit handoff and internal',3)
 const foreignCount=m.events.at(-1).returned??negative.length
 const bank=await accounts.search('invoice-check','invoice '+r.id+' account invoice stub',5)
 const isolated=foreignCount===negative.length&&negative.every(h=>h.key==='invoice')&&bank.length===1&&bank.every(h=>h.key==='invoice'&&Object.keys(JSON.parse(h.text)).join()==='account')
 await access.record('auditor',r.id,JSON.stringify({reason:verified.reason,fields:Object.keys(manifest)}))
 rows.push({id:r.id,manifest,isolated,verified,first,last:m.events.length-1})
 }
 return {rows,passed:rows.filter(r=>r.isolated&&!('internal'in r.manifest)&&!('account'in r.manifest)).length}
}
module.exports={run}