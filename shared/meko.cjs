'use strict'

// Node 24. Only the server owns credentials. One client per access boundary.
const CLOUD_URL = 'https://mcp.mekodata.ai/mcp'
const LOCAL_URL = 'http://127.0.0.1:7777/mcp'
const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26']
const MAX_BYTES = 8 * 1024 * 1024

class MekoError extends Error {
  constructor(code, message, status) {
    super(message)
    this.name = 'MekoError'
    this.code = code
    if (status) this.status = status
  }
}

function endpoint(value) {
  let url
  try { url = new URL(value) } catch { throw new MekoError('URL', 'Invalid Meko MCP URL') }
  const local = ['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname)
  if (url.username || url.password || url.search || url.hash ||
      (!local && url.href !== CLOUD_URL) ||
      !['http:', 'https:'].includes(url.protocol)) {
    throw new MekoError('URL', 'Use Meko Cloud or an HTTP(S) loopback MCP endpoint')
  }
  if (local && url.pathname === '/') url.pathname = '/mcp'
  return { local, url: url.href }
}

const isObject = x => x !== null && typeof x === 'object' && !Array.isArray(x)
function decode(s) {
  try { return JSON.parse(s) } catch { throw new MekoError('PROTOCOL', 'Invalid JSON response from MCP') }
}
function rpc(json, id, sse) {
  if (!isObject(json) || json.jsonrpc !== '2.0') throw new MekoError('PROTOCOL', 'Invalid JSON-RPC envelope')
  // A stream can carry progress notifications before the requested response.
  if (sse && typeof json.method === 'string' && json.id === undefined) return
  if (json.id !== id) throw new MekoError('ID', 'Mismatched MCP response ID')
  if (json.error) {
    const n = Number.isSafeInteger(json.error.code) ? json.error.code : 'ERROR'
    throw new MekoError('RPC_' + n, 'Meko rejected the RPC request (' + n + ')')
  }
  if (!isObject(json.result)) throw new MekoError('PROTOCOL', 'Missing MCP result')
  return json.result
}

async function readReply(response, id) {
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  const sse = type === 'text/event-stream'
  if (!response.body || (!sse && type !== 'application/json')) {
    await response.body?.cancel()
    throw new MekoError('PROTOCOL', 'Expected an MCP JSON or event-stream response')
  }
  const decoder = new TextDecoder()
  let buffer = '', size = 0, fields = []
  function feed(line) {
    if (line.startsWith('data:')) fields.push(line.slice(5).replace(/^ /, ''))
    if (line || !fields.length) return
    const data = fields.join('\n').trim()
    fields = []
    if (data) return rpc(decode(data), id, true)
  }
  // Returning from async iteration cancels a still-open event stream.
  for await (const chunk of response.body) {
    size += chunk.byteLength
    if (size > MAX_BYTES) throw new MekoError('SIZE', 'MCP response exceeds 8 MiB')
    buffer += decoder.decode(chunk, { stream: true })
    if (!sse) continue
    let end
    while ((end = buffer.indexOf('\n')) >= 0) {
      const result = feed(buffer.slice(0, end).replace(/\r$/, ''))
      if (result) return result
      buffer = buffer.slice(end + 1)
    }
  }
  buffer += decoder.decode()
  if (!sse) return rpc(decode(buffer), id, false)
  const last = feed(buffer.replace(/\r$/, '')) || feed('')
  if (last) return last
  throw new MekoError('INCOMPLETE', 'MCP stream closed without the requested response')
}

function unwrap(result) {
  let data = result.structuredContent
  // Meko also returns JSON encoded in structuredContent.result and content[0].text.
  if (isObject(data) && typeof data.result === 'string' && Object.keys(data).length === 1) data = data.result
  if (data == null && Array.isArray(result.content)) {
    data = result.content.filter(x => x.type === 'text').map(x => x.text).join('\n')
  }
  if (typeof data === 'string') {
    const text = data.trim()
    if (/^Error\s*:/i.test(text)) throw new MekoError('TOOL', 'Meko reported a tool error')
    if (/^[\[{]/.test(text)) data = decode(text)
  }
  if (isObject(data) && (data.error || (data.detail && !data.results && !data.status))) {
    // Never put server text, user content or application secrets into exceptions.
    const code = typeof data.error === 'string' ? data.error : data.error?.code
    const safe = /^[a-z][a-z_]{1,60}$/i.test(code || '') && !/^mko_/i.test(code) ? code : 'TOOL'
    throw new MekoError(safe, 'Meko tool failed (' + safe + ')')
  }
  if (data == null) throw new MekoError('PROTOCOL', 'Missing Meko tool content')
  return data
}

class MekoClient {
  #url
  #token
  #timeout
  #pending
  #version
  #session
  #next = 1

  constructor({ url = process.env.MEKO_MCP_URL || CLOUD_URL, apiKey, timeoutMs = 20000 } = {}) {
    const target = endpoint(url)
    const key = apiKey ?? (target.local ? process.env.MEKO_LOCAL_TOKEN : process.env.MEKO_API_KEY)
    if (typeof key !== 'string' || !/^[!-~]+$/.test(key.trim())) {
      throw new MekoError('AUTH', 'Set ' + (target.local ? 'MEKO_LOCAL_TOKEN' : 'MEKO_API_KEY') + ' on the server')
    }
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 120000) {
      throw new MekoError('CONFIG', 'Set timeoutMs between 1 and 120000')
    }
    this.#url = target.url
    this.#token = key.trim()
    this.#timeout = timeoutMs
  }

  async #post(method, params, notify = false) {
    const id = notify ? undefined : this.#next++
    const headers = {
      'User-Agent': 'LabelRelay/1.0 (Node MCP client)',
      Authorization: 'Bearer ' + this.#token,
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json'
    }
    if (this.#version) headers['MCP-Protocol-Version'] = this.#version
    if (this.#session) headers['Mcp-Session-Id'] = this.#session
    const signal = AbortSignal.timeout(this.#timeout)
    try {
      const body = JSON.stringify({ jsonrpc: '2.0', id, method, params })
      if (Buffer.byteLength(body) > MAX_BYTES) throw new MekoError('SIZE', 'MCP request exceeds 8 MiB')
      const res = await fetch(this.#url, { headers, method: 'POST', redirect: 'manual', body, signal })
      if (!res.ok) {
        await res.body?.cancel()
        if (res.status === 404 && this.#session) this.#reset()
        throw new MekoError('HTTP_' + res.status, 'Meko HTTP ' + res.status, res.status)
      }
      if (notify) { await res.body?.cancel(); return }
      if (method === 'initialize') this.#session = res.headers.get('Mcp-Session-Id')
      return await readReply(res, id)
    } catch (err) {
      if (err instanceof MekoError) throw err
      if (signal.aborted) throw new MekoError('TIMEOUT', 'Meko timed out. Verify write state before retrying.')
      throw new MekoError('TRANSPORT', 'Meko transport failed. Verify endpoint and write state.')
    }
  }

  #reset() {
    this.#pending = this.#version = this.#session = undefined
  }

  async #handshake() {
    const info = await this.#post('initialize', {
      protocolVersion: PROTOCOLS[0],
      capabilities: {},
      clientInfo: { name: 'labelrelay', version: '1.0.0' }
    })
    if (!PROTOCOLS.includes(info.protocolVersion) || !info.capabilities?.tools) {
      throw new MekoError('PROTOCOL', 'Meko must support MCP tools over Streamable HTTP')
    }
    this.#version = info.protocolVersion
    await this.#post('notifications/initialized', {}, true)
    return info
  }

  initialize() {
    return this.#pending ??= this.#handshake().catch(err => { this.#reset(); throw err })
  }

  async listTools() {
    await this.initialize()
    const all = [], seen = new Set()
    let cursor
    do {
      const reply = await this.#post('tools/list', cursor ? { cursor } : {})
      if (!Array.isArray(reply.tools)) throw new MekoError('PROTOCOL', 'Missing tool list')
      all.push(...reply.tools)
      cursor = reply.nextCursor
      if (cursor && (typeof cursor !== 'string' || seen.has(cursor) || seen.size >= 31)) {
        throw new MekoError('CURSOR', 'Invalid MCP tool pagination')
      }
      seen.add(cursor)
    } while (cursor)
    return all
  }

  async callRaw(name, args = {}) {
    if (!/^[a-z][a-z0-9_]*$/i.test(name) || typeof name !== 'string' || !isObject(args)) {
      throw new MekoError('ARGS', 'Expected a Meko tool name and an arguments object')
    }
    await this.initialize()
    const result = await this.#post('tools/call', { name, arguments: args })
    if (result.isError) throw new MekoError('TOOL', 'Meko returned a failed tool result')
    return result
  }

  async call(name, args) { return unwrap(await this.callRaw(name, args)) }
  callTool(name, args) { return this.call(name, args) }
}

module.exports = { MekoClient, MekoError, createMekoClient: opts => new MekoClient(opts), CLOUD_URL, LOCAL_URL }
