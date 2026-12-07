# Stage 2, pull request B, part 2 (first half) — report
Base: a87391cd2 · Final commit: 02116e0d0 (the last code commit; `4a293cf45` and `9cd1ae036` after it change records only: a stop note and the deletion's manifest line) · Brief: docs/governance/briefs/cursor-stage2-b2.md (sha256 675722f8a01850704d1955ce2f588a54468589449be8c22ad193ae83fef37aab; data file 915d7dc098826015c9d6ccb3bcdef6f21b9ee7380bdf0ac678e3f3084b00afa8; ruling 1 sha256 01a80dd67bd9b47a170976a4701f3477c1771a894ce480cbe0f199494e89b194; ruling 2 sha256 94d45176cf9232d73b26ae59f508363bbf6bf85139b6566e08c38c882b1d3550)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 9cd1ae0

CI at the start: base a87391cd2, `ci-status.md` of ci-evidence: Conclusion SUCCESS (run 47617690891). `origin/dev` is 538feac99 (pull request #176, part 1); its CI run 47701824765 is success (`gh run list --branch dev`). This branch's own CI: see §11.

## 1. Done / not done, by part and step

- STEPS 0–3 (the task saved, the six migrations written and applied on ethio-staging, the migrations' lists): done in the first chat (stop 1, `docs/governance/reports/cursor-stage2-b2.stop-1.md`). The ruling's CONTINUE: the six migrations are applied on staging; CI run 47668191496 was not re-run.
- STEP 4, the ruling saved byte for byte as `docs/governance/briefs/cursor-stage2-b2-ruling-1.md` (sha256 01a80dd6…b194 equals the one the message states) and the types patch applied by `git apply` (commit `7b212bbe3`).
- Part B (lists): `AI_FEATURES` and the exact lists, the `SEVEN` lines of `e2e/admin-services.spec.ts` (`be474370a`).
- Part D (the modules): the one home of the four patterns (`src/server/translation-checks.ts` exports them), the cleaning and masking (`src/server/screening/clean.ts`), the rules check, the judge's material and its fields (`88bf027a1`).
- Part E (the two tasks, their lines in `ai-task-versions.txt`) (`7da76a47a`).
- Part F (the worker, the job core, the registry lines, CF-SCW-1..3, the one reader of the three doors) (`9b17f8e3e`, `2ae59a010`).
- The helper's aimed claim and the browser spec `e2e/screening-judge.spec.ts` (`504397b16`).
- Part G (INC-1519, DEC-589): `createMarket` writes the `markets` row first; FB-12 and FB-13; FBP-1; the selector area; `docs/features/feed-engine.md` (`050afd09c`).
- Docs: `docs/features/screening-judges.md` (new), `ai-gateway.md`, `scheduled-jobs.md`, `screening-pipeline.md` (one link line) (`f80639255`).
- Two laws' findings on my own commits, fixed (`513494f21`, `4c897b06a`; §10).
- STEP 5: the tests by id (§5), `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bun run checks` (green), the owed browser run (20 passed), `check-go --at a87391cd2` (no finding), the self-review.
- Stop 2 and ruling 2 (saved byte for byte as `docs/governance/briefs/cursor-stage2-b2-ruling-2.md`, sha256 94d45176…3550 equal to the one stated): the first push (`af383fb0c..4c897b06a`) went to a conflicting pull request, so no `CI` ran; the operator updated #177 with dev (merge `b9242e67b`); I took it by `git fetch origin` and `git merge --ff-only origin/cursor/stage2-b2`; line 3 of `roadmap.md` rewritten by script (`4fa9728a4`: the ruling's text, then dev's line 3 of 538feac99 byte for byte; `git diff 538feac99 -- roadmap.md` shows that one line); `e2e/helpers/screening-ads.ts` deleted and both specs moved onto `e2e/helpers/screening-paths.ts` (`02116e0d0`, the mapping in §10); `bun run checks` once on the final tree; the owed browser run again; the second push (`b9242e67b..4a293cf45`).
- STEP 6: the pull request is #177, draft, titled `Stage 2, pull request B, part 2 (first half)`; never marked ready or merged by me.
- Not done: nothing of the first half's list. The second half (the start at publish, the forcing list, a doubted photo's bytes, the meaning's door, the AI page's field and names) is the brief's own LEFT, named in `docs/features/screening-judges.md`.

## 2. Files changed

`git diff --name-only a87391cd2` (the worktree at the last code commit 02116e0d0; it includes the files of dev's pull request #176 that the update brought in), pasted:

```
.github/workflows/nightly-e2e.yml
docs/features/ai-gateway.md
docs/features/feed-engine.md
docs/features/scheduled-jobs.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b1.md
docs/governance/briefs/cursor-stage2-b2-data.json
docs/governance/briefs/cursor-stage2-b2-ruling-1.md
docs/governance/briefs/cursor-stage2-b2-ruling-2.md
docs/governance/briefs/cursor-stage2-b2.md
docs/governance/reports/cursor-stage2-b1.report.md
docs/governance/reports/cursor-stage2-b2.report.md
docs/governance/reports/cursor-stage2-b2.stop-1.md
docs/governance/reports/cursor-stage2-b2.stop-2.md
e2e/admin-services.spec.ts
e2e/feed-bench-path.spec.ts
e2e/helpers/failure-crawl-judge.ts
e2e/helpers/failure-crawl.ts
e2e/helpers/screening-judge.ts
e2e/helpers/screening-moves.ts
e2e/helpers/screening-paths.ts
e2e/screening-judge.spec.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/ci/parity-evidence.d.mts
scripts/ci/parity-evidence.mjs
scripts/ci/parity-evidence.test.ts
scripts/conformance/ai-task-versions.txt
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-rules-hash.txt
scripts/conformance/screening-rules.test.ts
scripts/conformance/screening-worker.test.ts
scripts/e2e-failure-report.test.ts
scripts/e2e-failure-report.ts
scripts/e2e-select.ts
scripts/feed-bench-market.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
src/integrations/supabase/types.ts
src/lib/schemas/jobs.ts
src/server/ai/gateway.test.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/route.ts
src/server/jobs/screening-run.test.ts
src/server/jobs/screening-run.ts
src/server/screening/claim-shape.ts
src/server/screening/clean.test.ts
src/server/screening/clean.ts
src/server/screening/doors.test.ts
src/server/screening/doors.ts
src/server/screening/judge-answer.ts
src/server/screening/judge-fields.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-material.test.ts
src/server/screening/judge-material.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/rules-check.test.ts
src/server/screening/rules-check.ts
src/server/screening/rules-version.test.ts
src/server/screening/rules-version.ts
src/server/screening/worker-types.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
src/server/translation-checks.ts
supabase/migrations/20261206150143_2d8072e3-c63d-4dd3-a8b7-b9063fc2e3fc.sql
supabase/migrations/20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql
supabase/migrations/20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql
supabase/migrations/20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql
supabase/migrations/20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql
supabase/migrations/20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql
```

The lane's own files, `git diff --name-only origin/dev HEAD` (origin/dev 538feac99), pasted:

```
docs/features/ai-gateway.md
docs/features/feed-engine.md
docs/features/scheduled-jobs.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b2-data.json
docs/governance/briefs/cursor-stage2-b2-ruling-1.md
docs/governance/briefs/cursor-stage2-b2-ruling-2.md
docs/governance/briefs/cursor-stage2-b2.md
docs/governance/reports/cursor-stage2-b2.report.md
docs/governance/reports/cursor-stage2-b2.stop-1.md
docs/governance/reports/cursor-stage2-b2.stop-2.md
e2e/admin-services.spec.ts
e2e/feed-bench-path.spec.ts
e2e/helpers/screening-judge.ts
e2e/helpers/screening-moves.ts
e2e/helpers/screening-paths.ts
e2e/screening-judge.spec.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/conformance/ai-task-versions.txt
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-rules-hash.txt
scripts/conformance/screening-rules.test.ts
scripts/conformance/screening-worker.test.ts
scripts/e2e-select.ts
scripts/feed-bench-market.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
src/integrations/supabase/types.ts
src/lib/schemas/jobs.ts
src/server/ai/gateway.test.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/route.ts
src/server/jobs/screening-run.test.ts
src/server/jobs/screening-run.ts
src/server/screening/claim-shape.ts
src/server/screening/clean.test.ts
src/server/screening/clean.ts
src/server/screening/doors.test.ts
src/server/screening/doors.ts
src/server/screening/judge-answer.ts
src/server/screening/judge-fields.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-material.test.ts
src/server/screening/judge-material.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/rules-check.test.ts
src/server/screening/rules-check.ts
src/server/screening/rules-version.test.ts
src/server/screening/rules-version.ts
src/server/screening/worker-types.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
src/server/translation-checks.ts
supabase/migrations/20261206150143_2d8072e3-c63d-4dd3-a8b7-b9063fc2e3fc.sql
supabase/migrations/20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql
supabase/migrations/20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql
supabase/migrations/20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql
supabase/migrations/20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql
supabase/migrations/20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql
```

New files in this lane, each answered by `git ls-files`: `docs/features/screening-judges.md`, `e2e/feed-bench-path.spec.ts`, `e2e/helpers/screening-judge.ts`, `e2e/screening-judge.spec.ts`, `scripts/conformance/screening-rules-hash.txt`, `scripts/conformance/screening-rules.test.ts`, `scripts/conformance/screening-worker.test.ts`, and every file under `src/server/screening/` and `src/server/jobs/screening-run*.ts`. `e2e/helpers/screening-ads.ts` was added in this lane's first push and deleted by ruling 2; it was never on dev. The ruling said it gets no line in `docs/tracking/intentional-deletions.txt`; CI's deletions guard reads the push range, which held the add-and-delete of an earlier push, and failed run 47728853863 until the line was added (§10).

Overlap with dev: `e2e/helpers/screening-paths.ts` (git merged it by itself) and `roadmap.md` line 3 (the operator's merge; rewritten by script, above).

## 3. Behaviour contract — answer tables before → after

| Function | Base a87391cd2 | Now |
|---|---|---|
| `screening_claim` | `(p_limit, p_rules_version)`; version bound 60; answer `{ok, jobs}` | `(p_limit, p_rules_version, p_job DEFAULT NULL)`; the code's half bounded 1–40; each job carries the full `rules_version`; the answer gains `policies`; `p_job` aims the claim (migrations, applied on staging; Part C) |
| `screening_policy` | no meaning, no pin | `refuses`, `allows`, `pinned` (Part A) |
| `admin_set_screening_policy` | `provider_block` by name | same signature and answers; reads the row's pin; `providerBlockIsSevere` for any pinned row |
| `ai_feature_gate` | switch and month's budget | and the day's budget (`budget`); two new feature rows (Part B) |
| `screening_record`, `screening_apply` | — | unchanged |
| `screening-paths.ts` helpers (e2e) | part 1's `seedAd(reap, seller, status, more)`, `scratchSeller(reap)`, `withPlace(reap, seller)`, `screeningReap`, `reapScreening` | the same, plus `jobsOf`, `verdictsOf`, `listingRow` (moved from the deleted `screening-ads.ts`); `plantPolicyCode` takes a `refuses` text |
| `claimOne` (e2e) | claimed any due job, version typed by the helper | aimed at its job, version from the claim's answer (INC-1518) |
| `createMarket` (bench) | `countries`, `locations`, then `market_settings` | `countries`, `locations`, `markets` (open), then `market_settings` (INC-1519) |
| `main` of `scripts/feed-bench.ts` | one function | the same steps through exported `seedBench`, `measureBench` (and `removeBench`, `countLeftovers`, `countSellersAndMarkets`); a run that fails part-way keeps its measured shapes and page size as before |
| `JOB_NAMES`, `JOBS` | six names | `screening-run` added |
| translation checks | patterns private | the four patterns exported from `src/server/translation-checks.ts` (their tests pass unchanged) |

Everything else is the base's. No door, route or screen outside this list was changed.

## 4. Censuses

- The lists a new name must join (each hit read at HEAD): feature check and `AI_FEATURES` — `src/server/ai/meter.ts`, `src/server/ai/meter.test.ts` (AIM-4); the task version record — `scripts/conformance/ai-task-versions.txt` (GWC-16); the exact list in `e2e/admin-services.spec.ts` (`SEVEN`); `e2e/helpers`-side feature keys — `scripts/conformance/e2e-ai-keys.test.ts`; the job — `src/lib/schemas/jobs.ts`, `src/server/jobs/route.ts`, `scripts/conformance/scheduled-jobs.test.ts`; test ids — TI-1 across `e2e/` and `src/**/*.test.ts`.
- `rg -l "pipelineMove" e2e` answers `e2e/helpers/screening-moves.ts`, `e2e/screening-pipeline.spec.ts`, `e2e/screening-judge.spec.ts`, `e2e/admin-screening.spec.ts` (the owed browser run covers each spec; §5).
- The files that read the lanes: `scripts/ci/lane-plan.ts` plans lanes from `scripts/ci/lane-weights.json`; a spec without a measured weight takes the median (`planLanes`, `unweighed`), so `e2e/screening-judge.spec.ts` and `e2e/feed-bench-path.spec.ts` join the lanes with no line there. `scripts/e2e-select.ts`: the area `admin-screening` gains `src/server/screening/**` and the new spec; the area `feed-bench` is new (INC-1519).
- Every other direct bench write read against later rules (the ruling's census): the six tables `countries`, `locations`, `categories`, `category_tree_pointers`, `listings`, `market_settings` — see WRITERS below; FBP-1 ran every one of them on ethio-staging, and only `market_settings` was refused.

WRITERS lines for the six tables (the ruling asks for them in the report; each is the bench's own write, file:line at HEAD):

- `countries` — insert: `scripts/feed-bench-market.ts:124` (`createMarket`, on the first free user-assigned code, named with the bench prefix); delete: `feed-bench-market.ts:190` (`removeBench`, last).
- `locations` — update (the anchor place opened): `feed-bench-market.ts:137`; insert (the regions and cities): `scripts/feed-bench.ts:425` (`seedBench`); delete: `feed-bench.ts:286` and `feed-bench-market.ts:186`.
- `markets` — insert, status `open`, before the settings row: `feed-bench-market.ts:141`; no direct delete: the row goes with its country by `ON DELETE CASCADE`, after the settings row is removed.
- `market_settings` — insert (after the registry row, so `market_row_check()` finds the country): `feed-bench-market.ts:149`; delete: `feed-bench-market.ts:175` (before the places).
- `categories` and `category_tree_pointers` — insert: `feed-bench.ts:385` and `feed-bench.ts:409` (the bench's own tree); delete: `feed-bench.ts:270`, `274` and `279` (pointers, then categories, before the sellers).
- `listings` — insert: `feed-bench.ts:614` (`seedBench`'s batches); delete: `feed-bench.ts:257` (first).

## 5. Tests

- Ids added: SJC-1..9 (`src/server/screening/clean.test.ts`, `rules-check.test.ts`, `judge-material.test.ts`), SJT-1..6 (`judge-tasks.test.ts`), SJW-1..9 (`worker.test.ts`), SJW-10 (`rules-version.test.ts`), SJW-11 (`doors.test.ts`), SJK-1..4 (`src/server/jobs/screening-run.test.ts`; named SJR first, renamed because the id collided with `route-client.census.test.ts`), CF-SCW-1 and CF-SCW-1b (`scripts/conformance/screening-worker.test.ts`), CF-SCW-2 and CF-SCW-3 (`screening-rules.test.ts`; the planted case of each is its own id), SJB-1..4 and SPM-1 (`e2e/screening-judge.spec.ts`), FB-12 and FB-13 (`scripts/feed-bench.test.ts`), FBP-1 (`e2e/feed-bench-path.spec.ts`).
- Ruling 2: the readers of the two specs moved (no id changed): `e2e/screening-judge.spec.ts` and `e2e/screening-pipeline.spec.ts` take the collector, seller, ad and readers from `e2e/helpers/screening-paths.ts`.
- Ids changed: AIM-4 and the gateway tests that list the registry (`src/server/ai/meter.test.ts`, `gateway.test.ts`, `response-schema.test.ts`); the exact lists of SV-2, SV-4 and SV-5 in `e2e/admin-services.spec.ts` (the `SEVEN` lines, now nine features); `e2e/screening-pipeline.spec.ts` takes its seeding from `e2e/helpers/screening-paths.ts` (ruling 2) with no id changed.
- Red-first runs made: INC-1518 — SPM-1 failed with the claim answering another job when `p_job` was removed from the helper, and passed with it restored. INC-1519 — FB-12 was red on the base's order of writes with the incident's own line `insert the scratch market: badValue:country`, green after the fix; FBP-1, run with the base's `scripts/feed-bench-market.ts` put back by redirect, failed in `desktop-1280` with `Error: insert the scratch market: badValue:country` (`1 failed`) and passed with the fix restored (the fixed file was copied back and `git diff` shows only the fix).
- Unit totals: `bun run checks`' laws step `scripts/ tests first`: 189 files, 1111 passed, 1 skipped; its component tests: 874 files, 5529 passed, 1 skipped; its changed-folder tests: 41 files, 316 passed.
- `bun run typecheck`: pass (both projects, the 22 s step of `checks`; also run alone after the last doc and test edits). `bun run lint`: pass (`eslint . --max-warnings 0`).
- `bun run checks`, on the final code tree 02116e0d0 (the later commits change a stop note and one manifest line; the guards they touch were run alone, below), last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 826s`; its fast line: `checks (fast): 27 PASS · 0 FAIL · 756s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`. NOT RUN, each by name with its reason as the tool printed it: `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove` (Actions API artifacts, GitHub only); `lovable-guard-ran › Judge the guard's run` (Actions API); `build-and-check › Workflow lint (actionlint, pinned)`, `secrets-scan › Secrets scan (gitleaks, pinned)` (pinned binaries are linux/x64; this machine is darwin/arm64 — I swept my own diff for key-shaped text instead: the one hit is `vi.stubEnv("GEMINI_API_KEY", "")`, an empty stub); every `Install dependencies` and `Cache bun install` / `Bun cache hit?` step (dependencies already installed; a package change is its own turn); `dependency-audit › Audit` (advisory service unreachable); `e2e-preflight › Migration parity preflight (staging)` (staging credentials never held by the script; the e2e runs below ran their own preflight and printed `migration parity OK … (newest: 20261206150643_…)`); `e2e › Download shard results`, `Download job log tails`, `Download error contexts`, `Verify the downloaded artifacts…`, `Publish merged E2E report`, `Verdict` (the lanes' artifacts live on GitHub); `promote › Promote token present`, `Configure the actions bot`, `Fast-forward guard`, `Promote dev to main` (CI's promote job); `semgrep › Upload SARIF` and `Warn: the SARIF upload failed` (GitHub's code scanning). The first run of `checks` of the first chat had one FAIL (§10), fixed in `4c897b06a` and run again whole; after ruling 2 `checks` ran once on `02116e0d0`'s tree (one earlier run of it timed out on a loaded machine and was run again whole). After `9cd1ae036` I ran `bunx vitest run scripts/ci` and the two guard tests that read the manifest: 23 files, 196 passed, 1 skipped.
- The owed browser run, by `--grep`, 0 retries, ethio-staging (E2E env names set; `E2E_LOCAL_BACKEND` unset), command: `bun run e2e:local -- e2e/screening-judge.spec.ts e2e/screening-pipeline.spec.ts e2e/admin-screening.spec.ts e2e/admin-services.spec.ts --grep "SJB-|SPM-1|SCD-7|SC-19|SV-2|SV-4|SV-5" --retries=0` → `20 passed (1.8m)`, run again after ruling 2 on the tree of `02116e0d0` (the ten ids in `mobile-360` and in `desktop-1280`): SJB-1, SJB-2, SJB-3, SJB-4, SPM-1, SCD-7, SC-19, SV-2, SV-4, SV-5. The census: `rg -l "pipelineMove" e2e` hits `e2e/screening-pipeline.spec.ts` (SCD-7 calls it at 1006), `e2e/admin-screening.spec.ts` (SC-19 at 910) and `e2e/screening-judge.spec.ts` (SJB, SPM-1). FBP-1: `bun run e2e:local -- e2e/feed-bench-path.spec.ts --grep "FBP-1"` → `2 passed (1.6m)` (both projects, 1.3 m each on staging).
- `[ssr-error]` counts: not read separately; the e2e runs' output was read for the pass lines only (§12).
- J-audit line: not run (no local command for it was part of the brief's list; CI's lanes run it).
- What CI proves instead: every test in its lane, and FBP-1 on CI's temporary backend on every push, once the pull request is ready: while it is a draft CI's lanes and the bundle budget are skipped (§11).
- First-download numbers (own lock-exact builds of `bun run build && node scripts/check-bundle-size.mjs`, base a87391cd2 copied to `/tmp/ethio-scratch/stage2-b2/base/` by `git archive`, mine on 4c897b06a; dev's merge and ruling 2 changed no file under `src/`, so the numbers stand for `02116e0d0`; both `Bundle budget OK`): the entry `index` 131.4 KiB both, `shared-shell` 32.2 KiB both (their file hashes differ). Nine pages moved by 0.1 KiB (base → mine): `/admin/ai` 320.5 → 320.6, `/admin/categories` 370.9 → 371.0, `/admin/images` 225.6 → 225.7, `/admin/safety-stop` 293.7 → 293.8, `/admin/translations` 327.2 → 327.3, `/admin/users_/$userId` 309.2 → 309.3, `/dev/primitives` 235.6 → 235.7, `/dev/style` 271.5 → 271.6, `/dev/tall` 211.7 → 211.8; every other page's line is identical. Cause (read, not measured per file): the only client-reachable source change is `JOB_NAMES` in `src/lib/schemas/jobs.ts`. No page's ceiling is within 0.5 KiB of its size (computed from my build's lines), so no ceiling moved. The chunk graph: unchanged set of entry-closure files (`diff` of the two outputs shows only the two hashes and the nine lines).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "job_lease_take" src/server/jobs`, `rg -n "JOB_NAME_KEY" src`, `rg -n "newBed|placeSeller|reapAds|reapPlaces|screening-ads" e2e`, `rg -n "jatpuhfdjfzctjipklmk" scripts/feed-bench.ts`, `rg -n "storage-purge" scripts/conformance/answer-shapes-allowlist.txt`.

- The lease-take/lease-release/finish boilerplate stands in three jobs: `src/server/jobs/name-check-catchup.ts:63`, `src/server/jobs/storage-purge.ts:52`, `src/server/jobs/screening-run.ts:76` (mine follows INC-1383's boolean check as `name-check-catchup` does). One shared runner is not built here (not in the brief).
- `scripts/conformance/answer-shapes-allowlist.txt:4` still carries `storage-purge.ts`'s lease check (`lease.data !== true`, a non-boolean reads as `busy`), the form INC-1383 replaced in the other two jobs.
- `src/features/admin-operations/job-names.ts:7`: `JOB_NAME_KEY` has no entry for `screening-run`, so the job shows its identifier (the brief's `no-new-string`; a Lovable/Cursor later item).
- Ruling 2 removed the second scratch-ad seeder (`e2e/helpers/screening-ads.ts`): `rg -n "newBed|placeSeller|reapAds|reapPlaces|screening-ads" e2e` now finds only `placeSellers` in `e2e/post-wizard-details.spec.ts` (a local list, not a reader, as the ruling says). The older copies in `e2e/screening-pipeline.spec.ts` (`heldAd`, `refusedAd`, `asked`) stay for Lovable's item B5.
- `docs/features/ci-local-backend.md:50` names `scripts/feed-bench.ts` line 26 for the staging reference; the reference stands at line 46 at the base and at HEAD (a stale census line, not caused here).
- `src/server/screening/clean.ts`: a bare host without `https://` (for example `example.com`) is not masked, by the brief's definition of the link pattern (a scheme, `www.`, `t.me/`, `wa.me/`); the judges report it under `contact_in_text`.

## 7. Allowlists and guards

- New: `scripts/conformance/screening-rules-hash.txt` (the digest record of CF-SCW-2; no allowlist grammar); no allowlist line added anywhere, none removed. `scripts/conformance/non-null-allowlist.txt` unchanged (the `!` in `scripts/feed-bench.ts` are the base's lines, moved inside the file; CF-NN-1 passes). `listing-levels-allowlist.txt`, `provider-errors-allowlist.txt`: unchanged (two law findings were fixed in the code, not allowed; §10).
- New guards: CF-SCW-1 (worker's folder: no table, no database call beyond the three doors, no client import), proven on two planted cases (CF-SCW-1b); CF-SCW-2 and CF-SCW-3 (the rules modules' text against `RULES_CONSTANT`), each proven on a planted change. They are test-only censuses: their caller is the unit suite (`wired.test.ts`'s domain holds no `*.test.ts`), run by `bun run checks`' laws step, which passes.

## 8. Strings

None. FLAG `no-new-string` holds: no file under `src/features`, `src/components`, `src/i18n` or `src/routes` changed (the list in §2 shows none), and `checks`' i18n usage-map step passed.

## 9. Migrations

The six files of the first chat (unchanged since stop 1: `git diff --name-only af383fb0c HEAD -- supabase` answers no path):

| # | file | sha256 | mark |
|---|---|---|---|
| 1 | `20261206150143_2d8072e3-c63d-4dd3-a8b7-b9063fc2e3fc.sql` | f07935d0c9c0c5e219b207368bde80ffe4a53e28713c299e0cd663b0eb1acde9 | 20261206170000 |
| 2 | `20261206150243_72338c26-0636-4c94-bbf6-74f2620cefc0.sql` | 847fa1db98d7d987c322fbbf828e8a94b2067c5b152d1c4b5393851e266e28f6 | 20261206170100 |
| 3 | `20261206150343_91de744b-17ac-46a5-82bf-8d527f7c77ac.sql` | 575a59f891384c15b428c3e2f0a82cda7967875059e1b18b3144b8c616f3becc | 20261206170200 |
| 4 | `20261206150443_81313935-77b3-40b2-9782-fd1a4c457f53.sql` | be3769e0b1f4814af9d8bf79606ca7c143736bc1444bfc700a495dda17262ed7 | 20261206170300 |
| 5 | `20261206150543_70081f04-270c-4d6c-8c18-bfdecbd2ee78.sql` | 3ffbe6255dd96a77675e4d214a5b0a448e6e1b2284c2fab7147464348e5fb08b | 20261206170400 |
| 6 | `20261206150643_1ffee419-d75b-42d4-b751-9ac2de281d1c.sql` | b29ae8e98c547a62021cac9e04d08b9a93792fd77a032958b680c904c50d01de | 20261206170500 |

Apply pairing (the operator's, stop 1): applied on ethio-staging; the staging migration parity preflight of the browser runs above printed `migration parity OK … (newest: 20261206150643_1ffee419-…)`. `bun run db:proof`'s last line from the first chat's final tree (no migration changed since): `db:proof PASS (production-shaped) — applied 623/623, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (139 write doors), CLI 2.120.0, cold, 66 s`. This chat did not run `db:proof` again.

## 10. Departures

- Part G and its SCOPE (`scripts/feed-bench-market.ts`, `scripts/feed-bench.ts`, `scripts/feed-bench.test.ts`, `docs/features/feed-engine.md`) are the ruling's, in the ruling's words ("SCOPE gains …"). FBP-1 is "a browser spec of its own" — my decision, named: `e2e/feed-bench-path.spec.ts`, with the area `feed-bench` in `scripts/e2e-select.ts`. Its scale is 30 ads plus 5 hot rows over 2 sellers; its country is the worker's own slot of the scratch pool (`scratchCountryCode`), so the two projects never meet on one code (`seedBench` takes the picker as a last parameter, default `freeScratchCode`, which the weekly run uses unchanged).
- The bench's seed and measure became exported functions (`seedBench`, `measureBench`) so the proof runs the bench's own path rather than a copy; `main`'s order and its status text are the same (FB-1..FB-11 pass unchanged).
- The five new browser tests went to a new spec, `e2e/screening-judge.spec.ts`, because `e2e/screening-pipeline.spec.ts` stood at 22 tests and five more would pass the census limit of 25 (`e2e-spec-size`); that file's seeding was first moved to `e2e/helpers/screening-ads.ts`; ruling 2 deleted that file and both specs now read part 1's `e2e/helpers/screening-paths.ts` (mapping below). The brief names `e2e/screening-pipeline.spec.ts` as a Lovable-lane file ("TWO LANES OPEN"): its tests and ids are unchanged, only its local seeding became imports.
- Six migrations, not five (stop 1's decide-and-name, DEC-322).
- My commits were not all green. `504397b16` carried a literal tier word in `e2e/helpers/screening-ads.ts` (CFL-1, the level census) and `2ae59a010` a mocked error with an invented message in `src/server/screening/doors.test.ts` (PROVERR-1); both were found by the laws run on the whole tree (not run after each of those two commits) and fixed in `513494f21`. `9b17f8e3e`'s `screening-run.test.ts` read a caught error with `String(error)` (ERRT-6), found by `bun run checks` and fixed in `4c897b06a`; the checks were then run again whole and are green. The rule "a commit is never red" was broken for those commits; the final tree is green.
- STOP 2 and ruling 2: the pull request conflicted with `origin/dev` 538feac99; the operator updated it with dev (`b9242e67b`) and ruling 2 followed (item 1 taken by `git merge --ff-only origin/cursor/stage2-b2`; item 5, no migration, holds).
- Ruling 2 item 2, roadmap line 3: written by script (`4fa9728a4`). The operator's merge left an extra blank line in `roadmap.md` that failed CI's prettier check (run 47718779544, §11); the commit removed it.
- Ruling 2 item 3, the helper mapping (`02116e0d0`): `Bed` → `ScreeningReap` (`screeningReap()`); `placeSeller` → `withPlace(reap, seller)` / `scratchSeller(reap)`; `reapAds` and `reapPlaces` → `reapScreening(reap)`; the local `seedAd` → part 1's `seedAd(reap, seller, status, more)`; `jobsOf`, `verdictsOf` and `listingRow` moved into `e2e/helpers/screening-paths.ts`. `heldAd`, `refusedAd`, `asked` and the spec's own seller helpers are left alone (item B5 of Lovable's lane).
- Departure from ruling 2 item 3 ("it gets no deletions-list line"): I added one line for `e2e/helpers/screening-ads.ts` to `docs/tracking/intentional-deletions.txt` (`9cd1ae036`). Cause: CI's guard reads `GITHUB_EVENT_BEFORE..HEAD`, the range of the push, and the push `b9242e67b..4a293cf45` held the file's first add on this branch and its deletion; run 47728853863 failed that one step. Locally the guard reads only `HEAD^..HEAD`, so `checks` could not show it (§12).
- Open premise: whether Playwright loads the pure orchestrator through the `@/` aliases — it does (SJB-1..4 pass); no separate copy of the worker exists for the helper.

## 11. CI

- Base's CI: `ci-status.md` of ci-evidence for a87391cd2: Conclusion SUCCESS (run 47617690891); two-step SHA check done in the first chat and re-read from the stop report; `origin/dev` 538feac99 CI success (run 47701824765).
- Earlier turns' reds fixed first: none (the base was green).
- Runs of this pull request: `af383fb0c` run 47668191496 failed the staging preflight (before the operator's apply; not re-run, per ruling 1). `4c897b06a`: no `CI` (the pull request conflicted with dev, so GitHub started none; only CodeQL ran). `b9242e67b` (the operator's merge) run 47718779544 failed two steps: the format check and the component tests (the `CF-BRIEF` laws), both from one extra blank line in `roadmap.md` left by the merge; fixed in `4fa9728a4` by script. `4a293cf45` run 47728853863 failed one step, "No unexplained deletions" (§10); every other job passed; fixed by the manifest line in `9cd1ae036`.
- The run on the last code commit: `gh pr checks 177 --watch --interval 60` on `9cd1ae036`: `CI` run [47730033205](https://github.com/tesfayekb/ethio-marketplace/actions/runs/47730033205) conclusion success: Build, typecheck, lint; Component tests; Changed test files, each alone; Migration linter; Semgrep; Gitleaks; Hardcoded string scan; i18n used-on map; Import gate; Listing-write seam; Browse-path guard; Marketplace weight guard; Dependency audit; E2E preflight (migration parity, staging); E2E (Playwright, ethio-staging); Lovable branch guard ran; Scope; CodeQL and its three Analyze jobs. **The lanes did not run:** `E2E lanes` and `First-paint bundle budget` are skipped and `Promote to main` is skipped, because the scope step answered `DEC-365 lanes: skipped: draft pull request` (the brief keeps the pull request a draft). So CI has not yet run the browser lanes or the bundle budget on this tree; they run when the pull request is made ready, which is the operator's. My own browser runs on staging (§5) and the first-download numbers (§5) stand in until then.
- Earlier turns' reds fixed first: none (the base was green).

## 12. Limits

- CI on the last commit did not run the browser lanes or the bundle budget (draft pull request, §11).
- The local deletions guard reads only the last commit; `GITHUB_EVENT_BEFORE` is not passed through `bun run checks`, so the push-range failure of run 47728853863 could not be seen locally.
- No local run of the lanes' temporary backend: the browser runs above are on ethio-staging (CI proves the rest).
- The `[ssr-error]` counts of the browser runs were not tallied; the J-audit was not run locally.
- `gitleaks` and `actionlint` could not run on this machine (linux/x64 binaries); the dependency audit's advisory service is unreachable; the staging parity preflight of `checks` needs credentials the script never holds (the e2e runs' own preflight passed).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b2.md --root .` on the final tree answers six `CF-BRIEF-6` findings (the brief's `file :line` anchors in `src/server/ai/tasks.ts` and `src/server/ai/meter.ts` moved with my own additions: the anchors are for the base); the run the ruling asks, `--at a87391cd2`, answers `no finding`.
- A real model was never called: the judges ran only through the scripted judge of the browser spec and the stand-in; the unit costs of the two features are estimates until the first measured run.

## 13. Findings

- The review's earlier MAJOR (the second scratch-ad seeder) is resolved by ruling 2 (§10); the review reads 0 MAJOR.
- MINOR: part 1's `seedAd` in `e2e/helpers/screening-paths.ts` holds `"ET"` and `"ETB"` literals (K4); they are dev's lines, reported and not touched.
- MINOR: the lease boilerplate in three jobs and `answer-shapes-allowlist.txt:4` (§6).
- MINOR: `docs/features/ci-local-backend.md:50` line number stale (§6).
- Process: the weekly Feed bench gave no verdict from 22 Nov to this merge because nothing on a push ran its path (INC-1519); FBP-1 closes it. Any other weekly or manual script that writes to staging with direct inserts (`rg -l "from\(\"countries\"\)" scripts`) has the same exposure to a later rule; the census for this lane read only the bench's own six tables.
- `JOB_NAME_KEY` has no entry for `screening-run` (§6).

## 14. Records

DEC — none beyond the ruling's own DEC-589 (the supervisor's).

INC — INC-1519 FIXED (found by the weekly Feed bench of 6 Dec; DEC-589): the bench's scratch market is a registered market before its settings row; FBP-1 proves the bench's database path on every push. Cause: C2b's trigger `market_row_check()` refused the bench's `market_settings` insert for a country with no `markets` row; nothing on a push ran the bench's path, so the bench gave no verdict from 22 Nov to this merge.

INC — INC-1490 FIXED: the shipped severe codes are pinned (`screening_policy.pinned`, a table CHECK and the floor's row rule); `admin_set_screening_policy` reads the pin, so no pinned row moves off severe, retires or takes a market (DEC-578).

INC — INC-1518 FIXED: the helper's claim is aimed at its job (`screening_claim`'s `p_job`) and takes its version from the claim's answer, so two moves in lockstep no longer take each other's job; SPM-1 and SCD-7 hold it.

register row — the screening resource's row gains "a policy code's meaning and pin are data on its row" → `screening_policy` → the migration's proofs and the floor → exceptions: none. The AI gateway's row gains "a day budget is the gate's" (`ai_features.daily_budget_cents`, `ai_feature_gate`). The worker's doors' row gains the aimed claim and the policy in its answer. A new row: "the screening worker — `runScreening` over the three doors and two judges, one `screening-run` job" → `src/server/screening/worker.ts`, `src/server/jobs/screening-run.ts` → CF-SCW-1..3, SJW, SJK → exceptions: none.

changelog — Stage 2, pull request B, part 2 (first half): the screening judges — a policy code's meaning and pin as data, the rules version, the claim that carries the rulebook and can be aimed at one job, the day budget of an AI feature, the cleaning, masking and rules check, the two judges (`screening_first`, `screening_second`) on the gateway, the screening worker and its `screening-run` job (shadow while a market's switch is off); the weekly Feed bench registers its scratch market (INC-1519) and its path is proven on every push (FBP-1).

roadmap — tick the first half of Stage 2, pull request B, part 2 (the judges and the worker); the second half (the start at publish, the forcing list, a doubted photo's bytes, the meaning's door, the AI page's field and names) stays open.

slip — the bench's operator step: after the merge, start the weekly Feed bench by hand once (Actions → Feed bench → Run workflow, on `dev`, when no CI, Nightly E2E or Guard Proof run is queued or running); its first PASS is the evidence that INC-1519 is closed on the real tables.
