(function(root){
'use strict'

const kit={name:'Parade Theatre',host:'Parade Theatre · Studio Two',rules:['Name the show and price.','One clear invitation.','Never claim scarcity.','Only use the opted-in channel.']}
const shows=[
 {id:'reed',label:'Curious locals',title:'River of Paper',genre:'Shadow play',price:18,time:'Friday, 7 pm',channel:'Email',goal:'First visit',variant:['A riverside tale in shadow and song.','See a sheet of paper turn into a river.'],proof:[3,8],date:'FRI  /  07'},
 {id:'moth',label:'Late regulars',title:'After the Bell',genre:'Chamber music',price:22,time:'Saturday, 9 pm',channel:'Text',goal:'Return visit',variant:['An hour of live music after dark.','Hear how four players build one chord.'],proof:[8,5],date:'SAT  /  08'},
 {id:'kite',label:'Daytime groups',title:'Small Giants',genre:'Object theatre',price:15,time:'Sunday, 2 pm',channel:'Email',goal:'Group planning',variant:['An afternoon of tiny heroes.','A 50-minute matinee with step-free entry.'],proof:[4,7],date:'SUN  /  09'}
]
function audience(){
 return shows.flatMap((s,j)=>Array.from({length:36},(_,i)=>({alias:s.id+'-'+(100+i),segment:s.id,
   channel:s.channel,optIn:i%9!==4,lastVisit:['Never','This season','Matinee'][j],priorClick:(i*7+j)%6<2})))
}
function brief(s){
 const base=audience().filter(r=>r.segment===s.id),yes=base.filter(r=>r.optIn)
 return {id:s.id,segment:s.label,count:base.length,eligible:yes.length,clicks:yes.filter(x=>x.priorClick).length,
  channel:s.channel,goal:s.goal}
}
function copy(show,idx){
 return show.variant[idx]+' '+show.title+' · '+show.time+' · $'+show.price+'. View seats at '+kit.name+'.'
}
function plan(s,known,retrieved,minimum=2){
 const profile=brief(s)
 const assets=[copy(s,0),copy(s,1)]
 const total=profile.eligible
 const outcomes=[0,1].map((index)=>({arm:index?'B':'A',n:total/2,clicks:s.proof[index],asset:assets[index]}))
 const delta=s.proof[1]-s.proof[0]
 const learned=known&&retrieved
 const choose=learned&&Math.abs(delta)>=minimum&&delta!==0?(delta>0?1:0):null
 const reason=!known?'Audience or brand record missing. Hold for review.':!retrieved?'Result missing. Keep both drafts for review.':
   choose===null?'Below the margin. Keep both drafts in the test.':'Version '+(choose?'B':'A')+' led by '+Math.abs(delta)+' clicks per 16 invitations.'
 return {id:s.id,profile,known,retrieved,first:known?outcomes:[],next:known?(choose===null?outcomes.map(o=>o.asset):[assets[choose]]):[],
  winner:choose===null?'Hold':choose?'B':'A',reason,delta,minimum}
}
function fixture(){return {kit,segments:shows.map(s=>plan(s,true,true))}}
async function run(m){
 const audienceSpace=m.scope('audiences'),brand=m.scope('studio'),learning=m.scope('learnings')
 const segments=[]
 for(const s of shows){
   const profile=brief(s)
   await audienceSpace.save('audience',s.id, s.id+' permission cohort '+JSON.stringify(profile))
   await brand.save('producer',s.id,s.id+' approved show kit '+s.title+' / '+s.time+' / $'+s.price+' / '+kit.rules.join(' '))
 }
 for(const s of shows) {
   const a=await audienceSpace.search('planner',s.id+' permission cohort channel opt in',4)
   const b=await brand.search('copy',s.id+' approved show kit '+s.title,4)
   const known=a.some(x=>x.key===s.id)&&b.some(x=>x.key===s.id)
   const planned=plan(s,known,false)
   if(known){
     await brand.record('copy',s.title+' two invitation angles',planned.first.map(x=>x.asset).join(' / '))
     await learning.save('analytics',s.id,s.id+' first wave test clicks per 16 invitations. A '+s.proof[0]+', B '+s.proof[1]+'. Simulated.')
   }
   const memories=known?await learning.search('editor',s.id+' first wave test clicks invitations',3):[]
   const learned=memories.some(x=>x.key===s.id&&x.text.includes('A '+s.proof[0]+', B '+s.proof[1]))
   const final=plan(s,known,learned)
   await learning.record('editor',s.id+' second wave',final.reason+' '+final.next.join(' / '))
   segments.push(final)
 }
 return {kit,segments}
}

root.Encore={kit,shows,audience,brief,plan,fixture,run}
if(typeof module==="object")module.exports=root.Encore
})(globalThis)
