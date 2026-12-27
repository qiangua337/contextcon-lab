# CueKeeper

[Open the rehearsal desk](https://qiangua337.github.io/contextcon-lab/cuekeeper/) · ContextCon 02

An event support agent searches for a caption remedy before asking a human operator to repeat a diagnosis. The 32 authored tickets concern a fictional stage. Nothing drives a live broadcast.

## Try the local handoff

1. Open index.html. The caption track trails the voice marker by 1.2 seconds. The rehearsal is a silent illustration with a draggable clock.
2. Review the proposed fix. Keep it private to see a repeat stay open. Return to First call and approve the proposal in the simulated workflow.
3. The relief shift can now retrieve a matching approval. Select Preview fix. Test near miss to see why a changing delay requires a person.

The browser simulates retrieval with an in-memory lexical search. Reset desk clears the browser's rehearsal approvals. The separate replay panel identifies whether its data came from Meko or a local fixture. These are different paths.

## What the study measures

The knowledge editor stores eight synthetic troubleshooting guides using the adapter. An opening shift receives eight new incidents. Its search must precede operator review. A scripted operator contributes advice and a durable approval. Another role searches the shared context for sixteen reworded repeat tickets and eight contrasting cases. Only the visible report enters the query. The policy checks setting, channel, observation, applicable guide and explicit approval. Missing or conflicting evidence stops reuse. This assumes the upstream adapter only admits authorized guide and approval writers. It cannot authenticate an operator from text.

The benchmark reports per-group means. A step is one adapter call. Each first ticket gets a search and message plus a simulated operator exchange and save. A repeat gets a search and decision record. An unresolved contrast counts as correct only if it declines reuse. A missing result on a repeat is a failure rather than an implied resolution. Guide seeding is outside per-ticket measurements. Elapsed milliseconds include adapter requests and local computation, excluding human response time. No inference billing is estimated.

Lexical tokens are maximal Unicode letter/number runs or single punctuation/symbol characters. The tokenizer counts the query, every retrieved text body, both sides of conversation records and the approved save payload. Transport fields and SDK overhead are excluded. A catalog that grows can increase token volume. Compare time and token volume alongside successful reuse, not independently.

## Reproduce

Use Node.js 24 and run node --test test/*.test.cjs from here. At the portfolio root, node shared/run.cjs cuekeeper --fixture replays the local lexical adapter. Follow the parent repository instructions for a separate Meko run. This hand-coded agent and synthetic operator are an experiment, not field validation.
