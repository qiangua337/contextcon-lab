'use strict'
const {run}=require('../study.cjs'),{make}=require('../../shared/fixture.cjs')
const test=require('node:test'),a=require('node:assert/strict'),f=require('../logic')
const {count}=require('../meter.cjs')
test('24 paired reviews with complete issue sets',async()=>{
 const r=await run(make())
 a.equal(r.cases.length,12)
 for(const k of ['shared','baseline']){
  a.equal(r[k].correct,12)
  a.equal(r[k].tokens,r.cases.reduce((s,row)=>s+row[k].turns.reduce((sum,t)=>sum+t.input+t.output,0),0))
 }
 a.ok(r.shared.tokens<r.baseline.tokens)
})
test('French phrase must be intact, retired terms excluded',()=>{
 const base=f.jobs[4]
 for(const text of ['espace de travails','espace de travail et bureau','ESPACE de mon travail'])a.equal(f.replay({...base,text},[f.cards[0]]),'TERM')
 a.equal(f.replay({...base,text:'ESPACE de travail!'},[f.cards[0]]),'CLEAR')
})
test('WordPiece punctuation and normalization',()=>{a.equal(count('Hi, café!'),4)})
test('missing lookup cannot become a pass',async()=>{
 const m=make();m.search=async()=>[]
 const r=await run(m)
 a.equal(r.shared.correct,0);a.ok(r.cases.every(row=>row.shared.reply==='UNVERIFIED'))
})
