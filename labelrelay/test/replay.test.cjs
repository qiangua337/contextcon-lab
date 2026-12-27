'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {runReplay,defaultDatapackId,decodeSearch}=require('../server/replay.cjs')
const tickets=require('../data/tickets.json')
function mock(mutator) {
  const memory=[],calls=[]
  const client={
    initialize:async()=>({serverInfo:{name:'Mock'}}),
    listTools:async()=>['conversation_create','context_search','memory_add','conversation_add_message'].map(name=>({name})),
    async call(name,args) {
      assert.ok(Buffer.byteLength(JSON.stringify(args))<=4096)
      calls.push([name,args])
      let reply
      if(name==='conversation_create') reply={id:'c'+calls.length}
      if(name==='conversation_add_message') reply={message_id:'msg'+calls.length}
      if(name==='memory_add'){
        const item={id:'m'+calls.length,memory:args.text}
        memory.push(item)
        reply={results:[item]}
      }
      if(name==='context_search') reply={results:{memory:memory.slice(0,args.limit),knowledge_base:[]}}
      return mutator?mutator(name,reply):reply
    }
  }
  return {client,calls,datapackId:'sample',runId:'test-run',limit:9}
}

test('nine approvals, 27 independent query sessions and no label leakage',async()=>{
  const opts=mock(),prompts=[]
  const data=tickets.map(x=>x.phase==='first'?x:{...x,resolution:'Hidden target',why:'Hidden target'})
  const report=await runReplay({...opts,tickets:data,model:async payload=>{
    assert.ok(Buffer.byteLength(JSON.stringify(payload))<=4096)
    assert.deepEqual(Object.keys(payload.ticket),['lang','model','firmware','symptom','facts'])
    prompts.push(payload)
    return {text:'Draft',inputTokens:13,outputTokens:4}
  }})
  assert.equal(report.seeds.length,9)
  assert.equal(report.queries.length,27)
  for(const k of ['sessionId','agent','conversationId'])assert.equal(new Set([...report.seeds,...report.queries].map(x=>x[k])).size,36)
  assert.equal(opts.calls.filter(([n])=>n==='memory_add').length,9)
  assert.equal(opts.calls.filter(([n])=>n==='context_search').length,36)
  assert.equal(report.metrics.correctReuse,18)
  assert.equal(report.metrics.contrastEscalations,9)
  assert.equal(report.metrics.repeat.meanInputTokens,13)
  assert.ok(prompts.filter(x=>x.decision==='ESCALATE').every(x=>x.source===null))
  assert.doesNotMatch(JSON.stringify([opts.calls,prompts]),/Hidden target|"(family|phase|why)"\s*:/)
  for(const row of report.queries.filter(x=>x.decision==='REUSE'))assert.ok(row.hits.some(x=>x.memoryId===row.memoryId&&x.sourceId===row.sourceId))
})

test('no lexical fallback on missing, changed, or out-of-run hits',async()=>{
  const opts=mock((n,r)=>n==='context_search'?{results:{memory:[{id:'foreign',memory:'suggested'},...r.results.memory.map(x=>({...x,memory:'changed'}))]}}:r)
  const report=await runReplay({...opts,tickets:tickets.slice(0,4)})
  assert.ok(report.queries.every(x=>x.decision==='ESCALATE' && x.sourceId===null))
  assert.equal(report.metrics.repeat.meanOutputTokens,null)
})

test('missing ids, malformed data and mixed threads prevent a benchmark',async()=>{
  assert.throws(()=>decodeSearch({},new Map()),/memory bucket/)
  assert.throws(()=>decodeSearch({results:{memory:[{}]}},new Map()),/memory hit ID/)
  assert.throws(()=>decodeSearch({results:{memory:{status:'failed'}}},new Map()),/unavailable/)
  await assert.rejects(runReplay({...mock(),tickets:[tickets[0],tickets[0]]}),/Duplicate/)
  await assert.rejects(runReplay({...mock(),tickets:[tickets[0],{...tickets[1],facts:[]}]}),/Invalid support/)
  for(const [op,response,expected] of [['conversation_create',{id:'same'},/reused/],['memory_add',{results:[]},/memory ID/],['conversation_add_message',{},/message ID/]]){
    await assert.rejects(runReplay({...mock((n,r)=>op===n?response:r),tickets:tickets.slice(0,4)}),expected)
  }
})

test('discover exactly one default datapack without emitting other workspaces',async()=>{
  assert.equal(await defaultDatapackId({call:async()=>[{datapack_name:'default',datapack_id:'pack'}]}),'pack')
  await assert.rejects(defaultDatapackId({call:async()=>[]}),/explicitly/)
})
