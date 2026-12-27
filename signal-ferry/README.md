# Signal Ferry

**Which warning changed the decision?** [Open the replay](https://qiangua337.github.io/contextcon-lab/signal-ferry/) · ContextCon 03, defensive simulation

## Try one handoff

1. Open Quay. Read the observation at step one, then check how the reset reviewer uses it at step three.
2. Remove the first observation. Compare the decision trail with the recorded review, then reset the case.
3. Inspect Orchid, a false alarm. Open Moss to see why a quiet case stays in observation.

## How it works

Four channel agents work through six observations in order for each of 16 synthetic cases. A specialist stores three confirmed precedents. A reviewing agent uses `context_search` to recover those precedents, then each channel can recall prior warning keys in its own case before recording a new warning. Routine observations and held-out outcomes stay out of memory. Only keys recovered from previous steps can support a pair. The reviewer can also refer an urgent local observation directly. Search failure cannot be repaired by looking up an expected answer.

The seventh step reveals a constructed incident or benign control. The 112-event study compares shared and isolated channels using the same stream. The isolated path uses each team's own observations. Early detection counts the first referral before a planted incident. Lead is seven minus that referral's step, averaged only over detected incidents. False alarms count benign cases referred. The top scorecard stays fixed during an individual counterfactual.

The uploaded run is a small constructed stress test, with no prediction about real detection performance. Removing evidence replays the saved retrieval graph locally. It does not repeat the remote searches or create an account action.

## Reproduce

Open `index.html` locally. The page identifies a recorded Meko study or an illustrative offline replay. The evidence log lists application roles, timing and returned keys. Export study JSON preserves the original run. Experiments on the page never call a live service.

From the repository root with Node 24, run the tests and the offline fixture.

```sh
node --test signal-ferry/test/study.test.cjs
node shared/run.cjs signal-ferry --fixture
```

The fixture tests the agent workflow using an in-memory retrieval substitute. For a live benchmark, configure a dedicated Meko workspace following the repository guide and run `node shared/run.cjs signal-ferry`. This saves synthetic evidence and conversations. The application separates scopes by the keys and memory IDs returned by the shared adapter. Those scopes do not enforce service-level tenancy. The agents use deterministic policies and tool calls. There is no model-generated customer text or production decision.
