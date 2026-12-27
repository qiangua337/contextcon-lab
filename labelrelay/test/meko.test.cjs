'use strict'

const {test} = require('node:test')
const assert = require('node:assert/strict')
const {createServer} = require('node:http')
const {once} = require('node:events')
const {MekoClient, MekoError, createMekoClient, CLOUD_URL, LOCAL_URL} = require('../server/meko.cjs')

// Loopback only. No environment credentials, cloud requests or Meko installation.
const apiKey = 'fixture-credential'
const hello = {protocolVersion:'2025-06-18', capabilities:{tools:{}}, serverInfo:{name:'Meko',version:'stub'}}

async function mock(t, answer, {session = false, handshake = hello} = {}) {
  const seen = []
  const server = createServer(async (req,res) => {
    let body=''
    for await (const chunk of req) body+=chunk
    const msg=JSON.parse(body)
    const reply=result => {
      res.setHeader('content-type','application/json; charset=utf-8')
      res.end(JSON.stringify({jsonrpc:'2.0',id:msg.id,result}))
    }
    seen.push({msg,headers:req.headers,url:req.url,method:req.method})
    if (msg.method==='initialize') {
      if (session) res.setHeader('Mcp-Session-Id','mock-session')
      return reply(handshake)
    }
    if (msg.method==='notifications/initialized') return res.writeHead(202).end()
    return answer({msg,req,res,reply})
  })
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  const url='http://127.0.0.1:'+server.address().port+'/mcp'
  return {seen,url,client:createMekoClient({url,apiKey,timeoutMs:2000})}
}

test('negotiates a session once, paginates tools and forwards exact arguments',async t=>{
  const {client,seen}=await mock(t,({msg,reply})=>{
    if(msg.method==='tools/list') {
      return reply(msg.params.cursor ? {tools:[{name:'memory_add'}]} :
        {tools:[{name:'context_search',inputSchema:{required:['query','conversation_id']}}],nextCursor:'next'})
    }
    reply({structuredContent:{result:JSON.stringify({results:{memory:[{id:'m1'}]}})}})
  },{session:true})
  const [info,tools]=await Promise.all([client.initialize(),client.listTools()])
  assert.deepEqual(info,hello)
  assert.deepEqual(tools.map(x=>x.name),['context_search','memory_add'])
  const input={query:'which label?',conversation_id:'chat-a',datapack_id:'datapack-a',agent_id:'reviewer',limit:3}
  assert.deepEqual(await client.call('context_search',input),{results:{memory:[{id:'m1'}]}})
  assert.deepEqual(seen.map(x=>x.msg.method),['initialize','notifications/initialized','tools/list','tools/list','tools/call'])
  assert.equal(seen[0].msg.params.protocolVersion,'2025-11-25')
  assert.equal('id' in seen[1].msg,false)
  assert.deepEqual(seen[3].msg.params,{cursor:'next'})
  assert.deepEqual(seen[4].msg.params,{name:'context_search',arguments:input})
  assert.deepEqual(seen.map(x=>x.msg.id),[1,undefined,2,3,4])
  for(const {headers,url,method,msg} of seen) {
    assert.equal(method,'POST')
    assert.equal(url,'/mcp')
    assert.equal(headers.authorization,'Bearer '+apiKey)
    assert.match(headers['user-agent'],/LabelRelay/)
    assert.match(headers.accept,/application\/json, text\/event-stream/)
    assert.equal(headers['content-type'],'application/json')
    if(msg.method!=='initialize'){
      assert.equal(headers['mcp-session-id'],'mock-session')
      assert.equal(headers['mcp-protocol-version'],'2025-06-18')
    }
  }
  assert.doesNotMatch(JSON.stringify(client),/fixture|mock-session/)
})

test('stateless OSS JSON, direct structured data, text and legacy JSON text',async t=>{
  const {client,seen}=await mock(t,({msg,reply})=>{
    const cases={
      conversation_create:{content:[{type:'text',text:'{"id":"chat-a"}'}]},
      memory_add:{structuredContent:{results:[{id:'123'}]}},
      conversation_add_message:{structuredContent:{result:'{"status":"accepted"}'}},
      artifact_put:{content:[{type:'text',text:'saved'}]}
    }
    reply(cases[msg.params.name])
  })
  assert.deepEqual(await client.callTool('conversation_create',{session_id:'A'}),{id:'chat-a'})
  assert.deepEqual(await client.call('memory_add',{conversation_id:'chat-a',text:'v3'}),{results:[{id:'123'}]})
  assert.deepEqual(await client.callRaw('conversation_add_message',{conversation_id:'chat-a',input:'?',output:'v3'}),
    {structuredContent:{result:'{"status":"accepted"}'}})
  assert.equal(await client.call('artifact_put'), 'saved')
  assert.ok(seen.every(x=>!x.headers['mcp-session-id']))
})

test('reads multi-line SSE across UTF-8 chunks and returns before the stream closes',async t=>{
  const {client}=await mock(t,({msg,res})=>{
    res.writeHead(200,{'content-type':'text/event-stream; charset=utf-8'})
    res.write(': keep-alive\r\nid: start\r\ndata:\r\n\r\n')
    res.write('event: message\ndata: {"jsonrpc":"2.0","method":"notifications/progress","params":{}}\n\n')
    const chunk=Buffer.from('data: {"jsonrpc":"2.0","id":'+msg.id+',\r\ndata: "result":{"structuredContent":{"note":"样品"}}}\r\n\r\n')
    const at=chunk.indexOf('样')+1
    res.write(chunk.subarray(0,at))
    setImmediate(()=>res.write(chunk.subarray(at)))
  })
  assert.deepEqual(await client.call('context_search'),{note:'样品'})
})

test('Meko-specific in-band errors, isError, malformed envelopes and redirects fail closed',async t=>{
  const {client,seen}=await mock(t,({msg,res,reply})=>{
    const secret='raw-private-message'
    switch(msg.params.name){
      case 'http': return res.writeHead(401).end(secret)
      case 'redirect': return res.writeHead(307,{location:'/wrong-path'}).end()
      case 'rpc': return res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify({
        jsonrpc:'2.0',id:msg.id,error:{code:-32602,message:secret}
      }))
      case 'mismatch':return res.writeHead(200,{'content-type':'application/json'}).end('{"jsonrpc":"2.0","id":999,"result":{}}')
      case 'malformed':return res.writeHead(200,{'content-type':'application/json'}).end('invalid')
      case 'stream':return res.writeHead(200,{'content-type':'text/event-stream'}).end(': keepalive\n\n')
      case 'legacy':return reply({content:[{type:'text',text:'Error: '+secret}]})
      case 'logical':return reply({isError:false,structuredContent:{result:JSON.stringify({error:'conversation_id_required',detail:secret})}})
      case 'detail':return reply({content:[{type:'text',text:JSON.stringify({detail:secret})}]})
      default:return reply({isError:true,content:[{type:'text',text:secret}]})
    }
  })
  const expected={http:'HTTP_401',redirect:'HTTP_307',rpc:'RPC_-32602',mismatch:'ID',malformed:'PROTOCOL',
    stream:'INCOMPLETE',legacy:'TOOL',logical:'conversation_id_required',detail:'TOOL',tool:'TOOL'}
  for(const [name,code] of Object.entries(expected)){
    await assert.rejects(client.call(name),err=>{
      assert.ok(err instanceof MekoError)
      assert.equal(err.code,code)
      assert.doesNotMatch(String(err),/raw-private|fixture-credential/)
      return true
    })
  }
  assert.equal(seen.length,Object.keys(expected).length+2)
})

test('stalled response times out without duplicate writes',async t=>{
  const {url,seen}=await mock(t,({res})=>{
    res.writeHead(200,{'content-type':'text/event-stream'})
    res.write(': waiting\n\n')
  })
  const client=new MekoClient({url,apiKey,timeoutMs:300})
  await client.initialize()
  await assert.rejects(client.call('memory_add',{text:'once',conversation_id:'c'}),{code:'TIMEOUT'})
  assert.equal(seen.filter(x=>x.msg.method==='tools/call').length,1)
})

test('session loss does not retry a write and the next explicit request reconnects',async t=>{
  let first=true
  const {client,seen}=await mock(t,({res,reply})=>{
    if(first){ first=false; return res.writeHead(404).end() }
    reply({tools:[]})
  },{session:true})
  await assert.rejects(client.call('memory_add'),{code:'HTTP_404'})
  assert.deepEqual(await client.listTools(),[])
  assert.deepEqual(seen.map(x=>x.msg.method),['initialize','notifications/initialized','tools/call','initialize','notifications/initialized','tools/list'])
})

test('rejects repeated cursors and unknown protocol versions',async t=>{
  const {client}=await mock(t,({reply})=>reply({tools:[],nextCursor:'stuck'}))
  await assert.rejects(client.listTools(),{code:'CURSOR'})
  const bad=await mock(t,()=>{}, {handshake:{...hello,protocolVersion:'other'}})
  await assert.rejects(bad.client.initialize(),{code:'PROTOCOL'})
  assert.equal(bad.seen.length,1)
})

test('constructor never sends tokens to untrusted destinations',()=>{
  for(const url of ['https://not-meko.invalid/mcp','http://mcp.mekodata.ai/mcp','http://127.0.0.1.invalid/mcp',
    'http://127.0.0.1:7777/mcp?token=123','https://u:p@localhost/mcp','unix:/tmp/mcp','invalid']){
    assert.throws(()=>createMekoClient({url,apiKey}),{code:'URL'})
  }
  for(const url of [LOCAL_URL,CLOUD_URL,'http://[::1]:7777/mcp']){
    assert.doesNotThrow(()=>new MekoClient({url,apiKey}))
    assert.throws(()=>new MekoClient({url,apiKey:''}),{code:'AUTH'})
    assert.throws(()=>new MekoClient({url,apiKey,timeoutMs:0}),{code:'CONFIG'})
  }
})
