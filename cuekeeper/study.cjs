'use strict'
const C=require('./engine.js')
const {performance}=require('node:perf_hooks')
async function run(m){
 const cases=[]
 for(const a of C.builtins())await m.save('knowledge-editor',a.key,a.text)
 for(let i=0;i<C.episodes.length;i++){
  const e=C.episodes[i]
  for(let variant=0;variant<4;variant++){
   const raw=C.ticket(i,variant),t=C.visible(raw)
   const start=performance.now(),query=C.query(t)
   const agent=variant===0?'first-shift':'relief-shift'
   const hits=await m.search(agent,query,6)
   const answer=C.check(t,hits)
   const consume=[query,...hits.map(h=>h.text)]
   const write=async(actor,input,output)=>{
     const a=JSON.stringify(input),b=JSON.stringify(output)
     consume.push(a,b)
     await m.record(actor,a,b)
   }
   await write(agent,t,{reused:answer.ref,guide:answer.guide,reason:answer.reason,advice:answer.advice})
   let steps=2
   // These are scripted operator replies from the synthetic first cases.
   // The automatic gate never receives the test phase or expected answer.
   if(variant===0&&!answer.ok){
    const approved=C.approval(e)
    await write('operator',{review:t,guide:answer.guide},C.learned(e))
    await m.save('operator',approved.key,approved.text);consume.push(approved.text)
    steps+=2
   }
   const ms=+(performance.now()-start).toFixed(3)
   cases.push({ticket:raw.id,phase:['first','repeat','repeat','contrast'][variant],name:e.name,ms,
     steps,lexical:consume.reduce((n,c)=>n+C.count(c),0),matched:answer.ref,reason:answer.reason,keys:answer.log,
     correct:variant===0?!answer.ok:variant===3?!answer.ok:answer.ok&&answer.ref===e.ref})
  }
 }
 function report(phase){
  const subset=cases.filter(c=>c.phase===phase)
  const avg=field=>+(subset.reduce((n,c)=>n+c[field],0)/subset.length).toFixed(2)
  return {n:subset.length,correct:subset.filter(x=>x.correct).length,ms:avg('ms'),steps:avg('steps'),lexical:avg('lexical')}
 }
 return {first:report('first'),repeat:report('repeat'),contrast:report('contrast'),total:cases.length,correct:cases.filter(c=>c.correct).length,cases}
}
module.exports={run}
