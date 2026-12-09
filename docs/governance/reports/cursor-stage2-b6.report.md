# Stage 2, pull request B, part 2: the judge in the shadow, second half, fourth task — a doubted photo read by the second AI, and the translate route's flag from its own writes — report

Base: dev 8c48dedca · Final commit: b308af329 · Brief: docs/governance/briefs/cursor-stage2-b6.md (sha256 01c7bd0bf529f1779c774231e4c9f38553f74c88015ac97192807d5b4221f729); ruling 1: docs/governance/briefs/cursor-stage2-b6-ruling-1.md (sha256 9afc9f50ff06c0489eb3f3336f773efb4495ad6ef69fe111ea19c0925422cb0f); data file sha256 fe7ecc7f54f0cf558a288209ced13a9d138d4c6a493e33d62c5b6636a163e21f
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on b308af3

CI at the start of the second chat: the base `8c48dedca` was green (dev's run 48346886887, per the brief); `origin/dev` has since moved to `c6859fbf0` (section 11 and Departures D12). The branch's run 48385826491 on `1052af2a3` was red in one job only, `E2E preflight (migration parity, staging)` (`gh run view 48385826491` lists that one failed job) — class (a), expected (STAGING BEHIND, ruling 1 point 3); staging holds the six files now (this chat's browser runs' preflight printed "migration parity OK … (newest: 20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql)", and the pull request's preflight job passes on `b308af329`).

## 1. Done / not done, by part and step

Part A (a doubted photo read by the second AI) — done on the app side; the six migrations are the first chat's (steps 0–3, stop report `docs/governance/reports/cursor-stage2-b6.stop-1.md`, ruling 1 and its correction `1052af2a3`).

| Commit | What |
| --- | --- |
| `07e1f118d` | `readObject` (src/server/media/storage.ts), SOR-1..5 |
| `32b861831` | the claim names each photo (`claim-shape.ts`), the judge material carries the labels (`judge-material.ts`, `doubtedPhotos`), SDM-1..5 |
| `6022a5e26` | the answer's photos word, `photos` box and stand-in marker (`judge-answer.ts`, `judge-fields.ts`), SDA-1..3 |
| `d9237dabb` | the second judge and the appeal read photos: tasks' `images` and version 2, instructions from the data file, rules constant 5 and its digest, SDP-6/7 |
| `e9adc7fa9` | the worker's `photos` dependency and the job's reader (`screening-photos.ts`), SDP-1..5, SDP-8, SPH-1..3, SJK-5 |
| `b3a6068fd` | Part B (INC-1561): the translate route counts `flagged` from the write's own answer, RFL-2 re-pointed, RFL-4, RFL-5 |
| `f41460680` | the two censuses: CF-STORAGE-READ-1..3, CF-RDP-1..3 |
| `38a870854` | SDP-9..12 in `e2e/screening-pipeline.spec.ts`, the photos helper, the planted read of `pipelineMove`, the spec-size allowance |
| `b308af329` | the feature guides and the moderation design |

Steps: 0–3 done in the first chat; 4 (the app side) done; 5 (tests by id, the owed whole runs) done, section 5; 6 (`bun run checks`, docs, self-review, `gh pr ready` first, one push) done: the pull request was marked ready, then one push of `b308af329`; 7 (this report; CI green on `b308af329`, section 11; the report's own commit; the pull request comment) done.

Ruling 1, point by point: (1) read and accepted; (2) the correction to file 5 is in the repository (`1052af2a3`, by the first chat); (3) the staging apply was the operator's — staging held all six files when this chat first ran the browser tests (no staging preflight red on this push is expected); (4) for the app side: SDP-11 and SDP-12 plant their fit with a photos word and one case without it shows none (SDP-11's `unworded` and `noFit` ads); the photos box and the fit's photos word are offered to the second judge and the appeal read only (the instructions of the first judge are unchanged and `judgeAnswerOk` refuses either in a call without images); the worker's check stands (images sent and no photos word is a failed try, `worker.ts` `sentImages`); the route test's stand-in door answers `{ ok: true, flagged }`; the comment in `judge-answer.ts` moved with the box.

Part B (INC-1561): done; `admin_machine_translation` (file 6) answers `{ ok: true, flagged }`, the route counts from it, no `admin_list_translations` read-back remains (`rg -n "admin_list_translations" src/routes src/server` → only the negative assertion `src/routes/api/translate.route.test.ts:573`).

Not done: nothing the brief names is left. Owed to the operator: apply nothing more to staging; the ethio-prod applies after the merge (section 14, operator's steps).

## 2. Files changed

`git diff --name-only 8c48dedca` at `b308af329` (this report is committed on its own after CI and is not in the list):

```
docs/features/admin-screening.md
docs/features/ai-gateway.md
docs/features/ci-guards.md
docs/features/media-pipeline.md
docs/features/routes.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/features/translations.md
docs/governance/briefs/cursor-stage2-b6-data.json
docs/governance/briefs/cursor-stage2-b6-ruling-1.md
docs/governance/briefs/cursor-stage2-b6.md
docs/governance/moderation-design.md
docs/governance/reports/cursor-stage2-b6.stop-1.md
e2e/helpers/screening-judge.ts
e2e/helpers/screening-moves.ts
e2e/helpers/screening-photos.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/conformance/ai-task-versions.txt
scripts/conformance/e2e-spec-size-allowlist.txt
scripts/conformance/route-door-permissions.test.ts
scripts/conformance/screening-rules-hash.txt
scripts/conformance/storage-reads.test.ts
src/routes/api/translate.route.test.ts
src/routes/api/translate.ts
src/server/ai/tasks.ts
src/server/jobs/screening-photos.test.ts
src/server/jobs/screening-photos.ts
src/server/jobs/screening-run.test.ts
src/server/jobs/screening-run.ts
src/server/media/storage.test.ts
src/server/media/storage.ts
src/server/screening/claim-shape.ts
src/server/screening/judge-answer.ts
src/server/screening/judge-fields.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-material.test.ts
src/server/screening/judge-material.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/rules-check.test.ts
src/server/screening/rules-version.ts
src/server/screening/worker-types.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
supabase/migrations/20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql
supabase/migrations/20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql
supabase/migrations/20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql
supabase/migrations/20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql
supabase/migrations/20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql
supabase/migrations/20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql
```

50 files, 4471 insertions, 147 deletions (`git diff --stat 8c48dedca..HEAD`). New files, proven by `git ls-files --error-unmatch` (10 of 10 tracked): `e2e/helpers/screening-photos.ts`, `src/server/jobs/screening-photos.ts`, `src/server/jobs/screening-photos.test.ts`, `src/server/media/storage.test.ts`, `scripts/conformance/storage-reads.test.ts`, `scripts/conformance/route-door-permissions.test.ts`, the three briefs files and the stop report; the six migrations are new too. `src/integrations/supabase/types.ts` is NOT in the list: no signature, return type or table changed (stop report C5, accepted by ruling 1). The door manifest and its generated lists did not change either: `bun scripts/doors/check-doors.ts` answered "check-doors static OK: 266 manifest lines reconcile with the migrations' catalogue" on this tree.

## 3. Behaviour contract — answer tables before → after

| Surface | At `8c48dedca` | Now |
| --- | --- | --- |
| `screening_material(...).judge.photos[]` | `{id, order, check}` | `{id, order, check, doubted}`, and for a doubted photo only `card`: `{partition, key}` or null. `doubted` = an open review whose label is not `held`. Every ad with a photo takes a new fingerprint once (stop report C2). |
| `screening_claim` | builds its answer from the material | unchanged (C7); the photos arrive through the material |
| `screening_fit_ok` and the verdicts CHECK | `fit` = `{category}` | `fit` = `{category, photos?}`, `photos` yes / no / unsure |
| `screening_record` | a code of any box | a code of the box `photos` only at the passes `second` and `appeal`, only with evidence exactly `photo <order>` of a doubted photo; else `badValue:evidence`, nothing written (SDP-10 reads every refusal in the browser) |
| `screening_apply` | moves the ad; no photo changes | at pass second or appeal, decision pass or reduce, fit holding `photos`: each doubted photo no `photos` code names is shown (`unscreened` false), its review decided `second_ai` by no person, one `screening.photos_shown` audit row; a refusal, a hold, another pass, a fit with no photos word and the shadow branch show none (SDP-11, SDP-12) |
| `listing_photo_reviews.decision` | `allowed`, `approved_with_ad` | `+ second_ai` |
| the judge tasks | `screening_first`, `screening_second`, `screening_appeal` at version 1, no images | all three at version 2; second and appeal declare `images: { max: 12, maxBytes: 4_000_000, lowDetailAfterFirst: true }`; the first judge's task has none |
| the worker | `judges.call(pass, material)` | `judges.call(pass, material, images?)`; at second and appeal it asks the `photos` dependency for the doubted photos' images: a photo with no card, a failed read, a body that is no image, more photos than the cap, or fewer images than photos is a failed try (`unavailable`) with no call; an answer with images and no `fit.photos` (or the word with no image) is a failed try (`unusableAnswer`) |
| the rules version | code half `c4.…` | `c5.f2.s2.a2.…` (the rules constant 5, the three tasks at 2): no earlier verdict stands as current |
| `admin_machine_translation` | answered `{ ok: true }` | answers `{ ok: true, flagged }` |
| `POST /api/translate` | counted `flagged` by reading `admin_list_translations` (permission `translations:view`) after the writes | counts `flagged` from each write's own answer; no read-back; a write whose answer lacks `flagged` makes `flagged: null`, `flagRead: "failed"` (RFL-2); a holder of `translations:machine` alone presses with no server error line (RFL-5) |

Everything else is today's: the route's body, status codes and the other keys of its answer; every other door's answer.

## 4. Censuses

The STEP 1 census (consumers of the material's photos, of `fit`, of `flagged`, the definition of every function reading `listing_photo_reviews`, the tests) is in the stop report (`docs/governance/reports/cursor-stage2-b6.stop-1.md`, "STEP 1 — THE CENSUS"). Greps re-run on the final tree for this report:

- `rg -n "\.download\(" src scripts --glob '!*.test.*'` → `src/server/media/storage.ts:348` only (the mechanism's own; at the base the same grep over `src/server` was empty).
- `rg -n "admin_list_translations" src/routes src/server` → `src/routes/api/translate.route.test.ts:573` (`not.toContain`), nothing else.
- `rg -l "screening_record|screening_apply|screening_claim" e2e` → `e2e/helpers/screening-judge.ts`, `e2e/helpers/screening-moves.ts`, `e2e/screening-pipeline.spec.ts` (the specs that read the screening doors' answers: one spec file, run whole, section 5).
- `rg -n "approved_with_ad" src --glob '!*.test.*'` → none: no TypeScript reader of the review decision's words, so the new word `second_ai` meets no switch.
- The two patterns of `origin/dev`'s new census `src/test/translation-mark-writers.census.test.ts` (TMW-1: `\bai_(approved_value|note)\b` and `.from("translations" | "entity_translations")`), run by `rg` over `src` minus `src/integrations/supabase/types.ts` on this tree → no match. I did not run TMW-1 itself (the file is not in this tree: dev moved, D12).
- `rg -n "unscreened" src/server src/routes --glob '!*.test.*'` → `src/routes/api/upload/photo.ts:62, :352, :389, :457, :495` (the upload check's own hold, which writes the flag; none reads stored bytes) and `src/server/ai/tasks.ts:614` (the `photo_screen` task's comment). No other server reader of a photo's bytes or of `unscreened`.
- Banned patterns on the added non-test `src` lines (`git diff -U0 8c48dedca..HEAD -- src`, tests excluded): `any` as a type, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, a non-null `!`, `?? 0`, `?? "ET"` → no match in code (the word "any" appears three times in prose comments only). One bare `catch {` (`src/server/media/storage.ts:358`, finding 1 in section 13). The added `e2e/` lines hold no `.first()`, `waitForTimeout`, `.only(` or `.skip(`.

## 5. Tests

Added (by id, file): SDP-1..5 and SDP-8 (`src/server/screening/worker.test.ts`); SDP-6, SDP-7 and SDA-1..3 (`judge-tasks.test.ts`); SDM-1..5 (`judge-material.test.ts`); SPH-1..3 (`src/server/jobs/screening-photos.test.ts`); SJK-5 (`screening-run.test.ts`); SOR-1..5 (`src/server/media/storage.test.ts`); RFL-4, RFL-5 (`src/routes/api/translate.route.test.ts`); CF-STORAGE-READ-1..3 (`scripts/conformance/storage-reads.test.ts`); CF-RDP-1..3 (`scripts/conformance/route-door-permissions.test.ts`); browser SDP-9, SDP-10, SDP-11, SDP-12 (`e2e/screening-pipeline.spec.ts`).

Changed / re-pointed, with reasons: RFL-2 (re-pointed: a write whose answer carries no flag answers `flagged: null`, `flagRead: "failed"`, no read-back), `judge-tasks.test.ts` SJT-1 (the three versions and the images of each task) and SJA-5 (the answer shape, the stand-in marker), `rules-check.test.ts` (a `labelled()` helper: `JudgePhoto` gained `order`, `doubted`, `card`; the assertions are the same), `worker.test.ts` and `screening-run.test.ts` (the harness gains `photos`, the recorded `images`, and an `aiCall` mock that answers `photos: "yes"` when images are given; PROVERR-1's real fixture messages are used), `e2e/helpers/screening-judge.ts` (`runWorkerOn` takes a `photos` reader, default a failed read: the new required dependency).

Red-first (Part B, INC-1561), run again on the final tree for this report: dev's `src/routes/api/translate.ts` (`git show 8c48dedca:src/routes/api/translate.ts` written over the file by redirect) against this branch's tests — `bunx vitest run src/routes/api/translate.route.test.ts scripts/conformance/route-door-permissions.test.ts --maxWorkers=2` — `Test Files 2 failed (2) · Tests 10 failed | 17 passed (27)`: CF-RDP-3 (it finds the route's `admin_list_translations` read-back) and, in the route test, RFL-2, RFL-4, RFL-5, TRR-5, TRR-6b, TRR-8, TRR-12, TRR-18, TRR-19 (the last six are older tests whose stand-in door now answers `{ ok: true, flagged }` and which count no read-back); the file was then put back from `git show HEAD:…` (`git status` shows no change to it) and its tests are green in every later run.

Mutation checks of Part A, run for this report, each on a clean tree and put back from `HEAD` afterwards (`cmp` against a saved copy: identical): the worker without its image-count check (`read.images.length !== doubted.length` removed) turns SDP-3 red (`1 failed | 26 passed`); the worker without its photos-word check (the `sentImages !== (outcome.value.fit.photos !== undefined)` condition made `false`) turns SDP-5 red (`1 failed | 26 passed`). The rest of Part A is not a defect fix, so it has no red-first run.

Unit and law runs on the final tree: `bun run typecheck` — exit 0, run again for this report (inside `bun run checks`: `build-and-check › Typecheck` PASS 27 s, `Lint` PASS 28 s, `Format check` PASS 15 s); `bun scripts/doors/check-doors.ts` — "check-doors self-test OK: 36 finding kinds fired on their planted fixtures, the clean pair fired nothing" and "check-doors static OK: 266 manifest lines reconcile with the migrations' catalogue"; the touched areas — `bunx vitest run src/server/screening src/server/jobs src/server/media src/routes/api/translate.route.test.ts scripts/conformance/storage-reads.test.ts scripts/conformance/route-door-permissions.test.ts --maxWorkers=2`: `Test Files 22 passed (22) · Tests 186 passed (186)`; `bunx vitest run scripts --maxWorkers=2` ran inside `bun run checks` (laws-first, 196 s, PASS). `bun run checks` last lines:

```
checks (fast): 27 PASS · 0 FAIL · 870s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 28 NOT RUN · 977s
```

NOT RUN, each with its reason from the output (28 steps; the count by job): `scope` (2 steps) and `lovable-guard-ran` (1 step): they read the Actions API, which exists only in a GitHub run; `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan › Secrets scan (gitleaks, pinned)`: pinned binaries for linux/x64, this machine is darwin/arm64; the `Install dependencies` step of `build-and-check`, `component-tests`, `changed-tests`, `i18n-usage-map` and `bundle-budget` (5 steps: already installed; a package change is its own turn); `dependency-audit` (2 steps, its install and its audit: the advisory service is not reachable from here); `e2e-preflight` (4 steps: it compares migrations with ethio-staging through credentials the script never holds — the browser runs' own preflight read parity OK); `e2e` (6 steps: merging the lanes' artifacts, which live on GitHub); `promote` (4 steps: only CI promotes); `semgrep › Upload SARIF` and its warn step (2 steps: GitHub only). The first-download budget is inside the checks: `bundle-budget › Check the first-paint budget` PASS, "0 NEAR (DEC-296's one band)". This turn changes no client code, so no page's ceiling moved.

Browser (staging held the six files; retries 0; every output kept under `/tmp/ethio-scratch/cursor-stage2-b6/`):

- SDP-9, SDP-10, SDP-11, SDP-12, each alone by `--grep`, in `mobile-360` and in `desktop-1280`: 8 runs, each `1 passed`.
- The owed whole run (the brief's `rg -l "screening_record|screening_apply|screening_claim" e2e` names one spec): `e2e/screening-pipeline.spec.ts` whole — `mobile-360` `31 passed (11.1m)`, `desktop-1280` `31 passed (12.0m)`.
- Beyond the brief: `e2e/screening-judge.spec.ts` whole (its helper `screening-judge.ts` changed) — `mobile-360` `10 passed (3.3m)`, `desktop-1280` `10 passed (3.4m)`; `e2e/admin-screening.spec.ts` SC-19 by id (a pipeline pass move over an ad whose photo is held: it must still show nothing) — `1 passed` in each project.
- `[ssr-error]` lines in those outputs: none found (`rg -c "\[ssr-error\]"` over the eight files printed no match).
- J-audit (J1–J9 read against SDP-9..12): J1 every row is namespaced (`RUN`, `rand()`, `SCRATCH_PREFIXES`; the photo key is `e2e-<RUN>/screening-…`); J3 no real reference row is edited — the markets, policy codes, sellers and ads are scratch, removed in `afterEach` (`reapScreening`); J4 counts are read per row through the service client; J5 no locators (door tests, no page); J7 seed before the call, each state read back before the next step; J9 one pooled account per test through `scratchSeller`.
- What CI proves instead: every test in its lane in both projects, and the repeat lane for the changed spec (DEC-283).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "\.download\(" src scripts`; `rg -n "admin_list_translations" src e2e`; `rg -n "listing_photo_reviews" e2e src`; `rg -n "seedShapedPhoto|seedPhotos|heldPhoto" e2e`; `rg -n "photo_file_refs|storage_purges" e2e src`.

- Stored-object reads: no sibling — `src/server/media/storage.ts:348` is the only `download` (the census CF-STORAGE-READ-3 holds it).
- Route door permissions: no route in `src/routes` calls a door outside its own permission (CF-RDP-3 on the tree).
- Scratch photo planting (the concern of `e2e/helpers/screening-photos.ts` `plantPhoto`): the one other writer of `listing_photo_reviews` in `e2e/` is `e2e/admin-listings-detail.spec.ts:97` (`heldPhoto`: `seedShapedPhoto`, an update to `unscreened: true`, then an inline insert of a `fail` / `weapon` review); `e2e/helpers/photos.ts:134` (`seedShapedPhoto`) and `e2e/helpers/ad-page.ts:162` (`seedPhotos`) store photo rows with `unscreened: false` and no review. The other mentions of the table are reads (`e2e/photo-pipeline.spec.ts:1863, 2112, 2130, 2147`, `e2e/admin-screening.spec.ts:1225, 1322`, `e2e/admin-listings-detail.spec.ts:140`), one list of tables (`photo-pipeline.spec.ts:1899`) and the pool's reset map (`e2e/helpers/pool-reset-map.ts:58`). I searched these before writing `plantPhoto`: none plants a doubted / held / decided / bare state by one call. Left as they are: outside the brief; a later turn may fold `heldPhoto`'s inline insert into `plantPhoto`.
- The photos word and the fit for a planted pass verdict: `e2e/helpers/screening-paths.ts:150` `plantVerdict` (inserts a verdict with no `fit` and no `codes`) is a sibling of `pipelineMove`'s planted read; its callers (`screening-paths.ts:184, :204`, `e2e/admin-services.spec.ts:1777`) plant refusals (`"refuse"`), never a pass over an ad with a doubted photo, so it needs no photos word; left.

## 7. Allowlists and guards

- `scripts/conformance/e2e-spec-size-allowlist.txt`: `e2e/screening-pipeline.spec.ts#27` → `#31` (count of tests after SDP-9..12), reason now "cursor-stage2-b5's brief puts SWL-1 to SWL-4 and cursor-stage2-b6's brief puts SDP-9 to SDP-12 in this file beside the claim's tests, on its shared helpers; split by area in its own turn", until 2027-03-31 (unchanged). The line's own law says a count only falls; see Departures D6.
- `scripts/conformance/ai-task-versions.txt` (GWC-16): `screening_first | 1 | 7ee2c590…` → `| 2 | a2cfcaac…`; `screening_second | 1 | 88c3a75e…` → `| 2 | ee298cf0…`; `screening_appeal | 1 | 5b5a3a50…` → `| 2 | 1a378649…` (the shared answer fields changed for all three tasks, and the second judge's and the appeal's instructions and images changed too; the guard names the version and the hash).
- `scripts/conformance/screening-rules-hash.txt` (CF-SCW-2): `constant 4` → `constant 5`, `sha256 42caa98f…` → `sha256 de733d6d…` (the digest of the rules modules `judge-fields.ts` and `judge-material.ts` as they stand now).
- Guards that ran and held: CF-SCW-1 (the worker's folder reads no storage: `photos` is a dependency), CF-SCW-2/3, GWC-16, CFD-1 (every e2e call of `screening_record` in SDP-10 reads its answer by `ok` or as the raised refusal), CF-E2E-SIZE-1, TI-1 (unique test ids), PROVERR-1, the door manifest static check and its self-test (36 finding kinds fired), the two new censuses with their self-tests (a planted bypass of each is refused: CF-STORAGE-READ-1, CF-RDP-1). No new allowlist line was added to either census.

## 8. Strings

None. The brief says no new string; no `t(` key is touched (the i18n usage map equals a fresh generation: `checks` › `i18n-usage-map › The build's map equals a fresh generation` PASS; I ran no `bun run i18n:usage` because no key moved). The judge instructions' English sentences are model prompts, not user-visible strings, and are copied from the data file `docs/governance/briefs/cursor-stage2-b6-data.json`. I wrote no Amharic.

## 9. Migrations

Six files, all the first chat's, unchanged since the correction `1052af2a3`; applied to ethio-staging by the operator after the ruling (this chat's browser runs read parity OK, newest `20261209174500_cfa6ec5f-…`); never applied by me anywhere.

| file | sha256 (`shasum -a 256` on this tree) | mark | apply pairing line |
| --- | --- | --- | --- |
| `20261209174000_f3f8167d-7eb6-4227-89be-bcc4b24991c5.sql` | `f1fe869ef6e3056dda57c98b25968c302917e04788370464cd72ec17d0cad080` | `20261209190000` | apply f3f8167d → expect mark 20261209190000 |
| `20261209174100_1b227e86-bb43-43a6-a9de-3f55c058864c.sql` | `d68abcad6c47f4d15af8dfd82fe056b2a81cf4bc9b13cfe395d8d2fc781de052` | `20261209190100` | apply 1b227e86 → expect mark 20261209190100 |
| `20261209174200_e5900dd6-4e27-46c2-b339-a9dcde5068d7.sql` | `5a26ac544f327c461d0502b4937e034625f36defdb9ad536bfc75415d26986bf` | `20261209190200` | apply e5900dd6 → expect mark 20261209190200 |
| `20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql` | `4d936f83d8d44fbabff62b6df2ee19077603c846db2802e767774bfd429333e7` | `20261209190300` | apply 09c05624 → expect mark 20261209190300 |
| `20261209174400_5c2a5a25-0ee0-45be-aab3-100f593282bb.sql` | `944044ca9187984ff2af04e4a05236a75fd7b1b48d9524b16e6c41c469f84f9f` | `20261209190400` | apply 5c2a5a25 → expect mark 20261209190400 |
| `20261209174500_cfa6ec5f-6282-4103-b943-af8bc06948e7.sql` | `eb00c38dc0eb6581c3ff47fdf5a82dd14cad620998d5d6315fdec081e703e7c0` | `20261209190500` | apply cfa6ec5f → expect mark 20261209190500 |

Old and new md5 of every redeclared body are in the stop report ("Old and new md5 of every redeclared body"); file 5's new md5 is `d005967889ef6626705882867a81b360` after the correction. `bun run db:proof --fresh` on the final tree (this chat, after the last code commit; then `--stop`), last line:

```
db:proof PASS (production-shaped) — applied 654/654, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (143 write doors), CLI 2.120.0, cold, 84 s
```

## 10. Departures

- D1 — The worker's `photos` dependency and the job's reader are one commit (`e9adc7fa9`), not two. The dependency is required in `ScreeningDeps`, so the worker alone does not typecheck and the reader alone has no caller; a commit is never red.
- D2 — `src/routes/api/translate.ts`: the prototype kept a `written` set that the count no longer reads; I removed it (a variable nothing reads after the change) and re-worded the header's line that named the read-back. A mechanical consequence of the change, not a behaviour change.
- D3 — `src/server/media/storage.test.ts` makes its R2 credentials at run time with `randomBytes` (rule 50: no secret-shaped literal); the prototype's test text is otherwise verbatim.
- D4 — The three judge tasks are at version 2, including `screening_first`, whose instruction is unchanged but whose answer fields (the shared `JUDGE_FIELDS`: the photos box and the fit's photos word) changed; GWC-16 named the version it demanded and the hash. (Dev is at version 1 for each; the brief says 2.)
- D5 — The CF-SCW-2 digest was rewritten each time a rules module changed (constant raised once, to 5, as the brief says); the digest in the file is the one of the final tree.
- D6 — `scripts/conformance/e2e-spec-size-allowlist.txt` moves from 27 to 31 tests. The line's header says a count only falls; the brief names `e2e/screening-pipeline.spec.ts` for SDP-9..12, and cursor-stage2-b5 moved this same line the same way for SWL-1..4. A later turn should split the file by area (the line says so); I did not split it (out of scope). The supervisor may prefer a new spec file for the four tests: say so and I move them.
- D7 — Helpers under `e2e/helpers/` changed, although the brief's owed-run sentence assumes none: `screening-judge.ts` (the new required dependency `photos` of `ScreeningDeps`: a typecheck consequence; default a failed read, so no existing test changes meaning), `screening-moves.ts` (`pipelineMove` takes an optional fourth parameter, a `PlantedRead` — the planted `pass` verdict's `fit` and `codes`; left out, the verdict is what it was, which SC-19 relies on), and the new `screening-photos.ts` (`plantPhoto`, `photosOf`, `photosShownOf`). Ruling 1 point 4 asks the harness helpers that plant a pass to plant a photos word; I read it as covering these. Consequence for the owed run: the helper's consumers were run too (section 5): `screening-judge.spec.ts` whole and SC-19 by id, besides the owed `screening-pipeline.spec.ts` whole. `admin-services.spec.ts`, `screening-readings.spec.ts` and the rest of `admin-screening.spec.ts` (other `pipelineMove` users; the default call is unchanged) were not run locally; CI runs them.
- D8 — The image rules of the two tasks are the brief's exactly (no `all: true`). The gateway then drops a bad image silently, so the worker and the reader enforce the count, the mime type, the byte ceiling and the cap themselves (a failed try rather than a short call). Suggestion in section 13.
- D9 — No types patch (stop report C5; ruling 1 accepted it).
- D10 — Mechanical edits the guards demanded, named: `rules-check.test.ts` (`labelled()` for the widened `JudgePhoto`), `screening-run.test.ts` and `worker.test.ts` (the harness' new dependency and image record), `judge-tasks.test.ts` SJT-1 and SJA-5 (versions, images, answer shape).
- D11 — Documents beyond the brief's two feature guides and the moderation design: `docs/features/screening-judges.md`, `screening-pipeline.md`, `media-pipeline.md`, `ai-gateway.md`, `translations.md` (the standing allowance: a structural change updates its feature guide) and `routes.md` (line 81, the translate route's count).
- D12 — `origin/dev` moved during the turn: `8c48dedca` → `c6859fbf0` (`git diff --name-only 8c48dedca..origin/dev`: `scripts/conformance/user-facing-manifest.txt`, `src/features/admin-safety/readings-page-states.test.tsx`, `readings-page.tsx`, `safety-service.test.ts`, `safety-service.ts`, `src/test/translation-mark-writers.census.test.ts`). None is in this task's scope or named by it; I did not merge or rebase, and say so for the supervisor's ruling. The new census finds nothing in this tree (section 4).
- Rulings in the turn: ruling 1 (above); the stop 1 corrections C1–C7 and D1–D3 are the stop report's and were accepted by it.
- The owed browser runs were run beyond "by id" where section 5 says; the staging apply the brief expected to gate the browser steps had been done by the operator.

## 11. CI

The base, dev `8c48dedca` (the first six lines of `ci-status.md` as the stop report recorded them when `origin/dev` was at the base): Commit `8c48dedca59f90dc36f9c6d84e057d023c20c564` (short `8c48ded`); Conclusion **SUCCESS**; Completed (UTC) 2026-12-09T16:27:28Z; Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48346886887 (20 jobs, per the brief). Step 2 of the SHA check: the reported commit equals the base. Dev has moved since (D12); its newest completed run, read from `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6` this chat: Commit `c6859fbf0abc97b0805c6aeb0cab48445b4b513d` (short `c6859fb`), Conclusion **SUCCESS**, Completed (UTC) 2026-12-09T20:34:39Z, Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48396921467, Lanes: skipped — the code tree was proven by run 48384835172 (`pull_request`, `lovable/next`, head `d9034e3`); the reported commit equals the commit I read.

Reds of earlier turns: none was waiting at the start of this chat (dev green at the base and at its newest run).

Reds of this pull request's own runs, before the last code commit:
- Run 48371437558 on `3a506064d` (the migration stop): one failed job, `E2E preflight (migration parity, staging)` — class (a), STAGING BEHIND, expected; named by ruling 1 point 3 ("Do not re-run it"); not re-run.
- Run 48385826491 on `1052af2a3` (the file 5 correction, the draft): the same one failed job (`gh run view 48385826491` lists only it) — class (a), expected until the operator applied the six files; not re-run. Its cause is cleared: staging holds the six files and the job passes on `b308af329`.
- Run 48410198528 on `1052af2a3` (started by my push, `pull_request`) ended `cancelled` — class (d), superseded by the run of `b308af329` the same minute (`gh run list`: created 21:32:01Z against 21:32:06Z); no verdict, not re-run.
- No other red; no re-run of any run by me.

The last code commit, `b308af329` (the pull request ready; no code commit followed it, this report's own commit changes records only): run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48410214900, `gh run view 48410214900 --json conclusion,status,headSha` → `completed`, `success`, headSha `b308af32938b2dbc0238429bbbace1b62ce49a81`. The branch's `docs/tracking/branches/cursor/stage2-b6/ci-status.md`, first six lines, read after the run finished: Commit `b308af32938b2dbc0238429bbbace1b62ce49a81` (short `b308af3`); Conclusion **SUCCESS**; Completed (UTC) 2026-12-09T22:02:59Z; Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48410214900; Lanes: ran — no proven code tree: no green `ci.yml` run of this repository holds this code tree (0 read), so every lane ran. Step 2 of the SHA check: the reported commit equals `b308af329`. The same file's `e2e-last-failure.md`: "last E2E run 48410214900 passed".

`gh pr checks 189` on `b308af329` (after `gh pr checks 189 --watch --interval 60` returned exit 0): 45 `pass`, 2 `skipping`, 0 `fail`, 0 `pending`. The two `skipping` are `Lovable branch guard (DEC-413)` (its `pull_request_target` run, concluded `skipped`) and `Promote to main (fast-forward on green)` (it runs only on `dev`). Passing, among them: `E2E preflight (migration parity, staging)` 19 s; `Build, typecheck, lint` 2 m 56 s; `Migration linter (with self-test)` 1 m 11 s; `First-paint bundle budget (gzipped ceiling)` 30 s; `Component tests`; `Changed test files, each alone`; `i18n used-on map is fresh`; `Hardcoded string scan`; `Semgrep (enforcing on ERROR)`; `Gitleaks secrets scan`; `Dependency vulnerability audit`; the three CodeQL analyses; the E2E lanes 1–16 (11 m 2 s to 16 m 45 s), `smoke` (9 m 36 s), `email` (4 m 6 s), `webkit` (13 m 28 s), `repeat` (24 m 42 s), `Summarize temporary backend lanes`, and the merged `E2E (Playwright, ethio-staging)` verdict (22 s).

Flake ledger: `git show origin/ci-evidence:docs/tracking/flake-ledger.md` read for `screening-pipeline`, `SDP-` and `b308af3`: no line names them (a match count of none). The ledger's lines for `admin-screening.spec.ts` are from September and October; none belongs to this run.

The final "every check green" line goes on the pull request as a comment after this report's commit is pushed (no commit, so no new run).

## 12. Limits

- No model was called anywhere: no provider key is in this environment, and the E2E build's stand-ins answer the judges (the marker `e2e-judge-photo-code-<code>`, a `photos: "yes"` fit when images are attached). What the real second judge answers on real photos — and that its `fit.photos` is given when images are sent — is unproven until the operator turns `screening_second` on after the merge; the worker fails a try, never passes, when it is not.
- The storage read is proven with fakes and mocked requests (SOR-1..5, SPH-1..3, SJK-5): no real Supabase Storage or R2 object was read by the app code in this chat. The browser tests never run the worker (they drive the doors), so no browser test reads stored bytes.
- Logs read: the outputs of every command named here (kept under `/tmp/ethio-scratch/cursor-stage2-b6/`, which the operator may remove: `SDP-*-mobile.txt`, `SDP-*-desktop.txt`, `sdp9-mobile.txt`, `whole-pipeline-*.txt`, `whole-judge-*.txt`, `sc19-*.txt`, `checks-1.txt`, `db-proof.txt`, `laws-9.txt`, `unit-final.txt`, and the earlier chat's files); the CI evidence files for `dev` and the branch (`ci-status.md`, `e2e-last-failure.md`, the flake ledger) and the pull request's check list. Not read: any job's log of the green run (no job failed, so none was opened), and the logs of the red runs 48371437558 and 48385826491 beyond `gh run view`'s list of the one failed job.
- `bun run checks`'s 28 NOT RUN (section 5) are CI's to prove: actionlint, gitleaks, the dependency audit, the staging preflight, the Actions-API steps.
- The browser runs read ethio-staging only through the harness (scratch rows made and removed by the tests); I read no database directly and no production anything.
- Only SDP-9..12, `screening-pipeline.spec.ts`, `screening-judge.spec.ts` and SC-19 ran locally; other specs that use `pipelineMove` ran in CI only.
- Peak memory of a read (up to 12 photos × 4 MB held at once per job) is not measured; the reader asks for each photo's `card` variant, which should be far below the 4 MB ceiling, but I have not read one.

## 13. Findings

1. `src/server/media/storage.ts:358` — `readObject`'s `catch {` drops the thrown error's text; the failure is typed (`unavailable`) and the worker logs `doubted photos not read`, but no line says what failed (a network error and a thrown R2 signing error read the same). MINOR; supervisor's prototype, kept verbatim. A later turn could log `errorText`.
2. `e2e/screening-pipeline.spec.ts` now holds 31 tests against rule 20's 25: the allowance line asks for a split by area in its own turn (D6). The SWL group (word list), the SDP group (photos) and the first part (the base) are three natural files.
3. Gateway: a task whose images carry no `all` has any bad image dropped silently (`src/server/ai/tasks.ts:614` is the comment for the screening tasks' own cousin, `photo_screen`, which sets `all`). For the second judge and the appeal, `all: true` would make the gateway itself refuse a call that cannot carry every photo — defence in depth beside the worker's own check. Not done: the brief fixes the image rules. Suggest it for a next turn.
4. Scratch photos planted by SDP-9..12 queue one `storage_purges` row each when their ad is deleted (the trigger `listing_photos_files_queue`, AFTER DELETE on `listing_photos`, declared at `supabase/migrations/20261129145400_139b3206-b788-468c-b6b0-e44125c65a20.sql:108`; I read its text, not staging's rows), keyed `e2e-<RUN>/screening-….webp`, naming no stored object. I did not read the purge job's handling of a key with no object, nor staging, to confirm that such a row is cleared; any spec that plants a row-only photo and deletes its ad leaves the same kind of row.
5. `e2e/admin-screening.spec.ts` SC-19 depends on the default planted pass having no fit (a held photo must stay held after a pipeline move): the file-5 correction (R1) is what keeps it true; the test ran green on staging with the corrected door.
6. Dev moved during the turn (D12); no overlap with this lane.
7. Security read of the diff: the reader logs the job id, the photo's position and a reason word, never a key, a URL or a byte; the images are read only inside the job with the service role and are never rendered; an answer's photos code can only name an attached label and the door re-checks it against the doubted list; the stored `photos_shown` audit row carries ids only. Nothing in the diff words an unfixed hole.

## 14. Records

DEC — A photo the upload check doubted is shown only after the second AI has read the image and passed it (DEC-446, DEC-550). The doubted photo is the material's own word (`screening_material`: an open review whose label is not `held`); the second judge and the appeal read its card variant as an image through the one server read of a stored object (`readObject`); the judge's `fit.photos` word is the record that it was given the photos, and `screening_apply` shows a doubted photo only on a second-judge or appeal verdict that moves the ad live, whose fit holds that word and whose codes do not name the photo (its review closes as `second_ai`, with one `screening.photos_shown` audit row); a refusal, a hold, the first judge and the shadow branch show none; a call that cannot carry every doubted photo is a failed try, never a pass. (The supervisor's number for this design is DEC-611, written by the records turn.)

INC — INC-1561 FIXED: the translate route counted its flagged rows by reading `admin_list_translations` (permission `translations:view`) behind a `translations:machine` gate, so a holder of `translations:machine` alone met a refusal the route made for itself and the press logged a server error. `admin_machine_translation` now answers `{ ok: true, flagged }` and the route counts from each write's own answer; a write whose answer lacks `flagged` makes `flagged: null` with `flagRead: "failed"`, never 0; no read-back door is called. Prevention: CF-RDP-1..3 (a route calls only doors its own permission covers). Fix: pull request #189 (cursor-stage2-b6).

register row — Concern: the bytes of a stored object are read on the server only through one function with a ceiling, a deadline and typed failures. Mechanism: `src/server/media/storage.ts` `readObject(service, partition, key, maxBytes)` → `{ ok: true, bytes, contentType }` or `{ ok: false, reason: "missing" | "tooLarge" | "unavailable" }`. Conformance guard: `scripts/conformance/storage-reads.test.ts` (CF-STORAGE-READ-1..3); proof: `src/server/media/storage.test.ts` (SOR-1..5). Exceptions: none. Growth axes: a provider is a branch of `readObject`. Notes: the first consumer is the screening job's photos reader.

register row — Concern: a route calls only doors its own permission covers. Mechanism: the route's `defineRoute` `auth` blocks against the door manifest's permission column (`scripts/doors/manifest.txt`). Conformance guard: `scripts/conformance/route-door-permissions.test.ts` (CF-RDP-1..3). Exceptions: none. Notes: INC-1561's prevention; a door with no permission cell and a service-only function are not judged.

register row — Concern: the images of a screening job's doubted photos are read for the second judge and the appeal and for no one else. Mechanism: `src/server/jobs/screening-photos.ts` `screeningPhotos` (the worker's `photos` dependency, wired in `src/server/jobs/screening-run.ts`), over `doubtedPhotos` (`src/server/screening/judge-material.ts`) and `readObject`. Conformance guard: CF-SCW-1 (the worker's folder reads no storage), SPH-1..3, SDP-1..8. Exceptions: none.

register row — Concern: a screening test plants a photo in a chosen review state and reads the photos' state back. Mechanism: `e2e/helpers/screening-photos.ts` (`plantPhoto`, `photosOf`, `photosShownOf`) and the planted read of `pipelineMove` (`e2e/helpers/screening-moves.ts`). Conformance guard: SDP-9..12 (`e2e/screening-pipeline.spec.ts`). Exceptions: the inline review insert of `e2e/admin-listings-detail.spec.ts:97` (section 6).

changelog — 2026-12-09 — cursor-stage2-b6 (DEC-611, INC-1561): a photo the upload check doubted is judged by the second AI on its image and shown only on a passing verdict that records it (`screening_material`, `screening_record`, `screening_apply`, `readObject`, the screening job's photos reader, the second judge and appeal tasks at version 2, the rules constant 5; browser tests SDP-9..12); the translate route counts `flagged` from `admin_machine_translation`'s own answer (INC-1561). apply f3f8167d → expect mark 20261209190000; apply 1b227e86 → expect mark 20261209190100; apply e5900dd6 → expect mark 20261209190200; apply 09c05624 → expect mark 20261209190300; apply 5c2a5a25 → expect mark 20261209190400; apply cfa6ec5f → expect mark 20261209190500.

roadmap — Stage 2, pull request B, part 2, task B6 (a doubted photo read by the second AI; INC-1561): ticked after its CI and merge.

slip — none: no commit title of this turn claims more than happened.

Operator's steps after the merge: apply the six migrations on ethio-prod in file-name order with the pairing lines above (staging already holds them); no Publish is needed for this task alone; the judges' switches (`screening_first`, `screening_second`) and every market's `auto_decide.listing` stay as they are (off, 0) until the operator turns them on — with them off, no model is called and no photo is shown by this work.
