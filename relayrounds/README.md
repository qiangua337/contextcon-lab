# RelayRounds

A synthetic care desk receives successive versions of transfer paperwork. Separate Meko workspaces let intake, coordination and billing agents exchange the minimum administrative information. Withhold a signature, replace a revision and replay a restricted lookup to see why a packet can proceed or needs review. No diagnosis or clinical advice.

[Open the interactive demo](https://qiangua337.github.io/contextcon-lab/relayrounds/) · [Replay evidence](study.js)

## Try the decision

The study checks four fictional packets. Each has its own intake, billing and dispatch datapacks. A version conflict and a missing document keep two packets on hold. An intake change invalidates an older signature. The restricted dispatch slip withholds the destination on hold. A negative lookup and a positive billing control guard against a misleading empty result.

The static display uses a recorded MCP run plus local, interactive simulations. All data are invented. Each browser view is a demonstration with the full synthetic dataset on the device. The server study created twelve distinct datapacks in a private local Meko instance. The agent dispatcher restricts which workspace each role uses. This is application-level routing under one service identity. Production access controls and clinical use have not been validated.

## Reproduce

From the repository or extracted bundle root, open `relayrounds/index.html` or serve it with `python -m http.server 8080 --bind 127.0.0.1` and visit http://127.0.0.1:8080/relayrounds/ . To execute the regression tests on Node 24, then rerun the Meko study from a clean Ubuntu x64 machine with curl, tar and SHA256 utilities:

```sh
node --test relayrounds/test/*.test.cjs
bash shared/linux.sh node shared/run.cjs relayrounds
```

The script verifies the official Meko download, starts a fresh loopback-only instance, runs the selected study, and stops the server. Results go to results/relayrounds.json. To avoid publishing credentials, the service token exists only in the local process environment. Regenerated identifiers and times will vary. Use node shared/run.cjs relayrounds --fixture for a development-only lexical test double. This mode cannot prove retrieval quality.
