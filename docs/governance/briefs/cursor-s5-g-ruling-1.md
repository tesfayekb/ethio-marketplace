RULING — cursor-s5-g, stop 1: the two files stand with their marks and are on ethio-staging; one patch of three documents; the database files stay two. Base: cursor/s5-g 3e9f2c012875798639eb673ac779f884ee9e0640

**MODEL — Claude Sonnet 5.5, in the same Cursor chat.**

RED LAW: rule 00's THE RED LAW governs this push: `bun run checks` whole before it; at most one fix push after a red; a test that existed at the base is not edited to turn it green; no retry, planted row or raised timeout in place of a named cause.

FLAGS: the brief's stand.

continue

PREVENTION
- M1, the supervisor's slip S1651 (class: a value fixed in a package and overtaken before the paste). CAUSE: the package fixed the two marks when it was cut (17:13 UTC, for 20:00), the operator pasted it at 21:10, and the supervisor's check of a waiting package read `dev` and not the clock. FIX: the marks stand (decision 1). PREVENTION: the supervisor's gate now refuses its own messages about a waiting package once a mark is within an hour of the clock, and re-cuts it; nothing changes in the repository or in your rules.
- M2, INC-2050 (class: one number whose meaning differs by where the count is kept). CAUSE: the reader's `over` was specified from the server's limits (`consume_rate_limit` keeps a refused call's count) and written for every limit; a door's limit (`rate_gate`) loses the refused call's count with the door's refusal. FIX: the three documents say what `over` counts (decision 2). PREVENTION: the Lovable lane that draws the numbers (L5R) leads with `reached`, and its task carries this sentence.
- M4, INC-2051 (class: a rule's sentence behind its own guard). CAUSE: rule 30 still asks a list reader's proof for an EXPLAIN, and `scripts/check-migrations.sh` refuses a proof that compares a plan's text since cursor-stage3-b2. FIX: none in this lane (decision 4). PREVENTION: the sentence goes to the next Cursor rules turn, which is the main supervisor's.

DECISIONS
1. M1: the marks 20261230200000 and 20261230200100 stand, and no file is re-stamped. Each is above its file's own stamp, the two are in file-name order, and the supervisor read both databases before the apply: the newest mark of ethio-staging and of ethio-prod was 20261230140100, with nothing above it. That is what the rule's formula protects. Both files are applied on ethio-staging (the operator's Apply migrations run on the Base), and the supervisor read back the two marks, the bodies (`find_refresh_run` 4fbea13e09f7cea3eb1444560cef1f54, `fx_apply` 6cbd9f3cb246082a381b5cd08e367ea7, `catalog_find_refresh` 9508d43fe5fba612e54e6ad262a3123c, `limits_reached_read` 258a7265ca2c1138b6e7dd09ab267d7c), the grants (no browser role runs `find_refresh_run` or `limits_reached_read`), the index and no scratch row.
2. M2 is true, read by the supervisor in the two bodies. `s5g-ruling-1-docs.patch` (sha256 52609ffaa4a07e6a76b4753491c473e66fd3bd7e27b686c8ed81e3533d65d10f) carries the sentences: `docs/features/rate-dials.md`, `docs/features/admin-operations.md` and `docs/features/feed-engine.md`. No SQL, test or code line changes.
3. M3: the database files stay two. The two branches of contract 1 were run by the supervisor on a schema replayed from the Base's migrations, on the body the file declares (md5 4fbea13e09f7cea3eb1444560cef1f54). Queued again: a stand-in refresh, as the file's proof (b) plants it, refused the first ad and at the second gave the first one's entry a later time; the run answered `{"done": 2, "failed": 1}` and left that entry at the later time; with `w.queued_at <= d.seen` taken out of the body the same check failed. Held by another writer: a second session held the failed ad's entry in an open transaction; the run answered `{"done": 2, "failed": 1}` in 0.06 s and left the entry unmoved; run again with nobody holding, it moved the entry to the back. Name both under Limits in the final report as "proven by the supervisor at stop 1, not by the file's proof".
4. M4: no EXPLAIN is added. `scripts/check-migrations.sh` (the EXPLAIN-text guard) refuses a proof that compares a plan's text, and file 2's proof (a) reads the index in `pg_index`, which is the guard's own form. Rule 30's sentence is INC-2051.
5. m1 stands (INC-2052: the query shape of a route declared in the route; many routes at the Base do the same and no guard judges it; it is the main supervisor's tests lane's). m2 stands: landed proofs call the whole rebuild the same way. m3 and m4 stand.
6. Your stop on M1 and your reading of M2 were both right.

STEPS
1. `git fetch origin`; the branch stands at the Base. Save this ruling as `docs/governance/briefs/cursor-s5-g-ruling-1.md` (new) by the scripted copy.
2. `git apply --check s5g-ruling-1-docs.patch`, then `git apply s5g-ruling-1-docs.patch`, one commit. A hunk that does not apply is a STOP with the refused hunk. It is not pushed alone.
3. The brief's STEP 4 and the OWED RUN, as written. The staging preflight passes now: both marks are there.
4. The brief's STEP 5, with decision 3 under Limits and INC-2050 to INC-2052 in the Records.

THE BASE'S RUN: CI run 52847382741 on the Base ended failure in one job, `E2E preflight (migration parity, staging)`, which waited for the two files. It is the red the brief named, and it is not re-run.

THE DEPENDENCY AUDIT: since 30 December, after the Base's run, `bun audit` reports two high advisories on ws 8.23.1 (GHSA-rx28-c24h-x234 and GHSA-w7p6-25gg-jppr). The package reaches the repository only through `@lovable.dev/vite-tanstack-config`, by `@tanstack/devtools-vite`, a build tool. It reds `dependency-audit › Audit` in `bun run checks` and the job `dependency-audit` in CI, on every branch. It is INC-2053, the main supervisor's package turn, not this lane's: FLAGS holds no-package-change, so no package or lockfile line changes here. If it is the only FAIL of `bun run checks` at STEP 5, name it under Limits with its two ids; it is not a STOP. Any other FAIL is judged as the RED LAW says.

THE OPERATOR'S TIME: hands: one paste of this ruling, then the brief's own (one merge, one line into the "Apply migrations" workflow for ethio-prod with the two files); wait: the final push's CI run; again: nothing.

NUMBERS: INC-2050 to INC-2052, assigned here, in the report's Records with this ruling's decisions. The lane writes none into a shared ledger (DEC-346).

EVERY MARKET: nothing here names a country, a language or a currency.

CHECKED (cursor, base 3e9f2c012, head 3e9f2c012+edits): `307 test files run, Tests  1585 passed (1585);bun run checks --no-tests: every step but the dependency audit passes; the audit is red on the base's own lockfile, which the diff does not touch (GHSA-rx28-c24h-x234,GHSA-w7p6-25gg-jppr): checks: 37 PASS · 1 FAIL · 32 NOT RUN · 715s · --no-test`
