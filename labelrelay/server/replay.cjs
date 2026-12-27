'use strict'

// The evaluator owns the annotations. Neither the MCP client nor a drafting
// model receives ticket group labels, target outcomes, or prospective fixes.
const { randomUUID } = require('node:crypto')
const { performance } = require('node:perf_hooks')
const { createMekoClient } = require('./meko.cjs')
const policy = require('../public/policy.js')

const MAX_CONTEXT = 4096
const record = x => x && typeof x === 'object' && !Array.isArray(x)
const validId = x => typeof x === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(x)
const ms = start => Math.round((performance.now() - start)*100)/100
const bytes = x => Buffer.byteLength(JSON.stringify(x))
function requireId(s, name) {
  if (!validId(s)) throw new Error('Missing or invalid ' + name)
  return s
}
function visible(x) {
  const {lang,model,firmware,symptom,facts} = x
  if (!['zh','en'].includes(lang) || !Array.isArray(facts) || !facts.length ||
      ![model,firmware,symptom,...facts].every(t=>typeof t==='string' && t.trim())) {
    throw Error('Invalid support ticket')
  }
  const ticket={lang,model,firmware,symptom,facts:[...facts]}
  if (bytes(ticket)>1700) throw Error('Ticket exceeds the benchmark input budget')
  return ticket
}
function partition(rows) {
  if (!Array.isArray(rows)) throw Error('Expected a ticket array')
  const ids=new Set(), seeds=[], queries=[]
  for(const row of rows) {
    if(!record(row)) throw Error('Invalid support ticket')
    const id=requireId(row.id,'ticket ID')
    if(ids.has(id)) throw Error('Duplicate ticket ID')
    ids.add(id)
    const input=visible(row)
    if(row.phase==='first') {
      if(typeof row.resolution!=='string' || !row.resolution.trim() ||
         !policy.check(input,{...input,resolution:row.resolution}).ok) throw Error('Invalid simulated approval')
      seeds.push({id,input,approved:row.resolution})
    } else if(row.phase==='repeat' || row.phase==='contrast') {
      queries.push({id,input})
    } else throw Error('Unknown benchmark partition')
  }
  if(!seeds.length||!queries.length)throw Error('Need approved sources and follow-up tickets')
  // Opaque order avoids transmitting adjacency between source and test cases.
  return {seeds,queries:queries.sort((a,b)=>a.id.localeCompare(b.id,'en'))}
}

async function defaultDatapackId(client) {
  const list=await client.call('datapack_list',{conversation_id:randomUUID()})
  const rows=Array.isArray(list)?list:list?.datapacks
  if(!Array.isArray(rows))throw Error('Invalid datapack list')
  const defaults=rows.filter(x=>x?.is_default===true || ['default','meko_default_datapack'].includes(x?.datapack_name ?? x?.name))
  if(defaults.length!==1)throw Error('Set MEKO_DATAPACK_ID explicitly for this deployment')
  return requireId(defaults[0].datapack_id ?? defaults[0].id,'default datapack ID')
}

function bucket(x) {
  if(x==null) return []
  if(Array.isArray(x)) return x
  if(!record(x) || x.error || ['failed','error','unavailable'].includes(x.status)) throw Error('Meko search source unavailable')
  const hits=x.hits ?? x.results ?? x.items
  if(!Array.isArray(hits))throw Error('Malformed Meko search bucket')
  return hits
}

function decodeSearch(reply, approved) {
  const data=reply?.results ?? reply
  if(!record(data) || !('memory' in data || 'memories' in data)) throw Error('Meko returned no memory bucket')
  const mem=bucket(data.memory ?? data.memories)
  const guides=bucket(data.knowledge_base ?? data.knowledgebase)
  const hits=[], seen=new Set()
  for(const [index,m] of mem.entries()) {
    if(!record(m)) throw Error('Malformed memory hit')
    const memoryId=requireId(m.id ?? m.memory_id,'memory hit ID')
    const saved=approved.get(memoryId)
    // Foreign, auto-extracted and previous-run memories cannot authorize reuse.
    if(!saved || seen.has(memoryId)) continue
    const returned=m.memory ?? m.text ?? m.data
    if(typeof returned==='string' && returned.trim()!==saved.text.trim())continue
    hits.push({memoryId,sourceId:saved.source.id,rank:index+1,score:Number.isFinite(m.score)?m.score:null})
    seen.add(memoryId)
  }
  const guideHits=guides.slice(0,3).flatMap(x=>{
    if(!record(x))throw Error('Malformed knowledge hit')
    const text=x.chunk_text ?? x.text ?? x.content
    const id=x.document_id ?? x.id
    if(typeof text!=='string'||!validId(id))return []
    return [{id,text:Array.from(text).slice(0,130).join('')}]
  })
  return {hits,guideHits,returned:mem.length,knowledgeCount:guides.length}
}

const sentence = input => [input.model,input.firmware,input.symptom,...input.facts].join(' ')
const tokens = x => Number.isSafeInteger(x)&&x>=0?x:null
function summary(rows) {
  const mean=k=>rows.length&&rows.every(x=>x[k]!=null)?
    +((rows.reduce((n,x)=>n+x[k],0))/rows.length).toFixed(2):null
  return {count:rows.length,meanMs:mean('elapsedMs'),meanSteps:mean('steps'),
    meanInputTokens:mean('inputTokens'),meanOutputTokens:mean('outputTokens')}
}

async function runReplay({client=createMekoClient(), datapackId=process.env.MEKO_DATAPACK_ID,
  runId=process.env.MEKO_RUN_ID||randomUUID(), tickets=require('../data/tickets.json'),
  model, onRow, limit=12}={}) {
  requireId(datapackId,'MEKO_DATAPACK_ID')
  requireId(runId,'run ID')
  if(!Number.isInteger(limit)||limit<1||limit>20) throw Error('Choose a search limit from 1 to 20')
  const batches=partition(tickets)
  const approved=new Map(), conversations=new Set()
  const info=await client.initialize()
  const tools=await client.listTools()
  for(const name of ['context_search','conversation_create','conversation_add_message','memory_add']) {
    if(!tools.some(x=>x.name===name))throw Error('This Meko server lacks '+name)
  }
  const environment={server:info.serverInfo?.name,version:info.serverInfo?.version,
    protocol:info.protocolVersion,limit,tokenSource:model?'Model callback, null when unreported':'No model invoked',
    steps:'Recorded MCP calls and local workflow steps. Fixture approval has no simulated waiting time.'}

  async function run({id,input,approved:fix}) {
    const start=performance.now(),trace=[]
    const agent='labelrelay-'+(fix?'specialist':'triage')+'-'+id
    const sessionId=runId+'-'+id
    const actor={agent_id:agent,datapack_id:datapackId}
    async function invoke(tool,args) {
      if(bytes(args)>MAX_CONTEXT)throw Error(tool+' payload exceeds 4 KiB')
      const before=performance.now()
      const reply=await client.call(tool,args)
      trace.push({tool,ms:ms(before)})
      return reply
    }
    const conv=await invoke('conversation_create',{...actor,session_id:sessionId,title:'Printer support '+id})
    const conversationId=requireId(conv?.id ?? conv?.conversation_id,'conversation ID')
    if(conversations.has(conversationId)) throw Error('Meko reused a conversation between tickets')
    conversations.add(conversationId)
    const scope={...actor,conversation_id:conversationId}
    trace.at(-1).conversationId=conversationId
    const query=sentence(input)
    const search=await invoke('context_search',{...scope,query,limit})
    const {hits,guideHits,returned,knowledgeCount}=decodeSearch(search,approved)
    Object.assign(trace.at(-1),{query,returned,knowledgeCount,
      approvedIds:hits.map(x=>x.memoryId),documentIds:guideHits.map(x=>x.id)})

    let source=null, memoryId=null, decision='ESCALATE', checks=[]
    let reason='No approved source was retrieved for this run.'
    if(fix) {
      // This is a fictional support specialist's explicit approval from the fixture.
      // Keep the fix behind the approval until the initial search has finished.
      trace.push({tool:'simulated_approval',ms:0,sourceId:id})
      decision='LEARN'
      reason='Approved in the synthetic support scenario.'
      source={id,...input,resolution:fix}
      const text=sentence(input)+' Approved fix: '+fix
      const write=await invoke('memory_add',{...scope,text,metadata:JSON.stringify({source_id:id,run:runId})})
      memoryId=requireId(write?.results?.[0]?.id ?? write?.results?.[0]?.memory_id ?? write?.memory_id,'created memory ID')
      if(approved.has(memoryId))throw Error('Meko returned a duplicate memory ID')
      approved.set(memoryId,{text,source})
      Object.assign(trace.at(-1),{memoryId,sourceId:id})
    } else {
      // Bilingual cue ranking is constrained to this Meko response.
      const rankStart=performance.now()
      const evidence=hits.map(hit=>approved.get(hit.memoryId).source)
      const order=policy.rank(input,evidence)
      const indexes=new Map(order.map((o,i)=>[o.id,i]))
      const shortlist=hits.slice().sort((a,b)=>(indexes.get(a.sourceId)??999)-(indexes.get(b.sourceId)??999))
      trace.push({tool:'rerank_retrieved',ms:ms(rankStart),ids:shortlist.map(h=>h.sourceId)})
      for(const hit of shortlist) {
        const prior=approved.get(hit.memoryId).source
        const from=performance.now()
        const gate=policy.check(input,prior)
        trace.push({tool:'policy_check',ms:ms(from),sourceId:prior.id,memoryId:hit.memoryId,
          pass:gate.ok,reason:gate.reason})
        if(!source || gate.ok) {
          source=prior;memoryId=hit.memoryId;reason=gate.reason;checks=gate.checks
        }
        if(gate.ok){decision='REUSE';break}
      }
    }
    let answer=decision==='ESCALATE'?reason:source.resolution
    let inputTokens=null,outputTokens=null
    if(model) {
      const ask={ticket:input,source:decision==='ESCALATE'?null:source,decision,reason,checks,guideHits:[...guideHits]}
      while(bytes(ask)>MAX_CONTEXT && ask.guideHits.length) ask.guideHits.pop()
      if(bytes(ask)>MAX_CONTEXT)throw Error('Model input exceeds 4 KiB')
      const before=performance.now()
      const drafted=await model(structuredClone(ask))
      if(typeof drafted?.text!=='string'||!drafted.text.trim())throw Error('Model returned no draft')
      inputTokens=tokens(drafted.inputTokens);outputTokens=tokens(drafted.outputTokens)
      trace.push({tool:'draft',ms:ms(before),model:drafted.model,inputTokens,outputTokens})
      answer=drafted.text
    }
    const turn=await invoke('conversation_add_message',{...scope,input:query,output:decision+' — '+answer,
      metadata:JSON.stringify({run:runId,source_id:source?.id ?? null,memory_id:memoryId}),
      seed:sessionId+'-reply'})
    const messageId=requireId(turn?.message_id ?? turn?.id,'saved message ID')
    trace.at(-1).messageId=messageId
    const row={id,agent,sessionId,conversationId,messageId,decision,sourceId:source?.id??null,
      memoryId,reason,checks,hits,guideHits,answer,elapsedMs:ms(start),steps:trace.length,
      inputTokens,outputTokens,trace}
    if(onRow)await onRow(structuredClone(row))
    return row
  }
  const seeds=[],queries=[]
  for(const row of batches.seeds)seeds.push(await run(row))
  for(const row of batches.queries)queries.push(await run(row))
  // Bring labels back only for offline aggregation, after all decisions.
  const original=new Map(tickets.map(t=>[t.id,t]))
  const sourceByFamily=new Map(seeds.map(x=>[original.get(x.id).family,x.id]))
  const repeated=queries.filter(x=>original.get(x.id).phase==='repeat')
  const contrasts=queries.filter(x=>original.get(x.id).phase==='contrast')
  const metrics={first:summary(seeds),repeat:summary(repeated),contrast:summary(contrasts),
    correctReuse:repeated.filter(x=>x.decision==='REUSE'&&x.sourceId===sourceByFamily.get(original.get(x.id).family)).length,
    contrastEscalations:contrasts.filter(x=>x.decision==='ESCALATE').length,
    noApprovedHits:queries.filter(x=>!x.hits.length).length}
  return {runId,mode:'meko',seeds,queries,metrics,environment}
}

async function main() {
  if(process.argv[2]==='--guides'){
    console.log(policy.guides.map(g=>'## '+g.title+'\n\n'+g.body).join('\n\n'))
    return
  }
  const client=createMekoClient()
  if(process.argv[2]==='--default-id'){console.log(await defaultDatapackId(client)); return}
  if(process.argv[2])throw Error('Choose --guides, --default-id or no argument for a live benchmark.')
  const report=await runReplay({client,onRow:r=>console.error(r.id,r.decision,r.elapsedMs+' ms')})
  console.log(JSON.stringify(report,null,2))
}
if(require.main===module)main().catch(err=>{console.error(err.message);process.exitCode=1})
module.exports={runReplay,defaultDatapackId,decodeSearch,visible}
