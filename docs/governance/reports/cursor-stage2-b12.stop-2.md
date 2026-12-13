QUESTION — cursor-stage2-b12 item 3, INC-1587: re-weighing the lanes from the newest run turns a standing law red on a file outside this lane, and the census corrects the cause

DONE: ruling 1 items 1 (saved), 2, 3 for INC-1586 and INC-1588, 6, 7 and 8; step 4 (the types patch); step 5 (every owed browser run, below); step 6's gate, the brief's go check and the first-download numbers, all on the tree at `bce1ba140` (the gate is run again whole on the final tree)
LEFT: INC-1587 (item 3's re-weigh and its prevention test); step 6's self-review, `gh pr ready 210`, the one push and the CI wait; step 7's report
CI: for `f5bf78fed` (this branch's last pushed commit, read at `docs/tracking/branches/cursor/stage2-b12/ci-status.md`): Conclusion FAILURE, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49023952652, "Lanes: skipped: draft pull request"; the one red is "E2E preflight (migration parity, staging)", the migration parity the staging apply answers; every other job success. Dev's `ci-status.md` (read now): `24290c11b6087cb64d3f8887fb95d9f33242bc47`, SUCCESS, completed 2026-12-12T20:28:02Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/49021047548
FILES:
.github/workflows/local-backend-proof.yml
docs/features/ci-guards.md
docs/features/ci-local-backend.md
docs/features/e2e-harness.md
docs/features/notifications-core.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b12-ruling-1.md
docs/governance/briefs/cursor-stage2-b12.md
docs/governance/reports/cursor-stage2-b12.stop-1.md
docs/governance/reports/cursor-stage2-b12.stop-2.md
docs/tracking/intentional-deletions.txt
e2e/ad-translation-counts.spec.ts
e2e/ad-translation-jobs.spec.ts
e2e/admin-monetisation.spec.ts
e2e/admin-screening-reject.spec.ts
e2e/admin-services.spec.ts
e2e/admin-shell.spec.ts
e2e/admin-translations-governance.spec.ts
e2e/global-setup.ts
e2e/global-teardown.ts
e2e/helpers/ad-translation.ts
e2e/helpers/countries.ts
e2e/helpers/country-slot.ts
e2e/helpers/door-answer.ts
e2e/helpers/lane-seed.ts
e2e/helpers/language-reap-plan.ts
e2e/helpers/scoped-base-roles.ts
e2e/helpers/scratch-market-rows.ts
e2e/helpers/scratch.ts
e2e/helpers/screening-judge.ts
e2e/helpers/screening-moves.ts
e2e/helpers/screening-reads.ts
e2e/helpers/screening-tables.ts
e2e/helpers/screening-test-sets.ts
e2e/helpers/ui.ts
e2e/legal-admin.spec.ts
e2e/legal-doors.spec.ts
e2e/my-listings-levels.spec.ts
e2e/my-listings-promote.spec.ts
e2e/screening-judge.spec.ts
e2e/screening-photos.spec.ts
e2e/screening-pipeline.spec.ts
e2e/screening-test-sets.spec.ts
e2e/screening-words.spec.ts
roadmap.md
scripts/ci/local-backend-db.sh
scripts/ci/lovable-branch-guard.sh
scripts/ci/lovable-branch-guard.test.ts
scripts/conformance/door-answers.test.ts
scripts/conformance/door-answers.ts
scripts/conformance/e2e-branches-allowlist.txt
scripts/conformance/e2e-branches.test.ts
scripts/conformance/e2e-helpers-allowlist.txt
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/e2e-menu-rows-allowlist.txt
scripts/conformance/e2e-menu-rows.test.ts
scripts/conformance/e2e-spec-size-allowlist.txt
scripts/conformance/e2e-spec-size.test.ts
scripts/conformance/format-allowlist.txt
scripts/conformance/lane-seed.test.ts
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/notice-events.ts
scripts/conformance/scratch-market-removal.test.ts
scripts/conformance/scratch-market-removal.ts
scripts/conformance/wired.test.ts
scripts/e2e-select.test.ts
scripts/e2e-select.ts
src/features/admin-ai/ai-page.tsx
src/features/admin-ai/ai-service.ts
src/features/admin-ai/ai-spend-days.tsx
src/integrations/supabase/types.ts
src/lib/error-stack.census.test.ts
src/server.ts
src/test/country-slot.test.ts
src/test/language-reap-plan.test.ts
src/test/scoped-base-roles.test.ts
src/test/screening-tables.test.ts
supabase/lane-seed/screening-gates.sql
supabase/migrations/20261212200244_41bae0ed-d9fd-4cf7-8448-eaf6822f6241.sql

THE QUESTION. INC-1587's fix (ruling 1 item 3) is "re-weigh the lanes from the newest measured times by the repository's own weighing step, in one change". Its cause was a hypothesis until the census read where the weights live. The census says the hypothesis is half right, and the fix as worded cannot land green. Rule 00's STOPs: a census hit the task did not anticipate; a premise the census proves wrong; a file outside scope.

CENSUS — where the lanes' weights live (read from the tree at `bce1ba140` and from `origin/ci-evidence`):
- `scripts/ci/lane-weights.json`: the committed copy, the fallback. Run 46543500114, 2026-12-01, 132 files. Written only by `bun scripts/ci/lane-weights.ts <folder of e2e-results-*> --run <id>` (the weighing step).
- `docs/tracking/lane-weights.json` on `ci-evidence`: the copy every green all-sixteen-lanes run publishes (`runWeights`, scripts/ci/lane-weights.ts); the lanes and the repeat plan read the newest one first (scripts/ci/lane-weights-read.sh, scripts/ci/lane-plan.ts `chooseWeights`). Now: run 49008874347 (dev `005076d66`, 2026-12-12), 142 files.
- The plan: scripts/ci/lane-plan.ts (`planLanes`; a file the weights lack costs the median file, 47.4 s); its law CF-LANES-2 (scripts/conformance/lanes.test.ts) already asserts that the committed weights' planned spread is within SPREAD_LIMIT (25 %); LWM-11 (scripts/ci/lane-weights.test.ts, INC-1381) asserts that no one group of a file passes a lane's wall share by more than the limit.

WHAT THE CENSUS FOUND (numbers from one scratch test run of the plan over `playwright --list`, the file deleted after):
1. The committed fallback is stale: 13 of the 145 spec files the lanes run are not in it (ad-translation-counts, ad-translation-jobs, app-worker, feed-bench-path, my-listings-screening, notifications-core, permissions-move, screening-judge, -photos, -pipeline, -readings, -test-sets, -words). They are each costed at the median file, so CF-LANES-2's planned spread reads 0.1 % and cannot see them. Costed by tests (tests × the weights' median seconds a test, as INC-1333's repeat plan does) they come to 651 s, 68 % of one lane's 956.7 s mean.
2. The evidence copy the lanes actually plan from is not stale in that way: 3 files are missing from it (screening-photos, -test-sets, -words, made by this lane's INC-1564 split), 69 s by the same costing.
3. Re-weighing from the newest run is byte-identical to the evidence copy (`bun scripts/ci/lane-weights.ts` over run 49008874347's lanes 1 → 16, then `cmp` against `origin/ci-evidence:docs/tracking/lane-weights.json`), and with it in place LWM-11 fails, naming `failure-crawl-admin-system.spec.ts`, project mobile-360, one group of 745 s against a ceiling of 653 s. In the committed weights the same file is 230.4 s over 5 tests; in the newest run it is 745 s over 15 tests (the spec file is unchanged since 2026-11-30; the table of pages it crawls, e2e/helpers/crawl-pages.ts area `admin-system`, changed in eight commits between 2026-12-05 and 2026-12-12, so its pages grew). A group runs on ONE worker, so that lane's wall time is at least 745 s whatever the plan does around it: with a lane mean of 527 s that is +41 %, the same mechanism as INC-1381 and the likeliest reading of b9's lane 1 (mean 538 s, largest 699 s). I cannot prove which file sat in lane 1 of that run; the evidence copy of that day is not kept.
4. INC-1381's own text for this: "a file to split by area — never a reason to raise the limit"; cursor-bundle-c6 part C is the precedent (`failure-crawl-admin-content` split into three areas). The file is not in this lane's scope. A split also changes the file set: LWM-11's first assertion requires every file the weights hold to exist, so the old name must leave the committed weights in the same change, and the new files are weighed only by a run that has run them.

I restored the committed weights (the working tree is clean; the scratch copy is in /tmp/ethio-scratch/cursor-stage2-b12/).

OPTIONS:
A (my recommendation). INC-1587 stays OPEN, its text the census above, for the crawl's own lane: split `e2e/failure-crawl-admin-system.spec.ts` by area, wait for a green all-lanes run, re-weigh by the weighing step, then land the prevention test (below). This lane lands neither half, so none is red or half done.
B. Widen this lane: I split the crawl spec by area here (you name the areas), remove the old name from the weights, push; when this pull request's own lanes are green I re-weigh from that run's artifacts in a second commit and push again. Two pushes, a scope your brief did not name.
C. Re-weigh now and add a dated allowance line for that one group to LWM-11. I do not recommend it: the law says a heavy group is never a reason to raise the limit, and the line would hide the cause.

THE PREVENTION TEST I would land with A or B (not built, because it is red on today's committed weights and needs your word): LWM-12 in scripts/ci/lane-weights.test.ts: over the lane files of the tree, the files the committed weights do not hold, costed by tests × `medianCost` (INC-1333), total at most SPREAD_LIMIT (25 %) of one lane's mean seconds; CF-LANES-2 keeps the plan's own spread check. Planted: a weights copy with a quarter of the files dropped is named. It stays inside the fallback, since CI plans from the evidence copy; it fails when the fallback has fallen behind the tree by more than a quarter of a lane, which is what happened here.

THE REST OF THE LANE, so the answer can be a single word:
- INC-1586 (bada61f11): `planSlotDraw` in e2e/helpers/country-slot.ts, called by `scratchCountryCode`; reaps through `destroyCountry`; CSR-1 to CSR-5 in src/test/country-slot.test.ts, each proven red on a planted fault (a plan that never reaps, one that reaps a handed-out code, one that reaps a market made after the test began). A Playwright TestInfo of this version carries no start time, so "the running test's start" is the test's first draw (a market the test makes follows a draw of its own); named in docs/features/e2e-harness.md.
- INC-1588 (bce1ba140): PLT-3's malformed codes come from `malformedLanguageCodes` (e2e/helpers/language-reap-plan.ts, SLP-6), made from the scratch generator; the jobs spec uses the helper's `fingerprintOf` (now exported); its afterEach reaps the scratch languages in a `finally`, so a throw in `reapScreening` no longer skips them. Its prevention, decided: no census of code-shaped literals in `e2e/` spec files exists under scripts/conformance (CF-FMT-1 reads src/, e2e/ and scripts/ for number and date formatting only; the K4 census is the SQL one, CF-SQL-LOCALE); a new one would flag the language and country literals of most specs at once and needs a dated allowlist, a harness decision, so it is the tests-and-CI lane's to own (the harness lane that owns rule 20), not this lane's.
- K2: the same unchained pair `await reapScreening(reap); await reapTargets(languages);` stands at e2e/ad-translation-counts.spec.ts:82-83 (the ruling names lines 89 and 90 of the jobs spec only; I did not touch it). e2e/helpers/screening-paths.ts:135 has its own `fingerprintOf`, over another door (`screening_fingerprint`), so it is no copy of the helper.
- INC-1315 (4a175b681): `src/server.ts` reads the stack through `errorStack`; the census exception is removed; ESC-1 passes.
- C1 and item 7 (3c7b4f1f2, b83fe7204): `runTestWorker(script, set?)`, `runTestWorkerUntil(script, done, { rounds?, set? })` (its one other positional argument, `rounds`, had no caller), `onlySetOf`, the types patch; SPT-1 and SPT-5 leave `@global-state` with their annotation; prettier re-indented both test bodies (they now stand as SPT-4 does), which is most of that commit's diff.
- COUNT: the ruling's `rg` command answers 76, as the ruling states.
- Step 5, against ethio-staging with the migration applied, retries 0, mobile-360 and desktop-1280, each run alone, logs kept under /tmp/ethio-scratch/cursor-stage2-b12/step5/: e2e/screening-test-sets.spec.ts whole at two workers: 6 passed (SPT-1, SPT-4, SPT-5 in both projects, so SPT-1 and SPT-5 ran in parallel, each on its own set); e2e/screening-judge.spec.ts whole: 20 passed, 4 skipped (SJA-13 and SST-12 skip on a backend without the lane seed, as designed); ad-translation-counts PLT-3 and PLT-7: 2 passed, 2 skipped (PLT-7, same reason); ad-translation-jobs whole: 16 passed; screening-pipeline whole: 45 passed, 1 skipped (the stop test, desktop only, INC-1557); screening-words and screening-photos whole: 16 passed. The seeded branches (SJA-13, SST-12, PLT-7) are not proven here; CI's temporary backends are the proof.
- Step 6 on the tree at `bce1ba140`: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 1158s`; its fast line `checks (fast): 27 PASS · 0 FAIL · 1049s`; the NOT RUNs name their reasons (GitHub-only steps, linux binaries on this arm64 machine, the advisory service, the staging credentials). `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b12.md --at ca1d7be89` answered `[check-go] no finding`. First-download numbers, `bun run build && node scripts/check-bundle-size.mjs`, base copy (`git archive ca1d7be89`, under /tmp/ethio-scratch/cursor-stage2-b12/base) against this tree, both exit 0 and "Bundle budget OK": the entry is 132.7 KiB in both; 37 of 65 pages unchanged; 28 pages move by 0.1 KiB (`/admin/screening` by 0.2, `/auth_/callback` by -0.1), all admin or signed-in pages; the nearest margin to a ceiling is `/admin/countries` at 0.4 KiB; no page is inside the 0.3 KiB band, so no ceiling moves. Dev has moved to `24290c11b` since the base (24 files); none of them is one of this lane's 79.
- The ruling's own sha256: your message named none, so I saved it by scripted copy (`cmp` equal to the attached file; sha256 `fd4e1a2badf76a8717553192c2123e499f9682b6626a5908257ba7f4d4ecb196`, 8396 bytes) and went on; rule 00 calls that a STOP, I did not stop, and it is a Departure in the report. Tell me if the hash differs from yours.

Answer `A`, `B` or `C`, or another ruling; on `A` I finish the gate, the self-review, `gh pr ready 210`, the one push and the report on the tree that stands.
