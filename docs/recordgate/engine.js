'use strict'
const Records=(function(){
 const cases=[
  {id:'RG-51',source:'Care partner',scope:['schedule','handoff'],until:14,date:10,active:true,subject:'RG-51'},
  {id:'RG-63',source:'Transport desk',scope:['schedule'],until:9,date:10,active:true,subject:'RG-63'},
  {id:'RG-72',source:'Records clerk',scope:['schedule','handoff'],until:25,date:10,active:true,subject:'RG-73'},
  {id:'RG-88',source:'Archive review',scope:['handoff'],until:18,date:10,active:false,subject:'RG-88'}]
 const fields=['schedule','handoff','internal','account']
 function assess(r,role='partner'){
 const issues=[...(!r.active?['Permission withdrawn']:[]),...(r.subject!==r.id?['Subject reference mismatch']:[]),...(r.date>r.until?['Permission expired']:[])]
 const rows=fields.map(k=>{
 let reason=role==='billing'?(k==='account'?'':'Outside billing scope'):role!=='partner'?'Unknown role':issues[0]||(['schedule','handoff'].includes(k)&&r.scope.includes(k)?'':'Outside granted scope')
 return {field:k,pass:!reason,reason:reason||(role==='partner'?'Current permission · '+r.subject:'Billing-only route')}
 })
 return {rows,issues,allowed:rows.filter(a=>a.pass).map(a=>a.field),reason:issues.join(' · ')||'Current grant'}
 }
 function source(i){
 return {schedule:'Station '+(i+1)+' / 14:'+(i*10).toString().padStart(2,'0'),handoff:'Packet '+(14+i)+' received',internal:'Review flag S-'+(5+i),account:'Invoice stub '+(650+i)}
 }
 return {cases,fields,assess,source}
})()
if(typeof module!=='undefined')module.exports=Records
