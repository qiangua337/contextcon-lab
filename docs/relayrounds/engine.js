'use strict'
const Records=(function(){
 const cases=[
 {id:'R-014',label:'Transfer to Station B',rev:2,sign:2,items:['Intake form','Transfer note','Destination'],missing:'',to:'Station B',code:'V-33'},
 {id:'R-028',label:'Room change',rev:3,sign:2,items:['Intake form','Transfer note','Destination'],missing:'',to:'Station C',code:'V-27'},
 {id:'R-053',label:'Return appointment',rev:1,sign:1,items:['Intake form','Destination'],missing:'Transfer note',to:'Station A',code:'V-12'},
 {id:'R-061',label:'Station reassignment',rev:4,sign:4,items:['Intake form','Transfer note','Destination'],missing:'',to:'Station D',code:'V-58'}]
 function assess(r){
  const absent=['Intake form','Transfer note','Destination'].filter(x=>!r.items.includes(x))
  const issues=[...absent.map(a=>'Missing '+a.toLowerCase()),...(r.sign!==r.rev?['Signature covers revision '+(r.sign||'none')+', not '+r.rev]:[])]
  return {ok:!issues.length,reason:issues.join('. ')||'All three documents are present. Signature and active revision agree.',next:issues.length?'Ask the coordinator to verify this packet.':'Ready for the coordinator’s review.',revision:r.rev}
 }
 function project(r,role){
  if(role==='billing')return {id:r.id,code:r.code}
  if(role==='dispatch')return {id:r.id,ready:assess(r).ok,to:assess(r).ok?r.to:null}
  if(role==='intake')return {id:r.id,rev:r.rev,sign:r.sign,items:r.items,to:r.to}
  return {}
 }
 return {cases,assess,project}
})()
if(typeof module!=='undefined')module.exports=Records
