# LabelRelay synthetic ticket set

All 36 tickets describe **invented** thermal label printers, software controls, shops and support outcomes. LR-T4, LR-M2 and LR-W4 are fictional models in this exercise. No customer logs, names, addresses, order details or printer telemetry appear here. No person tested these steps on a physical printer. The first-ticket advice represents an approval in the fictional scenario only.

## Evaluation design

Nine groups contain four cases apiece. Each group begins with a resolved case. Its two later queries describe the same applicable conditions in fresh wording, once in the original language and once in the other language. One contrast has a superficially similar complaint but a condition that requires human review. The 36 entries include 19 English and 17 Chinese tickets. Across the 27 later queries, 18 have a suitable precedent and nine require escalation. These are target labels, not measurements.

| Offline group | Condition to verify before reusing advice | Why the near match needs a person |
|---|---|---|
| gap_profile | Unmarked liner, 3 mm gaps, black-mark profile | Real registration bars are present |
| page_scaling | Full-page artwork and matching stock, 75% scaling | The source already has wide margins |
| horizontal_offset | Centered preview, constant +4 mm shift and matching offset setting | The shift grows with every print |
| copy_count | One job requesting two copies | Two distinct jobs each request one |
| bluetooth_owner | The connected tablet is idle and both queues are empty | A transfer is still active |
| draft_density | The built-in black patch is crisp, but app output is faint in draft mode | The printer's own black patch also fails |
| glyph_rendering | Device font, good preview, Image mode available, LR-M2 firmware 1.8.3 | The older firmware falls outside the approved scope |
| paused_queue | Only one dummy job waits behind a paused queue | A real shipment has an unresolved status |
| page_height | The stock matches a single-page 100 × 150 mm PDF, but the preset is square | The square preset matches the physical stock |

## Keep evaluation data separate

Pass only the following fields of the incoming ticket into a model, retrieval query, embedding, prompt or tool payload. Use the opaque ID separately for trace correlation if needed.

```js
const input = ({ lang, model, firmware, symptom, facts }) =>
  ({ lang, model, firmware, symptom, facts: [...facts] });
```

- **Never send family, phase or why to the agent.** Keep those keys, the contrast explanations, this table, dataset position and future tickets in the offline evaluator. They must not influence retrieval or routing.
- Keep the incoming resolution hidden too. Only after the simulated approval event may the memory writer store a first case's visible facts and approved advice. A memory entry may retain an opaque source ID for citations. Later rows have no approved resolution.
- Seed the nine prior approvals before querying the remaining 27 cases. Shuffle the query order if desired. Use the same candidate cases and evidence in any memory-on and memory-off comparison. Keep the evaluator's expected outcome hidden until after prediction.
- Count an applicable recommendation only when it names the right precedent and respects model, firmware and factual boundaries. A contrast should prompt a human handoff without applying the stored fix. A missing check in a new real-world ticket would call for clarification, not an assumed match.

The dataset is intentionally small and balanced by problem type. It can test retrieval behavior and expose overconfident reuse. It cannot establish production accuracy, user satisfaction, financial savings, multilingual coverage beyond these examples or real printer compatibility.
