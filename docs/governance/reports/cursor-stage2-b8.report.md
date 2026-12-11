# Stage 2, Cursor's task b8: the ad translation's database half and its run on the one job core, the rules version's standing proof, and the appeal row's title — report

Base: dev f3f134e43 · Final commit: 2b83e13da · Brief: docs/governance/briefs/cursor-stage2-b8.md (sha256 30484c70c8178adf53f34e1d992f9dfb3fd7ca6a818547b5d53792511e614d49; the design's 3cf86a443c7d5e2a205347d8b510dc9c74b18adacd680144e99cb1c583cc6991; ruling 1's ef6b53a3bfed3eafde3fab75fda26877f4c2bb05f2d5967f2b088eb416b6a9a8)
Review: READY · 0 BLOCKER · 1 MAJOR · 2 MINOR · on 2b83e13

Two chats (DEC-387's split): the first wrote the five migrations and stopped (docs/governance/reports/cursor-stage2-b8.stop-1.md); the second, this one, took ruling 1 (docs/governance/briefs/cursor-stage2-b8-ruling-1.md) and did STEPS 4 to 7. Tier A. Origin/dev moved during the task to 855d9e480 (records turn R21: docs, roadmap lines other than line 3, no file of this task's scope); I did not merge or rebase.

## 1. Done / not done, by part and step

- STEP 0, the lane: branch `cursor/stage2-b8` from `f3f134e43`; brief and design saved by scripted copy and compared with the stated sha256 (commit `3a3fb34fe`); roadmap line 3 names the brief.
- STEPS 1 to 3 (first chat): the census, the five migrations (parts C and D), the migration stop (`stop-1.md`), pushed as a draft pull request ([#198](https://github.com/tesfayekb/ethio-marketplace/pull/198)).
- Ruling 1 saved bare, its sha256 compared with the stated value (`51f33028e`).
- STEP 4, part C's types: `cursor-stage2-b8-types.patch` (sha256 be805984ce45e5d6aaf11259d02a84c2ef06d96a3f3be4f955bbc49362a31625) by `git apply`, in its own commit (`2cdb7cbef`; 89 insertions in `src/integrations/supabase/types.ts`).
- STEP 4, parts A, B and C's app half: the APP patch (sha256 e9bc7f89ce35aecd55b4581ce7e5c2bf171ec375fc488cf81f7d92f2641a4c5c) by `git apply --exclude=scripts/conformance/scheduled-jobs.test.ts` (`31993d26b`): part A the one job core (`runLeasedJob`; the screening queues, the name-check catch-up, the storage purge and the ad translation are `LeasedJob`s; the storage purge's lease answer shape-checked), part B `errorName`, part C the run, its task, the lists. All 30 files the patch leaves equal `cursor-stage2-b8-app-files.sha256` (`shasum -a 256 -c`: 30 of 30 OK, run again on the final tree).
- STEP 4, ruling point 6: AID-3's one line (`eab191655`); `src/features/admin-ai/ai-service.test.ts` has the sha256 the ruling states (22fc562e51966fb6f9f67648900d4f936e76359d78de9a6724e9bba9b437775b).
- STEP 5: the unit ids and the browser tests (section 5), the new spec `e2e/ad-translation-jobs.spec.ts` with its helper (`47231b338`); SCD-9's one token (`9a91ab56e`, Departure 4).
- Part D: the rules version's standing proof (migration file 1, `INC-1573` closed as no defect) and the appeal row's title (migration file 2, `INC-1505`); their browser proof is ATJ-7 and SCD-9.
- STEP 6: `bun run typecheck`, `bun run lint`, `bunx vitest run scripts --maxWorkers=2`, `bun run checks`, `check-go`, the self-review, `gh pr ready 198` FIRST, then ONE push (`2b83e13da`).
- Docs (`2b83e13da`): `docs/features/admin-screening.md` and `docs/governance/moderation-design.md` (§10, the ad translation).
- STEP 7: this report; section 11 is completed after CI.
- Not done: nothing the brief asked for is left. Not in this task by the brief's own words: the ad page's read, the Quality page's count (b9), the backfill when a language's approval is switched on, the end-to-end run of the worker through the real switch (A3's lane seed, b12).

## 2. Files changed

`git diff --name-only f3f134e43` on the pushed head `2b83e13da` (50 paths; the list below was compared with it by `diff`: equal), then this report:

```
docs/features/admin-screening.md
docs/governance/briefs/cursor-stage2-b8-design.md
docs/governance/briefs/cursor-stage2-b8-ruling-1.md
docs/governance/briefs/cursor-stage2-b8.md
docs/governance/moderation-design.md
docs/governance/reports/cursor-stage2-b8.stop-1.md
e2e/ad-translation-jobs.spec.ts
e2e/admin-services.spec.ts
e2e/helpers/ad-translation.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/conformance/ai-task-versions.txt
scripts/conformance/answer-shapes-allowlist.txt
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/doors/permission-register.txt
scripts/e2e-select.ts
src/features/admin-ai/ai-service.test.ts
src/features/admin-ai/ai-service.ts
src/features/admin-ai/ai-spend-days.test.tsx
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/error-text.test.ts
src/lib/error-text.ts
src/lib/schemas/jobs.ts
src/server/ai/gateway.test.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/ad-translation-run.test.ts
src/server/jobs/ad-translation-run.ts
src/server/jobs/job-core.census.test.ts
src/server/jobs/job-core.ts
src/server/jobs/name-check-catchup.ts
src/server/jobs/route.ts
src/server/jobs/screening-run.ts
src/server/jobs/screening-test-run.ts
src/server/jobs/storage-purge.test.ts
src/server/jobs/storage-purge.ts
src/server/media/storage.test.ts
src/server/media/storage.ts
src/server/translation-pipeline.ts
supabase/migrations/20261211062100_3a2658a0-a9d7-4d79-8aca-b63efdafd33d.sql
supabase/migrations/20261211062200_37d58506-1f99-4a32-af0e-3c63890918f1.sql
supabase/migrations/20261211062300_957a0885-665f-436c-a581-23def0215d4e.sql
supabase/migrations/20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql
supabase/migrations/20261211062500_87b8552d-3414-4b00-b107-7f40fe0c5b33.sql
docs/governance/reports/cursor-stage2-b8.report.md
```

New files, by `git ls-files --error-unmatch` (7 of 7 tracked): `e2e/ad-translation-jobs.spec.ts`, `e2e/helpers/ad-translation.ts`, `src/server/jobs/job-core.ts`, `src/server/jobs/job-core.census.test.ts`, `src/server/jobs/ad-translation-run.ts`, `src/server/jobs/ad-translation-run.test.ts`, `docs/governance/briefs/cursor-stage2-b8-ruling-1.md`; plus the five migrations, the brief, the design, the stop report and this report. Outside the brief's SCOPE: `e2e/screening-pipeline.spec.ts` only (Departure 4, authorised by the operator). The shared files outside the standing allowance that the patches carry (error-text, schemas/jobs, admin-ai, the two admin locale layers) are the brief's LOVABLE'S LANE list, each demanded by this task's own change.

## 3. Behaviour contract — answer tables before → after

Everything is today's except the brief's numbered changes. Read at `f3f134e43` beside the new code.

| Function / door | Before | After |
|---|---|---|
| `admin_screening_exceptions(p_kind, p_limit, p_offset)`, kind `appeal` | row keys `appeal_id, asked_at, codes, country, level, listing_id, sentence`; no join to listings | the same plus `title` (the ad's own, by a LEFT JOIN, so an appeal naming no ad still answers its row with a null title); kind `held`, its refusals (`badValue:kind`, `badValue:limit`, `badValue:offset`, `permissionDenied`) and the grants unchanged. Proof: ATJ-7, SCD-9, migration file 2 |
| `runLeasedJob` (job core) for `screening-run`, `screening-test-run`, `name-check-catchup` | each wrote its own pause read (name-check only), lease (boolean shape-checked), work, release, one heartbeat | the one core; the same order of door calls, the same outcomes (`paused`, `busy`, `ok`, `failed` / `server_error`), the same figures; unit tests of the three unchanged and green |
| `storage-purge` | `if (lease.data !== true)` read any non-boolean lease answer as `busy` (the allowance line of INC-1383's class) | a non-boolean answer fails the run (`failed`, `server_error`), as the other three jobs do; the allowance line is removed (SPG-9). The brief's numbered change |
| `thrownName` (`src/server/media/storage.ts`, exported) | read a caught error's name by its own code | `errorName` (`src/lib/error-text.ts`), the same rule (letters only, 1 to 40, else `Error`); `storage.ts`'s one call reads it; ERRT-8 refuses the form `"name" in x ? x.name` elsewhere, ERRT-10 tests it |
| `ad-translation-run` (job) | did not exist | every minute; gate of the feature `ad_translation` (ships OFF) before any claim; at most 10 jobs a run; no new job after 40 s |
| `ad_translation_claim`, `ad_translation_record`, `ad_translation_enqueue`, `_source`, `_fingerprint`, `_language`, trigger `ad_translation_entry`, table `ad_translation_jobs` | did not exist | service role only; proven by ATJ-1 to ATJ-6 and by each migration's own proof |
| `listing_translations` | no `sources` | `sources jsonb NOT NULL DEFAULT '{}'`, object only |
| `AI_FEATURES` / task registry | eleven features | twelve (`ad_translation`); task `ad_translation` version 1 (`scripts/conformance/ai-task-versions.txt` line) |
| `translation-pipeline.ts` | the kit's material built inline in `runChunk` | `kitMaterialOf`, called by `runChunk` and by the ad translation (one builder); same output |

## 4. Censuses

- consumers of `admin_screening_exceptions` (`rg -n admin_screening_exceptions e2e`): `e2e/screening-pipeline.spec.ts:469, 521, 544, 1309`; `e2e/screening-judge.spec.ts:289`; `e2e/admin-services.spec.ts:832, 871, 1615, 1664`; new `e2e/ad-translation-jobs.spec.ts:554, 560`. The brief's census said none asserts the appeal row's key list: that is wrong. `screening-pipeline.spec.ts:1322` (SCD-9) did; it was red on ethio-staging and is corrected (Departure 4). `:532` (the held row's list) is unchanged and still equal. In `src`: `src/features/admin-safety/safety-service.ts` `personAppealsOf` reads no title and ignores unknown keys (its tests and `exceptions-*.test.tsx` passed in `bun run checks`).
- old-file-readers (`rg -n "runQueueJob|LEASE_SECONDS|thrownName|QueueJob" src e2e scripts docs`, reports and briefs excluded): `runQueueJob` none; `thrownName` none; `LEASE_SECONDS` only `src/server/jobs/job-core.ts:23` and its use at `:73`; `QueueJob` is still the screening queue's shape type (`src/server/jobs/screening-run.ts:121, 129, 144`; `screening-test-run.ts:5, 64`).
- the job core's callers of the three lease doors (`rg -n "job_lease_take|job_lease_release|job_run_finish" src`, tests excluded): only `src/server/jobs/job-core.ts:70, 102, 110` (plus the types file and doc comments); JCC-1 judges it, JCC-2 proves it on a plant.
- second-readers (`rg -n "vi.mock\(.(@/server/jobs|@/server/media)" src`): `src/routes/api/screen.test.ts:54` and `src/routes/api/publish.test.ts:30` mock `@/server/jobs/screening-run`; `src/routes/api/upload/photo.test.ts:120` and `src/routes/api/listings/photos.test.ts:68` mock `@/server/media/storage`; the other `@/server/media/*` hits mock `links`, `market-partition` and `policy`. All passed in the component tests of `bun run checks`.
- definition of the queue (`rg` over `supabase/migrations`): table `ad_translation_jobs` (file 1 :87), `ad_translation_source` (:118), `ad_translation_fingerprint` (:140), `ad_translation_language` (file 3 :36), `ad_translation_enqueue` (:53), `ad_translation_listing_entry` (:81), trigger `ad_translation_entry` (:94), `ad_translation_claim` (file 4 :41), `ad_translation_record` (:121).
- lists the feature joined (each read by its test, all green): `AI_FEATURES` (`src/server/ai/meter.ts`) and AIM-4, AIM-6; AIG-14's task union; AIRS-1; `REAL.size` 11 → 12 and CF-E2E-AI-1's title (`scripts/conformance/e2e-ai-keys.test.ts`); GWC-3; GWC-16 (`ai-task-versions.txt` line `ad_translation | 1 | 2a58f350…`); AID-3 (the one line, Departure 2), AID-5, the AI page's maps; `LISTED_FEATURES` (`e2e/admin-services.spec.ts`); CF-JOBS-1's registry list; `JOB_NAMES` (`src/lib/schemas/jobs.ts`); `scripts/doors/permission-register.txt` and `scripts/conformance/refusal-classes.txt` (first chat). Not edited because no guard demands it: SCP-1's `NEW_TABLES` (`e2e/screening-pipeline.spec.ts:86`, the b7 tables are not in it either), `e2e/helpers/pool-reset-map.ts` (no user column), the door manifest (service-only doors are not browser-callable; CF-DOOR-1 and the door self-tests passed in `bun run checks`).
- `scripts/e2e-select.test.ts` was named by the brief for the area join: the area is data in `scripts/e2e-select.ts` and the selftest passed unchanged (`bunx vitest run scripts`, 197 files), so the test file is not changed.
- the brief's known findings, confirmed at file:line on `f3f134e43`'s successor: `src/lib/error-capture.ts:18` `describeError` (`:21` `instanceof Error`) and `src/lib/error-page.ts:20` `describe` (`:22`) read a caught error by their own code, under an eslint exemption each; `src/i18n/locales/en-admin.ts:502` `admin.ai.about.translations` still names Google Translate (DEC-575 (4)). Not touched (Lovable's client debts and a recorded text).

## 5. Tests

Unit, by id, all passing on the final tree (`bunx vitest run src/server/jobs src/lib/error-text.test.ts src/server/ai src/features/admin-ai src/server/media/storage.test.ts scripts/conformance --reporter=verbose`): JCC-1, JCC-2 (`job-core.census.test.ts`), SPG-9 (`storage-purge.test.ts`), ERRT-8, ERRT-10 (`error-text.test.ts`), ADT-1 to ADT-8 (`ad-translation-run.test.ts`), AIM-4, AIM-6 (`meter.test.ts`), GWC-3, GWC-16 (`gateway.census.test.ts`), AIG-14 (`gateway.test.ts`), AIRS-1 (`response-schema.test.ts`), AID-3 (`ai-service.test.ts`), AID-5 (`ai-spend-days.test.tsx`), CF-E2E-AI-1, CF-JOBS-1 — 23 ids, every one ✓; the jobs' existing tests unchanged and green.

Totals: `bunx vitest run scripts --maxWorkers=2`: Test Files 197 passed (197) · Tests 1170 passed, 1 skipped (1171). `bun run typecheck`: exit 0. `bun run lint`: exit 0 (`--max-warnings 0`).

`bun run checks` on the final tree (`2b83e13da`):

```
checks (fast): 27 PASS · 0 FAIL · 898s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 39 PASS · 0 FAIL · 28 NOT RUN · 981s
```

The 28 NOT RUN, each with the script's own reason: `scope` (2: Decide whether the lanes run; Index the code tree the lanes prove) and `lovable-guard-ran` (Judge the guard's run) read the Actions API, which exists only in a GitHub run; `build-and-check` Workflow lint (actionlint pinned linux/x64, this machine darwin/arm64) and Install dependencies; `component-tests`, `changed-tests`, `i18n-usage-map`, `bundle-budget` Install dependencies (already installed, a package change is its own turn); `secrets-scan` gitleaks (pinned linux/x64); `dependency-audit` Install and Audit (the advisory service is not reachable from the sandbox); `e2e-preflight` (4 steps, compares migrations with ethio-staging through credentials the script never holds — run separately, below); `e2e` (6 steps, merges the browser lanes' artifacts from GitHub); `promote` (4 steps, only CI promotes); `semgrep` Upload SARIF and its warn step (GitHub only). By job: build-and-check 2, bundle-budget 1, changed-tests 1, component-tests 1, dependency-audit 2, e2e 6, e2e-preflight 4, i18n-usage-map 1, lovable-guard-ran 1, promote 4, scope 2, secrets-scan 1, semgrep 2 = 28 (counted from the script's own output). `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b8.md --at f3f134e43`: `[check-go] no finding`.

Browser tests, by test id, 0 retries, `bun run e2e:local -- <file> --grep "<ids>" --project=<p> --retries=0 --workers=1`, against ethio-staging (E2E values set; names tested, never printed). The preflight of each run printed `migration parity OK … (newest: 20261211062500_87b8552d-3414-4b00-b107-7f40fe0c5b33.sql)`.

| Id | What it proves (scratch rows only; the worker is never run, the feature stays off) | mobile-360 | desktop-1280 |
|---|---|---|---|
| ATJ-1 | an ad moved into `active` through the pipeline's doors gets one queued job per scratch target with AI approval, none for a language without it or one not public, none for the language a verdict named; an ad with no verdict gets every approved target | ✓ | ✓ |
| ATJ-2 | the claim answers the design's shape key by key (nine keys; kit six; texts three) and a second claim inside the lease takes nothing and leaves the token and lease; `translated` writes the row with `checked`, the fingerprint and `sources`, and a job is recorded once (`staleJob`). **The extra case of ruling point 3:** an ad with an empty description is claimed with `description: ""`; a record with no title refuses `badValue:texts` and writes nothing and leaves the job claimed; the record with `p_description` `""` stores the empty description and closes the job `done` | ✓ | ✓ |
| ATJ-3 | a wrong token refuses `staleJob` and leaves the job as it was; a record after the title changed refuses `stale`, closes the job `stale` and writes nothing | ✓ | ✓ |
| ATJ-4 | three failed tries (waits of at least two and four minutes between them, last failure and codes kept) close the job `failed`; `same` deletes the earlier translation and closes `same` | ✓ | ✓ |
| ATJ-5 | the claim closes the job of an ad that left live `stale` and claims nothing | ✓ | ✓ |
| ATJ-6 | anon and a signed-in member execute none of the two doors and four helpers and read, write, change and remove from neither `ad_translation_jobs` nor `listing_translations`; the service role's controls answer their typed refusals, so the names and shapes are right | ✓ | ✓ |
| ATJ-7 | the exceptions door answers every key of a held row and of an appeal row (exact lists), the appeal row's `title` the ad's own, as a scratch staffer with `screening:view` | ✓ | ✓ |
| SV-2 | (`e2e/admin-services.spec.ts`) the listed features, the list now holding `ad_translation` | ✓ | ✓ |
| SV-4 | (`e2e/admin-services.spec.ts`) the page Admin › Services › AI lists the features, and photo screening's switch says what off does | ✓ | ✓ |
| SCD-9 | (`e2e/screening-pipeline.spec.ts`) the appeal row's key list, now with `title` | ✓ | ✓ |

Count lines: ATJ-1 to ATJ-7 `7 passed (1.5m)` in mobile-360 and `7 passed (1.5m)` in desktop-1280 (ATJ-1 alone first, `1 passed (22.3s)`); SV-2 and SV-4 `2 passed (15.1s)` and `2 passed (14.6s)`; SCD-9 after its edit `1 passed (35.9s)` and `1 passed (35.7s)`. The seven ATJ ids ran together in one run per project (one worker, so the serial lane's order held), not each id alone as the brief says; CI's lanes then ran the spec green (section 11).

Red-first: SCD-9 was RED on ethio-staging before its edit (`mobile-360`, 0 retries: `expected … toEqual` with `"title"` the one extra key received) and green after. ATJ-7's `title` assertion cannot be shown red here (staging already holds the redeclared door); migration file 2's own proof is its red-first. No ATJ test was run against a planted defect (section 12).

`[ssr-error]` count: the filtered runs of ATJ (desktop-1280), SV-2/SV-4 and SCD-9 matched 0 lines of `[ssr-error]`; ATJ-1 to ATJ-6 open no page; the mobile-360 run of ATJ-1 to ATJ-7 was printed without the web server's lines, so no count is claimed for it.

J-audit line (e2e/** changed): J1 scratch languages are `q` + seven random letters (a door's code takes letters only, `^[a-z]{2,8}$`), each registered before the insert that can fail; scratch ads and sellers by the screening helpers' own namespacing. J3 every scratch row is removed in `afterEach` (ads by `reapScreening`, then languages by `reapTargets`, because a language holding a translation cannot go first). J5 no `.first()`, no `waitForTimeout`, no `test.only` (grep over both new files: none). J6 and J8 ATJ-1 to ATJ-5 are `@global-state` and push the annotation; ATJ-6 and ATJ-7 write no shared value. J7 seed, then assert the seeded rows (the claim reads a job it just made due). No loosened assertion; the one changed assertion, SCD-9's list, gains a key.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "job_lease_take|job_lease_release|job_run_finish" src` (only the core), `rg -n "instanceof Error|\"name\" in " src --glob '!*.test.*'`, `rg -n "thrownName|runQueueJob" src e2e scripts`, `rg -n "ad_translation" src scripts e2e`.
- Caught-error readers by their own code, outside this task's scope: `src/lib/error-capture.ts:18-21`, `src/lib/error-page.ts:20-22`, and the other `instanceof Error` readers `src/routes/__root.tsx`, `src/server.ts`, `src/lib/lovable-error-reporting.ts`, `src/features/admin/translations/translations-service.ts` (each carries an eslint exemption; Lovable's client debts, named by the brief; not touched).
- `scripts/conformance/migration-guards.ts` `LOCK_ORDER` (MGR-17/22–24) names listings, screening_appeals and screening_jobs only; `ad_translation_jobs` is not in it, so the doors' lock order (the ad's row, then the job's, DEC-566) is held by the files' own text and proofs, not by a guard (first chat's finding; outside scope).
- Scratch languages: no residue reaper covers a scratch `languages` row (`ls e2e/helpers | rg -i "maint|residue|reap"` finds only `attribute-reap-plan.ts`); a run killed between the insert and `afterEach` leaves a public scratch language on ethio-staging. The same exposure exists for `e2e/legal-doors.spec.ts:1336` and `e2e/admin-translations-governance.spec.ts`; the new helper follows them (K1: no second local copy was made of the screening helpers; `liveAd` and `claimOne` are new composition over them).

## 7. Allowlists and guards

- `scripts/conformance/answer-shapes-allowlist.txt`: 3 entry lines → 2 (the storage purge's line removed, Departure-free: the brief's change; SPG-9).
- `scripts/conformance/ai-task-versions.txt`: +1 line (`ad_translation | 1 | 2a58f350…`, GWC-16).
- `scripts/conformance/refusal-classes.txt`: +1 line (`stale | …`, CFRR-10; first chat).
- `scripts/doors/permission-register.txt`: +1 line (`ad_translation_jobs | none | the ad translation worker's queue`; first chat).
- `scripts/conformance/scheduled-jobs.test.ts`: the registry list gains `"ad-translation-run"` (first chat; the APP patch carries the same hunk, hence the `--exclude`).
- New guard: JCC-1 and JCC-2 (`src/server/jobs/job-core.census.test.ts`), part of the APP patch, green; JCC-2 proves JCC-1 on a planted second caller. It is NOT named in `scripts/conformance/wired.test.ts` (`rg -n "job-core|JCC" scripts/conformance/wired.test.ts`: no hit; the gateway census is named there at :330): K3's "its caller named in wired.test.ts" is unmet. Not fixed: that file is outside this brief's scope (section 13, the MAJOR).
- Self-tests run by `bun run checks`: door guard (DEC-333), acceptance-doors (DEC-215), outbound-calls (INC-981), deletions, shell-pipes, e2e selector self-test, migration-lint self-tests — all PASS.
- No allowlist line added with a reason and an until by this chat; no deletion (the intentional-deletions list is untouched).

## 8. Strings

Two keys in each admin layer, text byte for byte from the package (copied, not written):

| Key | EN | AM |
|---|---|---|
| `admin.ai.feature.ad_translation` | Ad translation | የማስታወቂያ ትርጉም |
| `admin.ai.about.ad_translation` | Puts a live ad's own words into the other site languages for readers; code checks each translation before anyone sees it (Google Gemini). | የንቁ ማስታወቂያን የሻጩን ቃላት ለአንባቢዎች ወደ ሌሎቹ የጣቢያው ቋንቋዎች ይተረጉማል፤ ማንም ከማየቱ በፊት እያንዳንዱ ትርጉም በኮድ ይፈተሻል (Google Gemini)። |

`am-script.test.ts` and `strings-layers.test.ts` passed in `bun run checks`; the i18n-usage-map job passed. The operator's step: Admin → Translations → Sync keys for the two new strings after Publish.

## 9. Migrations

Five files from the first chat, unchanged since the stop (`git diff 7087acea4..HEAD -- supabase/migrations` is empty); all five were applied on ethio-staging by the supervisor/operator before this chat's push and read back by ruling 1. Pairing lines, sha256 and marks from the stop report:

| File | sha256 | Pairing line |
|---|---|---|
| `20261211062100_3a2658a0-a9d7-4d79-8aca-b63efdafd33d.sql` | 23969e3852deaa691f25d85a0ab310b1e4326eda9e2f382fb2d25ea6c0d0e370 | apply 3a2658a0 → expect mark 20261211090000 |
| `20261211062200_37d58506-1f99-4a32-af0e-3c63890918f1.sql` | 7292ce3e5bc8a5bda04375385d836738a4449ad34737c03601208a733e25fb82 | apply 37d58506 → expect mark 20261211090100 |
| `20261211062300_957a0885-665f-436c-a581-23def0215d4e.sql` | 2d08ebb958431f514c98eee1f13bf477a8d2b5ffd4853d5bcc703d80b4f55d1b | apply 957a0885 → expect mark 20261211090200 |
| `20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql` | 51e5a2d969eb7d92ecb1a1bcd97bc15616f6c4b3052b155e25333ee5fecbb7d2 | apply feab926b → expect mark 20261211090300 |
| `20261211062500_87b8552d-3414-4b00-b107-7f40fe0c5b33.sql` | 16df311f2cd7ef8462516cf412e684d019da1f0e5f1ba86fbbcfd4a249f646ef | apply 87b8552d → expect mark 20261211090400 |

`bun run db:proof` on the final tree, last line, word for word:

```
db:proof PASS — applied 664/664, acceptance check OK (146 write doors), CLI 2.120.0, cold, 91 s
```

Still to do (the operator's, after the merge): the same five files on ethio-prod by the Apply migrations button with his approval (the paste as the fallback), in this order; then Publish (the job's registry row is called every minute and its handler arrives with the published app); then Admin → Translations → Sync keys. The feature `ad_translation` stays OFF; switching it on waits for INC-1581's fix (cursor-stage2-b9).

## 10. Departures

1. Ruling 1 point 2, the six corrections and additions of the first chat, accepted as written: the appeal branch's LEFT JOIN (the design said the row already joined its ad; it did not); the record's `badValue:texts` taking a description only when the ad has one; `badValue:codes` and the texts' shape; `ad_translation_language(uuid)` as the one read of the ad's language (its register row is for the records turn); the claim's bound of 200 due jobs a call; the `stale` closing written by the handler after the door shell's rollback.
2. Ruling 1 point 6: one line added to AID-3's list in `src/features/admin-ai/ai-service.test.ts` (`"ad_translation",` after `"screening_test_second",`), in its own commit (`eab191655`); the file then has the ruling's sha256.
3. `git apply --exclude=scripts/conformance/scheduled-jobs.test.ts` for the APP patch, as the stop report and ruling 1 point 5 say (the file already equalled the patch's result; sha256 877880c1915b383782a061f4f0aeb3ca5b22af6ebd0ba582d838c0ec2f3cb6ba).
4. **`e2e/screening-pipeline.spec.ts:1322` (SCD-9), outside the brief's SCOPE, edited on the operator's authorisation given in this chat.** The brief's CONSUMERS line says no browser test asserts the appeal row's key list; SCD-9 does and was RED on ethio-staging against the redeclared door. The one token: `"title"` appended to the list (`["appeal_id", "asked_at", "codes", "country", "level", "listing_id", "sentence", "title"]`); nothing else in the file. SCD-9 passes in both projects after it. A premise error of the brief's census, reported as such.
5. The seven ATJ ids ran together by one `--grep` per project (one worker), not each id alone (section 5).
6. Helper additions in `e2e/helpers/ad-translation.ts` (new; DECIDE-AND-NAME): `scratchTarget`, `reapTargets`, `liveAd`, `jobRows`, `jobOf`, `translationOf`, `dueFirst`, `claimOne`, `claimOf`, `objectOf`, `sha256Hex`; the spec's own function `record` and the four-helper deny list of ATJ-6 (the brief named two doors; the four helpers beneath them are checked too).
7. ATJ-6's controls and ATJ-7's paging read: ATJ-6 calls both doors and the four helpers as anon and as a member and also asserts the service role's own typed refusals (`badValue:limit`, `staleJob`) so a refusal below is the grants'; ATJ-7 pages the door with `p_limit: 50` until the scratch row is found, because the staff list is global.
8. `docs/governance/moderation-design.md` had no "language section"; the ad translation is its new §10.
9. Origin/dev moved to `855d9e480` (records turn R21: docs, `roadmap.md` lines other than line 3, ledgers) during the task; none of its files is in this task's scope except `roadmap.md` (line 3 mine; dev's change is to other lines). Neither merged nor rebased.
10. The brief's STEP 3 did not name AIM-6 and GWC-3 as the expected reds of the stop's push; ruling 1 point 1 says so (the supervisor's slip) and both pass now.
11. Census lists a census demanded that the brief did not name: none (`bunx vitest run scripts` and `bun run checks` passed without a further list line).

## 11. CI

Base (dev `f3f134e43`, read in the first chat): Commit `f3f134e4395e74148efc41a5e2a5c6f974af5711` · Conclusion SUCCESS · Completed 2026-12-11T00:17:31Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48678505017 · lanes skipped (the code tree was proven by run 48673642938).

Dev's head now (read with `git show origin/ci-evidence:docs/tracking/ci-status.md | head -6` at this chat's push): Commit `855d9e480d361bf10d863a63d8179cce51b7a583` (short `855d9e4`) · Conclusion **SUCCESS** · Completed 2026-12-11T07:18:09Z · Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48733182074 · no lanes ran (the code tree was proven by 48673642938). The commit equals `origin/dev`: current, not stale.

This pull request's earlier run, on the stop's commit `7087acea4` (run 48733145659, FAILURE): class (a) and (c), expected at a migration stop and named so by ruling 1 point 1 — the staging preflight (STAGING BEHIND until the apply; ethio-staging has the five marks now) and the component tests GWC-3 and AIM-6 (`expected [ 'background_removal', …(10) ] to deeply equal [ 'ad_translation', …(11) ]`: the migration's feature list ahead of `AI_FEATURES`, whose half is the APP patch). Both pass on this push's tree. Not re-run (ruling 1: do not re-run).

Runs on this push (head `2b83e13da`, the last code commit; the docs commit before it is in the same tree): marking the pull request ready created a CI run on the old head `7087acea4` (48764480393, created 10:31:39Z), which ended `cancelled` — class (d), superseded, no verdict, not re-run. The run of `2b83e13da` is [48764491053](https://github.com/tesfayekb/ethio-marketplace/actions/runs/48764491053), created 10:31:43Z.

The two-step read of `git show origin/ci-evidence:docs/tracking/branches/cursor/stage2-b8/ci-status.md | head -6` after the run completed: (1) the conclusion **SUCCESS**; (2) the reported commit `2b83e13da527ed349783f4090931783c45586fa6` (short `2b83e13`) equals the commit judged:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `2b83e13da527ed349783f4090931783c45586fa6` (short `2b83e13`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-11T10:55:52Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48764491053
```

The run's jobs, read by `gh run view 48764491053 --json jobs` (REST): 40 `success`, 1 `skipped` (`Promote to main (fast-forward on green)`, which runs only on `dev`); the 20 lane jobs among them are the sixteen numbered lanes plus smoke, email, webkit and repeat. `branches/cursor/stage2-b8/e2e-last-failure.md`: `last E2E run 48764491053 passed`. `flake-ledger.md`: no line names ATJ-1 to ATJ-7, SCD-9, SV-2 or SV-4. The other workflows of the push: CodeQL and its three Analyze jobs `pass`; the Lovable branch guard (DEC-413) `skipping` (no Lovable lane is open).

`gh pr checks 198 --watch` ended with exit code 1 on `HTTP 504 Gateway Timeout (https://api.github.com/graphql)` once the run had finished — class (b), infrastructure, the read not the run; it was not a red of the pull request. `gh pr checks` kept answering the same 504 afterwards, so the check list above was read over REST (`gh run view`) instead. No re-run of any run was made.

No red of this pull request's own runs on the last code commit; no earlier turn's red was left to fix (the dev's head `855d9e4` is SUCCESS).

## 12. Limits

- The worker is not run end to end through the real switch: the feature `ad_translation` ships off and no test may turn it on (CF-E2E-AI-1); ADT-1 to ADT-8 prove the run with injected doors and a stand-in call, ATJ-1 to ATJ-6 the doors, and A3's lane seed (b12) the whole.
- No ATJ test was run against a planted defect (no mutation run); their value rests on the assertions' exactness and on the first-time green on a database that holds the migrations. The browser tests ran on ethio-staging, not on CI's temporary backend; CI's lanes are the proof of both.
- A scratch language that is public with AI approval exists in staging for the seconds a `@global-state` test runs; a run killed between insert and `afterEach` leaves it (section 6); no reaper for `languages`.
- ATJ-1 to ATJ-5's claims take "the oldest due job of the whole table": a due job of another test on the shared staging table could be taken by the claim of one. Each test makes its job first in line (`dueFirst` sets `run_after` to 2000-01-01 on a queued job of its own) and asserts that the claimed job is its own (`claimOne`); the serial lane keeps other global-state tests away; a real job of ethio-staging (none exists: the feature is off and the table was empty at the apply) would be a different story.
- `[ssr-error]` counts are not claimed for the mobile-360 ATJ run (section 5).
- The census of the brief's premise (4) "`listing_translations` holds no row on ethio-prod" was not read: rule 50 never connects to production; the table has no writer before this task's doors, and the feature is off.
- The browser projects `webkit-1280` and `webkit-390` do not run these tests (no `@webkit` tag).
- Not run locally, named in section 5: Workflow lint, gitleaks, dependency audit, the lanes' merge steps, the Actions-API steps.
- The first-download ceilings (`scripts/route-budgets.mjs`): no ceiling changed. The AI page's chunk gained two map entries, one list entry and two strings; `bun run checks`'s `bun run checks` passed `bundle-budget › Check the first-paint budget` and `bundle-budget › the NEAR band (R4)` (`0 NEAR`), `marketplace-weight` and `browse-path-guard`; I did not run `node scripts/check-bundle-size.mjs` on a base build beside this tree, so no per-page change in kilobytes is reported, and CI's `bundle-budget` job is the judge of every page's ceiling.

## 13. Findings

- MAJOR (found while writing this report, AFTER the push, so the self-review before the push did not carry it; the review line above is corrected to carry it): K3 / rule 80 heading 4 — the new mechanism `runLeasedJob` lands with its guard (JCC-1, proven on a plant by JCC-2) but the guard is not named in `scripts/conformance/wired.test.ts`, and it is a census in `src/server/jobs/job-core.census.test.ts` rather than a `scripts/conformance` census through `kit.ts` (it does use `walkFiles` from `kit.ts`). Nothing fails if the census file is deleted. The brief ratified the form ("JCC-1 refuses any other caller … JCC-2 proves it on a plant") and `scripts/conformance/wired.test.ts` is outside its scope, so I changed nothing; the one-line fix for the supervisor's ruling is a `expect(readFileSync(join(ROOT, "src/server/jobs/job-core.census.test.ts"), "utf8")).toContain("JCC-2")` beside the gateway census's line (`wired.test.ts:330`).
- INC-1581 (ruling 1 point 4; below in Records): the claim counts no try when it takes over an expired lease. Fix in cursor-stage2-b9 before the switch is turned on. Not counted in the review line (ruled and numbered by the supervisor).
- `translationWork` (`src/server/jobs/ad-translation-run.ts` ~line 268-269) writes `result.texts.get("title") ?? ""` and the same for the description: an absent title would be sent as `""` and the door refuses it (`badValue:texts`), counted `unavailable` and retried to `failed`: a typed refusal, never a success-shaped answer, and a title is never empty (`fieldsOf` carries the title because it is required), so the default is dead code; MINOR, left as the supervisor's prototype.
- A staff `title` column on the appeal row is now in the door's answer but no screen draws it; b9 / Lovable's close-out (INC-1505's own text).
- Self-review headings (rule 80), each with its grep or read: 1 SCOPE — one file outside the brief's SCOPE, `e2e/screening-pipeline.spec.ts` (Departure 4, authorised); `scripts/e2e-select.test.ts` named by the brief and not changed (nothing demanded). 2 BEHAVIOUR — section 3; the only differences are the brief's numbered changes. 3 BANNED PATTERNS — `rg` over the added lines for `as unknown as|@ts-ignore|@ts-expect-error|: any|as any|?? 'ET'|?? 0|waitForTimeout|.only(`: none; the `reason as string` cast in `job-core.ts` carries over from the base (`git show f3f134e43:src/server/jobs/screening-run.ts` line 209); no hex, no literal language/country/currency in the new e2e files (`rg`). 4 ONE MECHANISM — the job core and `kitMaterialOf` are the one mechanism each; JCC-1 and JCC-2 are the guard, proven on a plant, but not wired in `wired.test.ts` (the MAJOR above); siblings in section 6. 5 TESTS — section 5; every ATJ assertion names its step; no `.first()`, no `waitForTimeout`. 6 MIGRATIONS — unchanged since ruling 1 read and applied them; db:proof PASS on the final tree. 7 DOCS — the two feature docs updated; Records below; the shared ledgers untouched. 8 SECURITY — both doors service-only (ATJ-6), the table born closed, no secret in the diff (`git diff --cached` read for key-shaped text before each commit; none), no provider or Postgres text reaches a client.
- Findings beyond the task: none other than the above, after the reads named.

## 14. Records

DEC — none.

INC — INC-1581 (11 Dec 2026; found by Cursor at cursor-stage2-b8's migration stop; OPEN). Defect: `ad_translation_claim` counts no try when it takes over a claim whose lease is over, so a job whose worker always ends before it records (a crash, a timeout of the route) is claimed again at every lease end without limit, and its AI spend with it. Class: a queue's retry bound (concern: the ad translation queue; mechanism: `ad_translation_claim` and `ad_translation_record`, `supabase/migrations/20261211062400_feab926b-535e-4bdb-b838-25a9cc7cc7e9.sql`). Cause: the design counts a try only at a recorded `failed`. Fix: the takeover of an expired claim counts one try and the third closes the job `failed` with the failure `timeout`, in cursor-stage2-b9 (Stage 2's next ad translation lane, the ad page's read, with a migration stop), before the feature `ad_translation` is switched on. Prevention: a proof case and a browser test of a lease that runs out three times.

INC — INC-1505 FIXED (the appeal row carries its ad's title; the screen draws it in Lovable's close-out).

INC — INC-1572 FIXED (`errorName` in `src/lib/error-text.ts`; the caught-error census's fifth form, ERRT-8, ERRT-10).

INC — INC-1574 FIXED (`runLeasedJob` for every route job; JCC-1 and JCC-2).

INC — INC-1573 CLOSED — no defect (`screening_policy_version` digests the word list through the secret hash; the standing proof is in migration file 1, on scratch markets only, and is the prevention).

INC — the storage purge's allowance line of INC-1383's class is removed (`scripts/conformance/answer-shapes-allowlist.txt`; SPG-9): its lease answer is shape-checked.

INC — finding (not numbered): the brief's CONSUMERS line for `admin_screening_exceptions` said no browser test asserts the appeal row's key list; SCD-9 did (`e2e/screening-pipeline.spec.ts:1322`); corrected in this lane by the operator's authorisation. The brief template's census for "exact lists over an answer's keys" missed an `e2e` spec because `rg -n admin_screening_exceptions e2e` finds the call and not the assertion beside it: the census should grep each answer's key names too (rule 00's own plan step already says so).

INC — finding (not numbered): the one job core's guard (JCC-1, JCC-2, `src/server/jobs/job-core.census.test.ts`) is not named in `scripts/conformance/wired.test.ts` (K3). Fix: one `toContain("JCC-2")` line beside the gateway census's (`wired.test.ts:330`), in a lane whose scope names that file.

register row — `ad_translation_jobs`, `ad_translation_enqueue`, `ad_translation_claim`, `ad_translation_record`, `ad_translation_source`, `ad_translation_fingerprint`, `ad_translation_language`, trigger `ad_translation_entry` | concern: a live ad's own words put into the other site languages, one queue | mechanism: the table `ad_translation_jobs` (born closed), the trigger on `listings`, the two service-only doors, the job `ad-translation-run` (`src/server/jobs/ad-translation-run.ts`) on the feature `ad_translation` (ships off), the task `ad_translation` (`src/server/ai/tasks.ts`) | guard: ATJ-1 to ATJ-7 (`e2e/ad-translation-jobs.spec.ts`), ADT-1 to ADT-8, GWC-16, AIM-6, CF-JOBS-1 | doc: `docs/governance/moderation-design.md` §10.

register row — the one job core: `runLeasedJob` (`src/server/jobs/job-core.ts`) | concern: the pause read, the lease, the release and the one heartbeat of every route job | consumers: `screening-run`, `screening-test-run`, `name-check-catchup`, `storage-purge`, `ad-translation-run` | guard: JCC-1 (no other caller of `job_lease_take`, `job_lease_release`, `job_run_finish` under `src/`), JCC-2 (proven on a plant), SPG-9.

register row — `errorName` (`src/lib/error-text.ts`) | concern: a caught error's name for a log line | guard: ERRT-8 (the form `"name" in x ? x.name` read elsewhere), ERRT-10.

register row — `kitMaterialOf` (`src/server/translation-pipeline.ts`) | concern: the kit as a translator is given it | consumers: the screens' translator (`runChunk`) and the ad translation | the one builder.

register row — `ad_translation_language(uuid)` (K1: the one read of the language the newest verdict that named one gave the ad; the enqueue and the claim both read it).

changelog — Stage 2 b8: the ad translation's queue, doors and run (shipped off), one job core for every route job, the appeal row's title.

roadmap — tick the line for Stage 2 b8 (the ad translation's database half and its run, the one job core, the rules version's proof, the appeal row's title) after CI is green and the operator has merged; next: cursor-stage2-b9 (the ad page's read, the Quality page's count, INC-1581's fix, with a migration stop).

slip — none.
