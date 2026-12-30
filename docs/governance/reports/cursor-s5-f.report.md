# Stage 5, Cursor's lane C5W2 (DEC-861, DEC-878, DEC-949): the last database work of the search — report

Base: b1c7ba58e1858c345d26e058b027e70b5f38df7c · Final commit: eee59151c · Brief: docs/governance/briefs/cursor-s5-f.md (sha256 edf6c5ec631c026e6ccd784bdbb8399d48848160439f12feb7599787c9654e47)
Review: READY · 0 BLOCKER · 0 MAJOR · 8 MINOR · on eee5915 · tree 27436345b70e5032d99fe5572a62eaa149820d22

## 1. Done / not done, by part and step

- Contracts 1–8: done (the package's patch, one commit).
- Ruling 1 (findings A, B, C, E, F, M and N of stop 1): done by its patch
  `c5f-2-stop1.patch` (sha256 `4b2bb1849112ebcf058a1cd41d9e016d29c186bac4d8392fe0dafcde52c97908`), with one further migration. The
  ruling is saved as `docs/governance/briefs/cursor-s5-f-ruling-1.md` (sha256
  `b9d3bd5691b8fe105473082384640bd7014ef49e398455104a92b03f9b65dfbf`).
- Ruling 1's step 5: done. Stop 2 (staging behind file 4) and stop 3
  (Lovable's lane on dev shares `docs/features/categories.md`) were each
  answered `continue`.
- Ruling 1's step 6 (the brief's STEP 5): done. CI run 52685041568 on the
  final push passed every job. Nothing is left.

## 2. Files changed

`git diff --name-only b1c7ba58e1858c345d26e058b027e70b5f38df7c`:

```
docs/features/categories.md
docs/features/ci-guards.md
docs/features/compare.md
docs/features/feed-engine.md
docs/features/imports.md
docs/features/routes.md
docs/features/search.md
docs/governance/briefs/cursor-s5-f-ruling-1.md
docs/governance/briefs/cursor-s5-f.md
docs/governance/reports/cursor-s5-f.report.md
docs/governance/reports/cursor-s5-f.stop-1.md
docs/governance/reports/cursor-s5-f.stop-2.md
docs/governance/reports/cursor-s5-f.stop-3.md
e2e/admin-services.spec.ts
e2e/find-bar.spec.ts
e2e/find.spec.ts
e2e/helpers/countries.ts
e2e/helpers/country-slot.ts
e2e/helpers/currencies.ts
e2e/helpers/find-scene.ts
e2e/search.spec.ts
roadmap.md
scripts/brief/apply-blocks.test.ts
scripts/ci/lovable-branch-guard.test.ts
scripts/ci/redact.test.ts
scripts/ci/start-failure-excerpt.test.ts
scripts/conformance/after-answer.test.ts
scripts/conformance/agents-lines.test.ts
scripts/conformance/ai-features-shipped-off.ts
scripts/conformance/ai-providers.test.ts
scripts/conformance/ai-response-schema.test.ts
scripts/conformance/ai-task-versions.txt
scripts/conformance/auth-answers.test.ts
scripts/conformance/auth-templates.test.ts
scripts/conformance/card-tiers.test.ts
scripts/conformance/catalogue-readers.txt
scripts/conformance/ci-images.test.ts
scripts/conformance/door-words.test.ts
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/e2e-codes.test.ts
scripts/conformance/e2e-helpers.test.ts
scripts/conformance/e2e-menu-rows.test.ts
scripts/conformance/e2e-scratch-removal.test.ts
scripts/conformance/e2e-spec-size.test.ts
scripts/conformance/e2e-waits.test.ts
scripts/conformance/event-base.test.ts
scripts/conformance/fonts.test.ts
scripts/conformance/format.test.ts
scripts/conformance/import-doors.test.ts
scripts/conformance/kit-adoption.test.ts
scripts/conformance/kit.test.ts
scripts/conformance/lane-seed.test.ts
scripts/conformance/language-records.test.ts
scripts/conformance/locale-imports.test.ts
scripts/conformance/migration-proof-keys.test.ts
scripts/conformance/overlay-shift.test.ts
scripts/conformance/overlays.test.ts
scripts/conformance/page-wide-selectors.test.ts
scripts/conformance/rls-initplan.test.ts
scripts/conformance/route-client.test.ts
scripts/conformance/scan-limits.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/scratch-market-removal.test.ts
scripts/conformance/screening-worker.test.ts
scripts/conformance/section-notices.test.ts
scripts/conformance/server-log.test.ts
scripts/conformance/signed-in-routes.test.ts
scripts/conformance/stale-reload.test.ts
scripts/conformance/test-environments.test.ts
scripts/conformance/uncalled-writers-allowlist.txt
scripts/conformance/uncalled-writers.test.ts
scripts/conformance/unused-deps.test.ts
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/components/forms/control-role.census.test.ts
src/components/forms/gate-report-effects.census.test.ts
src/components/marketplace/feed-find.tsx
src/components/shell/date-day.census.test.ts
src/components/shell/failure-notice.census.test.ts
src/components/shell/id-cells.census.test.ts
src/components/ui/button.census.test.ts
src/components/ui/dialog-parts-footer.census.test.ts
src/components/ui/loading-state.census.test.ts
src/components/ui/touch-size.census.test.ts
src/features/admin-ai/ai-service.ts
src/features/admin-ai/ai-spend-days.test.tsx
src/features/admin-notices/role-query.census.test.ts
src/features/admin-operations/job-names.ts
src/features/admin-search/number-names.census.test.ts
src/features/feed/find-rows.test.ts
src/features/feed/find-spec.test.ts
src/features/feed/find-spec.ts
src/features/legal/agree-to-document.test.tsx
src/features/legal/legal-kinds.test.ts
src/features/legal/use-legal-gate.test.tsx
src/features/notices/mark-seen.census.test.ts
src/features/notices/unseen-reader.census.test.ts
src/features/posting/preview/listing-detail.census.test.ts
src/features/saved/searches-refusals.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/i18n/message-values.census.test.ts
src/i18n/unread-keys.census.test.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/env-flags.test.ts
src/lib/error-stack.census.test.ts
src/lib/error-text.test.ts
src/lib/job-health.census.test.ts
src/lib/reader-failure.test.ts
src/lib/route-client.census.test.ts
src/lib/schemas/jobs.ts
src/lib/schemas/server-fns.test.ts
src/lib/untrusted-text.test.ts
src/look-law.test.ts
src/routes/api/-find-query.ts
src/routes/api/categories.tree.test.ts
src/routes/api/categories.tree.ts
src/routes/api/feed.test.ts
src/routes/api/search.test.ts
src/routes/api/search.ts
src/server/ai/gateway.census.test.ts
src/server/ai/gateway.test.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/job-core.census.test.ts
src/server/jobs/job-core.ts
src/server/jobs/notice-send.test.ts
src/server/jobs/route.ts
src/server/jobs/search-words.test.ts
src/server/jobs/search-words.ts
src/server/route.test.ts
src/server/route.ts
src/server/search/words-task.test.ts
src/server/search/words-task.ts
src/server/stand-in.test.ts
src/server/upstream.test.ts
src/test/i18n-stand-in.census.test.ts
src/test/no-line-number-keys.census.test.ts
src/test/regexp-escape.census.test.ts
supabase/migrations/20261230100000_5e2b9c74-1a6d-4f83-b0e7-93c4d816af25.sql
supabase/migrations/20261230100100_c8f14d30-7b92-4e6a-a5d1-20e96b3f7c48.sql
supabase/migrations/20261230100200_a47e63b2-0c95-4d18-8f6a-5b1d92e7c340.sql
supabase/migrations/20261230100300_f27b80d5-4a19-4c63-9e5f-71c2d90a6b38.sql
```

New files, by `git ls-files` over the added paths (this report among them once
committed):

```
docs/governance/briefs/cursor-s5-f-ruling-1.md
docs/governance/briefs/cursor-s5-f.md
docs/governance/reports/cursor-s5-f.report.md
docs/governance/reports/cursor-s5-f.stop-1.md
docs/governance/reports/cursor-s5-f.stop-2.md
docs/governance/reports/cursor-s5-f.stop-3.md
scripts/conformance/scan-limits.test.ts
scripts/conformance/uncalled-writers-allowlist.txt
scripts/conformance/uncalled-writers.test.ts
src/server/jobs/search-words.test.ts
src/server/jobs/search-words.ts
src/server/search/words-task.test.ts
src/server/search/words-task.ts
supabase/migrations/20261230100000_5e2b9c74-1a6d-4f83-b0e7-93c4d816af25.sql
supabase/migrations/20261230100100_c8f14d30-7b92-4e6a-a5d1-20e96b3f7c48.sql
supabase/migrations/20261230100200_a47e63b2-0c95-4d18-8f6a-5b1d92e7c340.sql
supabase/migrations/20261230100300_f27b80d5-4a19-4c63-9e5f-71c2d90a6b38.sql
```

## 3. Behaviour contract

| Surface | At the Base | Now |
| --- | --- | --- |
| `find_normalise`, a price | keys `min`, `max`, `cur`, `per`; with `cur`, only ads priced in it | also `any: true` beside `cur` and an amount: the amounts are read in `cur` and compared with every ad's comparison price; `badFind` for another value or without `cur` or an amount; `noRate` for a currency with no rate |
| `GET /api/feed`, `/api/feed/count`, `/api/search` | `per` takes four periods | `pany=1` is passed on as `any`; `per` also takes `week` and `year`; `noRate` answers 409 |
| `save_search` | — | may refuse `noRate` |
| the find panel | four periods | six periods |
| `admin_search_fold_set`, `admin_search_fold_clear` | the audit holds old and new; clear matches the raw letter | the audit also holds `gone`, each name and word the change took; clear matches the letter as it was kept |
| `admin_search_prepare` | skips an ad that has a translation job | queues again a job that failed for good |
| `categories.capabilities`, `cat_import_plan` | five words | also `compare` and `no_compare` |
| `GET /api/search`, side effect | none | the answer is unchanged; a word nothing holds is counted (`search_miss_note`) on the first page of a search pressed for, unless the text holds `@`; a failed count is logged |
| the job `search-words` | none | nightly at 02:25 UTC, one AI call at most, behind `search_words` (off); files sure words in `category_words` with the source `ai` |
| `search_miss_claim`, `search_miss_record` | none | untried words first, forty at most; then those tried once in eights, then one by one; an `unread` word gains a try and the third ends it as `none` |
| `runLeasedJob` | passes the reason as given; one outside the column's form left the run unfinished | a camel-case reason is held and answered in snake case; any other that does not fit is logged and held as `reason_unlisted` |
| `search_rules_changed` | compares each row with each other row | numbers the rows that read alike; the oldest stays, as before |
| `category_compares` | none | public reader of the ids of active categories that offer Compare |
| `get_category_tree_version` | follows the tree | also follows `category_attribute_links` |
| `GET /api/categories/tree` | nodes without `compare` | `compare: true` on each such node; a failed or misshapen read of `category_compares` fails the build |
| `RateSpec` | `only` allowed beside `beforeParse` | refused by the type |

## 4. Censuses

The brief's STEP 1 census is in
`docs/governance/reports/cursor-s5-f.stop-1.md`, item by item. It stands. The
first-download measurement holds: ruling 1 changed no browser code but three
type lines.

Ruling 1's reach:

- `rg -n "runLeasedJob\(" src`: `src/server/desk/learn.ts:139`, `src/server/jobs/ad-translation-run.ts:305`, `src/server/jobs/channel-posts.ts:340`, `src/server/jobs/fx-fetch.ts:24`, `src/server/jobs/name-check-catchup.ts:44`, `src/server/jobs/notice-send.ts:303`, `src/server/jobs/screening-run.ts:258`, `src/server/jobs/screening-test-run.ts:94`, `src/server/jobs/search-words.ts:37`, `src/server/jobs/storage-purge.ts:40`, `src/server/jobs/telegram-send.ts:170`. The reasons I read in them fit the
  column's form, but `noSender` of `notice-send.ts:238` and
  `telegram-send.ts:118`, which share the claim's schema.
- `rg -n "job_run_finish" src`: `src/server/jobs/job-core.ts:125` is the one
  caller.
- `search_miss_claim` and `search_miss_record` are called by
  `src/server/jobs/search-words.ts:44,71` alone; `search_names_gone` by the two
  staff doors; `search_rules_changed` is a trigger.
- `rg -n "noSender|no_sender|reason_unlisted"`: no reader of a run's reason
  expects the old form.

## 5. Tests

- New: TREE-9; SWJ-1 to SWJ-6; SWT-1 to SWT-3; SRQ-7; RT-41; FNDR-8; FSPEC-8;
  AIM-7; CF-SCAN-1, CF-SCAN-2; CF-UNCALLED-1, CF-UNCALLED-2; FND-14, FND-15,
  SRCH-9.
- Changed, each for the one member its list gained: TREE-5, TREE-6
  (`category_compares`); AIM-4, CF-E2E-AI-1, AID-5 (fifteen features);
  CF-JOBS-1 (`search-words`); FWIR-9 (two periods); SV-2, SV-4, SV-5 through
  `LISTED_FEATURES`.
- Changed otherwise: SRCH-7's word ends in a vowel (INC-2037); FNB-5 passes
  `odd: true`, since it is about an address the list drops; MSD-5r expects
  `no_sender` (ruling 1); `scratchRate` in `e2e/find.spec.ts` uses
  `seedCurrency`.
- 81 test files that walk the tree take `TREE_SCAN_MS` (30 s) as their limit,
  with its cause on the line (INC-1394).
- Red-first, on stop 1's code: AIM-7, MSD-5r and SRQ-7 failed. With stop 1's
  `job-core.ts` alone, SWJ-3 and SWJ-6 failed (2 failed, 4 passed). SWJ-1,
  SWJ-4 and SWJ-5 failed on the old job because its read does not fit the new
  mock, so that run proves nothing for them. With the fix all 42 tests of the
  four files passed.
- The ids, `mobile-360` and `desktop-1280`, retries 0, against ethio-staging
  (parity OK, newest file 4): FND-14, FND-15, SRCH-7, SRCH-9, SV-2, SV-4,
  SV-5. The first run: `1 failed`, `13 passed (1.3m)`. FND-14 on
  `desktop-1280` failed in its fixture: `[e2e:currency] XKN: duplicate key
  value violates unique constraint "currencies_pkey"`. `seedCurrency` draws
  its code through `scratchCountryCode`, which held a code only while a
  `countries` row held it, and a scratch currency writes none, so the test's
  second draw could repeat its first. FND-14 is the first test that seeds two
  currencies in one test. The fix (`eee59151c`): a code this process handed
  out is not free (`planSlotDraw`), and `destroyCurrency` gives it back;
  `e2e/find.spec.ts` removes its currencies through `destroyCurrency`. No
  assertion changed. The run again: `Running 14 tests` … `14 passed (1.7m)`.
- The OWED RUN, the five specs whole, both projects, retries 0:
  `Running 148 tests using 2 workers` … `148 passed (14.6m)`.
- `[ssr-error]` lines in the logs of the green runs: 0 (`rg -c` found none).
- SRW-6 (`e2e/search.spec.ts:320`) carries `@webkit`; it is not changed here,
  and ran on the two Chromium projects only.
- J-audit (e2e changed): FND-14 and FND-15 use their own scratch currencies
  and categories; SRCH-9 counts a random word of its own and removes it in
  `afterEach`, which also removes `qqxvwz`; no `.first()`, wait, skip or raised
  timeout was added.
- `bun run typecheck` and `bun run lint` passed on ruling 1's tree and again
  after the fixture fix. The touched unit files with every test under
  `src/server/jobs/`: 16 files, 118 tests passed; after the fix,
  `src/test/country-slot.test.ts` and the two guards that read the e2e
  helpers' code writes: 10 passed.
- `bunx vitest run scripts --maxWorkers=2` on ruling 1's tree (the laws ran
  again inside the checks on `eee59151c`):

```
 Test Files  238 passed (238)
      Tests  1373 passed | 1 skipped (1374)
```

- `bun run checks` on `eee59151c`:
  `checks (fast): 28 PASS · 0 FAIL · 1221s — …`
  `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1314s`.
  The 30 NOT RUN are the same steps as in stop 1, for the same reasons.

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-f.md --at b1c7ba58e`:

```
[check-go] at b1c7ba58e1858c345d26e058b027e70b5f38df7c (--at b1c7ba58e): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-UJssIY; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

## 6. K2 — siblings that bypass the mechanism

- `src/routes/api/-find-query.ts:45` and `src/features/feed/find-spec.ts` each
  hold the six periods; FSPEC-8 holds them equal.
- `e2e/admin-services.spec.ts:107` keeps its hand-written list; AIM-7 holds it
  to `AI_FEATURES`.
- `src/server/jobs/job-core.ts:80` passes a stored pause's reason around
  `heldReason`; that column takes three lower-case words only.
- Greps: `rg -n "job_run_finish" src`, `rg -n "api/search|search_page" src`,
  `rg -l "FIND_PARAMS|find_normalise" src e2e`. No other writer of a heartbeat
  in `src/`, no other caller of `search_page`.

## 7. Allowlists and guards

| List | Lines, Base → now |
| --- | --- |
| `scripts/conformance/uncalled-writers-allowlist.txt` | none → 12 |
| `scripts/conformance/ai-task-versions.txt` | 26 → 27 |
| `scripts/conformance/catalogue-readers.txt` | 137 → 139 |
| `scripts/doors/manifest.txt` | 410 → 411 |
| `scripts/doors/permission-register.txt` | 401 → 402 |
| `scripts/public-surface-allowlist.txt` | 432 → 433 |

The new allowlist's lines (name, reason, until):

- admin_ai_provider_resume | Admin, Services: no screen lifts a provider's pause yet; its browser test calls the door (INC-2032) | INC-2032
- admin_mail_stream_set | Admin, Services: no screen changes a mail stream's sender yet (INC-2032) | INC-2032
- admin_record_ai_credit | Admin, Services: no screen records a provider's credit yet (INC-2032) | INC-2032
- admin_set_ai_provider | Admin, Services: no screen changes a provider yet (INC-2032) | INC-2032
- delete_draft | no screen removes a draft yet (INC-2032) | INC-2032
- maintenance_prune_audit | run by hand and by the browser tests' setup (INC-2032) | INC-2032
- maintenance_prune_audit_orphans | run by hand (INC-2032) | INC-2032
- maintenance_prune_e2e_audit | the browser tests' setup alone, on test databases (INC-2032) | INC-2032
- my_notices_seen | replaced by a door for each audience (INC-2032) | INC-2032
- promote_to_super_admin | run by hand by the operator (INC-2032) | INC-2032
- record_legal_notice | the e-mail of a material change to a legal text is not sent yet (INC-2032) | INC-2032
- set_usual_role | the seller's page does not ask it yet (INC-2032) | INC-2032

The two new guards plant their own bypass (CF-SCAN-2, CF-UNCALLED-2) and live in
test files, which `wired.test.ts` does not list. The other guards' self-tests ran in the laws and in
`bun run checks`.

## 8. Strings

- `admin.ai.feature.search_words`
  - EN: Search words
  - AM: የፍለጋ ቃላት
- `admin.ai.about.search_words`
  - EN: Says at night which category a word means that several people searched and nothing held. Staff can remove each word on the Search page (Google Gemini).
  - AM: ብዙ ሰዎች ፈልገው ምንም ያልተገኘባቸው ቃላት የትኛውን ምድብ እንደሚያመለክቱ በሌሊት ይለያል። ሠራተኞች እያንዳንዱን ቃል በፍለጋ ገጹ ላይ ማስወገድ ይችላሉ (Google Gemini)።
- `admin.operations.jobs.name.search_words`
  - EN: Everyday words from searches
  - AM: ከፍለጋዎች የዕለት ተዕለት ቃላት

## 9. Migrations

| File | sha256 | Mark |
| --- | --- | --- |
| `20261230100000_5e2b9c74-1a6d-4f83-b0e7-93c4d816af25.sql` | `d317f2bfb5fc04863cdef4e4177f8f7fc1a4abd9e091b75907b9c50bfd1a24fb` | 20261230120000 |
| `20261230100100_c8f14d30-7b92-4e6a-a5d1-20e96b3f7c48.sql` | `47d27543ba32b706b0a24f36945cb27e424e1745970780f33e69827e4def9e7a` | 20261230120100 |
| `20261230100200_a47e63b2-0c95-4d18-8f6a-5b1d92e7c340.sql` | `19342ae06f4db405d8afa138961f4c395fa2fc727ed751fd6e9e3f933bc95862` | 20261230120200 |
| `20261230100300_f27b80d5-4a19-4c63-9e5f-71c2d90a6b38.sql` | `ac57e8978bdc62e07fb51b874ada6df3cb2beb1506d30c801f4ccb18aecfb831` | 20261230120300 |

```
apply 5e2b9c74 → expect mark 20261230120000
apply c8f14d30 → expect mark 20261230120100
apply a47e63b2 → expect mark 20261230120200
apply f27b80d5 → expect mark 20261230120300
```

Files 1–3 and the md5 of their bodies are in stop 1. File 4 adds
`search_misses.tries` and redeclares four functions whole, with the same
signatures and grants; proofs (a)–(c). The md5 of each body, computed from the
text and equal to ruling 1's:

- `search_names_gone(jsonb)` `db7f6e668d706c03b97669d3611272db`
- `search_rules_changed()` `723444d00b37702094141b244a08e45d`
- `search_miss_claim(integer)` `197e80e23d1617fefb2199c2a8527227`
- `search_miss_record(jsonb)` `a59a2aa7b89f755f168c46bfffe7adcd`

pre-stop scan: 8 of 8, f27b80d5

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
CF-SQLC-1 guard OK (floor 20261221061500).
CF-SQLC-2 guard OK (floor 20261221061500).
CF-SQLC-3 guard OK (floor 20261222150000).
Random-text guard OK (floor 20261115000000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

`bun run db:proof --fresh` passed on ruling 1's tree (stop 2). On `eee59151c`,
whose migrations are the same, `bun run db:proof` passed again. The first
pass: `db:proof PASS — applied 815/815, acceptance check OK (230 write doors), CLI 2.120.0, cold, 214 s`.
The last line:

```
db:proof PASS (production-shaped) — applied 815/815, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 212 s
```

## 10. Departures

- STOP 1 (migration): ruling 1 kept the three files and added a fourth with
  the corrections. "SCOPE gains exactly the patch's files."
- No second migration stop: "There is NO second migration stop."
- The patch's commit was pushed before `bun run checks`, as decision 2 and
  steps 3–4 of ruling 1 order, so the supervisor could apply file 4 meanwhile.
  The ruling's RED LAW line asks for the checks before the push. The turn's
  first push of code had them, the one red before this push was the expected
  staging preflight, and typecheck, lint, the unit tests, the laws and
  `db:proof` had passed.
- The ruling and the patch share one commit, and a report-only commit went
  with them: the push judge refuses a push without the `Review:` line.
- `db:proof` and the laws started on the staged tree, before its commit.
- The OWED RUN runs five specs whole because the brief orders it.
- Scratch, for the operator to remove: `/tmp/ethio-scratch/cursor-s5-f/`.
- Stop 2: staging lacked file 4 after three waits. Answered: file 4 applied.
- Stop 3: Lovable's lane moved dev to `f2973177e` and changed
  `docs/features/categories.md`. Answered: no merge or rebase; CI judges the
  merge on the final push.
- FND-14's fixture defect and its fix (§5), a defect in the test's fixture,
  which the brief leaves to me.
- The finding on the 1,000 categories is INC-2046; nothing changed for it.
- The `continue` answers came in the chat with no sha256, so none was saved
  as a ruling file.

## 11. CI

The Base, from `ci-evidence:docs/tracking/ci-status.md` at the turn's start
(its commit is the Base):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `b1c7ba58e1858c345d26e058b027e70b5f38df7c` (short `b1c7ba5`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T22:09:14Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52618820842
```

Run 52637724906 on `97f0df186`: class (a), `E2E preflight (migration parity,
staging)` alone, waiting for the three files. Not re-run.

Run 52668405080 (`09f3f1bab`): class (a), the staging preflight alone, waiting
for file 4. Not re-run. Run 52675666277 (`7f76fffac`) was cancelled by the
next push. Run 52676366948 (`32f4bdf0f`): success; the lanes and the bundle
budget are skipped on the draft.

The final push, `ci-evidence:docs/tracking/branches/cursor/s5-f/ci-status.md`
(its commit is the pull request's head, `130a854fd`):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `130a854fd8f9f0761bfc09972992fa801efa0cb7` (short `130a854`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T05:40:43Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52685041568
```

It ran on the merge with dev `f2973177e` (commit `523d61c2e`), lanes
included: every job passed. Component tests: 1224 files, 9065 tests passed.
The E2E run passed with 0 flaky; the repeat lane repeated 32 tests, the
directly changed specs 3 of 4. The server-error census lists 4 messages off
the allowlist, all `screening-start … refused transport`, beside posting and
screening tests; none names a path this turn changed. The bundle budget:
`JS: 223.5 KiB / 224 KiB — ok`, `Bundle budget OK`. Nothing was re-run.

## 12. Limits

- The feature `search_words` ships off, so no word is filed until the operator
  turns it on. No real AI call of this job was made.
- Until the next Lovable lane the price boxes ask for a currency and every
  category offers Compare.
- The timings of `search_names_gone` and `search_rules_changed` are the
  supervisor's; I did not measure them.
- The local browser runs were against ethio-staging with the stand-ins; the
  full suite is CI's.

## 13. Findings

None major beyond the task. The minor ones:

- D `src/features/admin-search/words-service.ts:51-59` drops a word's source;
  left to the next Lovable lane.
- F, in part: the categories are read page by page now, but the task still
  takes 1,000 at most (`src/server/ai/tasks.ts:1301`) and
  `src/server/ai/template.ts:40` cuts the rest in silence (INC-2046).
- G a kept search with `any` holds its converted amounts for up to a day
  (ruled).
- H file 1's proof (d) calls `admin_search_prepare` inside the rollback
  (ruled).
- I comments in files 1 and 3 disagree with the code (ruled).
- J file 1 is past rule 30's size guide (ruled).
- K the find panel offers six periods though USER CASES says no screen changes
  (ruled).
- L `scripts/conformance/uncalled-writers.test.ts:73` leaves out computed
  bodies (INC-2045).

## 14. Records

DEC — DEC-861, its nightly part: the words a search finds nothing by are
counted without a person and read once a night behind their own switch.

DEC — DEC-878, DEC-949: a category's own word, or its filters, decide whether
it offers Compare.

DEC — ruling 1: the three files stand; one further migration mends the cost of
a changed letter and gives a missed word three tries; no second migration
stop; the staff page names a word's source in the next Lovable lane; a kept
search is read again each day by design; the proof that calls
`admin_search_prepare` stands; applied files keep their bytes; the six periods
stand.

INC — INC-1945, INC-2004, INC-2028, INC-2030 and INC-2037 closed by this lane.
INC-1394, INC-2006 and INC-2033 have their guards. INC-2032 stays open with its
twelve lines.

INC — INC-2041 (a hand-written copy of the features' list), INC-2042 (a job's
reason its column refused), INC-2043 (a queue that held work it could never
finish) and INC-2044 (a whole-table read inside a row's test) closed by ruling
1. INC-2045 (computed bodies outside the uncalled writers' guard) open, on the
before-launch list.

INC — INC-2046 (the nightly reading takes 1,000 categories at most, and the
rest are cut in silence) open, on the before-launch list.

register row — the search's row, amended: `search_misses`, the job
`search-words`.

register row — the category tree's row, amended: `category_compares`.

changelog — a price may be asked of every currency and by any of six periods;
words nobody found are counted and read at night behind a switch that ships
off; the category tree says which categories offer Compare; a changed letter's
audit names what went with it; a job's reason is always held by its run.
