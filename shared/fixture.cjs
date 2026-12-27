'use strict'
// In-memory lexical test double for local development. No network.
function make(){
 const events=[],spaces=new Map()
 function scope(s='main'){
 if(!spaces.has(s))spaces.set(s,new Map())
 const db=spaces.get(s)
 const log=(op,agent,keys,query)=>events.push({op,agent,ms:0,scope:s,keys,query})
 return {mode:'fixture',events,scope,async save(agent,key,text){if(db.has(key))throw Error('duplicate '+key);db.set(key,String(text));log('save',agent,[key]);return {key}},
 async search(agent,query,k=5){const parts=v=>new Set(v.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean));const words=parts(query)
 const hits=[...db].map(([key,text])=>{const a=parts(text);return {key,text,score:[...words].filter(x=>a.has(x)).length/(1+Math.sqrt(a.size*words.size))}}).sort((a,b)=>b.score-a.score).slice(0,k)
 log('search',agent,hits.map(x=>x.key),query);return hits},async record(agent,input,output){log('record',agent,[])}}
 }
 return scope()
}
module.exports={make}
