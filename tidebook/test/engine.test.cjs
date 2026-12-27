'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const e=require('../engine.js')
test('Three invoice histories, equal month end',()=>{const t=e.sessions.map(e.plan);assert.deepEqual(t.map(x=>x.first),[11,null,21]);assert.ok(t.every(x=>x.closing===1970))})
test('No double-counted advance and no earlier safe purchase',()=>{
 for(let lag=0;lag<=18;lag++)for(let deposit=0;deposit<=900;deposit+=50)for(const floor of [0,650,1100,1400]){
 const p=e.plan({lag,deposit,floor})
 assert.equal(p.closing,1970)
 const safe=p.days.find(({day})=>p.days.every(d=>d.balance-(d.day>=day?750:0)>=floor))
 assert.equal(p.first,safe?.day??null)
 }})
test('Reject impossible deposits',()=>assert.throws(()=>e.plan({deposit:901})))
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