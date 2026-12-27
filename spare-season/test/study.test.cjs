'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {make}=require('../../shared/fixture.cjs')
const app=require('../core.js')
const {run}=require('../study.cjs')
const empty=()=>({scope:()=>({async save(){},async record(){},async search(){return []}})})
test('capacity and permission constraints survive every slider position',async()=>{
 const r=await run(make())
 assert.equal(app.list().length,72)
 assert.deepEqual(r.round2.map(x=>x.offers),[9,4,2])
 assert.deepEqual(r.baseline.map(x=>x.offers),[5,5,5])
 for(let n=3;n<=30;n++)for(const learn of [true,false]){
   const rows=app.allocate(r.access,n,learn)
   assert.equal(rows.reduce((sum,row)=>sum+row.offers,0),n)
   assert.ok(rows.every(x=>x.offers+x.standby===17&&x.offers>=1&&x.standby>=0))
 }
 assert.throws(()=>app.allocate(r.access,31))
})
test('no consent summary suppresses both offer and standby drafts',async()=>{
 const r=await run(empty())
 assert.ok(r.round2.every(x=>x.offers===0&&x.assets.length===0))
})
