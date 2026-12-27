const test=require('node:test'),assert=require('node:assert/strict'),C=require('../engine.js'),{run}=require('../study.cjs')
test('32 unique reports line up with eight diagnostic guides',()=>{
 assert.equal(C.tickets.length,32)
 assert.equal(new Set(C.tickets.map(t=>t.id)).size,32)
 assert.equal(new Set(C.tickets.map(t=>t.message)).size,32)
 assert.equal(C.builtins().length,8)
})
test('Guide retrieval alone cannot authorize a fix',()=>{
 for(const t of C.tickets)assert.equal(C.check(C.visible(t),C.builtins()).ok,false)
})
test('16 repeats reuse a reviewed remedy, all 8 near misses escalate',()=>{
 const db=C.builtins()
 for(const [i,e] of C.episodes.entries()){
  db.push(C.approval(e))
  for(const v of [1,2,3]){
   const q=C.visible(C.ticket(i,v))
   const r=C.check(q,C.localSearch(q,db))
   assert.equal(r.ok,v!==3)
   assert.equal(r.ref,v!==3?e.ref:null)
   assert.equal(r.advice,v!==3?e.advice:'')
  }
 }
})
test('Missing guide, missing field, approval conflict and unapproved memory cannot be reused',()=>{
 const e=C.episodes[0],t=C.ticket(0,1),a=C.approval(e),g=C.builtins()
 for(const hs of [[a],[...g,C.entry('x',{...C.learned(e),approved:false})],[...g,a,C.entry('x',{...C.learned(e),advice:'Different action'})],[]]){
  assert.equal(C.check(t,hs).ok,false)
 }
 assert.equal(C.check({...t,condition:''},[...g,a]).ok,false)
})
test('Token rule is explicit for Unicode words, decimal punctuation and symbols',()=>{
 assert.equal(C.count('Start +1.2 s.'),7)
 assert.equal(C.count(''),0)
})
test('Study outcome depends on returned shared memories',async()=>{
 function simulated(cold=false){const db=[];return {async save(actor,key,text){db.push({key,text})},async search(actor,q,k){return cold?db.filter(x=>x.key.startsWith('guide')):db},async record(){}}}
 const a=await run(simulated()),b=await run(simulated(true))
 assert.equal(a.first.n,8);assert.equal(a.repeat.n,16);assert.equal(a.contrast.n,8)
 assert.equal(a.correct,32);assert.equal(b.repeat.correct,0)
 assert.equal(a.first.steps,4);assert.equal(a.repeat.steps,2)
 assert.ok(a.first.lexical>0&&a.repeat.lexical>0)
})
