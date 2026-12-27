'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const e=require('../engine.js')
test('Withhold on expiration, withdrawal or wrong subject',()=>{assert.deepEqual(e.cases.map(x=>e.assess(x).allowed.length),[2,0,0,0]);assert.deepEqual(e.assess({...e.cases[0],date:14}).allowed,['schedule','handoff']);assert.deepEqual(e.assess({...e.cases[0],active:false}).allowed,[])})
test('Partner never sees account or staff data',()=>{for(const x of e.cases){assert.ok(e.assess({...x,scope:e.fields}).allowed.every(f=>['schedule','handoff'].includes(f)));assert.deepEqual(e.assess(x,'unknown').allowed,[]);assert.deepEqual(e.assess(x,'billing').allowed,['account'])}})
test('Recompute the fixture and inspect stored real evidence separately',async()=>{
 const r=await require('../study.cjs').run(require('../../shared/fixture.cjs').make())
 const window={}
 require('node:vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname,'../study.js'),'utf8'),{window})
 const log=window.STUDY
 assert.equal(log.mode,'meko')
 assert.ok(log.events.some(x=>x.op==='search'&&x.keys.length>0))
 assert.equal(r.checks||r.passed,4)
 assert.equal(log.result.checks||log.result.passed,4)
 assert.equal(new Set(log.events.map(x=>x.datapack)).size,12)
})