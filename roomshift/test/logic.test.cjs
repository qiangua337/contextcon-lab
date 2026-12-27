'use strict'
const a=require('node:assert/strict'),test=require('node:test'),f=require('../logic')
const {run}=require('../study.cjs')
test('twelve held-out room choices including escalation',()=>{
 a.deepEqual(f.sessions.map(s=>f.decide(s,f.rooms).pick),f.gold)
})
test('turnaround makes a difference',()=>{
 const s=f.sessions[7],d=f.decide(s,f.rooms)
 a.equal(d.pick,null)
 a.equal(f.decide({...s,duration:25},f.rooms).pick,'court')
 a.equal(f.decide(f.sessions[9],f.rooms).pick,'grove')
})
test('access filter, closure and replay isolation',()=>{
 const d=f.decide(f.sessions[0],f.rooms)
 a.equal(d.pick,'grove')
 a.equal(f.replay(d,32,false,null).pick,'loft')
 a.equal(f.replay(d,32,true,'grove').pick,null)
 a.equal(d.pick,'grove')
 a.throws(()=>f.replay(d,0,false,null))
})
test('missing, duplicate and invalid sources never receive assignments',async()=>{
 const r=f.rooms[0],h={key:f.key(r),text:JSON.stringify(r)}
 a.equal(f.fromHits(r,[h,h]),null)
 a.equal(f.fromHits(r,[{...h,text:'oops'}]),null)
 const got=await run({events:[],save:async()=>{},search:async()=>[],record:async()=>{}})
 a.ok(got.decisions.every(d=>d.pick===null));a.equal(got.correct,0)
})
test('audit preserves the rejected alternatives',()=>{
 const d=f.decide(f.sessions[0],f.rooms)
 a.match(f.report([d],'offline',[]),/Stairs only/)
})
