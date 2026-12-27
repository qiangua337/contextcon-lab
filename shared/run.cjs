'use strict'
const fs=require('node:fs'),path=require('node:path')
const {createMekoClient}=require('./meko.cjs')
const {randomUUID}=require('node:crypto')
const simple=v=>typeof v==='string'?v:JSON.stringify(v)
const round=ms=>Math.round(ms*100)/100
async function connect(slug){
 const client=createMekoClient({timeoutMs:60000})
 const list=await client.call('datapack_list',{conversation_id:randomUUID()})
 const datapack_id=process.env.MEKO_DATAPACK_ID || (list.length===1 ? list[0].datapack_id : undefined)
 if(!datapack_id)throw Error('Use an isolated datapack and set MEKO_DATAPACK_ID')
 const events=[],spaces=new Map(),sessions=new Map(),run=randomUUID()
 const packs=new Map([['main',datapack_id]])
 const thread=async(s,agent)=>{
   if(!packs.has(s)){
     if(!['relayrounds','recordgate'].includes(slug))packs.set(s,datapack_id)
     else{
      if(process.env.MEKO_MCP_URL!=='http://127.0.0.1:7777/mcp')throw Error('Run sensitive-domain simulations only on an isolated local Meko instance')
      const space=await client.call('datapack_create',{name:slug+'-'+s+'-'+run.slice(0,8),conversation_id:randomUUID()})
      const target=space.datapack_id||space.id||space.datapack?.datapack_id
      if(!target||[...packs.values()].includes(target))throw Error('Distinct role datapack missing. Response keys '+Object.keys(space))
      packs.set(s,target)
     }
   }
   const agent_id=[slug,s,agent].join('-')
   if(!sessions.has(agent_id)){
     const c=await client.call('conversation_create',{datapack_id:packs.get(s),agent_id,session_id:run+'-'+agent_id,title:slug+' / '+s+' / '+agent})
     if(!c.id&&!c.conversation_id)throw Error('No MCP session')
     sessions.set(agent_id,{datapack_id:packs.get(s),agent_id,conversation_id:c.id||c.conversation_id})
   }
   return sessions.get(agent_id)
 }
 function scope(s='main'){
  if(!spaces.has(s))spaces.set(s,new Map())
  const saved=spaces.get(s)
  const call=async(op,agent,fn)=>{
   const start=performance.now()
   const actor=await thread(s,agent)
   const {value,...details}=await fn(actor)
   events.push({op,agent,scope:s,datapack:actor.datapack_id,conversationId:actor.conversation_id,ms:round(performance.now()-start),...details})
   return value
  }
  const record=async(agent,input,output)=>call('record',agent,async actor=>{
    const r=await client.call('conversation_add_message',{...actor,input:simple(input),output:simple(output),seed:randomUUID()})
    return {keys:[],messageId:r.message_id||r.id}
  })
  const save=(agent,key,payload)=>call('save',agent,async actor=>{
    if(typeof key!=='string'||!key.trim()||key.length>96||[...saved.values()].some(v=>v.key===key))throw Error('Invalid or duplicate memory key '+key)
    const text=simple(payload)
    const content=key+' '+text
    const r=await client.call('memory_add',{...actor,text:content,metadata:JSON.stringify({key,project:slug,space:s,run})})
    const id=r?.results?.[0]?.id
    if(!id)throw Error('Missing memory id')
    saved.set(id,{key,text,content})
    const message=await client.call('conversation_add_message',{...actor,input:'Register project evidence '+key,output:content,seed:randomUUID()})
    return {keys:[key],memoryId:id,messageId:message.id||message.message_id,value:{key}}
  })
  const search=(agent,query,k=5)=>call('search',agent,async actor=>{
    const amount=Math.max(1,Math.min(100,Math.trunc(k)))
    const answer=await client.call('context_search',{...actor,query,limit:Math.min(100,Math.max(amount,Math.min(saved.size+6,20))),force_source:'memory'})
    const rows=answer.results?.memory
    if(!Array.isArray(rows))throw Error('Missing memory bucket')
    const hits=[]
    for(const h of rows){
     const a=saved.get(h.id)
     if(a&&a.content.trim()===h.memory?.trim()&&!hits.some(x=>x.key===a.key))hits.push({key:a.key,text:a.text,score:h.score,id:h.id})
    }
    const relevant=hits.slice(0,amount)
    return {keys:relevant.map(h=>h.key),query,returned:rows.length,acceptedIds:relevant.map(h=>h.id),scores:relevant.map(h=>h.score),value:relevant.map(({key,text,score})=>({key,text,score}))}
  })
  return {mode:'meko',events,scope,save,search,record}
 }
 return scope()
}
async function launch(slug,fixture){
 if(!/^[a-z][a-z0-9-]+$/.test(slug))throw Error('Choose a project directory')
 const root=path.join(__dirname,'..',slug)
 const m=fixture?require('./fixture.cjs').make():await connect(slug)
 const result=await require(path.join(root,'study.cjs')).run(m)
 const report={mode:m.mode,result,events:m.events,project:slug,runId:process.env.GITHUB_RUN_ID||null}
 const dir=path.join(__dirname,'..',fixture?'tmp':'results')
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(path.join(dir,slug+'.json'),JSON.stringify(report,null,2))
 console.log(slug,m.mode,m.events.length,'events',Object.fromEntries(Object.entries(result).filter(([k,v])=>typeof v==='number')))
}
if(require.main===module)launch(process.argv[2],process.argv.includes('--fixture')).catch(e=>{console.error(e.stack);process.exitCode=1})
module.exports={connect,launch}
