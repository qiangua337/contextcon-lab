'use strict'
const {sessions,plan}=require('./engine.js')
const facts=[{"goal":740,"cap":12,"grant":0,"care":false},{"care":true},{"grant":170}]
const roles=["learner","caregiver","course-office"]
async function run(m){
 const history=[]
 for(let i=0;i<3;i++){
  const first=m.events.length
  await m.save(roles[i],'revision-'+i,JSON.stringify({revision:i,event:sessions[i].name,values:facts[i]}))
  const hits=await m.search('planner-'+i,'Course goal, protected days, grant and hours cap in previous revisions',6)
  for(let j=0;j<=i;j++)if(!hits.some(v=>v.key==='revision-'+j)){
    const retry=await m.search('planner-'+i,'revision-'+j+' '+sessions[j].name,18)
    const missing=retry.find(x=>x.key==='revision-'+j)
    if(missing)hits.push(missing)
  }
  const recalled=hits.filter(x=>x.key.startsWith('revision-')).map(h=>JSON.parse(h.text)).sort((a,b)=>a.revision-b.revision)
  if(recalled.length!==i+1||recalled.some((r,j)=>r.revision!==j))throw Error('Missing session history. Plan withheld.')
  const inputs=Object.assign({},...recalled.map(r=>r.values)),p=plan(inputs)
  const out={jobs:p.pick.map(j=>j[0]),gap:p.gap,cash:p.cash,hours:p.hours}
  await m.record('planner-'+i,'Recalculate after '+sessions[i].name,JSON.stringify(out))
  await m.save('planner-'+i,'plan-'+i,JSON.stringify(out))
  const audit=await m.search('review-'+i,'plan-'+i+' recalculate '+sessions[i].name,8)
  const confirmed=audit.some(a=>a.key==='plan-'+i&&a.text===JSON.stringify(out))
  history.push({session:i+1,inputs,source:recalled.map(x=>x.event),out,confirmed,first,last:m.events.length-1})
 }
 return {history,checks:history.filter(h=>h.confirmed).length}
}
module.exports={run}