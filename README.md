# ContextCon Lab

Small, independent builds for exploring memory across agents and sessions with [Meko](https://github.com/yugabyte/meko). Each project comes with its own synthetic examples, a task-specific decision rule, and an evaluation. This is a development repository. A working experiment does not indicate acceptance by the competition.

## Reproduction

Use Node.js 24 and a fresh Meko workspace. The Linux workflow runs on an isolated, ephemeral Ubuntu worker with read-only repository permissions. Its local instance uses the pinned official Linux release, verifies the checksum and binds to loopback. No cloud account or personal records are needed.

The browser examples run on recorded evidence or on clearly labelled local practice data. Only live runs use the Meko transport. No credentials belong in the site.

## Projects

[Browse demos and walkthroughs](https://qiangua337.github.io/contextcon-lab/)

- 01 [Contrast Loom](contrast-loom/) · [Try it](https://qiangua337.github.io/contextcon-lab/contrast-loom/) — Carry a design review from the CSS author to the React author before shipping a status component.
- 01 [Schema Ferry](schema-ferry/) · [Try it](https://qiangua337.github.io/contextcon-lab/schema-ferry/) — Carry an API decision from the server author to a client generator, then test the wire format before merging.
- 02 [CueKeeper](cuekeeper/) · [Try it](https://qiangua337.github.io/contextcon-lab/cuekeeper/) — Replay caption trouble on a practice stage, then decide which operator fixes can travel safely to the next show.
- 02 [LabelRelay](labelrelay/) · [Try it](https://qiangua337.github.io/contextcon-lab/labelrelay/) — Carry a verified fix across languages without inheriting the wrong diagnosis.
- 03 [Signal Ferry](signal-ferry/) · [Try it](https://qiangua337.github.io/contextcon-lab/signal-ferry/) — Which warning made a support review necessary?
- 03 [Switchyard](switchyard/) · [Try it](https://qiangua337.github.io/contextcon-lab/switchyard/) — Review a cluster without flagging everyone in it.
- 04 [Encore Window](encore-window/) · [Try it](https://qiangua337.github.io/contextcon-lab/encore-window/) — A second night at the theatre, shaped by the first.
- 04 [Spare Season](spare-season/) · [Try it](https://qiangua337.github.io/contextcon-lab/spare-season/) — Book the right number of repair benches.
- 05 [Calltime](calltime/) · [Try it](https://qiangua337.github.io/contextcon-lab/calltime/) — Save for a studio course without giving up care shifts.
- 05 [Tidebook](tidebook/) · [Try it](https://qiangua337.github.io/contextcon-lab/tidebook/) — Find the cash trough hiding behind a profitable month.
- 06 [RecordGate](recordgate/) · [Try it](https://qiangua337.github.io/contextcon-lab/recordgate/) — Preview exactly what a records request would reveal.
- 06 [RelayRounds](relayrounds/) · [Try it](https://qiangua337.github.io/contextcon-lab/relayrounds/) — Keep superseded handoff notes out of a visit brief.
- 07 [FramePermit](framepermit/) · [Try it](https://qiangua337.github.io/contextcon-lab/framepermit/) — Why did this film still miss clearance?
- 07 [RoomShift](roomshift/) · [Try it](https://qiangua337.github.io/contextcon-lab/roomshift/) — When a venue goes dark, which room still works?
- 08 [LineCheck](linecheck/) · [Try it](https://qiangua337.github.io/contextcon-lab/linecheck/) — How much context does one line of translated copy need?
- 08 [MendKit](mendkit/) · [Try it](https://qiangua337.github.io/contextcon-lab/mendkit/) — Find one spare part without forwarding the warehouse.

### Local setup

Open an individual project’s index.html, or use `python -m http.server 8080 --bind 127.0.0.1` from this folder. The public gallery is built in docs. Source directories are independent and share a transport library under shared. The server scripts use Node 24 and a separate ephemeral Meko instance. Install no browser extensions and enter no credentials. Run `node --test */test/*.test.cjs` to check all projects. For a fresh Meko run use `bash shared/linux.sh node shared/run.cjs framepermit`, substituting the directory slug. LabelRelay uses `bash shared/linux.sh node labelrelay/run.cjs`. Use a clean Ubuntu 24.04 x64 environment with curl and tar. Outputs are saved under results. No rerun automatically replaces archived results. The local fixture flag tests wiring only.
