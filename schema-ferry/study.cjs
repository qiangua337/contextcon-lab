'use strict'
const F=require('./engine.js')
const vm=require('node:vm')
const assert=require('node:assert/strict')
async function run(m){
 const features=[]
 for(const s of F.standards)await m.save('architect',s.key,s.text)
 for(const r of F.releases){
  await m.record('service-author','Design '+r.unit+' v2. '+r.story,'Produce a service serializer for '+r.tag+' and publish the current contract.')
  for(const rev of [1,2]){
   const v=F.memory(r,rev)
   await m.save('service-author',v.key,v.text)
  }
  const clientHits=await m.search('client-generator','Find accepted wire fields for '+r.unit+' version 2 list and pagination contract',10)
  const reviewHits=await m.search('release-reviewer','Review version 2 wire record for '+r.unit+' list and cursor field mapping',10)
  const draft=F.plan(r,[],reviewHits)
  const decision=F.plan(r,clientHits,reviewHits)
  let executed=0
  if(decision.ready){
   // Only compiler-owned templates and allowlisted names enter the sandbox.
   const sandbox={module:{exports:{}}}
   vm.runInNewContext(decision.merged,sandbox,{timeout:1000})
   const {send,follow,decode}=sandbox.module.exports
   for(const sample of F.casesFor(r)){
    const wire=send(sample.rows,sample.token)
    const actual=decode(wire)
    assert.equal(JSON.stringify(actual.rows),JSON.stringify(sample.rows))
    assert.equal(actual.next,sample.token)
    assert.equal(follow(actual.next),sample.token===null?'':'?'+r.wire.query+'='+encodeURIComponent(sample.token))
    executed++
   }
  }
  const report={unit:r.unit,before:draft.violations,after:decision.violations,reviewed:decision.ready,executed,
    client:decision.coder.log,reviewer:decision.reviewer.log}
  await m.record('release-reviewer','Check '+r.unit+' generated service plus client',JSON.stringify({approved:report.reviewed,failed:report.after,executed}))
  features.push(report)
 }
 return {features,before:features.reduce((n,r)=>n+r.before,0),after:features.reduce((n,r)=>n+r.after,0),tests:features.length*4}
}
module.exports={run}
