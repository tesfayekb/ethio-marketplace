MIGRATION — cursor-stage2-b7 part A: five migrations — the test sets, runs and queue as data, the decision code in two cores, the staff doors of the sets and the minute job
DONE: steps 0, 1, 2 and 3 — the lane (branch `cursor/stage2-b7` from `origin/dev` `3c57f0a00`, the brief and the design saved and checked against the package's sha256 list, roadmap line 3 names the brief; commit `08587ae65`); the census (below); the five migrations and their mechanical lists (commits `40ce0fc09`, `b58462182`, `c5b2ee98a`, `21292de5f`, `c176b6343`); the pre-stop scan, `check-migrations.sh`, `bun run db:proof --fresh`, typecheck, lint, the scripts suite, the AI unit tests and `bun run checks`.
LEFT: steps 4 to 7 — Part A's server side (design 7: the types patch, the app patch, the test job's core, the schemas, SJT-7, STJ-1 to STJ-5, SPT-1 to SPT-5, the owed run of `e2e/screening-judge.spec.ts`), and Part B (INC-1565: SOR-6, SPH-4, SDA-3) — in the second chat after the supervisor's `continue`.
CI: base `3c57f0a00` (`origin/dev`, not moved since the brief's base: `git rev-parse origin/dev` still answers `3c57f0a00`) — `ci-status.md` first six lines: Commit `3c57f0a00920ea66057a66bf36fa0c835d121b14` (short `3c57f0a`); Conclusion **SUCCESS**; Completed (UTC) 2026-12-10T05:46:52Z; Run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48480715118; Lanes: skipped — the code tree was proven by run 48471325267 (pull_request, lovable/next, head b77eb24). `guards-last-failure.md` names the same run and commit. This branch has no run yet (nothing is pushed before this stop).
FILES (`git diff --name-only 3c57f0a00`, plus this report, which is committed on its own):
docs/governance/briefs/cursor-stage2-b7-design.md
docs/governance/briefs/cursor-stage2-b7.md
docs/governance/reports/cursor-stage2-b7.stop-1.md
e2e/admin-services.spec.ts
e2e/helpers/pool-reset-map.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/e2e-ai-keys.test.ts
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
src/lib/door-codes.generated.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
supabase/migrations/20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql
supabase/migrations/20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql
supabase/migrations/20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql
supabase/migrations/20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql
supabase/migrations/20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql

## What I ask of the supervisor

`continue` for steps 4 to 7, after reading the three RULINGS ASKED below. None of them blocks the build; R1 (a line of the brief that the census proves cannot be written) and R2 (four allowances that the second chat must remove) are the two that need a ruling on the record, not only a read.

- R1 — the screening-hook line. STEP 2 asks, with "staff", for `scripts/conformance/screening-hooks.txt`'s line for the add door ("the add door stores staff's own test material: its line with the reason"). The census (`scripts/conformance/screening-hooks.ts` :91) judges only the doors of the manifest's classes `owner` and `public-door` and the routes outside `admin/`; the four new doors are class `staff` and `staff-reader`, so a line for any of them is a `stale-line` finding ("a line for no door or route", :95) and the test `screening-hooks.test.ts` goes red. I wrote no line; the census passes on the stop's tree (the scripts suite, 195 files, 1160 passed). If the brief meant something else (a line for a route the app patch adds), the second chat finds it in `src/server/jobs/route.ts`, which is not a screening-hook subject either (it sits under `src/routes/api/public/`, already listed as `route#src/routes/api/public/jobs.$job.ts | no-content`).
- R2 — four `grant-without-caller` allowances (`scripts/doors/check-doors-allowlist.txt`, the last four lines, until 2027-05-31). The door census refuses a browser grant that nothing in the tree calls by name; the three staff writers and the reader have no caller until SPT-1 to SPT-5 land (step 5) and Lovable's screens follow. The brief did not name these lines. The second chat REMOVES each line the moment a test in the tree calls its door by name (a stale line fails, so it cannot forget one); the reader's and the writers' callers are SPT-1/SPT-4.
- R3 — the allowance `callee-code-missing admin_add_screening_test_items(…) staleJob` (same file). The table `screening_test_photos` and the test queue's photo reader `screening_test_photos(uuid, uuid)` share one name (both are the design's: 3.3 and 4.5). The door census reads a name before a bracket as a call (`scripts/doors/chain.ts` :31 `CALLED_NAME`), so the add door's `INSERT INTO public.screening_test_photos (…)` reads as a call of the reader, which refuses `staleJob`. The allowance says so. A rename of either name would remove the line; the census's reading of `INSERT INTO <table> (` as a call is the finding (K2, below).

---

## THE FIVE FILES

Every file: one concern, self-marking (the mark is the last statement, after the REVOKE/GRANT closers), a pre-check that reads the previous mark (and, where a body is redeclared, its live md5), one `DO $proof$` block on scratch rows under a sentinel rollback with a leftovers check, `-- e2e-areas: admin-screening` on files 2 to 5 (file 1 carries none; a file with no line selects every area, rule 30). The marks were chosen at the commit (UTC 08:00 to 08:01 on 10 December: the hour rounded up to 09:00, plus one hour = 10:00, then +100 for each further file); the ledger's newest mark before this stop is `20261209190500` (b6's file 6, which file 1's pre-check names).

| # | file | sha256 | mark |
|---|---|---|---|
| 1 "tables" | `20261210064500_77b516c3-4644-4142-853b-ce98451f88fd.sql` | `acec0858cb8c7a0ecfa7ad5cb930ebe84a81f1c08ca534099e0d88688e344c04` | 20261210100000 |
| 2 "cores" | `20261210064600_e23516a3-8a66-43b6-82c5-e58c361fb20d.sql` | `076849ae5eab84e2cbc201a3a7d5c38d8bc3ec2e17ff1578ec64c64f46c925a8` | 20261210100100 |
| 3 "queue" | `20261210064700_3b70f611-e1d5-435e-b584-aa68e224acbe.sql` | `5fa81b721bb31f8f5851470f6a467994cb8c22d79522cb86470dbe22b37ad48b` | 20261210100200 |
| 4 "staff" | `20261210064800_de066515-0cf6-44f4-baa6-ec7ab617094b.sql` | `93b828130aef7cfaeb73eee43ac4b1b201ce363dc1269615c2f7c72f5f747f4c` | 20261210100300 |
| 5 "job" | `20261210064900_d1dd1537-31b4-433c-9018-9f409d9f5b4f.sql` | `496684d364b4683a9508747cfbd5c67ef25e4ef57b62299ad434917375527d99` | 20261210100400 |

(sha256 from `sha256sum` over the committed files at `c176b6343`; the working tree was clean at that commit.)

### Apply pairing lines

```
apply 77b516c3 → expect mark 20261210100000
apply e23516a3 → expect mark 20261210100100
apply 3b70f611 → expect mark 20261210100200
apply de066515 → expect mark 20261210100300
apply d1dd1537 → expect mark 20261210100400
```

Apply them in file-name order; each pre-check refuses an out-of-order apply by naming the mark it needs. Until ethio-staging holds the five marks the pull request's preflight reports "STAGING BEHIND" — expected.

### The md5 of every body the five files declare (`md5(replace(prosrc, chr(13), ''))`)

Computed from the files' text by `/tmp/ethio-scratch/cursor-stage2-b7/md5-bodies.mjs` (the text between `AS $function$` and `$function$`, carriage returns stripped); the proofs of files 2, 3 and 4 compare every one of them to the live catalogue after the apply (their literals are the values below); file 1 pins none (a function there is judged by its behaviour).

| file | function | md5 | note |
|---|---|---|---|
| 1 | `screening_test_material_ok(jsonb)` | `f03660f3ab9c117a6db05f9cf7ef34c0` | new |
| 1 | `screening_language_proven(text, text, text)` | `87f9f714151e4e47524a957f586249f1` | new |
| 2 | `screening_rulebook(text)` | `4e93f9e4f598929fbbc90f4903baa379` | new |
| 2 | `screening_wordlist(text)` | `ce04a52e335d32fde7352bd78145f199` | new |
| 2 | `screening_answer_read(text, jsonb, text, jsonb)` | `8357d4dedbdbbf753be1be5b7d7734fd` | new |
| 2 | `screening_route_core(text, jsonb, jsonb, numeric, boolean, text)` | `4ac29ece50aac91dbf5a29bf04271f00` | new |
| 2 | `screening_claim(integer, text, uuid, uuid)` | `57deffbec78da29f66c34763497fd927` | redeclared whole; the pre-check requires the live `70645a6f009055e6155ea79bd5f8f1ef`; the post-check puts the two subqueries back and requires that md5 again |
| 2 | `screening_record(uuid, text, text, jsonb, uuid)` | `3ec6f828c083c246312cc9eddd3a7cb8` | redeclared whole; the pre-check requires the live `e0ea7f93eb7367253b7fb074a118c24d` (b6's file 4) |
| 3 | `screening_test_marks_sealed(text)` | `ed8e90dd9edb687a593e7ab15b44ce46` | new, STABLE |
| 3 | `screening_test_abandon(uuid)` | `971e4bd9ba1b701c13de2a37df3d57fa` | new |
| 3 | `screening_test_close(uuid)` | `42a5f8babf79179d4187316e4caf0bbb` | new |
| 3 | `screening_test_claim(integer, text)` | `dea8be05786443d08de043b59ebc7153` | new |
| 3 | `screening_test_record(uuid, text, text, jsonb, uuid)` | `50bc4930ab44c437f49c445c19025581` | new |
| 3 | `screening_test_apply(uuid, uuid)` | `d9abdedfb6a12892f0142a7c2fe2082b` | new |
| 3 | `screening_test_photos(uuid, uuid)` | `cf52022ee282f0046c4497490d6b3c15` | new |
| 4 | `screening_test_args(text, character, text, text)` | `2020f6e57aaca971475baee90779b668` | new, STABLE helper |
| 4 | `screening_test_photo_decode(text, text)` | `039c729f8a358adec0d50895f250ea12` | new, IMMUTABLE helper |
| 4 | `admin_add_screening_test_items(text, character, text, jsonb, boolean, text)` | `b09adc46a263c5eab659363510dd6af6` | new door |
| 4 | `admin_seal_screening_test_set(text, character, text, text)` | `eb2648b9303d980711a258718c77b01f` | new door |
| 4 | `admin_start_screening_test(text, character, text, text)` | `ad8ce7baa504206d8d6f3f27a0dd581e` | new door |
| 4 | `admin_screening_tests()` | `89a9828bd6736121c7c5f8419e3b796d` | new reader |

The two DROPs, each by its name and argument list (file 2, after the record door stopped calling either): `DROP FUNCTION public.screening_route(uuid, text, jsonb, numeric, text);` and `DROP FUNCTION public.screening_language_proven(text);`. Their grants go with them; the one-argument stand-in is replaced by file 1's three-argument function of the same name.

### Per file: objects, proofs

**File 1 — the data and the one read of a proven language.** `screening_test_material_ok(jsonb)` (IMMUTABLE: the one shape a test item's material may take, the claim's own `judge` part; the country of a place is read through `is_country_code`); five tables born closed (`screening_test_sets`, `screening_test_items`, `screening_test_photos`, `screening_test_runs`, `screening_test_run_items`: REVOKE ALL from PUBLIC, anon, authenticated, GRANT ALL to service_role, row security with four deny policies, the timestamp trigger, every market and language key ON DELETE CASCADE, the market row check on both market columns; partial unique indexes for one draft, one active and one running run; a full index for every foreign key — `screening_test_sets_lang_idx` and `screening_test_runs_set_idx` were added to satisfy CF-FK-INDEX-1); the feature CHECK of `ai_features` dropped and made again with the two names; two `ai_features` rows `screening_test_first` and `screening_test_second` seeded OFF for staff (unit call, 500 and 5000 microdollars, a day budget of 100 and 400 cents, no monthly budget); `screening_language_proven(text, text, text)` (STABLE, service role only: the newest closed run of kind test of the language and market passed under the very rules version). Proofs: objects, grants (`has_table_privilege` and `has_function_privilege` for the three roles), volatility, the closed tables' policies; every accepted and refused shape of the material; the tables' constraints (one draft, one active, one running, the item and photo caps, the request pair); the proven read (a passed run proves, a run still running, an abandoned run and a failed attack run change nothing, a newer failed run un-proves and a newer passed run proves again, another version, language, market or a null never proves); a leftovers check. No statement reads an `ai_features` row (the constraint and the rows are written, never read).

**File 2 — the decision's one code.** `screening_rulebook(country)` and `screening_wordlist(country)` (the two subqueries the claim ran inline, moved byte for byte); `screening_answer_read(pass, answer, country, photos)` (the record door's whole reading of an answer, with the job reads as arguments); `screening_route_core(pass, codes, earlier, risk, forced, country)` (the route's decision, with the job reads as arguments); `screening_claim` and `screening_record` redeclared whole (same signatures, flags, comments, grants); the two DROPs above. The record door forces the second AI when the job was forced or the answer's language is not one a recorded run proves (`screening_language_proven(language, country, rules version)`). Proofs: every case the record door's earlier proofs held, asserted again through the redeclared door (shape, stale and token refusals, the fit, the failed call, the appeal, the passes that stood, the photos rule), then the three new cases (the claim's `policies` and `words` are the two functions' answers; the cores answer what the door answered; a first pass of a proven language under its pass mark passes, while an unproven one, another rules version and a forced job go to the second AI). The proof's real-row reads are written with an `e2e-mig-` comment inside the statement (the lint's own form).

**File 3 — the test queue.** `screening_test_marks_sealed(country)`, `screening_test_abandon(run)`, `screening_test_close(run)`, `screening_test_claim(limit, rules version)`, `screening_test_record(job, fingerprint, pass, answer, claim)`, `screening_test_apply(job, claim)`, `screening_test_photos(job, claim)`: all service-only, SECURITY DEFINER with `SET search_path = public`, REVOKE/GRANT restated. Lock order: an item's row, then its run's row; the abandon and the claim take items with SKIP LOCKED and the run's row with SKIP LOCKED; the close applies the frozen bars (kind test: each of expected pass, refuse and hold measured, no expected-hold ended pass, expected-refuse ended pass ×100 ≤ the refuse count, expected-pass not ending pass ×100 ≤ 3 × the pass count; kind attack: at least one refuse and one hold, every hold ended hold, refuse-ended-pass ×100 ≤ the refuse count) and writes the one audit row `screening.language_proven` when a language's proven answer differs from what the run before gave. Proofs, in sections (a) to (g): (a) objects, grants, volatility and md5s; (b) the marks read (a market with both of its own marks sealed, one unsealed, the site's); (c) the claim (abandon of a retired set's run and of a run whose rules moved, close, open only on sealed marks and for the person who asked, the items claimed under the new version, a second claim claiming nothing, a bad argument refused); (d) the record door against the same answers the live door gets (a clean first answer of a proven language passes, an unproven language, a missing language, a forced item and an answer over or not under its mark go to the second AI, a severe code holds, a failed call queues the item again, a refused answer and a lease past change nothing, no verdict or job is written); (e) apply (shadow, `staleJob`, no decision, stage, twice), the close with counts and stamps as the items gave them, and the one audit row of a change of the proven answer in counts and codes; (f) the frozen bars at their edges (the smallest set that measures each figure, four in a hundred of the expected passes failing, undecided and held items at the edge, an attack run that is never logged as a language's change); (g) the photos reader (the holder of a live claim alone, `staleJob` for a wrong or no token, an unknown job, a lease past and an item not claimed; the `photos` code at the second pass admitted only for a doubted photo); a leftovers check. The proof was shown to fail on three planted bugs (planted copies under `/tmp/ethio-scratch/cursor-stage2-b7/drafts/03-queue.plant*.sql`; the real file restored and proved again).

**File 4 — the staff doors.** `admin_add_screening_test_items(language, market, kind, items, restart, reason)`, `admin_seal_screening_test_set(language, market, kind, reason)`, `admin_start_screening_test(language, market, kind, reason)` (class staff, step row, `screening:policy`, dial `staff_config`, audits `screening.test_items_add`, `screening.test_set_seal`, `screening.test_start`), the reader `admin_screening_tests()` (staff-reader, `screening:view`, filter), and two service-only helpers `screening_test_args` and `screening_test_photo_decode`. Every refusal comes before any write; the three writers of one (language, market, kind) take one advisory lock. Proofs: (a) objects, grants, volatility, md5; (b) the refusal matrix (62 cases over the add, seal, start and reader doors, each with a snapshot proving nothing was written and the dial's count: a gate refusal counts nothing against `staff_config`, a door's own refusal counts once); (c) the writes (draft made and appended, the stand-in card and the bytes, a 400,000-byte photo, the 2,000 ceiling, restart leaving the active set and its run alone, seal retiring the old set and abandoning its running run, `emptySet`, start with the two test features and the pass marks parked) and the audit rows (no item text); (d) the reader's rows, proven answer and leak check; the leftovers check. Parks of `ai_features` rows carry a leading `-- e2e-mig-` comment line inside the statement.

**File 5 — the job.** A `scheduled_jobs` row `screening-test-run` (kind route, every 60 seconds) and its cron line `SELECT public.job_call('screening-test-run')` on `*/1 * * * *`, in the form of the live `screening-run`. Proof: the row, the cron line, the live job unchanged, the test queue's claim present; it calls no job.

### The pre-stop scan (rule 30), on every file

1. order: file 2 drops `screening_route` and the one-argument `screening_language_proven` after the record door that called them is redeclared, and file 1 creates the three-argument twin before file 2 calls it; the feature CHECK is dropped and made again before the two rows; no column is written before it can be omitted.
2. every scratch key matches its column's CHECK (languages, markets, features: `e2e-mig-s2b7f1-…` for the feature name, the scratch language and market codes derived from one draw); the proofs apply cold.
3. every literal passed to a declared parameter has that parameter's type (no bare integer into a smallint parameter: none of the new functions has one).
4. no proof's expectation is a real row's value: the real `ai_features` rows and the site's dial rows are parked (`-- e2e-mig-` and `-- park (DEC-350)` lines) and the scratch copies judged; no statement of the five files reads or writes `public.screening_words` (MGR-27).
5. each proof draws one `v_hex` and derives its codes.
6. file 2 reads the live md5 of both bodies it redeclares and file 1's mark; files 3, 4 and 5 read the previous mark.
7. the carrier law: every md5 comparison is `replace(…, chr(13), '')`-stripped on both sides, and the spanning-literal guard passes.

`pre-stop scan: 7 of 7, 77b516c3, e23516a3, 3b70f611, de066515, d1dd1537`

### The guard lines (`bash scripts/check-migrations.sh`, exit 0, run on the committed tree)

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard OK (floor 20261115000000).
Migration guard OK.
```

### The proof on the local stack (`bun run db:proof --fresh`, run on the files as committed)

`db:proof PASS (production-shaped) — applied 659/659, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (146 write doors), CLI 2.120.0, cold, 90 s`

(The warm pass before the final marks and two index/function edits said `db:proof PASS — applied 659/659, acceptance check OK (146 write doors), CLI 2.120.0, warm, 6 s`; the cold line above is the one on the final text.)

### The pre-push gate on the stop's tree

- `bun run typecheck`: exit 0. `bun run lint`: exit 0.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files 195 passed (195) · Tests 1160 passed | 1 skipped (1161)`.
- `bunx vitest run src/server/ai src/features/admin-ai --maxWorkers=2`: `Test Files 13 passed (13) · Tests 142 passed (142)`.
- `bun run checks` — fast line: `checks (fast): 27 PASS · 0 FAIL · 871s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
- `bun run checks` — last line: `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 979s`
- NOT RUN, each with the script's own reason: the lane decision and code-tree index (read the Actions API's artifacts); the Lovable guard's judgement (the Actions API); the workflow lint and the secrets scan (their pinned binaries are linux/x64; this machine is darwin/arm64); the five installs (the dependencies are installed; a package change is its own turn); `dependency-audit` (the advisory service is not reachable from here); the staging preflight and the whole `e2e` verdict (staging credentials the script never holds; the lanes need the temporary backend and browsers); `promote` (only CI promotes); the SARIF upload (only GitHub can receive it).
- Browser tests: NOT RUN at this stop. The E2E values are set in this environment, but ethio-staging does not hold the five marks, so every test id this stop changes (SV-2, SV-4, SV-5 for the two new features; SCP-2 for the new service-only functions) would fail on staging for want of the objects they name; CI's temporary backend builds from these files and is the proof. No test id is added at this stop; SPT-1 to SPT-5 are step 5.
- The i18n usage maps: `bun run i18n:usage` ran (2171 keys across 936 files); both maps (`docs/generated/i18n-usage.json`, `public/i18n-usage.json`) are git-ignored (`.gitignore` :59, :60), so there is nothing to commit, and `i18n-usage-map › The build's map equals a fresh generation` passes.

---

## THE CENSUS (STEP 1)

- **consumers** — `rg -n "screening_route|screening_language_proven|screening_claim|screening_record" src e2e scripts` (hits, resolved to what each reads after this task):
  - `src/server/jobs/screening-run.ts:42-43`: the worker's one caller of `screening_claim` and `screening_record` (the same signatures and answers; the record door's answers for the same input are unchanged, proven in file 2); `src/server/screening/doors.ts:7` and `src/server/jobs/screening-run.test.ts` (:110–:331, the unit mock): unchanged.
  - `e2e/helpers/screening-moves.ts:160,165,176,194,201` and `e2e/helpers/screening-judge.ts:88-89`: the service role's calls of `screening_claim` / `screening_record`: unchanged shapes. `e2e/helpers/screening-moves.ts:286` is a comment that names `screening_route` (now `screening_route_core`); out of scope, reported (K2).
  - `e2e/screening-pipeline.spec.ts`: `:80`, `:82` (the list's entries for claim and record: unchanged); `:96` `screening_route` (the dropped name) replaced by `screening_route_core` with its six arguments, and `:98` `screening_language_proven` given its three; the new service-only functions joined (below); `:1958`, `:1963`, `:2430–:2491` (SCP-4 to SCP-6's calls of the two doors: unchanged).
  - `scripts/conformance/screening-worker.test.ts:25,117,118`: the three door names (CF-SCW-1 reads the worker's folder alone): unchanged.
  - `src/integrations/supabase/types.ts:7672` (`screening_claim`), `:7709` (`screening_language_proven`, one argument), `:7730` (`screening_record`), `:7740` (`screening_route`): generated; the types patch of step 4 changes them; never hand-edited.
  - `supabase/migrations`: 20 files name them (`rg -l`), five of them this task's; every older file is landed history. Premise 1 holds: the route's one caller is the record door (`20261209174300_09c05624-871e-4790-8aef-fc0fef2a82e5.sql` :167).
- **definition** — the test queue is every function named `screening_test_`: `screening_test_material_ok` (file 1), `screening_test_marks_sealed`, `screening_test_abandon`, `screening_test_close`, `screening_test_claim`, `screening_test_record`, `screening_test_apply`, `screening_test_photos` (file 3), `screening_test_args`, `screening_test_photo_decode` (file 4) — ten, each at one declaration, each with REVOKE ALL from PUBLIC, anon, authenticated and GRANT EXECUTE to service_role alone — plus the four staff doors (file 4: REVOKE from PUBLIC, anon; GRANT to authenticated and service_role). The decision code is the two cores at their one declaration (file 2): `screening_answer_read` and `screening_route_core`, service role only. Each proof asserts the grants with `has_function_privilege`.
- **tests** — every test that reads what changed: the record door's and the route's answers: file 2's proof (the earlier proofs of the door, asserted again), `e2e/screening-pipeline.spec.ts` SCP-4 to SCP-6 and `src/server/jobs/screening-run.test.ts` (a mock of the doors; unchanged); the claim's `policies` and `words`: file 2's proof, `SCP-4`; an AI feature list: AIM-4 (`meter.test.ts`) and AIM-6 (:33), GWC-3 (`gateway.census.test.ts` :174), AID-3 and AID-5, CF-E2E-AI-1 (the stop patch moves each); a task list: `gateway.test.ts`, `response-schema.test.ts`, `judge-tasks.test.ts` (step 4); a job list: CF-JOBS-1 (done), the `JOBS` map and `JOB_NAMES` (step 4).
- **lists** — each, with the test that reads it: `AI_FEATURES` (`src/server/ai/meter.ts`) with AIM-4, AIM-6 and GWC-3 — the stop patch, commit `40ce0fc09`; `REAL.size` (`scripts/conformance/e2e-ai-keys.test.ts` :121) with CF-E2E-AI-1 — the stop patch, whose title and header drop the number; the feature CHECK — file 1; the AI page's lists (`src/features/admin-ai/ai-service.ts`) with AID-3 and AID-5 — the stop patch; the browser test's list `e2e/admin-services.spec.ts` — its constant `NINE` is now `LISTED_FEATURES` (the two names added in order, the doc comment says which rows it holds, and the titles and comments of SV-2, SV-4 and SV-5 that said "the nine" now say "the listed"); `scripts/conformance/ai-task-versions.txt`, the task lists of `gateway.test.ts` and `response-schema.test.ts`, `JOB_NAMES` (`src/lib/schemas/jobs.ts` :9) and `JOBS` (`src/server/jobs/route.ts` :33) — step 4; CF-JOBS-1 (`scheduled-jobs.test.ts` :41) — done, with its comment's counts (thirteen jobs, four of them route jobs); the door manifest (four lines, in the forms of :133 and :162) — done; the generated door codes (`bun scripts/doors/door-types.ts`) — done; the acceptance-doors list — three lines (the reader writes nothing); the public-surface list — four lines; the permission register — five table lines (owner `screening`, in the form of `screening_words`), and one `reference | admin_screening_tests | screening:view | …` line (the form of `admin_screening_words`, :194–:200: the word `screening` in a door's name reads as the review queue's ads; no `reader` line is owed, since the new reader asks the area's own `screening:view`); the market columns (`screening_test_runs.country_code`, `screening_test_sets.country_code`, class market); the pool reset map (two EXEMPT lines, attribution, in the form of `screening_words`); the refusal classes (`scripts/conformance/refusal-classes.txt`, six lines: `emptySet`, `featureOff`, `noActiveSet`, `noDraft` — a step the caller takes first; `runOpen` — the request changes nothing; `tooManyItems` — a size or count limit; `passMarkUnsealed` already stood); the door census's allowances (R2, R3 and four `filter-off-helper` lines: the market argument of the three writers is the one market a door writes, seals or asks, never a list filter); the scratch-market removal census: no line is demanded (the scripts suite passes; the new tables' market keys are ON DELETE CASCADE, and no step of `removeScratchMarketRows` is owed); the screening-hook list: no line (R1); the list of service-only functions in `e2e/screening-pipeline.spec.ts` (:96 and :98 leave; `screening_route_core`, `screening_rulebook`, `screening_wordlist`, `screening_answer_read` and the three-argument `screening_language_proven` join, then the seven test-queue functions and `screening_test_material_ok`, then the two file-4 helpers).
- **old-file-readers** — CENSUS-ITEM old-file-readers: not applicable — no message or sentence is folded to a code.
- **second-readers** — `rg -n "runScreeningJob|screeningDoors|taskStamp\(|aiGate\(" src`: `runScreeningJob`: `src/server/jobs/route.ts:7,35` (the `JOBS` map's one entry), `screening-run.ts:117` and its test; `screeningDoors`: `screening-run.ts:8,41`, `doors.ts:56`, `doors.test.ts`; `taskStamp(`: `gateway.ts:64`, `rules-version.ts:36-38` (`screening_first`, `screening_second`, `screening_appeal`), `screening-run.ts:56`, `translation-test-step.ts`, `translation-pipeline.ts`, the gateway tests; `aiGate(`: `meter.ts:64`, `gateway.ts:197`, `screening-run.ts:80-81`, `meter.test.ts`. The test job's core (step 4) becomes the second reader of the first three and of `aiGate`.
- **chunk-graph** — CENSUS-ITEM chunk-graph: not applicable — the only client file changed is the AI page's service, by two list entries and two map entries each (the stop patch).
- **environments** — no new secret and no new setting; the twins read the live tasks' model settings; the job is dispatched by `job_call` with the existing job secret (file 5; where the apps address or the secret is not configured `job_call` writes a `not_configured` run and dispatches nothing).
- **mechanisms** — the job registry and its lease (`job_lease_take`, `job_run_finish`; the test job's core, step 4); the AI gateway's gate and meter (`aiGate`, `aiCall`; two new features, off); the door shell and `door_context` (the four staff doors: `door_context('staff'|'staff-reader', 'screening', 'policy'|'view', …)`, `door_refuse`, `door_refused`); the audit log (`screening.test_items_add`, `screening.test_set_seal`, `screening.test_start`, `screening.language_proven`); the screening dials' reader (`screening_dial`, read by `screening_test_marks_sealed`). The register row's words are in the report's section 14.
- **first-download** — the stop's tree adds no client code but the AI page's four map entries and two list entries; `bundle-budget › Check the first-paint budget` passes and `the NEAR band (R4)` says `0 NEAR` on the stop's tree; no ceiling was touched. Per-chunk numbers are the final report's (a base build and a final build, step 7).
- **premises** — (1) holds (above); (2) the worker reads a claim's `kind` and `item` nowhere — read at `src/server/screening/claim-shape.ts` `JudgePart` and its parser: the test claim's answer needs only the `judge` part, and file 3's claim returns the same keys the parser reads; (3) the live bodies are the declarations in the design: file 2's pre-checks require `70645a6f009055e6155ea79bd5f8f1ef` (claim) and `e0ea7f93eb7367253b7fb074a118c24d` (record), and every local apply passed them; (4) INC-1565 is step 6's red-first (SOR-6 and SPH-4 fail on the base); `src/server/media/storage.ts` :358's `catch` is read in the second chat.
- **callee-codes** — `screening_answer_read` refuses `badShape` (details `answer`, `codes`, `forced_second`, `risk`) and `badValue` (`blocked`, `code`, `evidence`, `fit`, `forced`, `language`, `model`, `modelVersion`, `pass`, `reason`, `risk`, `rulesVersion`); a failed answer is read to `{failed: <reason>}`, never refused. Both record doors (`screening_record`, `screening_test_record`) let each refusal through unchanged as the same `door_refuse` the live door raised; the worker reads a refused record as it read the live door's. `screening_route_core` refuses `badValue:pass` and nothing else; the record doors pass their stage's pass, so it cannot be reached by a caller. `screening_test_close` refuses nothing: it answers data (`{closed: false}` or `{closed: true, state}`); its callers are the claim (twice) and the apply door, and neither acts on a `closed: false`. The test doors: `screening_test_claim` refuses `badValue` (`limit`, `rulesVersion`); `screening_test_record` refuses `staleJob`, `badValue` (`pass`, `rulesVersion`) and `badShape:answer`, plus every refusal of `screening_answer_read`; `screening_test_apply` refuses `staleJob`, `badValue:stage` and `noVerdict:apply`; `screening_test_photos` refuses `staleJob`. Every refusal reaches the caller as the shell's `ok:false` answer with the code as its message (`door_refused`). The worker reads `staleJob` by its code (as it does for the live doors) and treats it as a lost lease; the second chat reads the other codes in the test job's wiring and reports any it cannot place.
- **whole-app-calls** — CENSUS-ITEM whole-app-calls: not applicable — no browser code calls the new doors in this task (Lovable's screens follow).
- **findings** — K2 and the rest: see FINDINGS below.
- **gate-reach** — every refusal of the four staff doors a browser test can reach, for SPT-4 (step 5): add — `badValue` (`lang`, `kind`, `restart`, `items`, `item:<n>`, `photo:<n>`), `noteRequired`, `noteTooLong`, `tooManyItems`, `unknownMarket`; seal — `badValue`, `noteRequired`, `noteTooLong`, `unknownMarket`, `noDraft`, `emptySet`; start — `badValue`, `noteRequired`, `noteTooLong`, `unknownMarket`, `noActiveSet`, `runOpen`, `passMarkUnsealed`, `featureOff`; the gate's own for each: a member and a staffer without `screening:policy` (permission denied) and a stale second factor (step-up required); the reader: the gate's own. File 4's proof reaches every one of them (62 cases) in the database; a browser test reaches them through `callRoute`-free `rpc` calls as the staffer.
- **seeded-gates** — every market's switch ships 0: `auto_decide.listing` at `supabase/migrations/20261203150000_e2677799-1538-4cc3-949c-3a80c7f3e042.sql` :275 (`('auto_decide.listing', NULL, 0, 0, 1, true, true)`); both pass marks unsealed: `first.pass_mark.new` :277 and `second.pass_mark` :278 (`sealed` false); the two test features ship off (file 1, `ai_features` rows with `enabled` false and `off_reason` `staff`, and the judges' own two). SPT-1 (step 5) opens what it needs inside the test: a scratch market with its own sealed pass-mark rows, the two test features switched on through `admin_set_ai_feature` (staff, `services:manage`) and parked and restored in the hook, the scratch set planted through the add door, and everything removed in the hook (J3).
- **user-cases** — the four cases the brief lists are served: (1) staff import a language's set in pieces (the add door appends to the draft), seal it (the seal door makes it the active set), and ask for a run (the start door); within a minute the job's claim opens the run, and when its last item is applied the close writes the counts and the reader shows the scores and "proven" (design 4.1, 5.1 to 5.4; SPT-1, SPT-2). (2) A changed policy list changes the policy half of the rules version: `screening_language_proven` is false for the new version, so the record door forces the second AI until the next run passes (design 3.7, 4.1; SPT-3). (3) A run under its bar closes `failed`: the proven read follows from the row, and the one audit row `screening.language_proven` says so (design 4.4; SPT-3). (4) A start while a judge's test feature is off or a pass mark is unsealed answers `featureOff` or `passMarkUnsealed` (design 5.3; SPT-4). All four are proven in the database by files 3 and 4's proofs; the browser proof is step 5.
- **permission-owner** — the three staff writers and the reader are the `screening` resource's (`screening:policy`, `screening:view`); no permission is added, so no label is owed (`DOOR_PERMISSIONS` records `screening:policy` / `row` for the writers and `screening:view` / none for the reader).
- **queued** — what earlier reports queued for this task: the runners with the proven languages (cursor-stage2-b6's ORDER): files 1 to 5; INC-1565 (b6's report, findings 1 and 3): Part B, step 6; the photo items through the worker's photos reader (b6's FORWARD-SCAN): `screening_test_photos` (file 3) and the add door's bytes (file 4), the reader in step 4.

---

## DEPARTURES (each is a thing the design or brief did not say, or said differently)

1. **Helpers beyond the design's list.** `screening_test_marks_sealed(country)` (file 3: no function read "this market's marks are sealed" before; the start door and the claim both need it), `screening_test_abandon(run)` (file 3: the one place a run is closed `abandoned`, shared by the seal door and the claim), `screening_test_args` and `screening_test_photo_decode` (file 4: the three writers' shared checks, and the photo's bytes check). All four are service-only; each is proven.
2. **The claim's order.** `screening_test_claim` abandons what moved and closes what is complete before it opens a run and picks items (so a closed run never keeps an item queued).
3. **The shapes of `counts` and `stamps`** are mine (file 3, `screening_test_close`): `counts.expected.<pass|refuse|hold>.<pass|refuse|hold|undecided>`, `first_calls`, `second_calls`, `ms_middle`, `ms_slowest_20th`, `cost_per_1000_microusd`, `undecided`, `total`; `stamps.first` and `stamps.second` as `{model, model_version}` from the first record of each judge. The design names the quantities, not the keys; the reader (file 4) and SPT-1 read exactly these.
4. **`screening.language_proven` is written when the answer differs from what the newest closed run before gave** (the design's words); a policy change that un-proves a language without a run writes no row, since no door writes at that moment.
5. **The `v_key` of the record body** (declared and never read in the live `screening_record`) is not carried into the new body; the proof asserts the behaviour, the new md5 is the table's.
6. **The version-to-market owner map** in the test claim (`v_owner`): the claim's `policies` and `words` are keyed by the rules version, so it records which market each version's rulebook and word list were read for; an item of another market whose rules version has the same text is left for the next claim, so one claim never serves one market's list under another's.
7. **Literal prices** (500 and 5000) in file 3's proof, where file 1's rows are the real ones: a proof's expectation is never a real row's value, so the proof plants its own scratch feature and states the prices itself.
8. **`e2e-mig-` comment lines** inside a statement of files 2 and 4 (and the parks of `ai_features` in file 4): the real-row lint reads a statement's text, comments included, so the scratch key is named in a comment where the statement itself names a real table.
9. **Detail meanings of `badValue`:** `restart` (a non-boolean `p_restart`) and `photo:<item position>` (the position is the item's, not the photo's); the design names the codes, not the details.
10. **Photos per call** are bounded only by the per-photo cap (400,000 bytes → 533,336 base64 characters) and the transport limits: the 50-item cap of one add call bounds the total.
11. **The seal door's blocking lock.** The seal door takes the old active set's running run with a blocking `FOR UPDATE` (the abandon itself uses SKIP LOCKED), so a seal never leaves a run open on a retired set; the three writers' advisory lock keeps two seals of one key apart.
12. **Concurrency is argued, not exercised**: the lock order and the SKIP LOCKED reads cannot be proven inside one transaction; the proofs prove every single-session outcome, and SPT-1's run over the worker is the multi-session check.
13. **Two indexes and one function call added in answer to the stop's own censuses**: `screening_test_sets_lang_idx`, `screening_test_runs_set_idx` (CF-FK-INDEX-1), and `is_country_code` in `screening_test_material_ok` (CF-SQL-LOCALE-1, which refuses the country shape written in a body). Both are in file 1, which no one has applied.
14. **The browser test list's titles** (`e2e/admin-services.spec.ts`): the constant was renamed as the brief asks; three test titles and four header lines that said "the nine" now say "the listed" (a number in a title would be false after this task).

## FINDINGS (K2 and the rest)

1. `e2e/helpers/screening-moves.ts:286` — a comment names `screening_route` (dropped; the core is `screening_route_core`). Out of scope; reported.
2. `scripts/doors/chain.ts:31` — `CALLED_NAME` reads any name before a bracket as a call, so an `INSERT INTO <table> (…)` whose table shares a name with a function reads as that function's call (R3). The census's index keeps only functions, so the fix would be a table-aware read (a lane of its own), not an allowance.
3. `e2e/screening-pipeline.spec.ts` `NEW_TABLES` (SCP-1) lists the base's seven tables; `screening_words`, `screening_secret` and now the five test tables are not in it. Their closure is proven by each migration's own proof; reported, not changed.
4. The live `screening_claim` returns `policies` and `words` keyed by the rules version, so two markets of one claim with equal policy versions but different word lists would share the first one's list (K2: it is how the live claim was written; the test claim keeps each run's market apart by its own rows). Unchanged here.
5. `docs/generated/i18n-usage.json` and `public/i18n-usage.json` are git-ignored, so "commit both maps" (rule 10) has nothing to commit in this tree; the CI job `i18n-usage-map` compares the build's map with a fresh generation.
6. The stop patch applies as the package says (eight files, `sha256sum -c` prints OK for each); no hand edit.

## For the second chat (after `continue`)

1. Read this report, then `git switch cursor/stage2-b7` (it is pushed) and the design's sections 7 and 2.
2. The types patch, then the app patch (`git apply`, `sha256sum -c app-files.sha256` from the repository root); remove R2's four `grant-without-caller` lines as the first test that calls each door lands, and R3's line if the names change.
3. The marks are `20261210100000` to `20261210100400`; a mark chosen before a commit and overtaken by the clock is a STOP (G39), so if the clock passes the UTC hour 09:00 before the supervisor's `continue` reaches a step that edits a migration file, that is a STOP, not an edit. No step of 4 to 7 edits a migration file.
4. The browser tests wait for the five marks on ethio-staging (the operator applies them, each paired with its `apply` line above).
