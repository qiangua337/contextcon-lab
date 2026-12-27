'use strict'
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto')
const bytes=fs.readFileSync(path.join(__dirname,'test','vocab.txt'),'utf8').replace(/\r\n/g,'\n')
if(createHash('sha256').update(bytes).digest('hex')!=='07eced375cec144d27c900241f3e339478dec958f92fddbc551f295c992038a3')throw Error('Unexpected tokenizer vocabulary')
const vocab=new Set(bytes.trimEnd().split('\n'))
// BERT uncased basic punctuation split + greedy WordPiece, for our Latin-script inputs.
function count(text){
 const s=text.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu,'')
 if(/[^\x20-\x7e\r\n\t]/.test(s))throw Error('Meter supports normalized Latin ASCII messages only')
 let total=0
 for(const w of s.match(/[a-z0-9]+|[^a-z0-9\s]/g)||[]){
   if(w.length>100){total++;continue}
   let i=0,n=0
   while(i<w.length){
     let j=w.length
     while(j>i&&!vocab.has((i?'##':'')+w.slice(i,j)))j--
     if(j===i){n=1;break}
     n++;i=j
   }
   total+=n
 }
 return total
}
function execute(task,scope,roles){
 const turns=[],messages=[]
 for(const role of roles){
   const text=JSON.stringify(role.prepare(task,scope,messages))
   const output=JSON.stringify(role.execute(JSON.parse(text)))
   messages.push(JSON.parse(output))
   turns.push({name:role.name,input:count(text),output:count(output)})
 }
 return {turns,reply:messages.at(-1),tokens:turns.reduce((n,t)=>n+t.input+t.output,0)}
}
const elapsed=start=>Math.round((performance.now()-start)*1000)/1000
function total(cases,key){
 const n=cases.length,rows=cases.map(c=>c[key])
 const tokens=rows.reduce((n,t)=>n+t.tokens,0)
 const latencyMs=rows.reduce((n,t)=>n+t.ms,0)
 return {n,tokens,meanTokens:+(tokens/n).toFixed(1),meanMs:+(latencyMs/n).toFixed(3),latencyMs:+latencyMs.toFixed(3),correct:rows.filter(r=>r.pass).length,modelCostUsd:0}
}
module.exports={count,execute,elapsed,total}
