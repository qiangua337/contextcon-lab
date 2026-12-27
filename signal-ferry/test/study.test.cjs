'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {make}=require('../../shared/fixture.cjs')
const app=require('../core.js')
const {run}=require('../study.cjs')
const empty=()=>({scope:()=>({async save(){},async record(){},async search(){return []}})})
test('preserves event order and held-out timing across four roles',async()=>{
 const result=await run(make())
 assert.equal(result.eventCount,112)
 assert.equal(result.cases.length,16)
 for (const c of result.cases){
   for(const e of c.events) for(const id of e.read)assert.ok(c.events.some(x=>x.key===id&&x.step<e.step&&x.level))
   if(c.result.first)assert.equal(c.result.lead,7-c.result.first.step)
 }
 const q=result.cases[0]
 assert.equal(q.result.lead,4)
 assert.equal(q.isolated.review,false)
 assert.equal(app.decide(q.events,result.patterns,'Quay_1').review,false)
 assert.equal(app.decide(q.events,[]).review,false)
})
test('no retrieved precedent disables all pairs',async()=>{
 const result=await run(empty())
 assert.deepEqual(result.shared,result.solo)
})
