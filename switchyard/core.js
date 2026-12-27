(function(root){
'use strict'

const channels=['Sign-in','Device','Reset','Payment']
const roles=['intake','devices','recovery','payments']
const packs=[
  ['Piper','A', [1,0,2,0]],['Coral','B',[1,0,0,0]],['Umber','C',[1,2,2,1]],
  ['Birch','D',[0,1,0,1]],['Atlas','E',[1,1,0,0]],['Mesa','F',[2,0,1,2]]
]
// Each group runs concurrently within one fictitious incident window. The first
// three observations can supply peer evidence; the final two are held apart.
const cohort=packs.map(([alias,code,marks],g)=>({alias,code,members:marks.map((flag,i)=>({
  id:code+(71+i*3),slot:i,flag,origin:(g+i)%4,
  reviewAt:4+(i%2),events:Array.from({length:7},(_,n)=>({tick:n+1,channel:channels[(g+i+n)%4],severity:n===0?flag:0}))
}))}))
const outcomes=['A71','A77','B71','C71','C74','C77','D74','E71','E74','F71','F77','F80']
const playbook={key:'corroborate',text:'Confirmed support incidents: a shared review needs a local signal plus independent channels from the same cluster. Elevated local warnings merit review on their own.'}
function decisions(raw,threshold=2,sharing=true){
 const result=[]
 for (const c of raw.groups){
   for(const row of c.members){
     const own=row.flag>0
     const peers=sharing&&raw.playbook&&own ? c.members.filter(p=>row.hitIds.includes(p.id)&&p.origin!==row.origin&&p.flag):[]
     const n=own?1+new Set(peers.map(x=>x.origin)).size:0
     const strong=row.flag>=2
     const review=strong||(own&&n>=threshold)
     const reason=strong?'An elevated local concern reached the review desk.':!own?'No local concern. A shared group alone cannot trigger review.':
       review?'A local concern has independent corroboration.':!sharing?'This reviewer can only see its own queue.':!raw.playbook?'No confirmed precedent was retrieved.':'Insufficient independent signals. Keep observing.'
     result.push({...row,alias:c.alias,code:c.code,n,review,reason,peers:peers.map(p=>p.id),
       early:review?7-(strong?1:row.reviewAt):0,incident:outcomes.includes(row.id)})
   }
 }
 const alerts=result.filter(r=>r.review),hits=alerts.filter(r=>r.incident)
 return {rows:result,caught:hits.length,incidents:outcomes.length,falseAlarms:alerts.length-hits.length,
  reviewed:alerts.length,lead:hits.length?+(hits.reduce((a,x)=>a+x.early,0)/hits.length).toFixed(1):null}
}
function finish(raw){
 const score=d=>({caught:d.caught,falseAlarms:d.falseAlarms,meanLead:d.lead,reviewed:d.reviewed})
 return {...raw,eventCount:cohort.length*4*8,shared:score(decisions(raw)),isolated:score(decisions(raw,2,false))}
}
async function run(m){
 const precedents=m.scope('precedents'),queue=m.scope('warnings')
 await precedents.save('analyst',playbook.key,playbook.text)
 const prior=await precedents.search('correlator','Confirmed support incidents and independent corroborating channels',3)
 const groups=[]
 for (const c of cohort) {
   const members=[]
   for(const r of c.members){
     if(r.flag)await queue.save(roles[r.origin],r.id,c.alias+' cluster / independent warning '+channels[r.origin]+' / '+(r.flag===2?'elevated':'watch')+' / '+c.alias)
   }
   for(const r of c.members){
     const hits=r.flag?await queue.search('correlator',c.alias+' cluster independent warning '+c.alias,8):[]
     const hitIds=c.members.filter(p=>p.flag&&p.id!==r.id&&hits.some(h=>h.key===p.id)).map(p=>p.id)
     members.push({...r,hitIds})
   }
   groups.push({...c,members})
 }
 return finish({playbook:prior.some(p=>p.key===playbook.key),groups})
}
function fixture(){
 const groups=cohort.map(c=>({...c,members:c.members.map(r=>({...r,hitIds:r.flag?c.members.filter(p=>p.id!==r.id&&p.flag).map(p=>p.id):[]}))}))
 return finish({groups,playbook:true})
}

root.Yard={channels,decisions,run,fixture}
if(typeof module==="object")module.exports=root.Yard
})(globalThis)
