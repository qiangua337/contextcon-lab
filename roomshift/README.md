# RoomShift · Show Your Work

In the first drill, 32 people need a step-free room at 09:00. Arch is too small, Loft has stairs and Court is occupied. Grove is the nearest verified option. Close Grove and run the branch. The desk escalates. Allow stairs and replay again to see why Loft becomes eligible. The original trace remains available. Export the audit for all 12 cases plus the current branch.

## How it works

Facilities writes a four-room roster to shared Meko memory. A scheduling role retrieves each room once for the current shift and checks the response against the trusted snapshot. Missing or ambiguous records disqualify that room. The dispatcher evaluates each independent cancellation against that same shift, then records the proposed move. Recorded events link to the comparison and handoff in the trail drawer.

Capacity and step-free access are hard constraints. Half-open intervals include a ten-minute reset after the session. A room blocked exactly at the requested end is eligible. The shortest supplied walking distance wins, then smaller capacity and alphabetical ID. The map is schematic. Each cancellation is an independent drill, so no room is actually booked.

Open index.html to use the synthetic snapshot offline. Generated study.js switches the source label to the recorded run. The browser replays against the captured schedule without network writes. Run `node --test test/logic.test.cjs`. The portfolio runner invokes `run(m)` in study.cjs. Success requires the expected room or escalation and all four roster records. Trace latencies come from captured service events. These deterministic roles incur no model API fees.
