RULING — cursor-c1, stop 2: the SCD-15 edit approved as you wrote it; the base's one red (PROVERR-1) fixed by a patch; SCD-4's collision recorded for Stage 2; continue with STEPS 6 and 7. Base: cursor/c1 8601df1e7

**MODEL — Claude Sonnet 5.5, the same chat (the second chat of this task).** It reads this ruling, then works on.

Save this ruling byte for byte as `docs/governance/briefs/cursor-c1-ruling-2.md` (new; scripted copy, saved bare; sha256 equal to the carrier's). The same folder holds `cursor-c1-proverr.patch`: the fix of 2, applied by `git apply` from the folder and never committed as a file. Tier A.

FLAGS (the lane's, unchanged).

1. SCD-15: approved as you wrote it, three lines of `e2e/screening-pipeline.spec.ts`, nothing else in the file:
   - the comment `// A hold a reviewer places by hand carries no mark and stops no posting; the severe hold stops it.` (`e2e/screening-pipeline.spec.ts` :1785, cited as the comment only) becomes `// A hold a reviewer places by hand carries a false mark and stops no posting; the severe hold stops it.`;
   - the message `"SCD-15: a hold by hand carries no severe mark",` (:1795) becomes `"SCD-15: a hold by hand carries severe false",`;
   - `).toBeUndefined();` (:1796) becomes `).toBe(false);`.
   Reason: the lane's own seventh database file makes every hold write the severe key: its UPDATE writes `jsonb_build_object('severe', v_service)` when the new status is held (`supabase/migrations/20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql` :267), and `v_service` is true only for a caller with no user id that is not anon (`supabase/migrations/20261209050700_c1a10007-b394-4160-92dd-60718293a4b7.sql` :42), so a hold placed by hand writes false; so the old expectation is stale by design; the new one asserts the written value and is stricter, not looser. My census of the browser tests that read the mark, on 8601df1e7: `markOf` (`e2e/screening-pipeline.spec.ts` :895) is read at :932, :947 and :961 (SCD-6, passed in your runs) and at :1726 and :1794 (SCD-15); the two other hand holds, `reviewMove` at :1751 and :1770, are refusals that write nothing, so the hold at :1791 is the one hand hold that lands. Name the edit under Departures.

2. THE BASE'S RED: run 48266183515 on 8601df1e7 completed red in one job, Component tests, at one test, PROVERR-1, in its call to `readPlacedAllowlist` (`scripts/conformance/provider-errors.test.ts` :50), thrown by `fail` (`scripts/conformance/kit.ts` :230): the allowlist's line 37 (`scripts/conformance/provider-errors-allowlist.txt` :37, the outage `"<html>Bad Gateway</html>"` of `src/routes/api/publish.test.ts`) matches two lines, 165 and 178. Cause: SST-11 repeats two statements the allowlist names by their whole text, the outage `"<html>Bad Gateway</html>"` (`src/routes/api/publish.test.ts` :165 and :178) and the door's refusal `"notReady:photos"` (`src/routes/api/publish.test.ts` :161 and :110, named by the allowlist's line 38), and the test stopped at the first throw. Fix: the patch `cursor-c1-proverr.patch` (sha256 `85b8934dae915613b5200751132f79f9bab49b52a4e012f1a44d7cfcacd7d61e`) writes the two answers once at the top of the test file (`REFUSED`, `UPSTREAM_DOWN`), makes the four uses read them, and re-keys the allowlist's lines 37 and 38 to the two declarations with their reasons and their until unchanged; no allowlist line is added. `git apply --check` passes on 8601df1e7, the result equals the files my presend measured, and `src/routes/api/publish.test.ts` with `scripts/conformance/provider-errors.test.ts` pass on it (`Tests  9 passed (9)`). It rides STEP 6's one push; name it under Departures. Prevention: the guard itself, which caught it on its first run; STEP 6's gate runs it before the final push.

3. SCD-4: no change in this lane. Its emergency stop closes every market's switch, so two projects running it at the same moment on ethio-staging collide; each CI lane has its own temporary backend and one worker, so CI is not hit. Recorded as INC-1557 by number, for Stage 2's next Cursor task that touches this spec. In your report, under Limits, name it by that number in one line.

4. Not run: accepted as you listed it (SCD-11, SCD-12, SCD-13 and SC-15 call none of the changed helpers).

5. THEN: make the edit of 1 and apply the patch of 2; run SCD-15 again on staging, alone, with `--retries=0`, in both projects, and paste its last line; then STEP 6 (the gate, the self-review, the one push) and STEP 7 (the report), as the brief writes them.

GUARDS (the edits): `scripts/test-ids.test.ts` reads test titles; no title changes (the edit of item one changes an expectation's message, its matcher and one comment; the patch of item two changes four statements and adds two declarations). CF-PROVERR-1 reads the allowlist by `placeOf`: each re-keyed line resolves to one line of the file.

CALLERS: none changed; the edits are tests and an allowlist.

THE BASE'S RUN: run 48266183515 (https://github.com/tesfayekb/ethio-marketplace/actions/runs/48266183515, head 8601df1e7) completed at 09:10Z, `jobs: 20; not success or skipped: 1 — Component tests (failure)`, that job failing at PROVERR-1 alone (2 above), so that job's slow component tests (its step 6) did not run; CI runs them on your final push.

OWED RUN: SCD-15 in both projects, as item five writes; the two tests of 2 run in STEP 6's gate; this ruling adds no other.

SEEDED GATES: none beyond the brief's.

CHECKED (cursor, base 8601df1e7, head 8601df1e7+edits): `214 test files run, Tests  1238 passed (1238);typecheck, format check and lint OK on the whole tree;Semgrep OK (pinned 1.179.0, 2 changed files, no ERROR);covers: cursor/c1 8601df1e7 with ruling 2 held: the SCD-15 edit (three lines of e2e/screening-pipeline.spec.ts, by script) and the patch cursor-c1-proverr.patch (src/routes/api/publish.test.ts, scripts/conformance/provider-errors-allowlist.txt)` — my presend.sh on /tmp/c1r2, a worktree of 8601df1e7 as you pushed it with this ruling's two edits applied (the edit of 1 by script, the patch of 2 by `git apply`); `bunx vitest run src/routes/api/publish.test.ts scripts/conformance/provider-errors.test.ts` on the same worktree: `Test Files  2 passed (2)`, `Tests  9 passed (9)`; `git apply --check cursor-c1-proverr.patch` on a clean worktree of 8601df1e7: it passes, and its result equals the measured files byte for byte; the census of 1 (`rg` of `markOf` and of the hand holds in the spec at 8601df1e7); run 48266183515 read job by job: `jobs: 20; not success or skipped: 1 — Component tests (failure)`, PROVERR-1 its one failed test.
