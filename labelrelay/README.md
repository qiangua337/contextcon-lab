# LabelRelay

Two shops report the same symptom. A printer advances two labels at once. One roll has gaps, while the other uses black marks. A specialist captures an approved fix in Meko. A second agent in a fresh conversation checks model, firmware and physical evidence before reuse. Thirty-six synthetic cases test both useful recall and misleading similarity.

[Open the interactive demo](https://qiangua337.github.io/contextcon-lab/labelrelay/) · [Replay evidence](study.js)

## Try the decision

The initial top-five search found the correct fix on 10 of 18 repeats. The second run requested up to 12 results. All nine seeds fit, and local bilingual checks reranked only returned records with the exact identity and content of the original Meko write. All 18 repeats retrieved a compatible precedent. All nine counterexamples escalated. Average repeat latency increased from 81.87 to 398.75 ms on separate workers. There is no demonstrated speedup. An optional after-the-fact Qwen2 0.5B run tags each support conversation. Its token counts cover the subject prompt and response only. First encounters receive nine KB cards, while repeated cases use the check result. The tiny model sometimes emits generic subjects and cannot authorize repairs. Human wait time is excluded. See data/README.md for the evaluation boundary.

The static display uses a recorded MCP run plus local, interactive simulations. All data are invented. The examples are deterministic and do not estimate real customer outcomes.

## Reproduce

From the repository or extracted bundle root, open `labelrelay/index.html` or serve it with `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/labelrelay/ . To execute the regression tests on Node 24, then rerun the Meko study from a clean Ubuntu x64 machine with curl, tar and SHA256 utilities:

```sh
node --test labelrelay/test/*.test.cjs
bash shared/linux.sh node labelrelay/run.cjs
```

The script verifies the official Meko download, starts a fresh loopback-only instance, runs the selected study, and stops the server. Results go to results/labelrelay.json. To avoid publishing credentials, the service token exists only in the local process environment. Regenerated identifiers and times will vary. For the optional subject-generation pass, launch Ollama locally with qwen2:0.5b and run node labelrelay/draft.cjs results/labelrelay.json. This creates labelrelay/evidence.json. The static report also includes the archived first pass for comparison.
