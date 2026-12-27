# Meko transport and evidence

[server/meko.cjs](../server/meko.cjs) is a dependency-free Node 24 MCP client for server-side use. Validate the transport with `node --test test/meko.test.cjs`. The tests use synthetic credentials and a loopback HTTP server. They do not demonstrate a live Meko run.

## Select the endpoint

| Deployment | Server environment | Authentication |
| --- | --- | --- |
| [Meko Cloud](https://docs.mekodata.ai/use-meko/api-keys/) | Default `https://mcp.mekodata.ai/mcp` | Set `MEKO_API_KEY` on the server. Use a dedicated account or datapack with only the necessary grants. |
| [Open source](https://docs.mekodata.ai/quick-start/) | Set `MEKO_MCP_URL=http://127.0.0.1:7777/mcp` or another loopback MCP URL | Set `MEKO_LOCAL_TOKEN` to the local client token. Run Node on the same host as Meko. |

The [local server](https://github.com/yugabyte/meko/blob/main/src/meko/docs/api.md) accepts bearer tokens from a loopback peer. Check `meko status` for a ready context engine. `meko agent connect` with no client name displays the URL and token for a custom client. Keep the token private. Local Meko supports Linux x64/arm64 and Apple Silicon on macOS 14+. Windows has no native build. For an entirely local run use a local datapack and leave cloud linking off.

The client sends a User-Agent and Bearer header, refuses redirects and never falls back to a cloud key for a local endpoint. Keep credentials, transport headers and upload tickets out of the browser, logs and exported reports. Never expose arbitrary tool selection to a web request.

## Client contract

```js
const { createMekoClient } = require('./server/meko.cjs')
const m = createMekoClient({ timeoutMs: 20000 })
async function discover() {
  const info = await m.initialize()
  const tools = await m.listTools()
  return { server: info.serverInfo, tools: tools.map(t => t.name) }
}
```

Initialization is lazy and shared across concurrent calls. `listTools()` returns the paginated array including each `inputSchema`. Check it before using optional fields or tools. `call(name, args)` and `callTool` decode Meko's text or structured JSON and reject in-band errors. `callRaw` preserves the MCP tool result, including any in-band error payload. No fields are injected. Omit the retired `scope` argument. The [transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) supports stateless JSON and streamed responses with optional session IDs. Requests and responses are limited to 8 MiB. A timeout covers response reading. After a disconnect, check write status before any retry. The client never retries a write or substitutes fixture data.

## Synthetic handoff example

The following illustrates real writes if invoked. Supply the UUID of a synthetic-only datapack and a stable run ID. A new session ID creates a fresh thread. Reusing one continues the thread. Each agent owns its conversation, and the shared datapack connects their work.

```js
async function handoff(datapack_id, run) {
  if (!datapack_id || !run) throw new Error('A datapack and run ID are required')
  async function thread(agent_id) {
    const actor = { datapack_id, agent_id }
    const { id } = await m.call('conversation_create', {
      ...actor, session_id: run + '-' + agent_id, title: 'Synthetic label review'
    })
    if (!id) throw new Error('No conversation ID received')
    return { ...actor, conversation_id: id }
  }
  const intake = await thread('intake')
  const review = await thread('review')
  const fact = 'Sample job L17. The buyer withdrew approval of artwork V3.'
  await m.call('conversation_add_message', {
    ...intake, input: 'Record the change for L17.', output: fact,
    seed: run + '-intake-01', metadata: JSON.stringify({ job: 'L17' })
  })
  const memory = await m.call('memory_add', { ...intake, text: fact })
  const recalled = await m.call('context_search', {
    ...review, query: 'Which artwork approval did the buyer withdraw for L17?',
    force_source: 'auto', limit: 3
  })
  const rules = await m.call('knowledgebase_search', {
    ...review, query: 'Approval required after a revision', limit: 3
  })
  return { memory, recalled, rules }
}
```

- `memory_add` stores an explicit fact verbatim and does not deduplicate retries. A message's `seed` deduplicates that turn only. Cloud may extract facts from messages asynchronously. Private memory is user-scoped across agent names. Use an approved knowledge document for policy shared across user accounts.
- `context_search` can query all sources or select `memory`, `knowledge_base` or `conversation`. Inspect individual source statuses and returned evidence. Missing or failed retrieval should trigger review. A similar match alone cannot establish the active job or revision.
- For searchable knowledge, upload a synthetic policy in the UI and confirm indexing before the demo. On a compatible local server, `knowledgebase_upload_file` accepts an absolute server-side `path` and the conversation fields. On Cloud, `knowledgebase_upload_document` takes `filename`, exact byte `size`, hex SHA-256 `content_hash`, first 3,072 bytes as `content_head_base64`, `conversation_id` and `datapack_id`. It only issues a short-lived ticket. Unless already uploaded, a separate uploader must POST the returned multipart fields followed by the file, without the MCP token. Check `knowledgebase_document_status` with `document_key` and the conversation fields. Use `artifact_put` with `filename`, `content_type`, `content_base64` and conversation fields to preserve a whole report.
- [Decision traces](https://docs.mekodata.ai/concepts/traces/) record service operations. Correlate them with the application's run, agent, conversation and message IDs. Capture successful retrievals, evidence IDs, concise policy reasons, tool outcomes and actual timing. Only report measured token counts. Distinguish a local application replay from Meko's portal trace. Exclude credentials and raw private data.

Sources for the payloads include the [Cloud MCP reference](https://docs.mekodata.ai/reference/mcp-server/), [official Strands sample](https://github.com/YugabyteDB-Samples/meko-agent-strands-sample), and local [conversation](https://github.com/yugabyte/meko/blob/main/src/meko/internal/mcp/conversations.go), [memory](https://github.com/yugabyte/meko/blob/main/src/meko/internal/mcp/memories.go), [search](https://github.com/yugabyte/meko/blob/main/src/meko/internal/mcp/search.go) and [knowledge](https://github.com/yugabyte/meko/blob/main/src/meko/internal/mcp/knowledge.go) definitions.
