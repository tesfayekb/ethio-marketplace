RULING — cursor-stage2-b7, stop 2: your premise is right; continue A for SPT-1, SPT-2 only if a row can tell, no SPT-3; three findings numbered. Base: cursor/stage2-b7 fc06dab7a

**MODEL — Claude Sonnet 5.5, the same chat that asked (no new chat).**

Save this ruling byte for byte as `docs/governance/briefs/cursor-stage2-b7-ruling-2.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). Tier A.

FLAGS (the lane's, unchanged).

1. THE PREMISE IS RIGHT, AND THE SLIP IS THE SUPERVISOR'S. Read at fc06dab7a: the route passes only where the risk is under a mark, a strict comparison of `p_risk` (`supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql` :233, :238, :245); the site's rows of `first.pass_mark.new` (`supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql` :277) and `second.pass_mark` (`supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql` :278) ship value 0 inside floor 0 and ceiling 0; a band moves only at its one-way seal (the same file, :126 to :130). So no browser test reaches the decision pass, and the brief's sentence "a test that needs a run seals its scratch market's pass marks" could not do what it said. Stopping was right. Option B is refused: no mark's band or value is changed by a migration or a test for a test's sake (the safety laws of the brief). Stop 1's two corrections are accepted as you state them.

2. WHAT IS BUILT (option A, narrowed so that no test is written that could never fail).
- SPT-1, built: a scratch set of kind `test`, harmless items, imported in two calls, sealed, run to its end by the worker over the three test doors with the test's judge; it closes `failed` with the counts its items give; the reader shows the run and the language not proven; no `screening.language_proven` row is written (the answer did not change). This is the `test` kind's whole path beside SPT-5's `attack` path.
- SPT-2, built only if a row can tell: with every mark at 0 a clean first answer goes to the second AI whether or not the language forces it, so a test of "it still goes to the second" would read the same with the force and without it. If a row the test can read says that the first pass was forced for the language (a column of the recorded pass or of the job; name its file and line in the report), SPT-2 asserts that row for a scratch ad of that market and language after SPT-1's run. If no row says it, SPT-2 is not written and is named under Limits.
- SPT-3, not written: both of its halves start from a proven language, which the lane cannot make; "unproven stays unproven" proves nothing.
- Under Limits, by name, each with the proof that holds it: a run closing `passed` and the reader's "proven" (file 3's proof (e), `supabase/migrations/20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql` :1038 to :1050); a clean first answer passing at the first pass in a proven language (proof (d), :985 to :992); a failed run and a changed policy half un-proving a language, each with its audit row (proof (f), :1156 to :1217); the start door's success. The user cases of the brief that named SPT-2 and SPT-3 are named there too.
- The size line of `scripts/conformance/e2e-spec-size-allowlist.txt` moves with the count of tests the file then holds (read by `scripts/conformance/e2e-spec-size.test.ts`).

SEEDED GATES: the site's rows of `first.pass_mark.new` (`supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql` :277) and `second.pass_mark` (`supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql` :278), each value 0, floor 0, ceiling 0, not sealed; the judges' features and the two test features ship off.
GATE REACH: SPT-1's outcome (a `test` run closing `failed`) is opened by what SPT-5 already uses: a set with no run is due at the next claim, the scratch market's sealed rows at value 0, the test's own gates for the judges; no feature row is touched. The decision pass is not reachable in a browser lane; file 3's proofs (d), (e) and (f) hold every outcome that needs it.

3. YOUR FINDINGS.
- The test photos reader in its own module (`src/server/screening/test-photos.ts`): accepted; name it under Departures.
- The byte copy written as a loop: accepted; the census's reading is INC-1571 below, not changed in this lane.
- SCP-1's table list and the spec's size: as you report them; nothing changes.
- The claim with no aim is INC-1570 below; SPT-5 stays `@global-state`.

4. THEN STEP 6 AND STEP 7 as the brief says: the checks whole, the self-review, `gh pr ready 192`, one push, the report with its Records.

RECORDS: this ruling assigns INC-1570, INC-1571 and ACT-039, and no DEC number. The report's Records section carries, word for word:
INC-1570 (10 Dec 2026; found by Cursor at cursor-stage2-b7's stop 2; OPEN). Defect: `screening_test_claim` takes no aim: any claim on a backend opens a run for every active set on sealed marks, takes any due item and abandons a run whose rules version is not its caller's, so two workers on one backend, or a test and the minute job, take or abandon each other's runs. Class: a claim with no aim (INC-1518's class, the test queue's instance). Cause: the test claim was designed without the live claim's job argument (read: `docs/governance/briefs/cursor-stage2-b7-design.md`, the test claim's section). Fix: an optional set argument of the test claim, by a migration in the next Stage 2 database lane. Prevention: that lane's proof that a claim aimed at one set opens and takes nothing of another, and SPT-5 leaving the serial lane.
INC-1571 (10 Dec 2026; found by Cursor at cursor-stage2-b7's stop 2; OPEN). Defect: CF-SCW-1 (`scripts/conformance/screening-worker.test.ts`) reads `Uint8Array.from(` in the worker's folder as a table read. Class: a guard that reads a name before a bracket (INC-1568's class, its second instance). Cause: the census matches `.from(` by text, not by its receiver (read: `scripts/conformance/screening-worker.test.ts`, the pattern of CF-SCW-1). Fix: with INC-1568, in the lane that owns the door census. Prevention: that lane's planted cases, a typed array's `from` and a table that shares a function's name, each read as no call.
ACT-039 (10 Dec 2026; the operator's, before launch). After the pass marks are sealed on ethio-staging: one real test run of a language to its end, seen `passed` and proven in the reader, then one policy change seen to un-prove it; the outcomes cursor-stage2-b7's browser tests cannot reach (ruling 2).

RULES NO CODE: this ruling prescribes no code and no text of a file but the Records; the tests are yours to write to the behaviour above.

CHECKED: at cursor/stage2-b7 fc06dab7a, fetched fresh; stop report 2 read whole; the three comparisons at :233, :238 and :245 of the cores file, the two seed rows at :277 and :278 and the limits trigger at :126 to :130 of the dials file read at that commit; file 3's proofs between :985 and :1217 read by their assertions (gate/seeded-gates.py on `screening_route_core` at that commit: both marks a closed band); INC-1570, INC-1571 and ACT-039 free in the ledger and the running record; nothing counted.
