# Switchyard

[Open the analyst sandbox](https://qiangua337.github.io/contextcon-lab/switchyard/) · ContextCon 03, defensive simulation

## A three-case walkthrough

- **Piper / A71** has a local concern. Inspect the independent source under Investigate peers, then select Isolated to remove the corroboration.
- **Piper / A74** stays under observation even when related cases are reviewed. The group link alone has no authority.
- **Umber / C80** tests the cost of an unnecessary review. Compare the queue at two, three and four required channels.

## Experiment

Six fictional groups contain four cases each. Each case has seven synthetic channel observations followed by a sealed label, for 192 events. The first observations are simultaneous within each group. Four specialists save only warning summaries. The correlator retrieves a confirmed precedent in one Meko scope and looks up group warnings in another. Only returned keys from different source channels and the same group can count. It checks those peers at step four or five. An elevated local warning reaches a reviewer at step one even without sharing.

Switching to isolated mode removes peer evidence but preserves local rules and labels. The threshold control reruns the decision logic over saved hits. Lead equals eight minus the first review step, averaged among detections. A referral on a benign case counts as a false alarm. The Meko run can miss a relevant warning. The interface retains such failures.

Groups and flags are invented for this demonstration. No identification, customer profiling or real account action is performed.

## Scoring correction

We recomputed both mean leads using the saved observations from run `52108453734`. The earlier scorer subtracted the first referral step from seven, the final observation. The outcome arrives at step eight, so a step-four referral gives four steps of lead. Corrected means are **5.3 steps across 10 shared detections** and **7 steps across 5 isolated detections**. The isolated path catches only the elevated cases, all at step one. All 30 service events, retrieval results, case labels, detection counts and false alarms are unchanged. No service calls were repeated.

## Reproduce

Open `index.html` locally. The page identifies a recorded Meko study or an illustrative offline replay. The evidence log lists application roles, timing and returned keys. Export study JSON preserves the original run. Experiments on the page never call a live service.

From the repository root with Node 24, run the tests and the offline fixture.

```sh
node --test switchyard/test/study.test.cjs
node shared/run.cjs switchyard --fixture
```

The fixture tests the agent workflow using an in-memory retrieval substitute. For a live benchmark, configure a dedicated Meko workspace following the repository guide and run `node shared/run.cjs switchyard`. This saves synthetic evidence and conversations. The application separates scopes by the keys and memory IDs returned by the shared adapter. Those scopes do not enforce service-level tenancy. The agents use deterministic policies and tool calls. There is no model-generated customer text or production decision.
