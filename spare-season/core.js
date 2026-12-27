(function(root){
'use strict'

const brand={name:'Still Outside',currency:'USD',rules:['Offer only staffed repair sessions.','Ask for confirmation.','Never guarantee a repair.','Honor channel consent.']}
const jobs=[
 {id:'shell',tag:'R-01',title:'Rain shells',kit:'clean, dry shell',need:'Check a loose seam or torn cuff',channel:'Email',hours:'Sat 09:30',responded:9},
 {id:'zip',tag:'R-02',title:'Pack zips',kit:'empty backpack',need:'Bring a sticking zip back to the bench',channel:'SMS',hours:'Sat 12:00',responded:4},
 {id:'tape',tag:'R-03',title:'Tent patches',kit:'dry tent panel',need:'Find a suitable patch for a small tear',channel:'Email',hours:'Sat 15:00',responded:2}
]
function list(){
 return jobs.flatMap((j,i)=>Array.from({length:24},(_,n)=>({id:j.tag+'-'+(n+11),group:j.id,
   opted:n%6!==1,channel:j.channel,recent:n%7===3,history:['Cuff inspection','Zip check','Fabric test'][i]})))
}
function profile(j){
 const cohort=list().filter(r=>r.group===j.id)
 return {segment:j.title,id:j.id,channel:j.channel,history:cohort[0].history,total:cohort.length,
  opted:cohort.filter(r=>r.opted).length,eligible:cohort.filter(r=>r.opted&&!r.recent).length}
}
function letter(j,mode){
 const text=mode==='standby'?'Join the cancellation list for '+j.title.toLowerCase()+'. We will contact you only if a spot opens.':
   j.need+'. '+j.hours+'. Bring your '+j.kit+'. Request a slot. A repair depends on inspection.'
 return brand.name+' / '+text
}
function allocate(access,capacity=15,learn=true){
 if(!Number.isInteger(capacity)||capacity<3||capacity>30)throw Error('Set capacity from 3 to 30')
 const rows=jobs.map(j=>{
   const a=access.find(x=>x.id===j.id)
   const live=!!a?.granted,observed=learn&&live&&a.learned
   const profileData=profile(j)
   return {id:j.id,profile:profileData,live,observed,rate:observed?j.responded/10:.5,slots:live?1:0,
     first:live?{sent:10,requested:j.responded,asset:letter(j,'main')}:null}
 })
 const eligible=rows.filter(x=>x.live)
 // Largest weighted deficit assigns one slot at a time, after a one-bench floor.
 const weight=eligible.reduce((a,r)=>a+r.rate,0)
 for(let i=eligible.length;i<capacity&&eligible.length;i++){
   const gap=r=>capacity*r.rate/weight-r.slots
   const remaining=eligible.filter(r=>r.slots<r.profile.eligible)
   if(!remaining.length)break
   const best=remaining.reduce((a,r)=>gap(r)>gap(a)+1e-9?r:a)
   best.slots++
 }
 for(const r of rows) {
   const j=jobs.find(x=>x.id===r.id)
   if(!r.live){r.offers=0;r.standby=0;r.assets=[];continue}
   r.offers=Math.min(r.slots,r.profile.eligible)
   r.standby=r.profile.eligible-r.offers
   r.assets=[letter(j,'main'),letter(j,'standby')]
 }
 return rows
}
function make(access){return {access,round2:allocate(access),baseline:allocate(access,15,false),capacity:15}}
function fixture(){return make(jobs.map(j=>({id:j.id,granted:true,learned:true})))}
async function run(m){
 const segments=m.scope('segments'),kit=m.scope('brand'),history=m.scope('outcomes')
 const access=[]
 for(const j of jobs){
  await segments.save('audience',j.id,j.id+' aggregate repair audience '+JSON.stringify(profile(j)))
  await kit.save('studio',j.id,j.id+' clinic guidelines '+j.title+' '+j.hours+' '+j.kit+' '+brand.rules.join(' '))
 }
 for(const j of jobs){
  const a=await segments.search('outreach',j.id+' aggregate repair audience '+j.title,4)
  const b=await kit.search('writer',j.id+' clinic guidelines '+j.title,4)
  const granted=a.some(x=>x.key===j.id)&&b.some(x=>x.key===j.id)
  if(granted){
   await kit.record('writer',j.id+' first clinic draft',letter(j,'main'))
   await history.save('analyst',j.id,j.id+' clinic feedback / '+j.responded+' requests from 10 invitations / synthetic')
  }
  const hits=granted?await history.search('scheduler',j.id+' clinic feedback requests invitations',4):[]
  const learned=hits.some(x=>x.key===j.id&&x.text.includes(j.responded+' requests from 10'))
  access.push({id:j.id,granted,learned})
 }
 const results=make(access)
 for(const row of results.round2){
  await history.record('scheduler',row.id+' allocation wave two',row.offers+' offers and '+row.standby+' on standby. '+(row.assets[1]||'Needs review.'))
 }
 return results
}

root.Spare={brand,jobs,list,profile,allocate,fixture,run}
if(typeof module==="object")module.exports=root.Spare
})(globalThis)
