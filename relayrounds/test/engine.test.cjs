'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const e=require('../engine.js')
test('Require complete packet and current signature',()=>{assert.deepEqual(e.cases.map(x=>e.assess(x).ok),[true,false,false,true]);for(const x of e.cases){assert.equal(e.assess({...x,sign:0}).ok,false);assert.equal(e.assess({...x,items:[]}).ok,false)}})
test('Dispatch sees no destination on hold. Billing receives only a stub.',()=>{for(const x of e.cases){assert.deepEqual(Object.keys(e.project(x,'billing')),['id','code']);assert.deepEqual(e.project(x,'invalid'),{});assert.equal(e.project(x,'dispatch').to,e.assess(x).ok?x.to:null)}})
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