# Tidebook

A small screen-print studio needs a replacement cutter. Tidebook combines payment dates, rent, payroll and a protected operating floor. Three planning sessions show how a delayed invoice and a new deposit move the first safe purchase date. Change the payment lag or minimum reserve and inspect every daily balance.

[Open the interactive demo](https://qiangua337.github.io/contextcon-lab/tidebook/) · [Replay evidence](study.js)

## Try the decision

With the same $1,970 pre-purchase month end, a $750 cutter can be bought on April 11 in the original scenario. Delaying the client payment by eleven days takes the low balance to $530 before any purchase. A $500 advance against the final $900 receipt brings the purchase back into scope on April 21. The check scans every day, allowing same-day settlement. It counts no fees, interest or uncertainty beyond the controls.

The static display uses a recorded MCP run plus local, interactive simulations. All data are invented. The examples are deterministic and do not estimate real customer outcomes.

## Reproduce

From the repository or extracted bundle root, open `tidebook/index.html` or serve it with `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/tidebook/ . To execute the regression tests on Node 24, then rerun the Meko study from a clean Ubuntu x64 machine with curl, tar and SHA256 utilities:

```sh
node --test tidebook/test/*.test.cjs
bash shared/linux.sh node shared/run.cjs tidebook
```

The script verifies the official Meko download, starts a fresh loopback-only instance, runs the selected study, and stops the server. Results go to results/tidebook.json. To avoid publishing credentials, the service token exists only in the local process environment. Regenerated identifiers and times will vary. Use node shared/run.cjs tidebook --fixture for a development-only lexical test double. This mode cannot prove retrieval quality.
