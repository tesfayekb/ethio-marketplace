MIGRATION — cursor-stage2-scr STEP 3: providers and usual roles written; two standing tests are red and need a ruling

DONE: STEP 0 (with L1), STEP 1 (census below), STEP 2 (five migrations, their lists, the notice words), STEP 3 (this report).
LEFT: STEPS 4 to 7, in a new chat after `continue`: the types patch; CF-AIP-1..3, CF-SUR-1..2; APV-1..5, SPF-1..3, TR-51; `doorRowOf`'s two new keys (A6); the final gate and report.
CI: branch not yet run (this is its first push). Base (dev):

- Commit: `04ade3f31099ab230df518ccfe70e4d653dd0ce7` (short `04ade3f`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-25T01:47:55Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51703221429

FILES:

```
docs/features/ai-gateway.md
docs/features/scheduled-jobs.md
docs/features/seller-profile.md
docs/features/translations.md
docs/governance/briefs/cursor-stage2-scr.md
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/seller-profile.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/ci/turn-checks.test.ts
scripts/ci/turn-checks.ts
scripts/conformance/market-columns.txt
scripts/conformance/messages-doors.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-member.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
supabase/migrations/20261225023700_7db08371-b927-43d7-bd68-7f6787666e4c.sql
supabase/migrations/20261225023800_5a90bf8f-0b4a-40ac-b416-8262ff7b861d.sql
supabase/migrations/20261225023900_894b5028-39b6-442f-8783-69cd803837fa.sql
supabase/migrations/20261225024000_767bd9e0-1251-49f4-ac77-cfbcb0c2ee9c.sql
supabase/migrations/20261225024100_7c3fe02f-e16d-4d1f-9a4f-0f4cc78bae37.sql
```

Review: READY · 0 BLOCKER · 2 MAJOR · 4 MINOR · on 86086f7 · tree 3a22a8b334d54c3a813b17cf08ff4a05b5951d7c

## QUESTIONS — two rulings needed

Both reds are caused by this task, in tests that existed at the base (THE RED LAW (3)). Neither was edited. CI on this push will show them beside the expected staging preflight. Commit `d3389ada3` carries them: the laws run (`vitest run scripts`) does not reach `src/`, and the whole gate ran after the commit.

**Question 1 — the new job has no name.**

- Test: `src/features/admin-operations/job-names.census.test.ts`, JNC-1.
- Body: `AssertionError: expected [ 'ai-credit-review' ] to deeply equal []`.
- Cause: every registered job needs a line in `JOB_NAME_KEY` and a string in English and Amharic. The brief allows exactly nine new strings and none of them is a job name. I write no Amharic, and no existing string names this job.
- Proposed ruling: a tenth key `admin.operations.jobs.name.ai_credit_review` (suggested English "AI credit review"; Amharic from you), with its `JOB_NAME_KEY` line.

**Question 2 — the notice control page's kinds no longer fit one page.**

- Test: `src/features/admin-notices/notice-control-page-states.test.tsx`, NCP-1 (360, 768, 1280), NCP-11, NCP-13.
- Bodies: `Unable to find an element by: [data-testid="notice-kind-standing.limit"]` (NCP-1); `Unable to find an accessible element with the role "combobox" and name "Priority of Limits on your account"` (NCP-11, NCP-13).
- Cause: A7's three events make 28 kinds and the table shows 25 a page. Staff will see a second page.
- Proposed ruling: name an edit of that test so it draws 50 rows a page (not tried), and of `matrix-answer.fixture.ts` so the three new staff kinds take a staff row (today they would take the member shape). If a second page is not wanted on the screen, that change belongs to Lovable's lane.

## The files

All five are chained: each pre-checks the previous mark. Files 1, 3 and 5 also pre-check the live md5 of each body they redeclare.

### 1. `20261225023700_7db08371-b927-43d7-bd68-7f6787666e4c.sql` — the providers and the gate

- sha256 `aad6320d8bb6a4d91793bd9477e8300e9affda8bda33bb7037de3c1f83a011b6`
- Mark `20261225050000`; `e2e-areas: admin-services`
- Creates `ai_providers`, `ai_provider_events` (born closed, indexes, `updated_at` triggers, the two seeds); adds `ai_features.provider` and `probe`.
- Redeclares `ai_feature_gate` (from md5 `bc3dd54278ee123bca46a6f4c7f34a74`): `28dc5607ed9e9af1e3feb9bd8cb70407`
- Proofs: (a) catalog facts and the provider seeds; (b) scratch providers and features: a stopped provider pauses its own features only; an open probe lets a probe feature through.
- `apply 7db08371 → expect mark 20261225050000`

### 2. `20261225023800_5a90bf8f-0b4a-40ac-b416-8262ff7b861d.sql` — stopped, back and the review

- sha256 `edb2264d4092a3159a71b748aaf1f345025c1c8f0a90454e641f81008da765dc`
- Mark `20261225050100`; `e2e-areas: admin-services`
- Creates three `notice_events` rows and their channels, the trigger `ai_calls_provider_keep`, the job `ai-credit-review` and its cron line.
  - `ai_provider_call_keep`: `087eed134f26fb66dcd66e59f88dbb00`
  - `ai_provider_figures`: `60674e27a48c781cac9dafa5cf39b333`
  - `ai_credit_review_one`: `df522a5d820587a3767cca8b7b1301e0`
  - `ai_credit_review`: `702b70a9b335b35572d14bfb7b3d95f1`
- Proofs: (a) catalog facts, job, events; (b) stop, probe and return on scratch rows; (c) the estimate, each low reason once a week, one assumed refill and none past the limit.
- `apply 5a90bf8f → expect mark 20261225050100`

### 3. `20261225023900_894b5028-39b6-442f-8783-69cd803837fa.sql` — the staff doors

- sha256 `7b8d231d11a4dcf3a80896b3ef3c9be93525751387f0e36077d32f4770f1afe5`
- Mark `20261225050200`; `e2e-areas: admin-services`
- Creates and redeclares:
  - `admin_ai_providers`: `96ca5b0f6f56ccea9ce1e34acceb67fd`
  - `admin_set_ai_provider`: `61e489a7135b6b143004712df9b4717c`
  - `admin_record_ai_credit`: `ac9aa27ef0c96c3397d73960a3a07d1b`
  - `admin_ai_provider_resume`: `0084326f454935f1c8f0157602450757`
  - `admin_ai_features` (from md5 `e6bf888d1c2bc1bfe0e0cb46fc98bf15`): `3134aa2d06286979b01b82f9c050d180`
- Proofs: (a) headers and grants; (b) a member and a viewer refused, nothing written; (c) keys, settings, each `badValue`, credit records, resume, `provider` and `paused` (one real feature row parked inside the rolled-back block, DEC-350).
- `apply 894b5028 → expect mark 20261225050200`

### 4. `20261225024000_767bd9e0-1251-49f4-ac77-cfbcb0c2ee9c.sql` — the usual roles

- sha256 `f96b0776d13799a113713f8fedbc11339c347fe234dd529559bfaba6c38835b3`
- Mark `20261225050300`; `e2e-areas: admin-services, seller-profile`
- Creates `seller_usual_roles`, `seller_kind_history`, the triggers `listings_usual_role` and `profiles_seller_kind`.
  - `category_group`: `de15c4450f537575c8a6fe8255dee9ab`
  - `seller_role_key`: `d5b3b862cca3e395ae67a72fa5a5550b`
  - `seller_role_links`: `6472c86babf51900a8adb3dd3d4fd2ba`
  - `seller_usual_role_keep`: `657b0b563c9f3a4ee82869f10f790df6`
  - `seller_kind_keep`: `bc546a934dea54d3fd7bded79af21270`
  - `set_usual_role`: `c1c065c4bd62482935ccbd4ab226f7a9`
  - `my_seller_profile`: `a52000c18aafe133934cd1b53ca86911`
  - `admin_seller_profile`: `38da7e6ed0d160df70137ac45bca263c`
- Proofs: (a) tables closed, grants, the key's definition; (b) a three-level chain, kept at first publication only; (c) the seller's door and each refusal, another person's reader, the history, the staff reader.
- `apply 767bd9e0 → expect mark 20261225050300`

### 5. `20261225024100_7c3fe02f-e16d-4d1f-9a4f-0f4cc78bae37.sql` — a first save has its history

- sha256 `afdbd2c6bcc476a17f7c72859fec559174f69054710f65e15a42218768c58860`
- Mark `20261225050400`; `e2e-areas: admin-translations`
- Redeclares, each with the one change:
  - `admin_save_translation_core` (from `aedffc40aed2e0f07ffae8b4c65a13a6`): `366825d288a2a119a17939cd1f60245e`
  - `admin_machine_translation_core` (from `81e2d89b7b89c8746aa1d22a04bb53e7`): `35ca31be55732a37e906e197c8b16367`
- Proofs: (a) headers and grants; (b) first save, approval, a save over a row, first machine text, first import and its undo.
- `apply 7c3fe02f → expect mark 20261225050400`

## Proofs run

- `pre-stop scan: 8 of 8, 7db08371 5a90bf8f 894b5028 767bd9e0 7c3fe02f`
- `check-migrations.sh`: Born-closed, Definer, Self-marking (floor 20260817054246), Public-surface, Real-row proof, Spanning-literal, Raw-md5, CF-SQLC-1, CF-SQLC-2, CF-SQLC-3, Random-text, Mark (floor 20261219010000) and EXPLAIN-text guards OK; `Migration guard OK.`
- `bun run db:proof --fresh`: `db:proof PASS (production-shaped) — applied 750/750, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (200 write doors), CLI 2.120.0, cold, 182 s`
- `bunx vitest run scripts --maxWorkers=2` on the stop's tree: `Test Files  223 passed (223)`, `Tests  1316 passed | 1 skipped (1317)`
- `bun run checks` (on `d3389ada3`; only feature docs changed after it):
  - `checks (fast): 27 PASS · 1 FAIL · 964s`
  - `checks: 39 PASS · 1 FAIL · 30 NOT RUN · 1056s`
  - The FAIL is component tests: `Tests  6 failed | 8058 passed | 1 skipped (8065)`, the six above.
  - "Slow component tests" did not run in the gate; run by hand on the same report: `8064 tests timed, 0 past 0.8 of their timeout`.
  - NOT RUN: GitHub-only steps (scope index, lovable-guard-ran, red-law, SARIF upload, e2e merge, promote); installs (dependencies present); actionlint and gitleaks (linux binaries); staging preflight (no staging credentials).
- Browser tests: none written or run at this stop.

## STEP 1 — census

**consumers.** `rg -n "ai_feature_gate|admin_ai_features" src e2e scripts`:

- the gate: `src/server/ai/meter.ts:8,72`, `meter.test.ts:41`, `src/integrations/supabase/types.ts:9675`, `e2e/admin-services.spec.ts:255,336,379,457`
- the reader: `src/features/admin-ai/ai-service.ts:11,184-197`, `ai-page.tsx:49`, `ai-page.test.tsx:122-222`, `ai-page-states.test.tsx:99-262`, `src/features/admin-safety/languages-page.tsx:109`, `safety-tabs.tsx:21`, `languages-page-states.test.tsx:165,402`, `src/features/admin/sections.ts:225`, `src/features/permissions/use-may-call.test.ts:31`, `door-permissions.generated.ts:17`, `src/lib/door-codes.generated.ts:61`, `types.ts:8057`, `scripts/doors/manifest.txt:22`, `scripts/public-surface-allowlist.txt:62`, `scripts/conformance/user-facing-manifest.txt:794`, `e2e/admin-services.spec.ts:189,240,277,439,465,587-592,712-717`

`rg -n "seller_type" src e2e scripts`:

- readers: `src/features/posting/posting-service.ts:1097,1117`, `src/features/account/account-overview.tsx:36,125,211`, `e2e/helpers/posting.ts:1663-1669`, `e2e/legal-certify.spec.ts:1271-1289`
- writers and field names: `src/routes/api/listings/identity.ts:192`, `step-who.tsx:92,631`, `field-refusals.ts:54`, `e2e/helpers/users.ts:359`, `e2e/admin-screening.spec.ts:189`, `e2e/ad-page.spec.ts:2000`, `e2e/legal-certify.spec.ts:1302`
- tests and types: `step-who.test.tsx`, `step-who-gate-timing.test.tsx`, `account-overview-states.test.tsx`, `types.ts`

**definition.** As the brief: a call is a row `ai_record_call` writes; a role question is what `seller_role_key` accepts; a top-level category is one `cat_primary_parent` answers null for.

**tests.** `ai_feature_gate`: file 1's proofs (off with `provider`, other provider unchanged, probe), file 2's (stop and return), `meter.test.ts` (the call shape, unchanged), SV tests (on/off of scratch features). `admin_ai_features`: file 3's proofs (the 17 keys, `provider`, `paused`), SV tests (rows and listed names). The two translation cores: file 5's proofs (revision `save`/`machine` from `untranslated`, a save over a row unchanged, undo), TR-16 and the governance revision counts (rows exist before the first write).

**lists.** Joined, each with its reader: `doors/manifest.txt` and `check-doors` (seven lines), `permission-register.txt` (four tables), `public-surface-allowlist.txt` (seven), `acceptance-doors-allowlist.txt` (`set_usual_role` and three staff writers), `notices/events.txt` with `notice-events.ts`, `notice-words.ts` with its two tests, `messages-doors.ts` EVENT_READS, `notice-panel-paths.ts` EVENT_CONTROL, `market-columns.txt` (two), `pool-reset-map.ts` (four exempt), `scheduled-jobs.test.ts` (22 jobs, 16 through `job_run`), `e2e-select.ts` area `seller-profile`, `screening-hooks.txt`, `check-doors-allowlist.txt`, the generated door types and codes. Missed, needing a ruling: `job-names.ts` (question 1).

**old-file-readers.** `ai-service.ts` and the SV tests read named keys of `admin_ai_features`; two keys are added, none removed.

**second-readers.** Not applicable — no export moves between modules.

**chunk-graph.** `notice-words` chunk 1.84 → 1.95 kB gzip (base CI → local). Its importers in the build include `account`, `panel-notices`, `notice-list`, `notice-settings`, `notice-settings-rows`, `use-mark-seen-once`, `admin.notices`, `admin.safety_.notices` and `index`.

**environments.** No new secret and no new setting.

**mechanisms.** Door shell (`door_context`, `door_refuse`), `notify_emit`, `job_run`, `effective_category_links`. The failure crawl needs no change (no screen calls a new door).

**callee-codes.** `door_context` answers `notSignedIn`, `accountDeactivated`, `permissionDenied[:scope]`, `rateLimited` and, for staff and staff-reader, P0009. The three staff writers and `set_usual_role` catch P0D01 and return `door_refused`; P0009 passes through. The readers (`staff-reader`, `reader`) let each refusal raise.

**cell-meaning.** As the brief: `seller_tools` and `staff_config` are standing dials; `global` because a provider row is site-wide and `admin_seller_profile` reads what `admin_get_user` reads.

**first-download.** No ceiling moved; the budget and NEAR-band check passed. Before is CI's run 51697796515 (the base's code tree), after is my local build, which reads about 0.1 KiB under CI.

| Pages | Change (KiB) |
| --- | --- |
| `/admin/notices` | 322.2 → 322.4 (ceiling 323) |
| `/account`, `/account_/notifications`, `/my-listings_/notifications`, `/my-listings_/settings`, `/post`, `/settings` | +0.1 each |
| `/admin/`, `ai`, `attributes`, `audit`, `categories`, `errors`, `images`, `legal`, `legal_/$versionId`, `listings`, `listings_/$listingId_/edit`, `operations`, `roles`, `roles_/$roleId`, `safety-stop`, `safety_/dials`, `exceptions`, `languages`, `log`, `notices`, `policy`, `readings`, `screening`, `translations_/$lang`, `users_/$userId` | +0.1 each |
| every other page | 0.0 |

**premises.**

1. Holds: `audit.ts` and the Photoroom branch of the gateway log the status.
2. Holds: Photoroom answers 402 for an exhausted plan (its documents also name 401/403 in places for a zero balance; not seen in the code or its tests). `{402}` kept.
3. Partly wrong; the build went on. `name_check` is also called by a person's request (`src/routes/api/listings/identity.ts:70`; a failure leaves the alias unchecked). Screening also starts from `publish.ts:70`, `screen.ts:38` and, for messages, `messages/send.ts:87` (3 s; a failure leaves the job for the minute run). `background_removal` is a person's request and is not a probe. With the gate off the screening worker claims nothing (`src/server/screening/worker.ts:250-255`).
4. Holds: a single choice is stored as the option's string; a written-in Other as an object.
5. Holds: `transition_listing_core` sets `published_first_at` by UPDATE (newest `20261221061700`); `scripts/feed-bench.ts` inserts it directly.
6. Holds: `my_seller_profile` answers options in `get_attribute_options`' shape.
7. Holds: registered as `seller-away-return` was; channel rows as `20261223230400`'s staff rows.
8. Holds: `src/server/media/policy.ts` takes the retry branch and nothing pauses. RED-FIRST: at the base no provider state or gate rule exists, so file 1's proof cannot pass there by construction. It was not run against the base as a separate execution.

**whole-app-calls.** The failure crawl's reads and forced failures are unaffected (no screen calls a new door); the server-error census is unaffected (no server module changes).

**first-save.** Writers: the two cores (changed), import, undo, approve-all, verdict and language delete (unchanged). Readers: `ui_text_written`, `src/server/translation-standing.ts:92`, the history drawer, and `admin_undo_import`. Tests that count revisions (TR-16, TR-29 and the U4c dump in the console and governance specs) use `seedScratchKey`, which makes a row for the language first, so their counts do not move. The names' side keeps no revision.

**findings.** `src/server/jobs/name-check-catchup.ts:107` pauses its own job on 402 until staff resume, apart from the provider's pause. `src/server/translation-standing.ts`'s comment that a first save writes no revision is stale after file 5.

**gate-reach, seeded-gates.** As the brief: STEP 6's tests use their own scratch providers, features, roles and categories; no real provider is stopped.

**user-cases.** Not applicable — no screen changes.

**permission-owner.** `services` owns the provider tables; `admin_seller_profile` asks `profiles:view`; no permission is new.

**queued.** `rg -n "INC-1628|INC-1954|INC-1955|\bscr\b" docs/governance/briefs docs/governance/reports roadmap.md`: beside this task, only `cursor-stage2-j1629`'s brief names INC-1628 (the judges lane, not this task's).

## Departures

1. The notice lists, words and CF-JOBS-1's count moved from STEP 5 into STEP 2, so the stop tree holds them.
2. `set_usual_role`'s manifest line omits `unknownDial`, which the brief's line had: its body has no path that raises it and `check-doors` refuses the line. For you to rule.
3. Lists the brief did not name: acceptance lines for the three staff writers, `screening-hooks.txt`, seven `grant-without-caller` lines (until 2027-03-31; each goes with its first caller), the generated door files.
4. `e2e/seller-profile.spec.ts` is an empty describe, so the new area matches a file.
5. An extra service-only helper, `seller_role_links(uuid)`.
6. `my_seller_profile` repeats `get_attribute_options`' option projection (K2).
7. File 1's proof does not assert `ai_features`' `provider` and `probe` seeds: it would read real rows. The read-back after the apply can.
8. File 3's proof parks `screening_second`, because `admin_ai_features` lists no `e2e-` feature.
9. `admin_ai_providers` lists no `e2e-` feature; the review assumes a refill only when `reload_amount_cents` is above 0.
10. The feature docs were written now, not at STEP 7.

## Review findings (rule 80)

- MAJOR: question 1.
- MAJOR: question 2.
- MINOR: departures 2, 6 and 7, and the stale comment under findings.

## Records

- INC — INC-1628's provider half: a provider that refuses for payment pauses its features, staff are told, and it comes back by itself (contracts A1 to A7).
- INC — INC-1954: a first save or machine text writes a revision (T1).
- INC — INC-1955: the local gate provides `GITHUB_ENV` (L1).
- DEC — the operator's seven decisions of 22 Dec (DEC-950 to DEC-956): the two topics carried here.
- register row — a seller's usual role per top-level category: `seller_usual_roles`, written by `set_usual_role` and the first-publication trigger; guard `scripts/conformance/seller-roles.test.ts` (STEP 5).
- register row — an AI provider's credit state: `ai_providers`, kept by the `ai_calls` trigger and read by `ai_feature_gate`; guard `scripts/conformance/ai-providers.test.ts` (STEP 5).
- changelog — Stage 2 scr: the seller's usual roles, the AI providers' credit state, a first translation's history and the whole local gate.
