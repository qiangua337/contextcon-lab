'use strict'
const f=require('./logic')
async function run(m){
 const sourceEvents={}
 for(const r of f.catalog){
   const i=m.events.length
   await m.save('archive',f.memoryKey(r.asset),JSON.stringify(r))
   sourceEvents[r.asset]=m.events.slice(i).map((_,j)=>i+j)
 }
 const decisions=[]
 for(const r of f.requests){
   const i=m.events.length
   const hits=await m.search('clearance',f.memoryKey(r.asset)+' '+r.asset+' '+f.catalog.find(c=>c.asset===r.asset).title,4)
   const record=f.retrieve(r.asset,hits)
   const d=f.analyze(r,record)
   await m.record('editor',r.id+' '+r.asset+' '+d.brief,d.status+' '+d.reason+' '+d.failed.join(',')+' '+(record?.agreement||'unverified'))
   d.events=sourceEvents[r.asset].concat(m.events.slice(i).map((_,j)=>i+j))
   d.candidateKeys=hits.map(h=>h.key)
   decisions.push(d)
 }
 const correct=decisions.filter((d,i)=>d.failed.join(',')===f.expected[i]).length
 return {decisions,correct,n:decisions.length,verified:decisions.filter(d=>d.record).length,
         label:'Exact agreement on the set of failed clauses'}
}
module.exports={run}
