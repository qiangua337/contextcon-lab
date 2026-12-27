'use strict'
// Optional second pass using local Ollama. Generate a bounded routing tag, never replacement repair instructions.
const fs=require('node:fs')
const cases=require('./data/tickets.json')
const byId=new Map(cases.map(({id,lang,model,firmware,symptom,facts})=>[id,{lang,model,firmware,symptom,facts}]))
const guides=require('./public/policy.js').guides
async function main(){
const data=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const rows=[...data.seeds,...data.queries]
for(const r of rows){
const t=byId.get(r.id)
const prompt='Give a 3-word internal subject for this printer support case in English. Do not give repair advice.\n'+JSON.stringify({t,reference:r.decision==='LEARN'?guides:r.reason})
const start=performance.now()
const res=await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',body:JSON.stringify({model:'qwen2:0.5b',stream:false,prompt,options:{temperature:0,num_ctx:1536,num_predict:12,seed:23}}),signal:AbortSignal.timeout(150000)})
if(!res.ok)throw Error('Start local Ollama with qwen2:0.5b')
const {prompt_eval_count:input,eval_count:output,response}=await res.json()
if(!Number.isInteger(input)||!Number.isInteger(output))throw Error('Missing token usage')
r.tag={subject:response.trim(),input,output,ms:Math.round(performance.now()-start)}
console.log(r.id,input,output)
}
fs.writeFileSync('labelrelay/evidence.json',JSON.stringify(data,null,2))
}
main().catch(e=>{console.error(e.message);process.exitCode=1})