'use strict'
const f=require('./logic')
async function run(m) {
 const start=m.events.length,sheet=[],sources={}
 for(const r of f.rooms) await m.save('facilities',f.key(r),JSON.stringify(r))
 for(const room of f.rooms){
  const hits=await m.search('scheduler',f.key(room)+' '+room.name+' seats stepFree busy',4)
  sources[room.id]=hits.map(h=>h.key)
  sheet.push(f.fromHits(room,hits))
 }
 const init=m.events.slice(start).map((_,j)=>j+start)
 const decisions=[]
 for(const s of f.sessions){
   const d=f.decide(s,sheet), pos=m.events.length
   await m.record('dispatcher',s.id+' '+s.title+' '+s.size+' seats '+f.time(s.start)+' stepFree='+s.stepFree,d.message)
   d.events=init.concat(m.events.slice(pos).map((_,j)=>pos+j))
   decisions.push(d)
 }
 const correct=decisions.filter((d,i)=>d.pick===f.gold[i]&&d.checks.every(c=>c.busy)).length
 return {decisions,sources,correct,n:decisions.length,verified:sheet.filter(Boolean).length}
}
module.exports={run}
