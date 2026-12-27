'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {make}=require('../../shared/fixture.cjs')
const app=require('../core.js')
const {run}=require('../study.cjs')
const empty=()=>({scope:()=>({async save(){},async record(){},async search(){return []}})})
test('peer references stay in group and local input is necessary',async()=>{
 const record=await run(make())
 assert.equal(record.eventCount,192)
 const rows=app.decisions(record).rows
 assert.equal(rows.length,24)
 for(const r of rows){
   for(const id of r.peers)assert.ok(rows.some(x=>x.id===id&&x.alias===r.alias&&x.origin!==r.origin))
   if(!r.flag)assert.equal(r.review,false)
 }
 assert.ok(rows.find(x=>x.id==='A71').review)
 assert.equal(app.decisions(record,4).rows.find(x=>x.id==='A71').review,false)
 assert.ok(app.decisions(record,2).reviewed>=app.decisions(record,3).reviewed)
})
test('missing precedent and warnings reproduce isolated decisions',async()=>{
 const report=await run(empty())
 assert.deepEqual(report.shared,report.isolated)
})
