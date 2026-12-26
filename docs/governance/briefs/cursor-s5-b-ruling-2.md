RULING — cursor-s5-b, stop 2: the Feed bench missed on the search; one index, one database file, then the final report. Base: cursor/s5-b aad29cd2ff4dc50709faed1dbb6e65e8d8fb89ee

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs this push: `bun run checks` whole before it; at most one fix push after a red; a test that existed at the base is not edited to turn it green; no retry, planted row or raised timeout in place of a named cause.

PREVENTION
- CAUSE (INC-1947; class: a lookup with no index of its own, so the planner's statistics choose its cost): `search_ids` in `supabase/migrations/20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql` looks each matching ad up in `feed_index` by the ad, the category and the place, and no index begins with the ad and holds the other two. With the bench's many places the planner read the whole place once for each match. The supervisor's own timing before the task used a copy whose ads stood in few places, where the planner chose the ad's own rows.
- FIX: the index `feed_index_ad_place_idx` on `(listing_id, category_key, place_key)`: one descent for each match, whatever the statistics say.
- PREVENTION: a shape the database cuts is now written as a miss and the shapes after it are still timed (FB-18), so one run of the bench names every slow shape; the supervisor's tool `bench-local.sh` runs this bench's own seed and measure on a local copy before a task about finding ads is sent.

THE BENCH: run 51838505771 on aad29cd2f, started by the operator. The six shapes of the plain feed and the eight filter and sort shapes met their bars. The search shapes, p95 in milliseconds:

| Find shape | The bench | The local copy with this fix | Bar |
| --- | --- | --- | --- |
| search, a rare word | 1729.79 | 9.3 | 150 |
| search, a word of thousands | cut at 8,000 | 67.6 | 150 |
| search, a word every ad holds | not measured | 40.4 | 150 |
| search with a filter | not measured | 42.3 | 150 |
| search, newest | not measured | 44.2 | 150 |

DECISIONS
1. The brief's STEP 6 asked for a command your rule 50 forbids: the supervisor's error, and stopping was right. The second run of the bench is the operator's, after your push's CI run. Your report does not wait for it: name it under Limits as owed, the supervisor's.
2. The run took 2,212 s to seed, because an ad now writes its answers and its words. `RUN_ALLOWANCE_MINUTES` goes from 38 to 65 and the workflow's `timeout-minutes` from 78 to 105 (CF-CID-11 holds the two together).
3. No migration stop for this one file: the text is the supervisor's, read and proven; it changes no function, grant, type or row. The supervisor applies it on ethio-staging as soon as your push is on the branch. If the preflight job is red for this file alone, name it, push nothing, and leave the run to the supervisor.
4. The two last MINOR points of the self-review, numbers 4 and 5 of your stop report, stay as they are; name them in §13. The supervisor puts them in lane C5C.
5. If "Component tests" is red again in the step "Slow component tests" alone, on NCP-1 or NCP-11 (INC-1944, another lane's), name it under Limits with its milliseconds and push nothing for it.

STEPS
1. Save this ruling as `docs/governance/briefs/cursor-s5-b-ruling-2.md` (new) by the scripted copy.
2. Apply the package's `cursor-s5-b-ruling-2.patch` (sha256 27bccafc9cedfa51bb652c0098982371912c8f6ae7c5cdc46cd1d04dc5d16256) by `git apply`. It adds `supabase/migrations/20261226100300_c7f0b3a8-6d24-4e1b-93c5-0a8e7d21f94b.sql` (new; sha256 122d4ffccd6b5b99b821e5cd0b08a724ce556efb6844f1042db4640ec596c9da) and changes `scripts/feed-bench.ts`, `scripts/feed-bench.test.ts` (FB-18), `.github/workflows/feed-bench.yml` and `docs/features/feed-engine.md`. Nothing else changes; every byte is the patch's.
3. `bun run db:proof --fresh`: the pairing line is "apply 20261226100300 → expect mark 20261226120300".
4. `bun run checks` whole, then the self-review of this change, then one push. When actionlint or semgrep is not installed on your machine, report it as NOT RUN with the workflow file's sha256, which is the prototype's (a1ce274b16dbc207e3c7a5085abab784fc6e084548d739a8e8879ebfdaaa165e): CI's pinned build judges it.
5. While its run goes: the final report `docs/governance/reports/cursor-s5-b.report.md` (new) under rule 60's fourteen headings, with the Records text word for word in §14 (the brief's and ruling 1's lines; INC-1947 with its cause, fix and prevention as above; the register row; the changelog line; the job row). The search's quality lines are quoted from the smoke lane of this push's run. Push the report alone when that run has ended, and end the turn.

THE BASE'S RUN: CI run 51825694115 on aad29cd2f: every job passed but "Component tests", red in its last step alone (decision 5). It is not re-run.

CENSUS RUN: `git grep -n "feed_index_listing_idx" aad29cd2f -- src e2e scripts docs/features supabase` names its own migration alone, so no code reads an index of this table by name; `git grep -n "RUN_ALLOWANCE_MINUTES" aad29cd2f -- scripts .github docs/features` names `scripts/feed-bench.ts`, `scripts/conformance/ci-deadlines.test.ts` (reads the constant), `.github/workflows/feed-bench.yml` and `docs/features/feed-engine.md`.

READERS scripts/feed-bench.ts, read at the base: `e2e/feed-bench-path.spec.ts` (FBP-1) seeds and times one feed shape through `seedBench` and `measureBench`, unchanged; `scripts/e2e-select.ts` maps the file to that spec, so its lane runs; `scripts/feed-bench-market.ts` and `e2e/helpers/scratch-market-rows.ts` name it in a comment and are not changed; `scripts/conformance/non-null-allowlist.txt` (read by `scripts/conformance/non-null.test.ts`) counts its assertions, and the patch adds none; `scripts/conformance/vendor-seams-allowlist.txt` (read by `scripts/conformance/vendor-seams.test.ts`) lists it as before.

NUMBERS: INC-1947, assigned here. The lane writes none into a shared ledger (DEC-346).

CHECKED (cursor, base aad29cd2f, head aad29cd2ff+edits): `277 test files run, Tests  1517 passed (1517);bun run checks --no-tests: checks: 39 PASS · 0 FAIL · 31 NOT RUN · 690s · --no-test;workflow lint OK (actionlint 1.7.7, the changed workflow);Semgrep OK (pinned 1.179.0, 2 changed files, no ERROR)` The database file applied with its proof on a local copy of the whole schema, and its second run refused; the Feed bench's own seed and measure on that copy, at the full scale of the bench, under ethio-staging's planner settings: before the file the two misses came back, after it every find shape within its bar (`tools/bench-local/bench-local.sh`).
