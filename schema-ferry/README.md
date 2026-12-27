# Schema Ferry

[Review a migration](https://qiangua337.github.io/contextcon-lab/schema-ferry/) · ContextCon 01

A release engineer can see whether a shared API decision reaches both sides of a change. The examples, contracts and payloads are synthetic. No credentials or live customer requests are involved.

## Try it

Open index.html. Choose No memory to pair a v2 server with last release's consumer. Inspect the mismatched list key. Restore Shared decision, then disable review to see why passing tests alone cannot approve a merge. Under Shared decision, merge locally and download the CommonJS module. Its public functions are send(rows, token), decode(payload) and follow(token).

## Architecture and limits

The service author compiles the serializer from a proposed release and records old and accepted decisions. A second deterministic coding agent emits a JSDoc-typed client only after retrieving its contract. A release reviewer queries the same workspace separately and checks agreement. Values must match the scoped release manifest before they can enter a generated file. The manifest is a trust anchor, not a replacement for successful retrieval. Retrieved code is never executed.

Each of three migrations gets four behavioral probes. The baseline uses the last shipped client against the new response. The comparison changes the client field bindings after retrieval. A successful run also executes the emitted CommonJS bundle on those same samples. The local merge only combines generated code in memory. No upstream pull request is opened.

The browser playground is an offline simulation. A separate study panel labels the recorded backend mode and exposes retrieved keys. These code generators and reviewer are custom deterministic agents. The demo does not claim to have run proprietary IDE assistants. To test another client, connect it to the project datapack via Meko and ask it to retrieve the v2 migration decision before implementing the same payload contract.

## Reproduce

Use Node.js 24. Run node --test test/*.test.cjs here. From the parent portfolio run node shared/run.cjs schema-ferry --fixture to exercise the common adapter locally. The run(m) export in study.cjs uses only its supplied context connection. See the parent runner for Meko setup. Tests with a missing client or missing reviewer demonstrate how retrieval affects the decision. Synthetic failures do not measure production regressions avoided.
