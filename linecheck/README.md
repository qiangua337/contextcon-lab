# LineCheck · Release copy review

Open L1. A French push message uses an obsolete product term and references build 4.2. Choose **Try approved copy** to see the preferred phrase and build 4.3 clear all checks. Restore the original, then inspect L3 for a German message whose only problem is length. The twelve-line ledger and exported JSON preserve the recorded results.

## Who needs what?

The localization team saves one approved language card per market in Meko. A producer queries candidates and re-ranks by exact market and build. A matching build in a different country cannot replace the requested market. The language reviewer receives the required and retired phrases. The release reviewer compares versions. The channel reviewer checks Unicode code-point count against the relevant length limit. The copy lead receives only the three findings and assembles the final decision. The full-context arm forwards all market records and earlier findings at each turn. No unique record means UNVERIFIED.

Quality compares the entire set of flagged rules in a fixed order with a hand-written label for each of twelve messages. This checks an internal publishing convention. A fluent translation or a suitable commercial release still requires a human reviewer.

| Captured run | Role tokens | Tokens/line | Mean ms/line | Model fees | Exact rule sets |
|---|---:|---:|---:|---:|---:|
| Full handoff | 24,452 | 2,037.7 | 0.499 | $0 | 12/12 |
| Meko + selected fields | 1,463 | 121.9 | 12.685 | $0 | 12/12 |

The recorded role payload fell 94.0% while latency increased. Search queries and candidate text add 5,172 WordPieces and the original records add 423. Including those texts brings the routed total to 7,058 units. The four initial writes took 194.444 ms together in this replay.

## Measurement boundary

The role counter runs the same task twice. It serializes each role's input, executes on the decoded input, serializes the result and measures both strings with BERT uncased WordPiece. The meter uses a Latin-script subset of BasicTokenizer, including accent stripping and punctuation splitting, then greedy subword segmentation without special tokens. No API calls to a language model are involved. The reported costs cover model fees only. They exclude hardware and hosting. Timings capture computation, metering and any in-task retrieval. Initial indexing and final conversation logging are outside the timed window. Run order alternates by case to reduce order effects.

The full-context baseline is an intentionally simple handoff. An optimized in-process index could also reduce the traffic. The measured gain belongs to the complete routing policy. The four synthetic records are small enough to keep locally. In a preliminary Meko replay, truncating to two candidates dropped the requested record on all twelve jobs. The final run asks for up to four and filters by exact record identity, rejecting unknown content or tied matches. Role context excludes search-service payloads. The extra text counts below expose the trade-off. They exclude transport headers, retrieval metadata, embeddings and audit writes. These are controlled examples with known expected answers. Larger catalogues need separate recall and timing tests.

## Reproduce

Open index.html directly. The source label distinguishes a recorded Meko study from the bundled lexical fixture. A local interaction does not change the recorded benchmark. From the portfolio root with Node 24, run the commands below. The fixture requires no network. For a real service replay, use the repository's isolated Meko setup and omit the fixture flag. The runner stores the results separately from the published UI. Its recorded role messages include the local token count.

```sh
node --test linecheck/test/bench.test.cjs
node shared/run.cjs linecheck --fixture
```

The packaged vocabulary in test/vocab.txt comes from [Google's BERT base uncased](https://huggingface.co/google-bert/bert-base-uncased/blob/main/vocab.txt), distributed under [Apache 2.0](test/Apache-2.0.txt). The text meter verifies the 30,522-entry file by digest before each run. No trained BERT classifier is used.
