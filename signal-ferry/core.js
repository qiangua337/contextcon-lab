(function(root){
'use strict'

// Opaque, synthetic support indicators. There are no accounts or action tools.
const roles=['login','device','reset','payment']
const titles=['Sign-in review','Device review','Reset review','Payment review']
const prior=[
  {key:'cove',title:'Cove',pair:[0,2],text:'Confirmed review precedent: sign-in and reset concerns need an independent review.'},
  {key:'bay',title:'Bay',pair:[1,3],text:'Confirmed review precedent: device and payment concerns need an independent review.'},
  {key:'reef',title:'Reef',pair:[2,3],text:'Confirmed review precedent: reset and payment concerns need an independent review.'}
]
// Each row in the test harness contains 6 observations and one sealed outcome.
const rows=['102000','010300','030000','000000','001200','000310','010200','300000','100010','000000','003000','010100','000010','200000','001003','010001']
const counts=['Quay','Cedar','Grove','Moss','Kestrel','Orchid','Helm','Spruce','Prairie','Ash','Delta','Ochre','Overlook','Pine','Willow','Copper']
const events=rows.map((r,i)=>({id:counts[i],events:Array.from(r,(s,t)=>{
 const channel=(t+i%2)%4
 return {step:t+1,channel,level:Number(s),key:counts[i]+'_'+(t+1)}
})}))
const planted=['Quay','Cedar','Grove','Kestrel','Helm','Spruce','Delta','Willow']
// Reviewed independently at each new alert. Prior examples identify eligible pairs.
function decide(series,patterns,omit='',solo=false){
 const usable=series.filter(e=>e.key!==omit),sequence=[]
 let first=null
 for (const e of usable){
   if(!e.level)continue
   const available=usable.filter(v=>v.step<=e.step&&v.level&&
     (solo?v.channel===e.channel:v.key===e.key||e.read.includes(v.key)))
   const other=available.filter(v=>v.channel!==e.channel)
   const proof=patterns.find(p=>p.pair.includes(e.channel)&&other.some(v=>p.pair.includes(v.channel)))
   const level=e.level>=3||proof
   const why=e.level>=3?'An urgent warning requires a specialist.':proof?proof.title+' links two different teams’ concerns.':'No matching pair or urgent warning.'
   const decision={step:e.step,action:level?'Review':'Observe',reason:why,pattern:proof?.key||null,keys:available.map(x=>x.key)}
   sequence.push(decision)
   if(!first&&level) first=decision
 }
 return {first,sequence,lead:first?7-first.step:0,review:!!first}
}
function summarize(cases){
 const n=cases.filter(c=>c.incident).length
 const leads=cases.filter(c=>c.incident&&c.result.review).map(c=>c.result.lead)
 return {incidents:n,caught:leads.length,falseAlarms:cases.filter(c=>!c.incident&&c.result.review).length,
  meanLead:leads.length?+(leads.reduce((a,b)=>a+b,0)/leads.length).toFixed(2):null}
}
function evaluate(cases,patterns){
 const out=cases.map(c=>({...c,result:decide(c.events,patterns),isolated:decide(c.events,patterns,'',true),incident:planted.includes(c.id)}))
 return {cases:out,patterns,shared:summarize(out),solo:summarize(out.map(c=>({...c,result:c.isolated}))),eventCount:out.length*7}
}
async function run(m){
 const rules=m.scope('patterns'),alerts=m.scope('signals')
 for(const p of prior)await rules.save('specialist',p.key,p.title+' '+p.text)
 const found=await rules.search('review','Confirmed review precedent for sign-in, reset, device and payment concerns',5)
 const patterns=prior.filter(p=>found.some(r=>r.key===p.key))
 const cases=[]
 for(const c of events){
   const series=[]
   for(const e of c.events){
     const trace={...e,read:[]}
     if(e.level){
       const role=roles[e.channel]
       const returned=await alerts.search(role,c.id+' support review warning for case '+c.id,8)
       trace.read=series.filter(v=>v.level&&returned.some(r=>r.key===v.key)).map(x=>x.key)
       await alerts.save(role,e.key,c.id+' support review warning for case '+c.id+' / '+titles[e.channel]+' / '+['none','watch','elevated','urgent'][e.level]+' / observation '+e.step)
     }
     series.push(trace)
   }
   cases.push({id:c.id,events:series})
 }
 return evaluate(cases,patterns)
}
function fixture(){
 return evaluate(events.map(c=>({id:c.id,events:c.events.map((e,i)=>({...e,read:c.events.slice(0,i).filter(x=>x.level).map(x=>x.key)}))})),prior)
}

root.Ferry={run,fixture,decide,evaluate,summarize,titles,roles}
if(typeof module==="object")module.exports=root.Ferry
})(globalThis)
