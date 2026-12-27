# Spare Season

[Open the workbench planner](https://qiangua337.github.io/contextcon-lab/spare-season/) · ContextCon 04

Still Outside runs three gear repair clinics with a shared weekly limit. Start at 15 slots. Turn off last clinic’s feedback to compare with an equal split. Choose Standby, change capacity, then select Pack zips to see how the draft, channel and recipient counts change.

## From completed clinic to next round

The embedded generator builds 72 fictional profiles with past service type, permission, preferred channel and recent-contact flags. Four of 24 people per segment lack consent. Three more are withheld because they were contacted recently. Only aggregate summaries enter the campaign.

An outreach agent retrieves the segment summary from Meko. A writing agent retrieves the matching clinic brief and brand guidance. Either missing record pauses the segment. The writer prepares a first-wave invitation. Ten synthetic invitations per clinic yield nine, four and two invented requests. Analytics records these outcomes. A scheduler retrieves them before preparing a second wave of offers and cancellation-list drafts.

Each eligible clinic receives one slot first. The planner then assigns each remaining slot to the largest shortfall against its demand-weighted share. Ties follow clinic order. A segment without feedback gets a neutral weight of 0.5. No clinic can issue more offers than eligible recipients. Changing the slider runs the same calculation locally on recorded evidence.

No actual seats are booked. No message is sent. Past responses are controlled examples, not estimates of future demand.

## Reproduce

Open `index.html` locally. The page identifies a recorded Meko study or an illustrative offline replay. The evidence log lists application roles, timing and returned keys. Export study JSON preserves the original run. Experiments on the page never call a live service.

From the repository root with Node 24, run the tests and the offline fixture.

```sh
node --test spare-season/test/study.test.cjs
node shared/run.cjs spare-season --fixture
```

The fixture tests the agent workflow using an in-memory retrieval substitute. For a live benchmark, configure a dedicated Meko workspace following the repository guide and run `node shared/run.cjs spare-season`. This saves synthetic evidence and conversations. The application separates scopes by the keys and memory IDs returned by the shared adapter. Those scopes do not enforce service-level tenancy. The agents use deterministic policies and tool calls. There is no model-generated customer text or production decision.
