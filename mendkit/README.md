# MendKit · A smaller handoff for the parts counter

Choose J401. Two Cedar pulls with holes 96 mm apart point to bin A3. Change the measurement to 128 and click **Test fit**. The desk now asks for another measurement. Compare J407 to see what happens when the dimensions match but the stock falls short. **This job** isolates the original case's message counts. **Job data** exports the paired results.

## Who needs what?

The catalogue writer stores four model records in Meko. The fit desk searches and re-ranks by exact model and measurement. Model identity is mandatory. A wrong measurement must produce a remeasurement ticket. The stock desk receives only the fit result. Dispatch combines the request and the stock decision into a pick, shortage or measurement ticket. An unverified lookup produces UNKNOWN. The full-context path forwards the entire catalogue and prior role outputs. Stock never changes between independent jobs.

Quality requires an exact hand-labelled ticket match, including the item, bin and count where applicable. No record was written to a real warehouse. The schematic illustrations are illustrative, not manufacturing drawings.

| Captured run | Role tokens | Tokens/job | Mean ms/job | Model fees | Exact tickets |
|---|---:|---:|---:|---:|---:|
| Full handoff | 17,026 | 1,418.8 | 0.241 | $0 | 12/12 |
| Meko + routed handoff | 3,092 | 257.7 | 10.971 | $0 | 12/12 |

Meko retrieval added latency. The 81.8% reduction concerns role messages. Counting all returned card text and queries adds 4,644 WordPieces, plus 380 for the initial stock cards. With those texts included, the routed total is 8,116 units. The four writes took 142.751 ms together in this replay.

## Measurement boundary

The role counter runs the same task twice. It serializes each role's input, executes on the decoded input, serializes the result and measures both strings with BERT uncased WordPiece. The meter uses a Latin-script subset of BasicTokenizer, including accent stripping and punctuation splitting, then greedy subword segmentation without special tokens. No API calls to a language model are involved. The reported costs cover model fees only. They exclude hardware and hosting. Timings capture computation, metering and any in-task retrieval. Initial indexing and final conversation logging are outside the timed window. Run order alternates by case to reduce order effects.

The full-context baseline is an intentionally simple handoff. An optimized in-process index could also reduce the traffic. The measured gain belongs to the complete routing policy. The four synthetic records are small enough to keep locally. In a preliminary Meko replay, truncating to two candidates dropped the requested record on all twelve jobs. The final run asks for up to four and filters by exact record identity, rejecting unknown content or tied matches. Role context excludes search-service payloads. The extra text counts below expose the trade-off. They exclude transport headers, retrieval metadata, embeddings and audit writes. These are controlled examples with known expected answers. Larger catalogues need separate recall and timing tests.

## Reproduce

Open index.html directly. The source label distinguishes a recorded Meko study from the bundled lexical fixture. A local interaction does not change the recorded benchmark. From the portfolio root with Node 24, run the commands below. The fixture requires no network. For a real service replay, use the repository's isolated Meko setup and omit the fixture flag. The runner stores the results separately from the published UI. Its recorded role messages include the local token count.

```sh
node --test mendkit/test/bench.test.cjs
node shared/run.cjs mendkit --fixture
```

The packaged vocabulary in test/vocab.txt comes from [Google's BERT base uncased](https://huggingface.co/google-bert/bert-base-uncased/blob/main/vocab.txt), distributed under [Apache 2.0](test/Apache-2.0.txt). The text meter verifies the 30,522-entry file by digest before each run. No trained BERT classifier is used.
