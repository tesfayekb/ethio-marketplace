# Stage 2, pull request B, part 2 (first half) — report
Base: a87391cd2 · Final commit: 4c897b06a · Brief: docs/governance/briefs/cursor-stage2-b2.md (sha256 675722f8a01850704d1955ce2f588a54468589449be8c22ad193ae83fef37aab; data file 915d7dc098826015c9d6ccb3bcdef6f21b9ee7380bdf0ac678e3f3084b00afa8; ruling 1 sha256 01a80dd67bd9b47a170976a4701f3477c1771a894ce480cbe0f199494e89b194)
Review: Review: READY · 0 BLOCKER · 1 MAJOR · 3 MINOR · on 4c897b0

CI at the start: base a87391cd2, `ci-status.md` of ci-evidence: Conclusion SUCCESS (run 47617690891). `origin/dev` has since moved to 538feac99 (pull request #176, part 1); its CI run 47701824765 is success (`gh run list --branch dev`). This branch's own CI: see §11.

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
- STEP 6: one push (`af383fb0c..4c897b06a`); the pull request is #177, draft, titled `Stage 2, pull request B, part 2 (first half)`; never marked ready or merged by me.
- Not done: nothing of the first half's list. The second half (the start at publish, the forcing list, a doubted photo's bytes, the meaning's door, the AI page's field and names) is the brief's own LEFT, named in `docs/features/screening-judges.md`.

## 2. Files changed

`git diff --name-only a87391cd2 HEAD` (HEAD 4c897b06a), pasted; the report itself comes in its own commit after this one:

```
docs/features/ai-gateway.md
docs/features/feed-engine.md
docs/features/scheduled-jobs.md
docs/features/screening-judges.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b2-data.json
docs/governance/briefs/cursor-stage2-b2-ruling-1.md
docs/governance/briefs/cursor-stage2-b2.md
docs/governance/reports/cursor-stage2-b2.stop-1.md
e2e/admin-services.spec.ts
e2e/feed-bench-path.spec.ts
e2e/helpers/screening-ads.ts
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

New files, proved by `git ls-files`: `docs/features/screening-judges.md`, `e2e/feed-bench-path.spec.ts`, `e2e/helpers/screening-ads.ts`, `e2e/helpers/screening-judge.ts`, `e2e/screening-judge.spec.ts`, `scripts/conformance/screening-rules-hash.txt`, `scripts/conformance/screening-rules.test.ts`, `scripts/conformance/screening-worker.test.ts` (each answered by `git ls-files`), and every file under `src/server/screening/` and `src/server/jobs/screening-run*.ts` marked `A` by `git diff --name-status a87391cd2 HEAD`.

Overlap with `origin/dev` 538feac99 (pull request #176, part 1; the brief's STEP 0 names it as expected): `git diff --name-only a87391cd2 538feac99` (12 files) shares two paths with this branch: `e2e/helpers/screening-paths.ts` and `roadmap.md` (line 3). See §10 and §13: the merge needs the supervisor's ruling (a re-land); I did not merge or rebase.

## 3. Behaviour contract — answer tables before → after

| Function | Base a87391cd2 | Now |
|---|---|---|
| `screening_claim` | `(p_limit, p_rules_version)`; version bound 60; answer `{ok, jobs}` | `(p_limit, p_rules_version, p_job DEFAULT NULL)`; the code's half bounded 1–40; each job carries the full `rules_version`; the answer gains `policies`; `p_job` aims the claim (migrations, applied on staging; Part C) |
| `screening_policy` | no meaning, no pin | `refuses`, `allows`, `pinned` (Part A) |
| `admin_set_screening_policy` | `provider_block` by name | same signature and answers; reads the row's pin; `providerBlockIsSevere` for any pinned row |
| `ai_feature_gate` | switch and month's budget | and the day's budget (`budget`); two new feature rows (Part B) |
| `screening_record`, `screening_apply` | — | unchanged |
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
- Ids changed: AIM-4 and the gateway tests that list the registry (`src/server/ai/meter.test.ts`, `gateway.test.ts`, `response-schema.test.ts`); the exact lists of SV-2, SV-4 and SV-5 in `e2e/admin-services.spec.ts` (the `SEVEN` lines, now nine features); `e2e/screening-pipeline.spec.ts` delegates its seeding to `e2e/helpers/screening-ads.ts` with no id changed.
- Red-first runs made: INC-1518 — SPM-1 failed with the claim answering another job when `p_job` was removed from the helper, and passed with it restored. INC-1519 — FB-12 was red on the base's order of writes with the incident's own line `insert the scratch market: badValue:country`, green after the fix; FBP-1, run with the base's `scripts/feed-bench-market.ts` put back by redirect, failed in `desktop-1280` with `Error: insert the scratch market: badValue:country` (`1 failed`) and passed with the fix restored (the fixed file was copied back and `git diff` shows only the fix).
- Unit totals: `bun run checks`' laws step `scripts/ tests first`: 188 files, 1103 passed, 1 skipped; its component tests: 873 files, 5521 passed, 1 skipped; its changed-folder tests: 41 files, 316 passed.
- `bun run typecheck`: pass (both projects, the 22 s step of `checks`; also run alone after the last doc and test edits). `bun run lint`: pass (`eslint . --max-warnings 0`).
- `bun run checks`, on the final tree 4c897b06a, last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 804s`; its fast line: `checks (fast): 27 PASS · 0 FAIL · 735s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`. NOT RUN, each by name with its reason as the tool printed it: `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove` (Actions API artifacts, GitHub only); `lovable-guard-ran › Judge the guard's run` (Actions API); `build-and-check › Workflow lint (actionlint, pinned)`, `secrets-scan › Secrets scan (gitleaks, pinned)` (pinned binaries are linux/x64; this machine is darwin/arm64 — I swept my own diff for key-shaped text instead: the one hit is `vi.stubEnv("GEMINI_API_KEY", "")`, an empty stub); every `Install dependencies` and `Cache bun install` / `Bun cache hit?` step (dependencies already installed; a package change is its own turn); `dependency-audit › Audit` (advisory service unreachable); `e2e-preflight › Migration parity preflight (staging)` (staging credentials never held by the script; the e2e runs below ran their own preflight and printed `migration parity OK … (newest: 20261206150643_…)`); `e2e › Download shard results`, `Download job log tails`, `Download error contexts`, `Verify the downloaded artifacts…`, `Publish merged E2E report`, `Verdict` (the lanes' artifacts live on GitHub); `promote › Promote token present`, `Configure the actions bot`, `Fast-forward guard`, `Promote dev to main` (CI's promote job); `semgrep › Upload SARIF` and `Warn: the SARIF upload failed` (GitHub's code scanning). The first run of `checks` had one FAIL (§10), fixed in `4c897b06a` and run again whole.
- The owed browser run, by `--grep`, 0 retries, ethio-staging (E2E env names set; `E2E_LOCAL_BACKEND` unset), command: `bun run e2e:local -- e2e/screening-judge.spec.ts e2e/screening-pipeline.spec.ts e2e/admin-screening.spec.ts e2e/admin-services.spec.ts --grep "SJB-|SPM-1|SCD-7|SC-19|SV-2|SV-4|SV-5" --retries=0` → `20 passed (1.9m)` (the ten ids in `mobile-360` and in `desktop-1280`): SJB-1, SJB-2, SJB-3, SJB-4, SPM-1, SCD-7, SC-19, SV-2, SV-4, SV-5. The census: `rg -l "pipelineMove" e2e` hits `e2e/screening-pipeline.spec.ts` (SCD-7 calls it at 1006), `e2e/admin-screening.spec.ts` (SC-19 at 910) and `e2e/screening-judge.spec.ts` (SJB, SPM-1). FBP-1: `bun run e2e:local -- e2e/feed-bench-path.spec.ts --grep "FBP-1"` → `2 passed (1.6m)` (both projects, 1.3 m each on staging).
- `[ssr-error]` counts: not read separately; the e2e runs' output was read for the pass lines only (§12).
- J-audit line: not run (no local command for it was part of the brief's list; CI's lanes run it).
- What CI proves instead: every test in its lane, and FBP-1 on CI's temporary backend on every push.
- First-download numbers (own lock-exact builds of `bun run build && node scripts/check-bundle-size.mjs`, base a87391cd2 copied to `/tmp/ethio-scratch/stage2-b2/base/` by `git archive`, mine on 4c897b06a; both `Bundle budget OK`): the entry `index` 131.4 KiB both, `shared-shell` 32.2 KiB both (their file hashes differ). Nine pages moved by 0.1 KiB (base → mine): `/admin/ai` 320.5 → 320.6, `/admin/categories` 370.9 → 371.0, `/admin/images` 225.6 → 225.7, `/admin/safety-stop` 293.7 → 293.8, `/admin/translations` 327.2 → 327.3, `/admin/users_/$userId` 309.2 → 309.3, `/dev/primitives` 235.6 → 235.7, `/dev/style` 271.5 → 271.6, `/dev/tall` 211.7 → 211.8; every other page's line is identical. Cause (read, not measured per file): the only client-reachable source change is `JOB_NAMES` in `src/lib/schemas/jobs.ts`. No page's ceiling is within 0.5 KiB of its size (computed from my build's lines), so no ceiling moved. The chunk graph: unchanged set of entry-closure files (`diff` of the two outputs shows only the two hashes and the nine lines).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "job_lease_take" src/server/jobs`, `rg -n "JOB_NAME_KEY" src`, `rg -n "export async function seedAd" e2e/helpers`, `rg -n "jatpuhfdjfzctjipklmk" scripts/feed-bench.ts`, `rg -n "storage-purge" scripts/conformance/answer-shapes-allowlist.txt`.

- The lease-take/lease-release/finish boilerplate stands in three jobs: `src/server/jobs/name-check-catchup.ts:63`, `src/server/jobs/storage-purge.ts:52`, `src/server/jobs/screening-run.ts:76` (mine follows INC-1383's boolean check as `name-check-catchup` does). One shared runner is not built here (not in the brief).
- `scripts/conformance/answer-shapes-allowlist.txt:4` still carries `storage-purge.ts`'s lease check (`lease.data !== true`, a non-boolean reads as `busy`), the form INC-1383 replaced in the other two jobs.
- `src/features/admin-operations/job-names.ts:7`: `JOB_NAME_KEY` has no entry for `screening-run`, so the job shows its identifier (the brief's `no-new-string`; a Lovable/Cursor later item).
- `e2e/helpers/screening-ads.ts:45` `seedAd` is a second scratch-ad seeder beside `seedAd` in `e2e/helpers/screening-paths.ts` of `origin/dev` 538feac99 (part 1's shared fixtures, which I could not see before the push: my branch is based on a87391cd2). Mine was the spec's local `seedAd` made shared. After the merge of the two, one of them should go (§13).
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
- The five new browser tests went to a new spec, `e2e/screening-judge.spec.ts`, because `e2e/screening-pipeline.spec.ts` stood at 22 tests and five more would pass the census limit of 25 (`e2e-spec-size`); that file's seeding moved to `e2e/helpers/screening-ads.ts`, which both specs read. The brief names this spec as a Lovable-lane file ("TWO LANES OPEN"): its tests and ids are unchanged, only the local seeding became an import.
- Six migrations, not five (stop 1's decide-and-name, DEC-322).
- My commits were not all green. `504397b16` carried a literal tier word in `e2e/helpers/screening-ads.ts` (CFL-1, the level census) and `2ae59a010` a mocked error with an invented message in `src/server/screening/doors.test.ts` (PROVERR-1); both were found by the laws run on the whole tree (not run after each of those two commits) and fixed in `513494f21`. `9b17f8e3e`'s `screening-run.test.ts` read a caught error with `String(error)` (ERRT-6), found by `bun run checks` and fixed in `4c897b06a`; the checks were then run again whole and are green. The rule "a commit is never red" was broken for those commits; the final tree is green.
- STOP 2 (this turn): the pull request conflicts with `origin/dev` 538feac99 and its CI did not start (§11); `docs/governance/reports/cursor-stage2-b2.stop-2.md` asks for the supervisor's ruling. I did not merge or rebase (rule 00 §Git).
- Open premise: whether Playwright loads the pure orchestrator through the `@/` aliases — it does (SJB-1..4 pass); no separate copy of the worker exists for the helper.

## 11. CI

- Base's CI: `ci-status.md` of ci-evidence for a87391cd2: Conclusion SUCCESS (run 47617690891); two-step SHA check done in the first chat and re-read from the stop report; `origin/dev` 538feac99 CI success (run 47701824765).
- Earlier turns' reds fixed first: none (the base was green).
- This pull request's own runs: NO RUN on the final code commit 4c897b06a. `gh pr view 177` answers `mergeable: CONFLICTING`, `mergeStateStatus: DIRTY`: the pull request cannot be merged into `dev` 538feac99 because `e2e/helpers/screening-paths.ts` and `roadmap.md` also changed there (part 1's merge, pull request #176), so GitHub does not start the `pull_request` run of `CI` (it runs on the merge). What did run on 4c897b06a, by `gh pr checks 177 --watch`: `CodeQL` pass, `Analyze (actions)` pass, `Analyze (python)` pass, `Analyze (javascript-typescript)` pass, `Lovable branch guard (DEC-413)` skipping (`gh run list --branch cursor/stage2-b2`: run 47710976616, conclusion skipped). The only earlier `CI` run of this branch is 47668191496 on af383fb0c (the stop-1 commit; failure; the ruling says not to re-run it, the six migrations being applied on staging since). So this report's `checks` and browser results are local ones (§5) and CI proves nothing yet: a STOP (`docs/governance/reports/cursor-stage2-b2.stop-2.md`) asks the supervisor for the re-land. No re-run, no earlier red of another turn.

## 12. Limits

- No local run of the lanes' temporary backend: the browser runs above are on ethio-staging (CI proves the rest).
- The `[ssr-error]` counts of the browser runs were not tallied; the J-audit was not run locally.
- `gitleaks` and `actionlint` could not run on this machine (linux/x64 binaries); the dependency audit's advisory service is unreachable; the staging parity preflight of `checks` needs credentials the script never holds (the e2e runs' own preflight passed).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b2.md --root .` on the final tree answers six `CF-BRIEF-6` findings (the brief's `file :line` anchors in `src/server/ai/tasks.ts` and `src/server/ai/meter.ts` moved with my own additions: the anchors are for the base); the run the ruling asks, `--at a87391cd2`, answers `no finding`.
- A real model was never called: the judges ran only through the scripted judge of the browser spec and the stand-in; the unit costs of the two features are estimates until the first measured run.

## 13. Findings

- MAJOR (review): the second scratch-ad seeder, `e2e/helpers/screening-ads.ts:45`, beside `seedAd` of part 1 in `e2e/helpers/screening-paths.ts` on `origin/dev` (§6). `e2e/helpers/screening-paths.ts` and `roadmap.md` line 3 also conflict with dev: the pull request needs the supervisor's ruling (a RE-LAND onto 538feac99, where `screening-ads.ts` becomes part 1's `seedAd`/`scratchSeller` and my `plantPolicyCode` parameter is re-applied). Raised, not fixed: rule 00 forbids me to merge or rebase.
- MINOR: `e2e/helpers/screening-ads.ts:26,57,63` hold `"ET"` and `"ETB"` literals (K4); they were the spec's own lines, moved as they stood.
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
