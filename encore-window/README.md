# Encore Window

[Open the campaign rehearsal](https://qiangua337.github.io/contextcon-lab/encore-window/) · ContextCon 04

Parade Theatre wants three different audiences to hear about three shows. Use the tabs to compare a first visit, a return visit and group planning. On Curious Locals, raise the required lead to six clicks. Both drafts return for review. Switch off learning to compare with a planner that never saw the first wave.

## From audience to invitation

- The local generator creates 108 fictional profiles across three segments. Each segment contains 36 records, including four opted out. Channel preference, past visits and interaction history stay local. The planner retrieves consent and prior-click totals from Meko.
- A producer publishes the show details and brand rules. The writer must recover the approved kit. Missing consent summaries or missing show information halt the campaign. The two opening lines are authored variants combined with the ticket price, show time and a single invitation.
- In wave one each version has 16 simulated recipients. Analytics writes the constructed click counts to a learning scope. The editor retrieves the matching result and applies a minimum raw click lead, initially two. An inconclusive or missing result retains both options.
- Wave two presents the selected invitation and intended channel. Download drafts to inspect the proposed text. No send tool is connected.

The working assumptions are intentionally small. The margin is an editorial planning rule. This experiment does not measure statistical significance, ticket purchases or real customer response. The click counts are fixed synthetic inputs.

## Reproduce

Open `index.html` locally. The page identifies a recorded Meko study or an illustrative offline replay. The evidence log lists application roles, timing and returned keys. Export study JSON preserves the original run. Experiments on the page never call a live service.

From the repository root with Node 24, run the tests and the offline fixture.

```sh
node --test encore-window/test/study.test.cjs
node shared/run.cjs encore-window --fixture
```

The fixture tests the agent workflow using an in-memory retrieval substitute. For a live benchmark, configure a dedicated Meko workspace following the repository guide and run `node shared/run.cjs encore-window`. This saves synthetic evidence and conversations. The application separates scopes by the keys and memory IDs returned by the shared adapter. Those scopes do not enforce service-level tenancy. The agents use deterministic policies and tool calls. There is no model-generated customer text or production decision.
