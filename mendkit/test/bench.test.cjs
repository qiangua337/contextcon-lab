'use strict'
const test=require('node:test'),a=require('node:assert/strict')
const {make}=require('../../shared/fixture.cjs')
const f=require('../logic'),{run}=require('../study.cjs'),{count}=require('../meter.cjs')
test('BERT token primitives',()=>{a.equal(count('Hello, world!'),4);a.equal(count('Café'),1)})
test('24 paired executions, exact order strings and metered input',async()=>{
 const r=await run(make())
 a.equal(r.cases.length,12)
 for (const k of ['baseline','shared']){
   a.equal(r[k].correct,12)
   a.equal(r[k].tokens,r.cases.reduce((s,row)=>s+row[k].turns.reduce((a,t)=>a+t.input+t.output,0),0))
 }
 a.ok(r.shared.tokens<r.baseline.tokens)
})
test('no Meko hit, no picking',async()=>{
 const m=make();m.search=async()=>[]
 const r=await run(m)
 a.equal(r.shared.correct,0)
 a.ok(r.cases.every(c=>c.shared.reply==='UNKNOWN'))
})
test('reject duplicate top or altered card',()=>{
 const h={key:'bin_Cedar',text:JSON.stringify(f.cards[0])}
 a.deepEqual(f.rank(f.jobs[0],[h,h]),[])
 a.deepEqual(f.rank(f.jobs[0],[{...h,text:h.text.replace('96','97')}]),[])
})
