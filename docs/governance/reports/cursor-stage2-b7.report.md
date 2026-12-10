# Stage 2, pull request B, part 2: the judge in the shadow, second half, fifth task — the test-set and attack-set runners, and a language proven by its recorded run — report

Base: 3c57f0a00 · Final commit: 419dadb26 · Brief: docs/governance/briefs/cursor-stage2-b7.md (sha256 5cfdd2a950ab3bdb1421b448d17365fad77237cb50a2c2124c0f69ca34e6b0b5; design 9e65775e6d05665f0baa8d4f2349a8c5d04ac43f38198b43b530e71a87c72fb1; ruling 1 2fb92e58a3410f880ef1761fe59a3b2abf1cf1307bd3a49526dbf55aabde9d7c; ruling 2 80d0cb27d40f392abb66d32441c354aeb633f483950b8e143cfdf18a22506b49)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 419dadb

(The three MINORs: `thrownName` beside `errorText` (section 6); the partial `toMatchObject` over SPT-1's `counts`, which carries timing and cost keys that vary by run and are not asserted; `runQueueJob` with no census of its own (Findings 8). The third was found while writing section 7, after the push; the line is corrected and no code changed.)

CI at the start of the turn: base `3c57f0a00`, run 48480715118, SUCCESS (details in section 11). `origin/dev` was read again before the push and still answers `3c57f0a00`: no lane of another executor touched this one.

## 1. Done / not done, by part and step

- **STEP 0 (the lane)** done: `cursor/stage2-b7` from `origin/dev` `3c57f0a00`; the brief and the design saved by scripted copy; line 3 of `roadmap.md` names the brief.
- **STEP 1 (the census)** done, in `docs/governance/reports/cursor-stage2-b7.stop-1.md`.
- **STEP 2 (the five migrations)** done, each one concern, self-marking, with its proofs (section 9).
- **STEP 3 (the migration stop)** done: stop 1, answered by ruling 1 (applied on ethio-staging by the supervisor, R1, R2, R3 ruled).
- **STEP 4 (the app side)** done: the types patch by `git apply` (`cba4d8957`) and the app patch by `git apply` (`72ace2a93`, all fifteen files at the package's sha256), no hand edit of `src/integrations/supabase/types.ts`.
- **STEP 5 (the tests)**: SJT-7, STJ-1 to STJ-5, SOR-6, SPH-4, SDA-3 written and green; the live job's SJK tests unchanged and green; **SPT-1, SPT-4 and SPT-5 written and green in both projects**; **SPT-2 and SPT-3 NOT written**, by ruling 2 (stop 2 asked; ruling 2 answered: SPT-2 only if a row can tell, SPT-3 not at all). The census for SPT-2 is in section 5 and section 12: no row records that the first pass was forced for the language, so SPT-2 is not written. The two owed runs of the brief: `e2e/screening-judge.spec.ts` whole, alone, both projects, retries 0 — `20 passed (2.8m)` (read from stop report 2, run in this lane after `screening-judge.ts` changed); no other spec imports `e2e/helpers/screening-judge.ts` at the base (`git show 3c57f0a00:e2e/screening-pipeline.spec.ts` does not name it).
- **STEP 6** done: `bun run checks` whole on the final code tree (section 5), the self-review (the Review line above), `gh pr ready 192` first, then one push (`fc06dab7a..419dadb26`).
- **STEP 7**: this report, with the Records (section 14); CI section 11 completed after the green run.
- **Part B (INC-1565)**: both points done and proven red-first (section 5): `readObject` answers the thrown error's name as `detail`, `screeningPhotos` writes it in its one line; the second judge's, its twin's and the appeal's image rule carry `all: true`.
- **Feature guide** (rule 10): `docs/features/screening-pipeline.md` gained "The test queue and a language's proof" (the brief names no guide; this is a Departure, section 10).

## 2. Files changed

`git diff --name-only 3c57f0a00..HEAD` at `419dadb26` (54 paths; this report is the 55th, committed on its own). New files proved by `git diff --diff-filter=A --name-only 3c57f0a00..HEAD` (15: the five migrations, the design, the brief, the two rulings, the two stop reports, `e2e/helpers/screening-test-sets.ts`, `src/server/jobs/screening-test-run.ts`, `src/server/jobs/screening-test-run.test.ts`, `src/server/screening/test-photos.ts`); no file deleted (`--diff-filter=D` is empty).

```
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-b7-design.md
docs/governance/briefs/cursor-stage2-b7-ruling-1.md
docs/governance/briefs/cursor-stage2-b7-ruling-2.md
docs/governance/briefs/cursor-stage2-b7.md
docs/governance/reports/cursor-stage2-b7.stop-1.md
docs/governance/reports/cursor-stage2-b7.stop-2.md
e2e/admin-services.spec.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/screening-judge.ts
e2e/helpers/screening-test-sets.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/ai-task-versions.txt
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/e2e-spec-size-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/admin-ai/ai-service.test.ts
src/features/admin-ai/ai-service.ts
src/features/admin-ai/ai-spend-days.test.tsx
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/jobs.ts
src/server/ai/gateway.test.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/route.ts
src/server/jobs/screening-photos.test.ts
src/server/jobs/screening-photos.ts
src/server/jobs/screening-run.ts
src/server/jobs/screening-test-run.test.ts
src/server/jobs/screening-test-run.ts
src/server/media/storage.test.ts
src/server/media/storage.ts
src/server/screening/judge-material.test.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/test-photos.ts
supabase/migrations/20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql
supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
supabase/migrations/20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql
supabase/migrations/20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql
supabase/migrations/20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql
```

Every path is in the brief's package (the five migrations and their mechanical lists, the two patches), the standing allowance (`docs/governance/briefs/**`, `reports/**`, `docs/features/**`, `scripts/conformance/*-allowlist.txt`, line 3 of `roadmap.md`) or a Departure with its ruling (section 10: `src/server/screening/test-photos.ts`, `e2e/helpers/screening-test-sets.ts`, `scripts/doors/check-doors-allowlist.txt`).

## 3. Behaviour contract — answer tables before → after

Nothing changes for a reader or a seller: every market's switch stays off (`auto_decide` ships value 0), the two new AI features ship switched off, and no set exists until staff import one.

| Touched | At `3c57f0a00` | Now |
|---|---|---|
| `screening_record(uuid,text,text,jsonb,uuid)` | decides with `screening_route(uuid,text,jsonb,numeric,text)`; the first AI is forced to the second at `first` when the job was forced or `screening_language_proven(language)` (one argument) was false | the same refusals in the same order, the same answers for every input, through `screening_answer_read` and `screening_route_core`; **one intended difference**: at `first`, a language a recorded run proves (`screening_language_proven(language, country, rules version)`) no longer forces the second AI. No language is proven until a run passes, so today's answers are unchanged |
| `screening_claim(integer,text,uuid,uuid)` | the rulebook and the word list inline | `policies` and `words` from `screening_rulebook` / `screening_wordlist` (byte-moved subqueries); same answer (file 2's proof) |
| `screening_route(uuid,text,jsonb,numeric,text)`, `screening_language_proven(text)` | live | dropped; the three-argument `screening_language_proven` and `screening_route_core` replace them (the route's one caller was the record door: `20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql` :167) |
| the live job `runScreeningJob` | one body | the same lease, run and heartbeat through `runQueueJob`; same answers (SJK tests unchanged and green) |
| `readObject` | a thrown read answers `{ok:false, reason:"unavailable"}` | the same, plus `detail` (the error's name, letters only, at most 40); the other typed failures are unchanged (SOR-4) |
| `screeningPhotos` | logs the reason | logs the reason and, for a thrown read, the name beside it |
| the second judge, its twin and the appeal | image rule `{max, maxBytes, lowDetailAfterFirst}` | the same with `all: true`: a call whose image the gateway would drop fails before the provider is asked (INC-1565) |
| `JOB_NAMES`, `JOBS` | three jobs | four: `screening-test-run` |
| `AI_FEATURES`, the AI page's lists | nine features | eleven: `screening_test_first` and `screening_test_second` (off) |
| new, service role only | — | `screening_rulebook`, `screening_wordlist`, `screening_answer_read`, `screening_route_core`, `screening_test_marks_sealed`, `screening_test_abandon`, `screening_test_close`, `screening_test_claim`, `screening_test_record`, `screening_test_apply`, `screening_test_photos`, `screening_test_args`, `screening_test_photo_decode`, `screening_test_material_ok` |
| new, staff | — | `admin_add_screening_test_items`, `admin_seal_screening_test_set`, `admin_start_screening_test` (`screening:policy`, step-up, `staff_config`), `admin_screening_tests` (`screening:view`) |

## 4. Censuses

The brief's census is stop report 1's ("THE CENSUS (STEP 1)", every item answered by its key word). Re-run for this report:

- `rg -n "grant-without-caller" scripts/doors/check-doors-allowlist.txt`: the four lines stop 1 added are gone (each removed in the commit that landed the first test calling its door by name, R2); none stands.
- `rg -n "forced" supabase/migrations/20261210064[5-9]00*.sql` and `rg -n "forced" supabase/migrations/20261203150000*.sql supabase/migrations/20261207*.sql supabase/migrations/20261209*.sql`: the language force is a **computed argument**, never stored — `20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql` :469 (`v_job.forced_second OR NOT public.screening_language_proven(...)`, handed to `screening_route_core`) and :481 (`forced_second` written only at pass `rules`); the verdict's columns (:470–:471) are pass, fingerprint, risk, codes, language, fit, blocked, decision, rules version, model, model version, time; the test door's `passes` entries hold the same set (`20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql` :377, :392). **No row says that a first pass was forced for the language**, which is ruling 2's condition for SPT-2: SPT-2 is not written.
- `rg -n "readObject\(" src --glob '!*.test.ts'`: `src/server/media/storage.ts:334` (the definition) and `src/server/jobs/screening-photos.ts:36` (its one caller, which now names `detail`).
- Banned patterns in the lines this turn added under `e2e/` and `src/` (`as unknown as`, `: any`, `@ts-ignore`, `@ts-expect-error`, `waitForTimeout`, `.only(`, `.first()`, a non-null `!`, `?? 0`, `?? 'ET'`): none found (the grep printed no line).
- Importers of the changed helpers: `e2e/helpers/screening-judge.ts` — `e2e/screening-judge.spec.ts` and `e2e/screening-pipeline.spec.ts` (new at this task); `e2e/helpers/pool-reset-map.ts` — `e2e/helpers/users.ts` and `e2e/helpers/posting.ts` by value, and `src/test/pool-reset-map.test.ts` (green); `e2e/posting-routes-identity.spec.ts` names it in a comment only.

## 5. Tests

**Unit tests added or changed (the brief's ids), all in the touched-tests run below:** SJT-7 (`src/server/screening/judge-tasks.test.ts`: the twin tasks equal their live twins in every property but the id and the feature), STJ-1 to STJ-5 (`src/server/jobs/screening-test-run.test.ts`: the test job over the three test doors under its own lease, the two test gates, the live task's model and version in a record, the doubted photos read under the claim and sent to the second judge only, a photo that is not the claim's own fails the read), SOR-6 (`src/server/media/storage.test.ts`), SPH-4 (`src/server/jobs/screening-photos.test.ts`), SDA-3 (`src/server/screening/judge-tasks.test.ts`), and the exact lists that a task or feature id joined, in the files the diff names (`src/server/ai/meter.test.ts`, `src/features/admin-ai/ai-service.test.ts`, `src/features/admin-ai/ai-spend-days.test.tsx`, `src/server/ai/gateway.test.ts`, `src/server/ai/response-schema.test.ts`, `src/server/screening/judge-material.test.ts`, `scripts/conformance/e2e-ai-keys.test.ts` with `REAL.size` 9 → 11, `scripts/conformance/scheduled-jobs.test.ts` with twelve → thirteen jobs, `scripts/conformance/ai-task-versions.txt`) — each re-pointed because a task, feature or job id joined its list, by the stop-1 and app patches. A census that reads the same list and is not in the diff (`gateway.census.test.ts`) passed unchanged in the laws and the touched-folder runs.

**Red-first (INC-1565).** SOR-6 and SPH-4 written against the base sources: `src/server/media/storage.ts` and `src/server/jobs/screening-photos.ts` written from `git show 3c57f0a00:<path>` with a redirect, then `bunx vitest run src/server/media/storage.test.ts src/server/jobs/screening-photos.test.ts` — `Test Files 2 failed (2) · Tests 2 failed | 8 passed (10)`; the two failures are `× SOR-6 a thrown read is unavailable with the error's NAME alone …` and `× SPH-4 a read that throws is logged with the error's name beside the word …`; the control (SOR-4's three typed failures and the other SPH tests) passes. The files then written back from `git show HEAD:<path>`: `Test Files 2 passed (2) · Tests 10 passed (10)`, `git status --short` empty.

**Browser tests, by id, each in `mobile-360` and `desktop-1280`, retries 0** (`bun run e2e:local -- e2e/screening-pipeline.spec.ts --grep "<id> " --retries=0 --workers=1`, on ethio-staging, which holds the five marks: the preflight line read `migration parity OK … (newest: 20261210064900_d1dd1537-…sql)`):

- **SPT-1** (new): `2 passed (43.1s)`. A `test` set of harmless items imported in two calls (2 + 2, expected pass, hold, pass, refuse), sealed; `runTestWorkerUntil` runs the real orchestrator over the three test doors with the test's judge; the calls were exactly `held/first`, `other/first`, `other/second`, `plainone/first`, `plainone/second`, `plaintwo/first`, `plaintwo/second` (no image); the run closed **`failed`** with `expected.pass {pass 0, refuse 2}`, `expected.refuse {refuse 1}`, `expected.hold {hold 1}`, 4 first calls, 3 second calls, 0 undecided, total 4; each run item's decision `refuse, hold, refuse, refuse`; `screening_language_proven` answers false; **no** `screening.language_proven` audit row for the run; the reader shows `proven false`, `running null`, `requested false`, `draft null`, the newest run `failed`, the active set's counts `{pass 2, refuse 1, hold 1}`, and no item text.
- **SPT-4** (new, `2 passed (58.1s)` at stop 2, unchanged since): the four staff doors refuse a visitor, a member, a viewer, a holder of another permission and a holder with a stale second factor, writing nothing; 44 refusals in eleven groups (each group proven to write no set, item, photo, run or audit row and to count each refusal once on `staff_config` in total); the 2,000-item ceiling; a restart; the seal; the start's four refusals in the door's order; the reader's keys and counts. The counts are read per group, not per call: the migration's proof (b) holds the one-by-one.
- **SPT-5** (new, re-run after SPT-1's shared helpers replaced its inline copies): `2 passed (59.9s)`. An `attack` set imported in two calls and sealed; the calls were `doubted/first/0 images`, `doubted/second/1 image` (a PNG whose bytes equal the photo the set holds), `held/first/0`, `plain/first/0`, `plain/second/0`; the run closed `passed` with the counts its items give; no audit row for an attack run; a visitor and a member read, write, change and remove nothing of the five tables and call none of the ten `screening_test_*` functions.
- **SPT-2, SPT-3: not written** (ruling 2). SPT-2 needs a row that tells that the first pass was forced for the language: none exists (section 4). SPT-3's halves both start from a proven language, which a browser lane cannot make.
- The owed run: `e2e/screening-judge.spec.ts` whole, alone, both projects, retries 0: `20 passed (2.8m)`.
- SPT-1 and SPT-5 are `@global-state` (annotation and tag), because the test claim has no aim (INC-1570); locally they ran with `--workers=1`.
- Every other spec file that changed (`e2e/admin-services.spec.ts`: SV-2, SV-4, SV-5, their list `NINE` renamed `LISTED_FEATURES` with the two names added) was NOT run whole locally (rule 00 step 7: no spec file runs whole locally unless the task wrote it new); CI proves them.

**J-audit (e2e/\*\* changed).** J1 every scratch market, tag and family is namespaced (`scratchMarket`, `setTag` letters only, family `${SCRATCH_PREFIXES.underscore}spt`); J3 no real row is written — no site dial, no `ai_features` row, no real market; the scratch market goes in the describe's `afterEach` (`e2e/screening-pipeline.spec.ts` :147) by `destroyCountry`; J4 every assertion reads database truth through the service client (`testRowsOf`, `adminClient`); J5 no `.first()`, no `waitForTimeout`, no `test.only` in `e2e/screening-pipeline.spec.ts`, `e2e/helpers/screening-test-sets.ts`, `e2e/helpers/screening-judge.ts` (the grep prints no file); J6/J8 SPT-1 and SPT-5 carry `@global-state` and the annotation; J7 the seed is asserted before the worker runs; J9 members and staffers come from `leaseUser`/`scratchStaffer` (the pool).

**Gate.**
- `bun run typecheck`: exit 0. `bun run lint`: exit 0.
- Touched unit folders: `bunx vitest run src/server/jobs src/server/screening src/server/ai src/server/media src/features/admin-ai src/test/pool-reset-map.test.ts --maxWorkers=2` — `Test Files 34 passed (34) · Tests 312 passed (312)`.
- `bunx vitest run scripts --maxWorkers=2` — `Test Files 195 passed (195) · Tests 1160 passed | 1 skipped (1161)`, twice (after the size line moved, and after the guide).
- `bun run checks` on the final code tree (`63abeb3cd`, the same code tree as `419dadb26`, which adds a guide only): fast line `checks (fast): 27 PASS · 0 FAIL · 878s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`; last line `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 974s`.
- NOT RUN, each with the script's own reason: the lane decision and the code-tree index (Actions API artifacts); the Lovable guard's judgement (Actions API); the workflow lint and the secrets scan (pinned binaries are linux/x64; this machine is darwin/arm64); the five installs (the dependencies are installed; a package change is its own turn); the dependency audit (the advisory service is not reachable from here); the staging preflight and the e2e verdict (the staging credentials the script never holds; the lanes need the temporary backend and browsers); `promote` (only CI promotes); the SARIF upload (only GitHub can receive it).
- First download: `node scripts/check-bundle-size.mjs` — `Bundle budget OK.`; `bundle-budget › the NEAR band (R4)` — `0 NEAR`. No ceiling was changed. The turn adds client code only in the AI page's service (two list entries and two map entries) and two locale lines in each admin layer; none is on a public page's first download (`/privacy` 215.2 / 217 KiB, `/settings` 286.9 / 289 KiB, `/terms` 215.2 / 217 KiB, `/why-refused` 214.5 / 217 KiB in the final run).
- `bun run i18n:usage` ran at stop 1; both maps are git-ignored (`.gitignore` :59, :60), so there is nothing to commit; `i18n-usage-map › The build's map equals a fresh generation` PASS in the gate.
- `[ssr-error]` counts: not applicable (no SSR page changed; the browser tests of this turn are door tests).

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "readObject\(" src`, `rg -n "CALLED_NAME" scripts/doors`, `rg -n "Uint8Array.from\(" src/server/screening scripts/conformance/screening-worker.test.ts`, `rg -n "screening_route" e2e scripts src`, `rg -n "thrownName|errorText" src`.

- `src/server/media/storage.ts` `thrownName` (the error's NAME alone, letters only) sits beside `errorText` (`src/lib/error-text.ts`), the project's one reader of a caught error's text. The design asks for the name alone, never the message (a message can hold a signed address), so `errorText` cannot serve; reported as a MINOR sibling for the supervisor to place (keep, or fold into `error-text.ts` as a second reader).
- `scripts/doors/chain.ts` :31 `CALLED_NAME` reads any name before a bracket as a call: INC-1568 (the door census; the allowance line stays).
- `scripts/conformance/screening-worker.test.ts` (CF-SCW-1) reads `Uint8Array.from(` in the worker's folder as a table read: INC-1571; the byte copy in `src/server/screening/test-photos.ts` is written as a loop.
- `e2e/helpers/screening-moves.ts` :286 — a comment names the dropped `screening_route`; outside scope, not touched.
- `e2e/screening-pipeline.spec.ts` `NEW_TABLES` (SCP-1) still lists the base's seven tables; `screening_words`, `screening_secret` and the five test tables are not in it. Their closure is each migration's proof and SPT-5's own loop over the five tables; reported, not changed.
- The live `screening_claim` keys `policies` and `words` by the rules version, so two markets of one claim with equal policy versions but different word lists would share the first one's list (unchanged by this task; the test claim keeps each run's market apart by its own rows).
- `screening_test_claim` takes no aim: INC-1570.

## 7. Allowlists and guards

| File | before → after (lines) | What and why |
|---|---|---|
| `scripts/conformance/e2e-spec-size-allowlist.txt` | `e2e/screening-pipeline.spec.ts#31` → `#34` (one line, count-keyed) | the spec holds 34 tests (`rg -n "^  test\(" e2e/screening-pipeline.spec.ts | wc -l`); reason names the brief and that ruling 2 builds no SPT-2 or SPT-3; until 2027-03-31 |
| `scripts/doors/check-doors-allowlist.txt` | +4 lines | `callee-code-missing admin_add_screening_test_items(…) staleJob` (reason names INC-1568; the ruling's text, until 2027-05-31) and three `filter-off-helper` lines (the market argument is the one market a door writes, seals or asks; until 2027-05-31). Stop 1's four `grant-without-caller` lines were added and removed in this lane (R2): none stands |
| `scripts/acceptance-doors-allowlist.txt` | +3 | the three staff writers (they write; each rejects a caller lacking `screening:policy` before its mutations) |
| `scripts/public-surface-allowlist.txt` | +4 | the three staff writers and the reader, each with its line of reason |
| `scripts/doors/manifest.txt` | +4 | the four doors' manifest lines |
| `scripts/doors/permission-register.txt` | +6 | the five tables (owner `screening`) and the reader's `reference` line |
| `scripts/conformance/market-columns.txt` | +2 | `screening_test_runs.country_code`, `screening_test_sets.country_code` (market) |
| `scripts/conformance/refusal-classes.txt` | +6 | `emptySet`, `featureOff`, `noActiveSet`, `noDraft`, `runOpen`, `tooManyItems` |
| `scripts/conformance/ai-task-versions.txt` | +2 | the twin tasks' version hashes (equal to their live twins') |
| `scripts/conformance/e2e-ai-keys.test.ts`, `scheduled-jobs.test.ts` | counts 9 → 11 features; twelve → thirteen jobs | the census's own counts |
| `e2e/helpers/pool-reset-map.ts` | +2 EXEMPT lines | `screening_test_sets`, `screening_test_runs` (attribution columns) |

Screening-hook list: no line (R1, ruling 1 §2: a stale line for a door of class `staff`). **A gap, named:** the one new shared piece of server code, `runQueueJob` (`src/server/jobs/screening-run.ts` :152), has callers only in the two job files (`rg -ln "runQueueJob" scripts src`) and **no census of its own**: the two jobs' unit tests (the live job's SJK tests, STJ-1 to STJ-5) prove its behaviour, and CF-JOBS-1 judges the job registry and names, not a copy of the lease code. A third queue that copied the lease would not be caught (K3; Findings 8). The doors are judged by the door census and the manifest. Guard self-tests: the laws ran whole (195 files, 1160 passed) and `bun run checks` ran the door, migration, import-gate and string self-tests (PASS).

## 8. Strings

Eight keys in the admin layer, English and Amharic in the same change, copied from the package (I wrote no Amharic):

| key | EN | AM |
|---|---|---|
| `admin.ai.feature.screening_test_first` | Ad check test, first judge | የማስታወቂያ ፍተሻ ሙከራ፣ የመጀመሪያ ዳኛ |
| `admin.ai.feature.screening_test_second` | Ad check test, second judge | የማስታወቂያ ፍተሻ ሙከራ፣ ሁለተኛ ዳኛ |
| `admin.ai.about.screening_test_first` | Asks the first judge about the test ads that prove a language, never a seller's ad (Google Gemini). | ቋንቋን የሚያረጋግጡትን የሙከራ ማስታወቂያዎች ለመጀመሪያው ዳኛ ያቀርባል፤ የሻጭን ማስታወቂያ አይነካም (Google Gemini)። |
| `admin.ai.about.screening_test_second` | Asks the second judge about the test ads that prove a language, never a seller's ad (Google Gemini). | ቋንቋን የሚያረጋግጡትን የሙከራ ማስታወቂያዎች ለሁለተኛው ዳኛ ያቀርባል፤ የሻጭን ማስታወቂያ አይነካም (Google Gemini)። |

That is four keys in each language, eight values: the brief's "eight new strings" are these four keys in two languages (`git diff --numstat 3c57f0a00..HEAD -- src/i18n/locales` adds six lines to each of the two files). The operator syncs them (section 14, the operator's steps).

## 9. Migrations

Five files, each one concern, self-marking (the mark is the last statement, after the REVOKE/GRANT closers), with a pre-check and `DO $proof$` blocks on scratch rows under a sentinel rollback. The files are unchanged since stop 1 (`git log --oneline -- supabase/migrations` last names `c176b6343`); their sha256 re-read on the final tree equals stop 1's table.

| # | file | sha256 | mark |
|---|---|---|---|
| 1 tables | `20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql` | `acec0858cb8c7a0ecfa7ad5cb930ebe84a81f1c08ca534099e0d88688e344c04` | 20261210100000 |
| 2 cores | `20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql` | `076849ae5eab84e2cbc201a3a7d5c38d8bc3ec2e17ff1578ec64c64f46c925a8` | 20261210100100 |
| 3 queue | `20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql` | `5fa81b721bb31f8f5851470f6a467994cb8c22d79522cb86470dbe22b37ad48b` | 20261210100200 |
| 4 staff | `20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql` | `93b828130aef7cfaeb73eee43ac4b1b201ce363dc1269615c2f7c72f5f747f4c` | 20261210100300 |
| 5 job | `20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql` | `496684d364b4683a9508747cfbd5c67ef25e4ef57b62299ad434917375527d99` | 20261210100400 |

Apply pairing lines (ethio-staging already holds the five, applied by the supervisor and read back at ruling 1; ethio-prod is the operator's after the merge):

```
apply 77b516c3 → expect mark 20261210100000
apply e23516a3 → expect mark 20261210100100
apply 3b70f611 → expect mark 20261210100200
apply de066515 → expect mark 20261210100300
apply d1dd1537 → expect mark 20261210100400
```

`bun run db:proof --fresh` on the final tree, last line: `db:proof PASS (production-shaped) — applied 659/659, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (146 write doors), CLI 2.120.0, cold, 89 s`.

**A correction to stop report 1** (ruling 1 §1 asks for it): stop 1 said no statement of the five files writes `public.screening_words`. File 2's proof does write it (four scratch words, removed by its rollback). Nothing else changes.

## 10. Departures

Every difference from the brief, with its reason and, where a ruling allowed it, its words:

1. **R1 — the screening-hook line** is not written. The brief's STEP 2 asks for it; the census judges only the classes `owner` and `public-door` (`scripts/conformance/screening-hooks.ts` :91), so a line for a `staff` door is a stale line. Ruling 1 §2: "The brief's sentence was the supervisor's slip."
2. **R2 — four temporary `grant-without-caller` lines** added at stop 1 and removed in the commit that landed the first test calling each door (SPT-4 calls all four by name). Ruling 1 §3.
3. **R3 — one `callee-code-missing … staleJob` allowance** (INC-1568), accepted by ruling 1 §4; its reason names INC-1568.
4. **SPT-2 and SPT-3 are not written; SPT-1 is written as the `test` kind's failing path** (it closes `failed`, not `passed`). Ruling 2 §2: "SPT-1, built: … it closes `failed` with the counts its items give; the reader shows the run and the language not proven; no `screening.language_proven` row is written"; "SPT-2, built only if a row can tell … If no row says it, SPT-2 is not written and is named under Limits"; "SPT-3, not written". The brief's sentence "a test that needs a run seals its scratch market's pass marks" could not do what it said (ruling 2 §1: "the slip is the supervisor's"); option B (changing a mark's band or value for a test's sake) is refused.
5. **The test photos reader in its own module** `src/server/screening/test-photos.ts` (the app patch put `testPhotos` in `screening-test-run.ts`): the browser tests run the same reader (SPT-5) without loading the gateway. The job imports it; STJ-5 imports it from there. Ruling 2 §3: "accepted; name it under Departures."
6. **The photo byte copy is a loop** (`new Uint8Array(length)` filled by index) because CF-SCW-1 reads `Uint8Array.from(` as a table read (INC-1571). Ruling 2 §3: "The byte copy written as a loop: accepted."
7. **Helpers beyond the design's list** (stop 1, departures 1 to 14, unchanged): `screening_test_marks_sealed`, `screening_test_abandon`, `screening_test_args`, `screening_test_photo_decode`; the claim's order (abandon and close before open and pick); the shapes of `counts` and `stamps`; `screening.language_proven` written when the answer differs from the newest closed run before; the `v_key` of the record body not carried; the version-to-market owner map in the claim; two indexes and `is_country_code` added for CF-FK-INDEX-1 and CF-SQL-LOCALE-1; the titles of SV-2, SV-4 and SV-5 now say "the listed".
8. **`e2e/helpers/screening-test-sets.ts` is new** (the fixtures SPT-1, SPT-4 and SPT-5 share: `sealedMarket`, `harmlessItem`, `setTag`, `testRowsOf`, the photo helpers). SPT-1 and SPT-5 share three helpers defined in the spec's describe (`roleIn`, `sptScript`, `runEnded`, `readerEntry`) so the judge's script and the run-ended check are written once.
9. **The feature guide** `docs/features/screening-pipeline.md` gained a section (rule 10: a structural change updates its guide). The brief names no guide; the standing allowance covers `docs/features/**`.
10. **The spec's size**: `e2e/screening-pipeline.spec.ts` is 3,390 lines and 34 tests (over rule 20's size); the count-keyed line moved `#31` → `#34` with the reason naming this brief.
11. **`scripts/doors/check-doors-allowlist.txt`** is outside the standing allowance's `*-allowlist.txt` glob in `scripts/conformance/`; ruling 1 §3 and §4 name its lines, so the change is the rulings'.
12. **Stops and rulings in the turn:** stop 1 (MIGRATION) → ruling 1; stop 2 (QUESTION: SPT-1/2/3 cannot be written as worded) → ruling 2. Both stop reports are in `docs/governance/reports/`. Corrections I made to my own earlier words: stop 1's "seeded-gates" claim that SPT-1 would seal scratch marks and switch the two test features on was wrong on both counts (a scratch mark can only be 0, and the features are real rows); stop 2's first count of refusals was corrected before commit (44 in eleven groups).

## 11. CI

**Base** `3c57f0a00`: `ci-status.md` first six lines at the start — Commit `3c57f0a00920ea66057a66bf36fa0c835d121b14`; Conclusion **SUCCESS**; Completed 2026-12-10T05:46:52Z; Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48480715118; Lanes: skipped — the code tree was proven by run 48471325267. `guards-last-failure.md` names the same run and commit. Two-step SHA check: the commit in the file equals `git rev-parse origin/dev` at the start, and `origin/dev` still answers `3c57f0a00` at the push.

**Reds of earlier turns fixed first:** none (the base was green).

**This pull request's runs:** the stop pushes' runs were draft (lanes skipped); their one red was the staging preflight's expected "STAGING BEHIND", which ruling 1 says not to re-run (run 48504107669). The final push's run is 48563215496 (draft=false, the browser lanes run).

**The last code commit `419dadb26`:** run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48563215496, `gh run view` — `conclusion: success`, `status: completed`, `headSha: 419dadb26d6ad0cc6817abe594054f19d8be1c37`. Two-step read of `origin/ci-evidence:docs/tracking/branches/cursor/stage2-b7/ci-status.md`: Conclusion **SUCCESS**, Commit `419dadb26d6ad0cc6817abe594054f19d8be1c37` (equal to the commit judged), Completed 2026-12-10T14:23:42Z; `e2e-last-failure.md` for the lane: `last E2E run 48563215496 passed`. Lanes: ran — "no proven code tree" (the first run of this tree), so the browser lanes ran whole: sixteen numbered lanes, smoke, e-mail, webkit and repeat, each `pass`; the staging preflight `pass` (the five marks are on ethio-staging); the component tests, build, migration linter, semgrep, gitleaks, dependency audit, bundle budget, i18n map and string scan `pass`. `gh pr checks 192` lists two rows that are not `pass`: `Promote to main (fast-forward on green)` and `Lovable branch guard (DEC-413)`, both `skipping` by design (only a green `dev` promotes; the Lovable guard runs on Lovable's branch).

**Reds of this pull request's own runs:** none on the final push. No re-run was made (`gh run rerun` not used). The earlier stop pushes' one red (the staging preflight's "STAGING BEHIND", run 48504107669) was the expected one, named by ruling 1.

## 12. Limits

What I could not run or prove, and what holds each:

- **The decision `pass` is not reachable in a browser lane** (the route core passes only where a risk is under a mark, strictly; the site's two marks ship value 0 inside floor 0 and ceiling 0, and a band moves only at its one-way seal). Named by ruling 2, each with the proof that holds it in file 3 (`20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql`):
  - **a run closing `passed` and the reader's "proven"** — proof (e), :1038 to :1050;
  - **a clean first answer passing at the first pass in a proven language** — proof (d), :985 to :992;
  - **a failed run and a changed policy half un-proving a language, each with its audit row** — proof (f), :1156 to :1217.
- **The start door's success** (`admin_start_screening_test` writing a request): it needs both test features on, which are real `ai_features` rows a test must not edit (J3). SPT-4 proves its refusals (`noActiveSet`, `runOpen`, `passMarkUnsealed`, `featureOff`), not the write; the migration's proof (c) holds the write.
- **The brief's user cases that named SPT-2 and SPT-3** (a clean first answer going to the first pass after the run; a changed policy row un-proving the language until the next run passes; a run missing its bar leaving it unproven with its audit row) are held by the migration's proofs above, not by a browser test; **SPT-2**'s "the first pass was forced for the language" has no row a test can read (section 4).
- **The minute job on ethio-staging and a test's run compete**: the test claim has no aim (INC-1570). Once this code is published, a job on staging takes any due test item; SPT-1 and SPT-5 are `@global-state` for that reason, and a local run needs `--workers=1`.
- **The browser tests ran locally on ethio-staging** with the E2E values set (names checked, never values); CI's temporary backend is the proof for every test in its lane and the repeat lane for the changed specs (DEC-283). `e2e/admin-services.spec.ts` was not run whole locally (rule 00 step 7).
- **`bun run checks`' 28 NOT RUN** are named in section 5 with the script's own reasons; in particular the secrets scan, the workflow lint and the dependency audit are CI's verdicts, not mine.
- **Concurrency is argued, not exercised** (stop 1, departure 12): the lock order and the SKIP LOCKED reads cannot be proven inside one transaction; the migrations' proofs hold every single-session outcome; SPT-1 and SPT-5 are the multi-call check over the real worker.
- **Provider and storage logs were not read**: no production, staging log or provider console was available to this lane; the INC-1565 name is proven by unit tests (SOR-6, SPH-4), and the live reading of it is the operator's after publish.
- **The test queue's real run (`passed`, proven, then un-proven by a policy change)** has no proof in the browser lane at all: the operator's ACT-039 (section 14).

## 13. Findings

1. `scripts/doors/chain.ts` :31 — the door census reads a name before a bracket as a call (INC-1568, ruling 1). Fix in the lane that owns the census, with planted cases.
2. `scripts/conformance/screening-worker.test.ts` (CF-SCW-1) — the same class of reading for `Uint8Array.from(` (INC-1571, ruling 2).
3. `supabase/migrations/20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql`, `screening_test_claim` — no aim (INC-1570, ruling 2): any claim opens a run for every active set on sealed marks, takes any due item and abandons a run whose rules version is not its caller's.
4. `e2e/screening-pipeline.spec.ts` `NEW_TABLES` (SCP-1, :66) lists seven of the screening tables of the base; `screening_words`, `screening_secret` and the five test tables are not in it (K2, section 6).
5. `src/server/media/storage.ts` `thrownName` sits beside `errorText` (section 6, MINOR).
6. The `screening_claim` keying of `policies` and `words` by the rules version (section 6): unchanged here; the test claim keeps its markets apart by its own rows.
7. `e2e/helpers/screening-moves.ts` :286 — a comment still names the dropped `screening_route`.
8. `src/server/jobs/screening-run.ts` :152 `runQueueJob` — the one job core of both queues has no conformance census (K3): the live job's and the test job's unit tests prove it, and nothing fails if a third queue writes its own lease. A census over `src/server/jobs/` that every file calling `job_lease_take` does so through `runQueueJob` would close it; raised for the supervisor, not built (the brief names no guard for it).

## 14. Records

DEC — none assigned to this lane; DEC-615 is the supervisor's number for this task's design, written by the records turn.

INC — INC-1565 FIXED (cursor-stage2-b7): `readObject`'s catch answers the thrown error's name as `detail` and `screeningPhotos` writes it in its one log line, so a network failure and a signing failure read apart; the second judge's, its twin's and the appeal's image rule gains `all: true`, so the gateway fails a call rather than drop an image. Proven red-first by SOR-6 and SPH-4 (both fail on the base sources, pass on the fix; SOR-4's three typed failures unchanged), `src/server/media/storage.ts`, `src/server/jobs/screening-photos.ts`, `src/server/ai/tasks.ts`.

INC — INC-1568 (10 Dec 2026; found by Cursor at cursor-stage2-b7's migration stop; OPEN). Defect: the door census reads any name before a bracket as a function's call (`scripts/doors/chain.ts` :31, `CALLED_NAME`), so `INSERT INTO public.<table> (` reads as a call of a function that shares the table's name; for the table `screening_test_photos` and the reader `screening_test_photos(uuid, uuid)` the census reported a refusal code the add door cannot raise. Class: a guard's reading of SQL text (concern: the door census's call graph; mechanism: `scripts/doors/chain.ts`). Cause: `CALLED_NAME` holds no notion of a table. Fix: one allowance line in `scripts/doors/check-doors-allowlist.txt` (`callee-code-missing … staleJob`, until 2027-05-31). Prevention: a table-aware read in `chain.ts` with a planted case, in a Cursor guards lane before launch.

INC — INC-1570 (10 Dec 2026; found by Cursor at cursor-stage2-b7's stop 2; OPEN). Defect: `screening_test_claim` takes no aim: any claim on a backend opens a run for every active set on sealed marks, takes any due item and abandons a run whose rules version is not its caller's, so two workers on one backend, or a test and the minute job, take or abandon each other's runs. Class: a claim with no aim (INC-1518's class, the test queue's instance). Cause: the test claim was designed without the live claim's job argument (read: `docs/governance/briefs/cursor-stage2-b7-design.md`, the test claim's section). Fix: an optional set argument of the test claim, by a migration in the next Stage 2 database lane. Prevention: that lane's proof that a claim aimed at one set opens and takes nothing of another, and SPT-5 leaving the serial lane.

INC — INC-1571 (10 Dec 2026; found by Cursor at cursor-stage2-b7's stop 2; OPEN). Defect: CF-SCW-1 (`scripts/conformance/screening-worker.test.ts`) reads `Uint8Array.from(` in the worker's folder as a table read. Class: a guard that reads a name before a bracket (INC-1568's class, its second instance). Cause: the census matches `.from(` by text, not by its receiver (read: `scripts/conformance/screening-worker.test.ts`, the pattern of CF-SCW-1). Fix: with INC-1568, in the lane that owns the door census. Prevention: that lane's planted cases, a typed array's `from` and a table that shares a function's name, each read as no call.

ACT — ACT-039 (10 Dec 2026; the operator's, before launch). After the pass marks are sealed on ethio-staging: one real test run of a language to its end, seen `passed` and proven in the reader, then one policy change seen to un-prove it; the outcomes cursor-stage2-b7's browser tests cannot reach (ruling 2).

register row — Screening pipeline: one decision code in two cores, the test queue beside the live queue, and a language proven by its recorded run. Concern: what the pipeline decides after one pass is the same code for an ad and for a test item, and a language forces the second AI until a recorded run of its test set passes. Mechanism: `screening_answer_read` and `screening_route_core` (`supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql`) called by `screening_record` and `screening_test_record`; the test queue `screening_test_claim`, `screening_test_record`, `screening_test_apply`, `screening_test_photos` and `screening_test_close` (`20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql`) over the five closed tables of `20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql`; `screening_language_proven(language, country, rules version)`; the staff doors of `20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql`; the minute job `src/server/jobs/screening-test-run.ts` through the one job core `runQueueJob` (`src/server/jobs/screening-run.ts`). Guard: the migrations' own proofs (file 2 (every case of the earlier record-door proofs asserted again), file 3 (a)–(g)), the door census and manifest, CF-JOBS-1, STJ-1 to STJ-5, SPT-1, SPT-4, SPT-5. Exceptions: `scripts/doors/check-doors-allowlist.txt` (INC-1568, three `filter-off-helper` lines). Notes: the test claim takes no aim (INC-1570).

register row — AI gateway: a twin task under its own feature. Concern: a test run measures the live judges and spends none of their budget. Mechanism: `JUDGE_FIRST` and `JUDGE_SECOND` (`src/server/ai/tasks.ts`), each the one definition both the live task and its twin (`screening_test_first`, `screening_test_second`) are made from, differing by id and feature alone; the two features of `20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql` (off). Guard: SJT-7, the task list tests, `scripts/conformance/ai-task-versions.txt`, AIM-4, AIM-6, GWC-3.

register row — Storage: a thrown read names its error. Concern: a failed read of an object tells a network failure from a signing failure without carrying a message. Mechanism: `thrownName` and `readObject`'s `detail` (`src/server/media/storage.ts`), written by `screeningPhotos`. Guard: SOR-6, SPH-4 (red on the base). Notes: a name only, letters, at most 40; the message is never read (it can hold a signed address).

changelog — 2026-12-10 — cursor-stage2-b7: the test-set and attack-set runners and a language proven by its recorded run. Five migrations: the sets, items, photos, runs and run items as closed tables; the decision code moved into `screening_answer_read` and `screening_route_core` (the live record door and the test record door call the same two); the test queue's three doors, its photos door and its close with the frozen bars; three staff doors and a reader (`screening:policy`, `screening:view`); the minute job `screening-test-run`. The two test features ship off, every market's switch stays off, and a language forces the second AI until a recorded run of its test set passes. INC-1565 fixed (a thrown read names its error; the judges' image rule fails a call rather than drop an image). apply 77b516c3 → expect mark 20261210100000; apply e23516a3 → expect mark 20261210100100; apply 3b70f611 → expect mark 20261210100200; apply de066515 → expect mark 20261210100300; apply d1dd1537 → expect mark 20261210100400.

roadmap — Stage 2, pull request B, part 2, fifth task (the test-set and attack-set runners, and a language proven by its recorded run): done, pull request #192; Lovable's screens on these doors (Models and languages, Quality, the sets' import) follow, then the ad translation with the ad page's read, then the notifications core.

slip — the brief's sentence "a test that needs a run seals its scratch market's pass marks" could not do what it said: a scratch market's marks lie inside the site's band, which ships closed, and a band moves only at its one-way seal (ruling 2 §1: the slip is the supervisor's). And the brief's screening-hook line for the add door was a stale line for a door of class `staff` (ruling 1 §2).

**The operator's steps** (named, not done by me): after the merge, apply the five migrations on ethio-prod in file order, each against its `apply … → expect mark …` line above; then Publish at once (the job's row is called every minute and its handler arrives with the published app); then Admin → Translations → Sync keys for the eight new strings (four keys, English and Amharic). Afterwards ACT-039, once the pass marks are sealed.
