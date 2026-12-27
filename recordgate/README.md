# RecordGate

A synthetic records office receives a request from a care partner. Three agents check the scope of permission, identity reference and expiry against versioned records. A release manifest gives the source and reason for every included or withheld field. Simulate withdrawal, mismatched subjects and billing access without sending data.

[Open the interactive demo](https://qiangua337.github.io/contextcon-lab/recordgate/) · [Replay evidence](study.js)

## Try the decision

The policy checks the subject, current permission, expiry and field scope for four imaginary requests. The first releases two fields. The expired, mismatched and withdrawn examples release none. Billing has a separate invoice-only path. Negative searches are paired with an in-scope positive control. Exported manifests list only the allowed values.

The static display uses a recorded MCP run plus local, interactive simulations. All data are invented. Each browser view is a demonstration with the full synthetic dataset on the device. The server study created twelve distinct datapacks in a private local Meko instance. The agent dispatcher restricts which workspace each role uses. This is application-level routing under one service identity. Production access controls and clinical use have not been validated.

## Reproduce

From the repository or extracted bundle root, open `recordgate/index.html` or serve it with `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/recordgate/ . To execute the regression tests on Node 24, then rerun the Meko study from a clean Ubuntu x64 machine with curl, tar and SHA256 utilities:

```sh
node --test recordgate/test/*.test.cjs
bash shared/linux.sh node shared/run.cjs recordgate
```

The script verifies the official Meko download, starts a fresh loopback-only instance, runs the selected study, and stops the server. Results go to results/recordgate.json. To avoid publishing credentials, the service token exists only in the local process environment. Regenerated identifiers and times will vary. Use node shared/run.cjs recordgate --fixture for a development-only lexical test double. This mode cannot prove retrieval quality.
