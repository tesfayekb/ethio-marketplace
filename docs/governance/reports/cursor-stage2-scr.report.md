# Stage 2, Cursor's task scr: the database of the seller's usual roles and of the AI providers' credit state — report

Base: 04ade3f31 · Final commit: 0622d20 · Brief: docs/governance/briefs/cursor-stage2-scr.md (sha256 bee12cb139903b0c5f090a602a3e07ef4824d64bfd18274ada37e0d5a4af7941)
Review: READY · 0 BLOCKER · 0 MAJOR · 4 MINOR · on 0622d20 · tree 349e0d5661b535db4f859ae1910ec3a34686c5d6

The review before the first push (on 4d31dee, tree d8157039b4877d3020a4c79d3c263dc6463d0536)
also held one MAJOR: the new browser tests had not run anywhere. CI's lanes ran them at
`0525d51` and passed (§11).

Review findings (rule 80):

- MINOR: TR-51 has no red-first run against the base (§5 names the proof line that stands for it).
- MINOR: `my_seller_profile` repeats `get_attribute_options`' option projection (§6).
- MINOR: file 1's proof does not assert the `provider` and `probe` seeds of `ai_features`.
- MINOR: the harness has no residue reaper for a scratch `ai_providers` row (§13).

## 1. Done / not done, by part and step

Done:

- STEP 0, with contract L1. STEP 1 (census, in the stop report). STEP 2 (five migrations and
  their lists). STEP 3 (the migration stop).
- Ruling 1: item 2 (types patch), item 3 (stop-1 patch), item 4 (departures accepted), item 5
  (the sixth migration), item 6 (name-check patch), item 7 (the three record lines, §14).
- STEP 4 (types patch), STEP 5 (CF-AIP-1..3, CF-SUR-1..2, the CF-JOBS-1 count), STEP 6 (APV-1..5,
  SPF-1..3, TR-51, `doorRowOf`), STEP 7 (the gate, `check-go`, the self-review, this report).

Not done:

- The OWED RUN on this computer ended with one failure at a staff sign-in (§5, §12).

## 2. Files changed

`git diff --name-only 04ade3f31`:

```
docs/features/ai-gateway.md
docs/features/scheduled-jobs.md
docs/features/seller-profile.md
docs/features/translations.md
docs/governance/briefs/cursor-stage2-scr-ruling-1.md
docs/governance/briefs/cursor-stage2-scr.md
docs/governance/reports/cursor-stage2-scr.report.md
docs/governance/reports/cursor-stage2-scr.stop-1.md
e2e/admin-ai-providers.spec.ts
e2e/admin-services.spec.ts
e2e/admin-translations-governance.spec.ts
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/seller-profile.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/ci/turn-checks.test.ts
scripts/ci/turn-checks.ts
scripts/conformance/ai-providers.test.ts
scripts/conformance/market-columns.txt
scripts/conformance/messages-doors.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/seller-roles.test.ts
scripts/conformance/shared-values-allowlist.txt
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
src/features/admin-notices/matrix-answer.fixture.ts
src/features/admin-notices/notice-control-page-states.test.tsx
src/features/admin-operations/job-names.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-admin.ts
src/i18n/locales/en-member.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
src/routes/api/public/jobs.test.ts
src/server/jobs/name-check-catchup.ts
src/server/translation-standing.ts
supabase/migrations/20261225023700_7db08371-b927-43d7-bd68-7f6787666e4c.sql
supabase/migrations/20261225023800_5a90bf8f-0b4a-40ac-b416-8262ff7b861d.sql
supabase/migrations/20261225023900_894b5028-39b6-442f-8783-69cd803837fa.sql
supabase/migrations/20261225024000_767bd9e0-1251-49f4-ac77-cfbcb0c2ee9c.sql
supabase/migrations/20261225024100_7c3fe02f-e16d-4d1f-9a4f-0f4cc78bae37.sql
supabase/migrations/20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
```

New files, `git ls-files`:

```
docs/features/seller-profile.md
docs/governance/briefs/cursor-stage2-scr-ruling-1.md
docs/governance/briefs/cursor-stage2-scr.md
docs/governance/reports/cursor-stage2-scr.report.md
docs/governance/reports/cursor-stage2-scr.stop-1.md
e2e/admin-ai-providers.spec.ts
e2e/seller-profile.spec.ts
scripts/conformance/ai-providers.test.ts
scripts/conformance/seller-roles.test.ts
supabase/migrations/20261225023700_7db08371-b927-43d7-bd68-7f6787666e4c.sql
supabase/migrations/20261225023800_5a90bf8f-0b4a-40ac-b416-8262ff7b861d.sql
supabase/migrations/20261225023900_894b5028-39b6-442f-8783-69cd803837fa.sql
supabase/migrations/20261225024000_767bd9e0-1251-49f4-ac77-cfbcb0c2ee9c.sql
supabase/migrations/20261225024100_7c3fe02f-e16d-4d1f-9a4f-0f4cc78bae37.sql
supabase/migrations/20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql
```

## 3. Behaviour contract — answer tables before → after

| Route, door or function | At the base | Now |
| --- | --- | --- |
| `ai_feature_gate` | off `staff`, off `budget` or on | the same, and on turns into off `provider` while the feature's provider is stopped; an open probe lets a `probe` feature through (any feature of a provider with no probe feature) |
| `admin_ai_features` | its keys | the same keys, plus `provider` and `paused` |
| `ai_calls` insert (real calls) | a log row | a status in `stop_statuses` stops the provider and tells staff once; a later `ok` call brings it back and tells once; a call that began before the stop changes nothing (file 6) |
| job `ai-credit-review` | none | every 900 s: opens probes, records assumed refills, tells low credit weekly, deletes events older than 400 days |
| `admin_ai_providers` | none | `services:view`: the real providers with their figures, features and newest 20 events |
| `admin_set_ai_provider` | none | `services:manage`: writes the eight settings; `badValue` with the cell's name |
| `admin_record_ai_credit` | none | `services:manage`: `{ok, provider}`; `badValue` `provider`, `kind` or `amount` |
| `admin_ai_provider_resume` | none | `services:manage`: `{ok, provider}`; `nothingChanged`, `badValue` `provider` |
| `set_usual_role` | none | owner: `{ok, group, question, role}` when stored, the same with `role` null when removed; `notSignedIn`, `badValue` `group`, `question` or `role`, `nothingChanged`, the dial's refusal |
| `my_seller_profile` | none | the caller's `selling_as`, `business_name` and groups with their role questions |
| `admin_seller_profile` | none | `profiles:view`: the person's kind, usual roles and newest 20 history rows; `badValue` `user` |
| `listings` first publication | no usual role | keeps each role answer as `first_ad`; never overwrites |
| `profiles` update of `seller_type` or `business_name` | nothing kept | one history row with the old values |
| `admin_save_translation_core`, `admin_machine_translation_core` | a first write into a key with no row wrote no revision | writes one, `prev_status` `untranslated`, `prev_value` null |
| `seller_role_links` (service only) | read over every active category | reads the linked categories and those under them; the same rows (file 6) |
| job `name-check-catchup` on 402 | ended with `credits` and stored a pause until staff resume | ends with `credits` and stores no pause; 403 and a second 429 unchanged |
| `/admin/notices`, notice lists | 25 kinds | 28 kinds: the three AI provider events, with their words; the job `ai-credit-review` has a name |
| `bun run checks` | a step that writes `GITHUB_ENV` failed and the component tests did not run | the file is provided and the variables reach the job's later steps |

`src/server/translation-standing.ts` changes a comment only. No screen changes its behaviour beyond
the rows and words above.

## 4. Censuses

- STEP 1's census is in `docs/governance/reports/cursor-stage2-scr.stop-1.md` (consumers,
  definition, tests, lists, old-file readers, chunk graph, mechanisms, callee codes, premises,
  first save, permission owner, queued).
- Test ids free at the base: `git grep -n -e <id> 04ade3f31 -- src scripts e2e` answers 0 lines
  for `CF-AIP-`, `CF-SUR-`, `APV-`, `SPF-`, `TR-51` and `TCK-14`.
- `rg -n "job_pause_set" src` (generated types and tests aside): only
  `src/server/jobs/name-check-catchup.ts:131`.
- `rg -n "listed_by|provider_type" src` (tests and generated types aside): none found.
- Ceilings: none moved. At the stop, `/admin/notices` 322.2 → 322.4 KiB (ceiling 323) and some
  pages +0.1; the whole table is in the stop report. On the final tree the budget check passed with
  `0 NEAR`.

## 5. Tests

Added:

- Guards: CF-AIP-1, CF-AIP-2, CF-AIP-3 (`scripts/conformance/ai-providers.test.ts`), CF-SUR-1,
  CF-SUR-2 (`scripts/conformance/seller-roles.test.ts`), each with its planted bypass. TCK-14
  (contract L1's patch).
- Browser: APV-1..APV-5 (`e2e/admin-ai-providers.spec.ts`), SPF-1..SPF-3
  (`e2e/seller-profile.spec.ts`), TR-51 (`e2e/admin-translations-governance.spec.ts`).

Changed, with the reason:

- `doorRowOf` in `e2e/admin-services.spec.ts` gains `provider` and `paused: false` (A6).
- NCJ-9: a 402 stores no pause; the paused-job half now uses `policy` (ruling 1, item 6).
- NCP tests draw 50 rows a page and the fixture answers the three kinds as staff kinds (ruling 1,
  item 3).
- CF-JOBS-1: 22 jobs, 16 through `job_run` (A4).
- Notice words tests: 53 keys, 10 staff kinds (A7).

Red-first:

- TR-51: not run against the base. Staging already holds file 5. The line that stands for it is
  file 5's proof (b) with its pre-check of the old body's md5
  (`aedffc40aed2e0f07ffae8b4c65a13a6`).
- INC-1628: file 1's proof cannot pass at the base, where no provider state exists. It was not run
  there as a separate execution.

Results on 0622d20 (the whole gate again, before the fix push):

- `bun run typecheck` EXIT 0. `bun run lint` EXIT 0.
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  225 passed (225)`,
  `Tests  1321 passed | 1 skipped (1322)`.
- `bun run checks`: `checks (fast): 29 PASS · 0 FAIL · 956s` and
  `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1056s`. The component tests and the slow-test check
  passed; the gate prints no vitest totals for a passing step.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-scr.md --at 04ade3f31`
  (on 4d31dee; only a guard and reports changed since):

```
[check-go] at 04ade3f31099ab230df518ccfe70e4d653dd0ce7 (--at 04ade3f31): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-ZIg6gU; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

NOT RUN, by name:

- Installs (dependencies present): `build-and-check`, `component-tests`, `changed-tests`,
  `i18n-usage-map`, `dependency-audit`, `bundle-budget` › Install dependencies.
- linux/x64 binaries: `build-and-check` › Workflow lint; `secrets-scan` › Secrets scan.
- GitHub only: `scope` (two steps), `lovable-guard-ran`, `red-law` (two steps), `semgrep` › Upload
  SARIF and its warning, `e2e` (six steps), `promote` (four steps).
- No staging credentials in the gate: `e2e-preflight` (four steps).

Browser run (by id, retries 0): `bun run e2e:local -- e2e/admin-ai-providers.spec.ts
e2e/seller-profile.spec.ts e2e/admin-translations-governance.spec.ts e2e/admin-services.spec.ts
--grep "APV-[1-5] |SPF-[1-3] |TR-51 |SV-6 " --retries=0` → EXIT 1,
`STAGING BEHIND: apply 20261225123257_a2457bc2-…sql to ethio-staging`. No test ran, so there are no
E2E count lines and no `[ssr-error]` count from this computer. The same command after the first
push and again after the second gate answered the same.

After the supervisor's apply of the sixth file (the operator's `applied`), before the fix push:

- The same ids: `20 passed (1.6m)`, both projects, retries 0, 0 `[ssr-error]` lines.
- The OWED RUN, `bun run e2e:local -- e2e/admin-services.spec.ts
  e2e/admin-translations-governance.spec.ts e2e/seller-profile.spec.ts --retries=0`:
  `Running 90 tests using 2 workers`, `84 passed`, `5 skipped`, `1 failed (11.8m)`; 2
  `[ssr-error]` lines, `/api/feed` and `/api/categories/tree`, both `upstream unavailable (0)`.
- The failure is `ASF-8` on `mobile-360` (a test of the base, unedited): at the staff sign-in
  (`e2e/helpers/staff-factor.ts:189`) `bottom-bar-account` did not appear in 15 s, with client
  errors `gate fetch threw`. The teardown counted one `UND_ERR_CONNECT_TIMEOUT` retry. It passed
  on `desktop-1280` in the same run and in CI at `0525d51`. It was not run again.

CI's run of `0525d51` (run 51793108433), from `local-backend-proof.md` on `ci-evidence`: the
TOTAL line reads 3391 passed, 0 failed, 0 flaky, 458 skipped of 3849, and the merged verdict
(with its server-error census) is green. That run's `lane-weights.json` shows the new tests in
both projects: `admin-ai-providers.spec.ts` 5 and 5, `seller-profile.spec.ts` 3 and 3,
`admin-translations-governance.spec.ts` 10 and 10 (TR-51 among them).

J-audit (e2e/** changed):

- J1: scratch providers are `e2e-p-<time>-<random>` and scratch features `e2e-sv-<time>-<random>`
  (the form `e2e/admin-services.spec.ts` already uses). Role questions are
  `listed_by-e2e-<time>-<random>`, the family form the attribute reaper covers. Category branches
  come from `seedCategoryBranch`, TR-51's language from `kitLanguage`.
- J3: every scratch row is removed in an `afterEach` whose removals throw on failure. Real rows are
  only read (APV-1 reads `google` and `photoroom`). SPF-3 updates a `freshSeller()`'s own profile.
- J5, J7: TR-51 uses the twin helpers and seeds before it navigates. No `.first()`, no
  `waitForTimeout`, no `test.only`.

## 6. K2 — siblings that bypass the mechanism

- Option projection: `supabase/migrations/20261225024000_767bd9e0-1251-49f4-ac77-cfbcb0c2ee9c.sql:264`
  repeats the shape `get_attribute_options` answers
  (`supabase/migrations/20260922001023_ff92c5b8-4215-4ea7-8150-50ceabae05d0.sql:312`). Left: that
  door answers one attribute as the caller, and this reader narrows to the options a group's links
  allow.
- Pause on a refused payment: the name check was the one job that stored its own
  (`rg -n "job_pause_set" src`). Fixed by ruling 1's patch.
- `scratchFeature()` is declared in both AI specs. CF-E2E-AI-1 requires each writing file to declare
  it (`scripts/conformance/e2e-ai-keys.test.ts:33`).
- Role-question pattern: CF-SUR-2 holds it to `seller_role_key`.

## 7. Allowlists and guards

| File | Lines, base → now | What joined |
| --- | --- | --- |
| `scripts/acceptance-doors-allowlist.txt` | 186 → 190 | `set_usual_role` (`account`); the three staff writers (`staff`) |
| `scripts/public-surface-allowlist.txt` | 379 → 386 | the seven doors, `authenticated` |
| `scripts/doors/check-doors-allowlist.txt` | 225 → 226 | `grant-without-caller admin_set_ai_provider(…)` · its first caller lands in the screens' lane · until 2027-03-31 (six more were added at STEP 2 and removed at STEP 6, when their callers arrived) |
| `scripts/conformance/shared-values-allowlist.txt` | 12 → 13 | `e2e/admin-translations-governance.spec.ts::TR-51::languages` · writes its own scratch language through kitLanguage, switch off, never public · INC-1136 |
| `scripts/conformance/screening-hooks.txt` | 85 → 86 | `door#set_usual_role` `no-content` |
| `scripts/doors/manifest.txt` | 357 → 364 | the seven doors |
| `scripts/doors/permission-register.txt` | 359 → 363 | the four tables |
| `scripts/conformance/market-columns.txt` | 58 → 60 | two `home_country_code` columns, `residency` |
| `scripts/notices/events.txt` | 25 → 28 | the three staff events |

Also: `scripts/conformance/messages-doors.ts` and `e2e/helpers/notice-panel-paths.ts` (three events
each), `e2e/helpers/pool-reset-map.ts` (four exempt tables), `scripts/e2e-select.ts` (area
`seller-profile`; the new APV spec joins `admin-services`), `scripts/conformance/wired.test.ts`
(both guards named). Guard self-tests run: the planted bypasses of CF-AIP-1..3, CF-SUR-1..2 and
TCK-14, in the laws run and the gate.

## 8. Strings

Ten new keys. Nine are the brief's `notice-words.tsv`; the job name is ruling 1's patch.

| Key | English | Amharic |
| --- | --- | --- |
| `notices.kind.aiCreditLow` | AI credit low | የሰው ሰራሽ አስተውሎት ክሬዲት እያለቀ ነው |
| `notices.tells.aiCreditLow` | An AI provider's prepaid credit is running low, or its balance was not checked for a while. | የሰው ሰራሽ አስተውሎት አቅራቢ ክሬዲት እያለቀ ነው፣ ወይም ቀሪው ለተወሰነ ጊዜ አልተረጋገጠም። |
| `notices.kind.aiProviderStopped` | AI provider stopped | የሰው ሰራሽ አስተውሎት አቅራቢ ቆሟል |
| `notices.tells.aiProviderStopped` | An AI provider refuses our calls until credit is added; its features are paused. | አቅራቢው ክሬዲት እስኪጨመር ድረስ ጥሪዎቻችንን አይቀበልም፤ አገልግሎቶቹ ቆመዋል። |
| `notices.kind.aiProviderBack` | AI provider back | የሰው ሰራሽ አስተውሎት አቅራቢ ተመልሷል |
| `notices.tells.aiProviderBack` | An AI provider that had stopped is working again. | ቆሞ የነበረ አቅራቢ እንደገና እየሠራ ነው። |
| `admin.safety.notices.event.aiCreditLow` | AI credit is running low. Check the balance on the AI features page. | የሰው ሰራሽ አስተውሎት ክሬዲት እያለቀ ነው። ቀሪውን በአገልግሎቶቹ ገጽ ላይ ይመልከቱ። |
| `admin.safety.notices.event.aiProviderStopped` | An AI provider stopped for payment. Its features are paused until credit is added. | አንድ የሰው ሰራሽ አስተውሎት አቅራቢ በክፍያ ምክንያት ቆሟል። ክሬዲት እስኪጨመር ድረስ አገልግሎቶቹ ቆመዋል። |
| `admin.safety.notices.event.aiProviderBack` | The AI provider is working again. Its features are back on. | የሰው ሰራሽ አስተውሎት አቅራቢው እንደገና እየሠራ ነው። አገልግሎቶቹ ተመልሰዋል። |
| `admin.operations.jobs.name.ai_credit_review` | AI credit review | የሰው ሰራሽ አስተውሎት ክሬዲት ፍተሻ |

## 9. Migrations

| File | sha256 | Mark | Pairing |
| --- | --- | --- | --- |
| `20261225023700_7db08371-b927-43d7-bd68-7f6787666e4c.sql` | `aad6320d8bb6a4d91793bd9477e8300e9affda8bda33bb7037de3c1f83a011b6` | `20261225050000` | `apply 7db08371 → expect mark 20261225050000` |
| `20261225023800_5a90bf8f-0b4a-40ac-b416-8262ff7b861d.sql` | `edb2264d4092a3159a71b748aaf1f345025c1c8f0a90454e641f81008da765dc` | `20261225050100` | `apply 5a90bf8f → expect mark 20261225050100` |
| `20261225023900_894b5028-39b6-442f-8783-69cd803837fa.sql` | `7b8d231d11a4dcf3a80896b3ef3c9be93525751387f0e36077d32f4770f1afe5` | `20261225050200` | `apply 894b5028 → expect mark 20261225050200` |
| `20261225024000_767bd9e0-1251-49f4-ac77-cfbcb0c2ee9c.sql` | `f96b0776d13799a113713f8fedbc11339c347fe234dd529559bfaba6c38835b3` | `20261225050300` | `apply 767bd9e0 → expect mark 20261225050300` |
| `20261225024100_7c3fe02f-e16d-4d1f-9a4f-0f4cc78bae37.sql` | `afdbd2c6bcc476a17f7c72859fec559174f69054710f65e15a42218768c58860` | `20261225050400` | `apply 7c3fe02f → expect mark 20261225050400` |
| `20261225123257_a2457bc2-c8d2-4068-8dfd-188a1dcbd5c1.sql` | `f47cc947196947bdd799aac6302eb906b6341645d42c34aed6a3deb652facde0` | `20261225140000` | `apply a2457bc2 → expect mark 20261225140000` |

The first five are on ethio-staging and read back (ruling 1, item 1). The sixth was applied after
the first push (the operator's `applied`, 25 Dec); the fix push's staging preflight passed. Its
`e2e-areas` are `admin-services, seller-profile`. New bodies:
`ai_provider_call_keep` `a4f9588aa4943c441a0c4025e118b127`, `seller_role_links`
`8fec0d8eaf4097e0cd50fc0f86c94894`.

`bun run db:proof --fresh` on 4d31dee, last line:

```
db:proof PASS (production-shaped) — applied 751/751, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (200 write doors), CLI 2.120.0, cold, 177 s
```

## 10. Departures

From STEPS 0 to 3 (accepted by ruling 1, item 4):

1. The notice lists, words and the CF-JOBS-1 count moved from STEP 5 into STEP 2.
2. `set_usual_role`'s manifest line omits `unknownDial` (ruled right).
3. Lists the brief did not name: acceptance lines for the three staff writers,
   `screening-hooks.txt`, the `grant-without-caller` lines, the generated door files.
4. The seller spec was an empty describe at the stop.
5. An extra service-only helper, `seller_role_links(uuid)`.
6. `my_seller_profile` repeats `get_attribute_options`' projection.
7. File 1's proof does not assert the `provider` and `probe` seeds.
8. File 3's proof parks `screening_second`.
9. `admin_ai_providers` lists no `e2e-` feature; a refill is assumed only when its amount is above 0.
10. The feature docs were written before STEP 7.

From STEPS 4 to 7:

11. APV-1..5 are in a new `e2e/admin-ai-providers.spec.ts`: `e2e/admin-services.spec.ts` already
    holds 24 tests (rule 20's size law).
12. TR-51 saves the first text through the console's save door from the signed-in page: the console
    lists rows only, so a key with no row cannot be typed there. The approval is pressed on the
    console.
13. TR-51 sets `test.setTimeout(120_000)`, the file's budget for a test that signs staff in with a
    second factor and drives the console.
14. File 6's proof (c) compares the new `seller_role_links` with the old body's answer, captured
    before the redeclaration: restating the reading over `public.categories` is refused by the
    Real-row proof guard.
15. The scratch role question's key starts with `listed_by-`, not `e2e-`: contract S1's pattern
    requires it (J1).

16. CF-SUR-1 and CF-SUR-2 read the migrations' bodies once per test and judge a planted function
    from its own file alone (first they re-read the whole tree for each check). The assertions and
    their expected answers are unchanged.

STOPs and rulings: stop 1 (migration, two questions); ruling 1
(`docs/governance/briefs/cursor-stage2-scr-ruling-1.md`, sha256
`2487f27504c8b7199d9203db54ac9901de8b3332dd6e9ed9008967cfdc00db56`).

## 11. CI

Dev, root `ci-status.md`, read before the push:

- Commit: `b24a991444cd5b53750b6ca5be403180a2bdc595` (short `b24a991`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-25T10:55:50Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51772261613

The base `04ade3f31099ab230df518ccfe70e4d653dd0ce7`: SUCCESS, completed 2026-12-25T01:47:55Z, run
https://github.com/tesfayekb/ethio-marketplace/actions/runs/51703221429. No red of an earlier turn.

This pull request's earlier run, the stop's (`4949b413a`, run
https://github.com/tesfayekb/ethio-marketplace/actions/runs/51719526759): component tests
(class e, the stop's two questions, fixed by `d7aee8dde`) and the staging preflight (class a).

The run of `0525d51` (the first push of the second half), run
https://github.com/tesfayekb/ethio-marketplace/actions/runs/51793108433, **FAILURE**, two jobs:

- E2E preflight (migration parity, staging): class (a), `STAGING BEHIND: apply
  20261225123257_a2457bc2-…`. Not re-run (ruling 1, item 5).
- Component tests: class (e), one test of this task, `CF-SUR-2`, `Error: Test timed out in
  30000ms` (it took 52452 ms). Cause: it parsed all the migrations six times. Fixed by `0622d20`
  (departure 16); locally CF-SUR-1 now takes 2952 ms and CF-SUR-2 4301 ms. No timeout was raised.

Every other job was green, the browser lanes and the first-paint budget among them. The run
GitHub started when the pull request was marked ready (on `4949b413a`, run 51793099429) was
cancelled by the push: class (d).

The run of the fix push, `559362af8` (the code tree of `0622d20`; the commits above it are
reports), run https://github.com/tesfayekb/ethio-marketplace/actions/runs/51802601570:

- Commit: `559362af8089bd6df358c107f20666cbfff025e0` (short `559362a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-25T15:19:07Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51802601570

Browser lanes: the TOTAL line reads 3390 passed, 0 failed, 1 flaky, 458 skipped of 3849.

The flaky one is `AP-55` (`e2e/ad-page.spec.ts`, `mobile-360`, shard 6): `on-demand-failed` was
still drawn (count 1, expected 0) in the offline map dialog, after the client logged that the app
worker's module failed to load. This task changes no ad page. It passed on retry; one ledger line
in seven days.

`gh pr checks 262` on `559362af8`:

```
pass     Analyze (actions)
pass     Analyze (javascript-typescript)
pass     Analyze (python)
pass     Browse-path guard (no RBAC seam on the marketplace path, with self-test)
pass     Build, typecheck, lint
pass     Changed test files, each alone
pass     CodeQL
pass     Component tests
pass     Dependency vulnerability audit (enforcing on high/critical)
pass     E2E (Playwright, ethio-staging)
pass     E2E lanes / Backend images (DEC-309)
pass     E2E lanes / Lane 1 on temporary Supabase
pass     E2E lanes / Lane 10 on temporary Supabase
pass     E2E lanes / Lane 11 on temporary Supabase
pass     E2E lanes / Lane 12 on temporary Supabase
pass     E2E lanes / Lane 13 on temporary Supabase
pass     E2E lanes / Lane 14 on temporary Supabase
pass     E2E lanes / Lane 15 on temporary Supabase
pass     E2E lanes / Lane 16 on temporary Supabase
pass     E2E lanes / Lane 2 on temporary Supabase
pass     E2E lanes / Lane 3 on temporary Supabase
pass     E2E lanes / Lane 4 on temporary Supabase
pass     E2E lanes / Lane 5 on temporary Supabase
pass     E2E lanes / Lane 6 on temporary Supabase
pass     E2E lanes / Lane 7 on temporary Supabase
pass     E2E lanes / Lane 8 on temporary Supabase
pass     E2E lanes / Lane 9 on temporary Supabase
pass     E2E lanes / Lane email on temporary Supabase
pass     E2E lanes / Lane repeat on temporary Supabase
pass     E2E lanes / Lane smoke on temporary Supabase
pass     E2E lanes / Lane webkit on temporary Supabase
pass     E2E lanes / Summarize temporary backend lanes
pass     E2E preflight (migration parity, staging)
pass     First-paint bundle budget (gzipped ceiling)
pass     Gitleaks secrets scan
pass     Hardcoded string scan (enforcing)
pass     Import gate guard (with self-test)
pass     Listing-write seam guard (with self-test)
pass     Lovable branch guard ran (INC-1460)
pass     Marketplace weight guard (no heavy deps on the first-paint path)
pass     Migration linter (with self-test)
pass     Red law: no third push after two reds (INC-1681)
pass     Scope (docs-only push, DEC-365)
pass     Semgrep (enforcing on ERROR)
pass     Semgrep OSS
pass     i18n used-on map is fresh (U4i ②)
skipping Lovable branch guard (DEC-413)
skipping Promote to main (fast-forward on green)
```

## 12. Limits

- The OWED RUN was not green here: `ASF-8` on `mobile-360` failed at sign-in on a dropped
  connection to ethio-staging (§5). It names no path this task changed, so CI judges it.
- No screen in this task (Lovable's lane LSCR).
- The Seller profile's groups are those whose categories ask `provider_type` or `listed_by`.
- No provider's real balance is known to the site until staff type it.
- The e-mail of the three notices waits for Stage 3's switch.
- The first call after a stop is a scheduled job's, so a provider can stay paused up to fifteen
  minutes after it is paid, unless staff press resume.
- Photoroom's 402 was read from the code and its tests, not observed.
- The workflow lint and gitleaks steps need linux binaries; CI runs them.

Temporary files, for the operator to remove: `/tmp/ethio-scratch/cursor-stage2-scr/`.

## 13. Findings

- The translations console lists only keys that already have a row for the language
  (`admin_list_translations`), so staff cannot type the first text of a key with no row there.
- `e2e/global-setup.ts` reaps no scratch `ai_providers` or `ai_features` row, so a killed run
  leaves them. The staff reader and the review job skip `e2e-` providers.
- The two findings of stop 1 (the name check's own pause, the stale comment) are fixed by ruling
  1's patches.
- `CT-8` (`e2e/admin-categories-console.spec.ts`, `desktop-1280`) has three flake-ledger lines in
  seven days (20 Dec on `cursor/stage3-x1`, two on 22 Dec on `lovable/next`). The one incident
  found for it, INC-384, is an earlier read of another symptom. Not this task's test.
- No security finding in the read of the diff under rule 80.

## 14. Records

- INC — INC-1628 closed by contracts A1 to A7 (its screen half is Lovable's).
- INC — INC-1954 closed by contract T1 (its prevention: the migration's proofs and TR-51).
- INC — INC-1955 closed by contract L1 (its prevention: TCK-14).
- INC — INC-1957 closed by the sixth file: a call already under way when a provider stopped brought it back.
- INC — INC-1958 closed by the sixth file: the role questions' links were read over every active category.
- INC — INC-1956 closed by the name-check patch: the name check kept its own pause after a refusal for payment.
- DEC — the operator's seven decisions of 22 Dec (DEC-950 to DEC-956): the two topics carried here.
- DEC — the manifest's seven new lines.
- register row — a seller's usual role per top-level category → `seller_usual_roles` written by `set_usual_role` and the first-publication trigger → `scripts/conformance/seller-roles.test.ts` → exceptions: none.
- register row — an AI provider's payment state → `ai_providers` read by `ai_feature_gate` → `scripts/conformance/ai-providers.test.ts` → exceptions: none.
- changelog — Stage 2 scr: the seller's usual roles, the AI providers' credit state, a first translation's history and the whole local gate
- slip — CF-SUR-2 parsed every migration six times; it passed on this computer and timed out at 30 s in CI (run 51793108433).
- slip — two commands were refused by the hook (`git -C`, and a script handed to an interpreter on standard input); neither ran, and the work was done with ordinary commands and the file editor.
