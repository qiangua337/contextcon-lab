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
test('lead is the distance to the sealed outcome at step eight',async()=>{
 const record=await run(make())
 const {rows}=app.decisions(record)
 assert.equal(rows.find(r=>r.id==='A77').early,7) // elevated at 1
 assert.equal(rows.find(r=>r.id==='A71').early,4) // corroborated at 4
 assert.equal(rows.find(r=>r.id==='D74').early,3) // corroborated at 5
 assert.equal(rows.find(r=>r.id==='A74').early,0) // no referral
 assert.equal(record.isolated.meanLead,7)
})
test('published means use recorded hits and only true detections',()=>{
 const fs=require('node:fs'), path=require('node:path')
 const saved=JSON.parse(fs.readFileSync(path.join(__dirname,'../study.js'),'utf8').replace(/^window\.STUDY=/,'').trim().replace(/;$/,''))
 assert.equal(saved.mode,'meko')
 for(const [name,share] of [['shared',true],['isolated',false]]){
  const {rows}=app.decisions(saved.result,2,share)
  const hits=rows.filter(r=>r.incident&&r.review)
  const mean=hits.reduce((n,r)=>n+r.events.length+1-(r.flag===2?1:r.reviewAt),0)/hits.length
  assert.equal(saved.result[name].meanLead,+mean.toFixed(1))
  assert.equal(saved.result[name].caught,hits.length)
 }
})
