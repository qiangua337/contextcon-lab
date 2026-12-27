'use strict'
const test=require('node:test'),a=require('node:assert/strict'),f=require('../logic')
const {run}=require('../study.cjs')
test('twelve briefs, inclusive boundary dates, all reasons match',()=>{
 const ds=f.local()
 a.deepEqual(ds.map(d=>d.failed.join(',')),f.expected)
 a.equal(ds.length,12)
 a.equal(ds.filter(d=>d.status==='REVIEW').length,4)
})
test('no recovery from a missing or tampered source',()=>{
 const hit={key:'licence_SALT',text:JSON.stringify(f.catalog[0])}
 for(const bad of [[],[hit,hit],[{...hit,text:'{}'}],[{...hit,key:'wrong'}]]){
  a.equal(f.retrieve('SALT',bad),null)
 }
})
test('replay changes only a branch and blocks invalid dates',()=>{
 const d=f.local()[0],p={...d.request,place:'Spain'}
 a.equal(f.replay(d,p).status,'REVIEW')
 a.equal(f.replay(d,{...p,date:'2027-02-31'}).status,'HOLD')
 a.equal(d.status,'HOLD')
 a.match(f.audit([d],'synthetic',[]),/outside the licence/)
})
test('when retrieval fails the editor cannot advance any request',async()=>{
 const m={events:[],save:async()=>{},search:async()=>[],record:async()=>{}}
 const r=await run(m)
 a.equal(r.correct,0);a.equal(r.verified,0)
 a.ok(r.decisions.every(d=>d.status==='HOLD'))
})
