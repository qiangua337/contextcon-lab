# Calltime

A freelance audio editor wants to cover course fees by a deadline while preserving evenings for family care. Calendar and budget agents carry the goal through three sessions. A new care obligation then a partial grant change the feasible gig combinations. Inspect the hours, protected days, shortfalls and trade-offs of an exact schedule search.

[Open the interactive demo](https://qiangua337.github.io/contextcon-lab/calltime/) · [Replay evidence](study.js)

## Try the decision

The deterministic scheduler enumerates 512 subsets of nine possible jobs. It first minimizes the gap, then hours, then maximizes fees. An editor with $180 saved can cover the initial $740 target in 11 hours. Protecting two additional care days creates a $35 gap even with 12 hours. A $170 grant reduces the work needed to 9 hours. All sessions protect Sunday and prevent two jobs on the same day.

The static display uses a recorded MCP run plus local, interactive simulations. All data are invented. The examples are deterministic and do not estimate real customer outcomes.

## Reproduce

From the repository or extracted bundle root, open `calltime/index.html` or serve it with `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/calltime/ . To execute the regression tests on Node 24, then rerun the Meko study from a clean Ubuntu x64 machine with curl, tar and SHA256 utilities:

```sh
node --test calltime/test/*.test.cjs
bash shared/linux.sh node shared/run.cjs calltime
```

The script verifies the official Meko download, starts a fresh loopback-only instance, runs the selected study, and stops the server. Results go to results/calltime.json. To avoid publishing credentials, the service token exists only in the local process environment. Regenerated identifiers and times will vary. Use node shared/run.cjs calltime --fixture for a development-only lexical test double. This mode cannot prove retrieval quality.
