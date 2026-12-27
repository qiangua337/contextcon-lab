const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm')
const F=require('../engine.js'),{run}=require('../study.cjs')
for(const r of F.releases){
 test(r.unit+' executable service and client preserve cursor and zero stock',()=>{
  const merged=F.reference(r)
  assert.equal(merged.ready,true)
  const scope={module:{exports:{}}};vm.runInNewContext(merged.merged,scope,{timeout:1000})
  const {send,decode,follow}=scope.module.exports
  for(const c of F.casesFor(r)){
   const page=decode(send(c.rows,c.token))
   assert.equal(JSON.stringify(page),JSON.stringify({rows:c.rows,next:c.token}))
   assert.equal(follow(page.next),c.token===null?'':'?'+r.wire.query+'='+encodeURIComponent(c.token))
  }
  assert.throws(()=>decode({}))
  assert.throws(()=>decode(send([['bad',-1]],null)))
 })
 test(r.unit+' stale, unavailable and conflicting memory prevent merge',()=>{
   for(const mode of ['cold','stale','review']){
    const out=F.reference(r,mode);assert.equal(out.ready,false);assert.equal(out.merged,'')
   }
   const bad=structuredClone(F.adr(r));bad.fields.id='unauthorized'
   assert.equal(F.plan(r,[F.memory(r),{key:'conflict',text:JSON.stringify(bad)}],[F.memory(r)]).ready,false)
   assert.equal(F.plan(r,[{key:F.memory(r).key,text:'not json'}],[F.memory(r)]).ready,false)
 })
}
function store(fail){
 const db=[]
 return {async save(agent,key,text){db.push({key,text})},async search(agent){return agent===fail?[]:db},async record(){}}
}
test('Study depends on retrieval and independent approval',async()=>{
 let a=await run(store(''));assert.equal(a.before,12);assert.equal(a.after,0);assert.ok(a.features.every(x=>x.executed===4))
 a=await run(store('client-generator'));assert.equal(a.after,12);assert.ok(a.features.every(x=>!x.reviewed))
 a=await run(store('release-reviewer'));assert.equal(a.after,0);assert.ok(a.features.every(x=>!x.reviewed))
})
