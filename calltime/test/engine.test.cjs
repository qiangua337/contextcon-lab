'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const e=require('../engine.js')
test('Protect care days and one gig per day across the full control range',()=>{
 for(const care of [true,false])for(let cap=4;cap<=20;cap++)for(const goal of [500,740,1100])for(const grant of [0,170,400]){
 const r=e.plan({care,grant,cap,goal})
 assert.ok(r.hours<=cap)
 const set=new Set(r.pick.map(p=>p[1]));assert.equal(set.size,r.pick.length)
 assert.ok(!r.blocked.some(x=>set.has(x)))
 assert.equal(r.gap,Math.max(0,goal-180-grant-r.cash))
 assert.ok(r.alternatives.every(x=>x.gap>r.gap||x.gap===r.gap&&x.hours>=r.hours))
 }
})
test('Care blocks two dates, grant restores feasibility',()=>assert.deepEqual(e.sessions.map(s=>e.plan(s).gap),[0,35,0]))
test('Recompute the fixture and inspect stored real evidence separately',async()=>{
 const r=await require('../study.cjs').run(require('../../shared/fixture.cjs').make())
 const window={}
 require('node:vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname,'../study.js'),'utf8'),{window})
 const log=window.STUDY
 assert.equal(log.mode,'meko')
 assert.ok(log.events.some(x=>x.op==='search'&&x.keys.length>0))
 assert.equal(r.checks||r.passed,3)
 assert.equal(log.result.checks||log.result.passed,3)
 assert.deepEqual(JSON.parse(JSON.stringify(log.result.history.map(h=>h.out))),r.history.map(h=>h.out))
})