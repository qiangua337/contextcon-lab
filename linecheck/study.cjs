'use strict'
const {count,execute,elapsed,total}=require('./meter.cjs')
const {cards,jobs,key,lookup,roles,expected}=require('./logic')
async function run(m){
 const cases=[],startIndex=performance.now()
 let indexTokens=0
 for(const c of cards){
  const text=JSON.stringify(c)
  await m.save('localization',key(c),text)
  indexTokens+=count(text)
 }
 const indexMs=elapsed(startIndex)
 for(const [i,job] of jobs.entries()){
   const pair={job,expected:expected[i]}
   for(const branch of i%2?['baseline','shared']:['shared','baseline']){
    const start=performance.now()
    let scope=null
    if(branch==='shared'){
     const query='copy_'+job.market+' '+job.market+' market '+cards.find(c=>c.market===job.market).locale+' version limits'
     const hits=await m.search('producer',query,2)
     scope=lookup(job,hits)
     pair.retrieved=hits.map(h=>h.key)
     pair.selected=scope.map(key)
     pair.retrievalUnits=count(query)+hits.reduce((n,h)=>n+count(h.text),0)
    }
    const t=execute(job,scope,roles)
    pair[branch]={...t,ms:elapsed(start),pass:t.reply===expected[i]}
   }
   cases.push(pair)
   await m.record('copy_lead',job.id+' '+job.market+' '+job.channel,pair.shared.reply+' / role WordPieces '+pair.shared.tokens)
 }
 return {cases,indexMs,indexTokens,baseline:total(cases,'baseline'),shared:total(cases,'shared'),mode:m.mode,
   retrievalUnits:cases.reduce((n,c)=>n+c.retrievalUnits,0),meter:'BERT uncased WordPiece'}
}
module.exports={run}
