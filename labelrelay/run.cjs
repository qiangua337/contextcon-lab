'use strict'
const {createMekoClient}=require('./server/meko.cjs')
const {runReplay,defaultDatapackId}=require('./server/replay.cjs')
const fs=require('node:fs'),path=require('node:path')
async function main(){
 const client=createMekoClient({timeoutMs:60000})
 const packs=await client.call('datapack_list',{conversation_id:crypto.randomUUID()})
 const datapackId=process.env.MEKO_DATAPACK_ID||(packs.length===1?packs[0].datapack_id:await defaultDatapackId(client))
 if(process.env.MEKO_MCP_URL==='http://127.0.0.1:7777/mcp'){
 const agent_id='manual-writer',datapack_id=datapackId
 const c=await client.call('conversation_create',{agent_id,datapack_id,session_id:crypto.randomUUID(),title:'Review desk reference manual'})
 const p=require('./public/policy.js').guides
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'guides-'))
 for(let i=0;i<p.length;i++){
   const f=path.join(dir,'guide-'+i+'.md')
   fs.writeFileSync(f,'# '+p[i].title+'\n\n'+p[i].body+'\n')
   try{await client.call('knowledgebase_upload_file',{agent_id,datapack_id,conversation_id:c.id||c.conversation_id,path:f})}catch(e){console.warn('Manual upload unavailable:',e.code);break}
 }
 }
 const out=await runReplay({client,datapackId,runId:'support-'+crypto.randomUUID(),tickets:require('./data/tickets.json'),onRow:r=>console.log(r.id,r.decision,r.hits.length,r.guideHits.length)})
 console.log(out.metrics)
 fs.mkdirSync('results',{recursive:true});fs.writeFileSync('results/labelrelay.json',JSON.stringify(out,null,2))
}
main().catch(e=>{console.error(e.stack);process.exitCode=1})
