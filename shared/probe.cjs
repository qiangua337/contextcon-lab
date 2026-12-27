'use strict'
const {createMekoClient}=require('./meko.cjs')
async function run(){
 const m=createMekoClient({timeoutMs:60000})
 const tools=await m.listTools()
 for(const {name,inputSchema} of tools.filter(t=>['datapack_list','conversation_create','context_search','memory_add','conversation_add_message','knowledgebase_upload_file'].includes(t.name)))console.log(name,inputSchema.required,Object.keys(inputSchema.properties))
 const packs=await m.call('datapack_list',{conversation_id:crypto.randomUUID()})
 const pack=(Array.isArray(packs)?packs:packs.datapacks)[0]
 console.log('Workspace',Object.keys(pack))
 const cid=pack.datapack_id||pack.id
 const start=async agent_id=>{
  const c=await m.call('conversation_create',{datapack_id:cid,agent_id,session_id:crypto.randomUUID(),title:'Context handoff sample'})
  return {datapack_id:cid,agent_id,conversation_id:c.id||c.conversation_id}
 }
 const from=await start('intake'),to=await start('support')
 const mem=await m.call('memory_add',{...from,text:'Paper profile LX3 uses black lines on the liner. Check the reverse side of each label.'})
 console.log('Memory return',JSON.stringify(mem).slice(0,750))
 const results=await m.call('context_search',{...to,query:'LX3 liner labels with black lines',limit:3})
 console.log('Recall',JSON.stringify(results).slice(0,2100))
}
run().catch(e=>{console.error(e.message);process.exitCode=1})