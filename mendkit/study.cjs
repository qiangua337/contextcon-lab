'use strict'
const {count,execute,elapsed,total}=require('./meter.cjs')
const {jobs,cards,expected,roles,key,rank}=require('./logic')
async function run(m){
 const cases=[],started=performance.now()
 let indexTokens=0
 for(const c of cards){
   const text=JSON.stringify(c)
   await m.save('catalog',key(c),text)
   indexTokens+=count(text)
 }
 const indexMs=elapsed(started)
 for(const [i,job] of jobs.entries()){
   const pair={job,expected:expected[i]}
   // Alternate which condition runs first. No write to inventory in either arm.
   for(const kind of (i%2?['shared','baseline']:['baseline','shared'])){
     const start=performance.now()
     let scope=null
     if(kind==='shared'){
       const query='bin_'+job.model+' '+job.model+' '+job.mm+' mm replacement'
       const hits=await m.search('fit',query,4)
       scope=rank(job,hits)
       pair.retrieved=hits.map(h=>h.key)
       pair.selected=scope.map(key)
       pair.retrievalUnits=count(query)+hits.reduce((n,h)=>n+count(h.text),0)
     }
     const t=execute(job,scope,roles)
     pair[kind]={...t,ms:elapsed(start),pass:t.reply===expected[i]}
   }
   cases.push(pair)
   await m.record('dispatch',job.id+' '+job.model+' '+job.mm+' mm',pair.shared.reply+' / role WordPieces '+pair.shared.tokens)
 }
 return {cases,baseline:total(cases,'baseline'),shared:total(cases,'shared'),mode:m.mode,
  indexTokens,indexMs,retrievalUnits:cases.reduce((n,c)=>n+c.retrievalUnits,0),meter:'BERT uncased WordPiece'}
}
module.exports={run}
