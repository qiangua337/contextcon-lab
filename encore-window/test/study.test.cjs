'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {make}=require('../../shared/fixture.cjs')
const app=require('../core.js')
const {run}=require('../study.cjs')
const empty=()=>({scope:()=>({async save(){},async record(){},async search(){return []}})})
test('drafts use consent, prices and observed click margins',async()=>{
 const r=await run(make())
 assert.equal(app.audience().length,108)
 assert.deepEqual(r.segments.map(s=>s.winner),['B','A','B'])
 for (const [i,s] of r.segments.entries()){
  assert.equal(s.profile.eligible,32)
  assert.equal(s.first.reduce((a,r)=>a+r.n,0),32)
  assert.ok(s.next[0].includes('$'+app.shows[i].price))
  assert.equal(app.plan(app.shows[i],true,false).winner,'Hold')
 }
 assert.equal(app.plan(app.shows[0],true,true,6).next.length,2)
})
test('no retrieved brand information stops drafting',async()=>{
 const r=await run(empty())
 assert.ok(r.segments.every(x=>!x.known&&!x.next.length))
})
