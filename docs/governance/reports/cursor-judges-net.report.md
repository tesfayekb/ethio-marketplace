# Stage 2, Cursor's task judges-net: the first screening AI becomes a wide net that knows each market's own names, every AI call is priced by what it really used, and the server's first page offers its own market's categories — report

Base: e0f211e2a · Final commit: beda8d1 · Brief: docs/governance/briefs/cursor-judges-net.md (sha256 2368a0413ee462f11bdec20844a5465e38780056b6d7da39bcecab8c33d5c31c) · Ruling: docs/governance/briefs/cursor-judges-net-ruling-1.md (sha256 79f3370d81020174a182b4e94b8951e6a3ecbb2bd4185e7439a1aecc046a6c8c)

Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on beda8d1 · tree 3579dcf9c8c4664d83e9555fd0f7a487940b48fe

The three MINOR: (1) the price door's lock on its own row (Departure 3, accepted by ruling 1); (2) FSP-14's `seed?.payload.nodes ?? []` (`src/server/first-screen-market.test.ts:113`) would also pass on a null seed, though FSP-12 holds that the same call answers one; (3) no test holds that the root hands the saved area to `readFirstCategoryTree` (`src/routes/__root.tsx:154-158`). The last two are in the supervisor's `code.patch`, applied unchanged.

## 1. Done / not done, by part and step

- J1, the price of a model: done (file 1).
- J2, a market's own names: done (file 2).
- J3, the code: done (`code.patch`, applied unchanged).
- J4, `admin_set_country_exclusions` dropped: done (file 2).
- STEPS 0 to 6: done. Not done: nothing.

## 2. Files changed

`git diff --name-only e0f211e2a`:

```
docs/features/admin-safety.md
docs/features/ai-gateway.md
docs/features/ai-services.md
docs/features/categories.md
docs/features/performance-strategy.md
docs/features/screening-judges.md
docs/governance/briefs/cursor-judges-net-data.json
docs/governance/briefs/cursor-judges-net-ruling-1.md
docs/governance/briefs/cursor-judges-net.md
docs/governance/reports/cursor-judges-net.report.md
docs/governance/reports/cursor-judges-net.stop-1.md
e2e/admin-ai-providers.spec.ts
e2e/admin-categories-console.spec.ts
e2e/helpers/pool-reset-map.ts
e2e/screening-pipeline.spec.ts
e2e/screening-readings.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/ai-task-versions.txt
scripts/conformance/catalogue-readers.txt
scripts/conformance/market-columns.txt
scripts/conformance/screening-rules-hash.txt
scripts/conformance/uncalled-writers-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/notices/audit-actions.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/routes/__root.tsx
src/server/ai/audit.ts
src/server/ai/gateway.census.test.ts
src/server/ai/gateway.test.ts
src/server/ai/gateway.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/providers/gemini.ts
src/server/ai/tasks.ts
src/server/ai/usage.ts
src/server/first-screen-market.test.ts
src/server/first-screen.ts
src/server/screening/claim-shape.ts
src/server/screening/judge-fields.ts
src/server/screening/judge-instructions.ts
src/server/screening/judge-material.test.ts
src/server/screening/judge-material.ts
src/server/screening/judge-tasks.test.ts
src/server/screening/message-judge.test.ts
src/server/screening/message-judge.ts
src/server/screening/rules-version.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
supabase/migrations/20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql
supabase/migrations/20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
```

New files, each listed by `git ls-files`: the two briefs, the data file, the two reports, the two migrations, `src/server/ai/usage.ts` and `src/server/first-screen-market.test.ts`.

## 3. Behaviour contract — answer tables before → after

| What | At the base | Now |
| --- | --- | --- |
| `ai_model_prices` | none | new, closed to browser roles; the brief's three rows |
| `ai_call_cost` | none | new, service only: the cost from the price in force, or NULL |
| `ai_record_spend` | `(feature, units)`; units × the feature's unit price | five more arguments, each `DEFAULT NULL`; `ai_call_cost` when known, else the same unit price. Answer, alerts and budget unchanged |
| `ai_record_call` | eleven arguments | four more, each `DEFAULT NULL`; writes the counts and `cost_microusd`. Answers the id as before |
| `ai_calls` | | five nullable columns |
| `admin_ai_model_prices` | none | new, `services:view`: `{ rows, unpriced }` |
| `admin_set_ai_model_price` | none | new, `services:manage`: `{ ok, model, starts_on }`; `badValue` with `model`, `startsOn`, `price` |
| `screening_policy_names` | none | new, closed to browser roles, empty |
| `screening_code_names` | none | new, service only |
| `screening_rulebook` line | `{code, refuses, allows}` | `{code, refuses, allows, names}` |
| `screening_policy_version` | | the same with no names row; names join where there are some |
| `admin_screening_policy` row | seven keys | the same, plus `names` |
| `admin_set_screening_names` | none | new, `screening:policy`: `{ ok, code }`; the brief's refusals |
| `admin_set_country_exclusions` | present, no caller in the app | dropped |
| Gemini adapters | | an answered call carries `usage`; a text request carries `thinkingConfig` and `maxOutputTokens` only for a task that sets them |
| `recordAiSpend` | three arguments | a fourth, optional: the model and the counts |
| `AiAuditRow` | | gains `usage` |
| First judges (ad, test run, message) | the model's default thinking, no cap | thinking `low`, at most 4096 tokens |
| Task versions | 4 (ad judges, appeal), 2 (message judges) | 5 and 3 |
| `RULES_CONSTANT`, `RULE_MAX` | 7, 1300 | 8, 2100 |
| `PolicyLine` | `{code, refuses, allows}` | gains `names`, empty when absent |
| `judgeMaterial`, `ruleLine` | | an optional `named`; the first pass alone sets it |
| `readFirstCategoryTree` | every market's tree | the tree of the page's market (`initialCountries`); takes the saved area |
| `readFirstFeedPage` on `/c/<slug>` | the category from every market's tree | from the market's tree, then every market's; the same id |

## 4. Censuses

The STEP 1 census is in `cursor-judges-net.stop-1.md`. Read again on the final tree:

- consumers: `ai_record_spend` ← `src/server/ai/meter.ts:120` ← `gateway.ts:410`; `ai_record_call` ← `audit.ts:40` ← `gateway.ts:425`. `ai_call_cost` ← those two doors alone. `screening_rulebook` ← `screening_claim` (`20261219160400_…:441`) and `screening_test_claim` (`20261216081500_…:210`); `claim-shape.ts:210` reads `names`. `screening_policy_version` ← `screening_rules_version` (`20261206150243_…:95`), `admin_screening_tests` (`20261214124725_…:226`). `admin_screening_policy` ← `safety-service.ts:415`.
- `judgeMaterial` ← `worker.ts:169` and `judge-material.ts:135` (the appeal, without names); `ruleLine` ← `judge-material.ts:103`. `runScreening` ← `src/server/jobs/screening-run.ts:137, 178, 225` and `e2e/helpers/screening-judge.ts:90, 122`.
- `readFirstFeedPage` ← `__root.tsx:136`; `readFirstCategoryTree` ← `__root.tsx:155`.
- `rg -n admin_set_country_exclusions src scripts e2e docs/features`: nothing.
- No name reaches a verdict: evidence must stand in the ad's own field (`judge-answer.ts:150-151`). The staff notice carries the action alone (`20261212010800_…:150`).
- chunk-graph: the entry's chunks hold the same bytes as the base's but for hashed chunk addresses.
- first-download: section 5.
- queued: INC-1959 a, b, c built here; d left (only if misses remain); the two staff screens left (Lovable lanes).

## 5. Tests

Added:

- `AIG-67` (counts reach the meter and the audit row), `AIG-68` (thinking and the cap reach the provider).
- `SDM-6` (a rule's line with names), `SJW-14` (names reach the first judge only).
- `FSP-12`, `FSP-13`, `FSP-14` (the first page's market).
- `SNM-1`, `SNM-2` (`e2e/screening-readings.spec.ts`), `AMP-1` (`e2e/admin-ai-providers.spec.ts`).

Changed:

- `AIM-3`: one more call, with the model and the counts.
- `GWC-9`: the spend call's pattern gains the fourth argument. `GWC-16`: a task's words include `thinking` and `maxOutputTokens` where set.
- `gateway.test.ts`: the meter mock records its fourth argument and the stubbed answer can carry counts.
- `SJT-1`: the first judge's instruction is held to the new data file and to what changed from the old one; the thinking levels are asserted.
- `SDA-3` (versions 4 → 5), `MJT-1` (2 → 3, and the thinking and cap follow the ad judge's).
- Fixtures of `judge-material.test.ts`, `message-judge.test.ts` and `worker.test.ts` gain `names`.
- `SCD-1`: the exact row gains `names: []`. `CT-5`: the dropped door's call, its two assertions and the import leave.

Red first: none run. The brief asks for none; the unit tests came proven in `code.patch`. `SNM-2` ends with a positive control.

Unit and guard totals: `bunx vitest run src/server/ai src/server/screening src/server/first-screen --maxWorkers=2`: `Test Files  14 passed (14)` · `Tests  199 passed (199)`. `bunx vitest run scripts --maxWorkers=2`: `Test Files  238 passed (238)` · `Tests  1374 passed | 1 skipped (1375)`.

Browser, on ethio-staging's scratch rows, both projects, retries 0:

- The brief's OWED RUN, whole: `bun run e2e:local -- e2e/screening-readings.spec.ts e2e/admin-ai-providers.spec.ts --retries=0` → `30 passed (3.8m)`; 0 `[ssr-error]` lines.
- By id: `bun run e2e:local -- e2e/screening-pipeline.spec.ts e2e/admin-categories-console.spec.ts --grep "SCD-1 |CT-5 " --retries=0` → `4 passed (1.3m)`; 0 `[ssr-error]` lines.
- CI runs the specs that import `screening-reads.ts` and those that run the worker.

J-audit: scratch markets, codes, staff and an `e2e-` model with a random part (J1); no real row written and removal in `afterEach` (J3); counts read per key through the service client (J4); the shared price list read for the test's own model only (J6); one pooled account at most (J9). No page is opened, so J5 and J7 do not apply.

`bun run typecheck` and `bun run lint`: clean. `bun run checks` on `beda8d1`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1160s`. Its fast line: `checks (fast): 28 PASS · 0 FAIL · 1071s`. NOT RUN: the steps that exist only in a GitHub run (scope, lovable-guard-ran, red-law, e2e, promote, the SARIF upload), the dependency installs, the job-times fetch, actionlint and gitleaks (linux binaries; this computer is darwin/arm64) and the staging preflight.

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-judges-net.md --at e0f211e2a`:

```
[check-go] at e0f211e2acecb6d9fdbe1893dd3daab1e23518dc (--at e0f211e2a): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-4C151b; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

First download, local builds of the base and of this tree. Entry JS 223.589 → 223.607 KiB (228955 → 228974 bytes gzipped; `index.js` +27, `shared-shell.js` −8). The uncompressed sizes are equal and only hashed chunk addresses differ. Pages whose printed size moved:

| Page | Base | Tree |
| --- | --- | --- |
| `/account_/legal` | 225.9 | 226.0 |
| `/admin` | 241.4 | 241.5 |
| `/admin/audit` | 329.6 | 329.7 |
| `/admin/notices` | 333.5 | 333.6 |
| `/admin/safety_/log` | 278.3 | 278.4 |
| `/admin/safety_/notices` | 250.2 | 250.3 |
| `/auth_/callback` | 224.9 | 225.0 |
| `/l/$slug` | 281.4 | 281.3 |
| `/why-refused` | 227.4 | 227.5 |

On that build the entry sat 8 bytes inside the local NEAR band of its 224 KiB ceiling. The gate's own build of the same tree read `0 NEAR`, so the difference is build-to-build noise (a local build stamps the time into the bundle). No ceiling moved; CI's bundle-budget job judges.

## 6. K2 — siblings that bypass the mechanism

Greps: `unit_cost_microusd|cost_microusd` over `src/`; `geminiText\(|geminiImage\(` over `src/`; `unit_cost_microusd`, `refuses` and `ai_spend_days` writes over the newest SQL bodies; `AREA_SHAPE.test` in `__root.tsx`.

- `screening_test_close` (`supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql:177-179`) prices a test run's `cost_per_1000_microusd` at the features' unit prices. It decides no pass, and `safety-service.ts:962` only validates it. Left: outside the contracts.
- `src/features/admin-ai/ai-service.ts:146` and `:285` show and edit the unit price, now the fallback. Left for the prices' screen.
- `src/routes/__root.tsx:138`, `:157` and `:196` each read and shape-check the area cookie. The third copy came in `code.patch`. Left.
- `e2e/screening-readings.spec.ts:47` and `:298` keep their own `keysOf` and `latestAudit` (`e2e-helpers-allowlist.txt:116-117`). Left.

## 7. Allowlists and guards

Counts of lines that are neither blank nor comments:

| List | Before → after |
| --- | --- |
| `scripts/acceptance-doors-allowlist.txt` | 220 → 221 |
| `scripts/conformance/ai-task-versions.txt` | 27 → 27 |
| `scripts/conformance/catalogue-readers.txt` | 139 → 138 |
| `scripts/conformance/market-columns.txt` | 70 → 71 |
| `scripts/conformance/screening-rules-hash.txt` | 2 → 2 |
| `scripts/conformance/uncalled-writers-allowlist.txt` | 12 → 14 |
| `scripts/doors/allowances/standing-allowlist.txt` | 206 → 206 |
| `scripts/doors/manifest.txt` | 411 → 413 |
| `scripts/doors/permission-register.txt` | 402 → 404 |
| `scripts/notices/audit-actions.txt` | 14 → 15 |
| `scripts/public-surface-allowlist.txt` | 433 → 435 |

New allowlist lines:

```
admin_set_ai_model_price(text,date,integer,integer,integer) | staff | Writes ai_model_prices, audit_log; rejects callers lacking services:manage before its mutations
admin_set_screening_names(text,character,text,text) | staff | Writes screening_policy_names, audit_log; rejects callers lacking screening:policy before its mutations
admin_set_ai_model_price | Admin, Services: no screen sets a model's price yet; its browser test calls the door (INC-2032) | INC-2032
admin_set_screening_names | Admin, Screening: no screen writes a market's names yet (INC-2032) | INC-2032
filter-off-helper admin_set_screening_names(text,character,text,text) | the one market the door writes or opens (a value it names), never a list filter | 2027-05-31
admin_ai_model_prices | authenticated | cursor-judges-net: door_context(staff-reader, services:view); the AI models' prices and the models used with no price; read only
admin_set_ai_model_price | authenticated | cursor-judges-net: door_context(staff, services:manage, row step-up, staff_config, global); writes one model's price from a date, with one audit row
admin_set_screening_names | authenticated | cursor-judges-net: door_context(staff, screening:policy, row step-up, staff_config, global); writes one code's names for every market or one, with a reason and one audit row
```

`admin_set_country_exclusions` left each list J4 names. The three `grant-without-caller` lines of the stop left with STEP 5. `e2e/helpers/pool-reset-map.ts` gains an EXEMPT line for `ai_model_prices`.

`bun scripts/doors/check-doors.ts`: `check-doors static OK: 413 manifest lines reconcile with the migrations' catalogue`. The guards' self-tests ran inside `bun run checks`.

## 8. Strings

none (`git diff --name-only e0f211e2a -- src/i18n` is empty).

## 9. Migrations

| File | sha256 | Mark | Pairing line |
| --- | --- | --- | --- |
| `20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql` | `7d2171d02ebd73a3d70c6c913e69ee10506420b1373b8b989d54ae1a5626ee11` | `20261230140000` | apply ed6f27eb → expect mark 20261230140000 |
| `20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql` | `31b1076eeb3fc073613b21dcfeb038112546bb5bc12b24aa546e0a8ff01d6b51` | `20261230140100` | apply 61486ed0 → expect mark 20261230140100 |

Both are on ethio-staging (ruling 1). Production's apply follows the merge.

`bun run db:proof` on the final tree:

- `db:proof PASS — applied 821/821, acceptance check OK (231 write doors), CLI 2.120.0, cold, 243 s`
- `db:proof PASS (production-shaped) — applied 821/821, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 250 s`

## 10. Departures

Departures 1 to 6 are the stop report's; ruling 1: "YOUR DEPARTURES 1 to 6 are accepted as written, with the MINOR of your review."

1. `screening.policy_names` is a told setting.
2. `screening_code_names` holds the one text of a code's names.
3. `admin_set_ai_model_price` locks its own price row.
4. List lines the brief did not name (section 7).
5. `e2e/helpers/screening-reads.ts` is unchanged.
6. The four documents waited for STEP 6.
7. `docs/features/screening-judges.md`: the patch's `SJW-11` is corrected to `SJW-14`, the test's real id.
8. Two spec-local readers were added: `storedNames`, and `storedPrices` with `priceAudits`.
9. The two specs of the OWED RUN ran whole locally, as the brief orders, where rule 00 step 7 says by id.
10. No ceiling moved (section 5).
11. `dev` moved during the task (to `b8f2cdaa7`, the merge of #297, while CI ran). None of its 24 files is in this diff, it adds no migration, and GitHub reports the pull request mergeable; it was not brought in.

STOPs and rulings: stop 1 (the migration stop); ruling 1 (`continue`).

## 11. CI

The base's CI (the commit is the base's):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e0f211e2acecb6d9fdbe1893dd3daab1e23518dc` (short `e0f211e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T11:44:05Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52740673302
```

No red of an earlier turn was met.

This pull request's earlier reds:

- Run 52767770047 (`599863959`, stop 1): the staging preflight alone. Class (a): the two files not yet applied.
- Run 52784040630 (`599863959`, started by `gh pr ready`): cancelled by the final push. Class (d). Its verdict job reads as failed because the lanes were skipped; no test ran. Not re-run.

The final run, on `09829c3bf` (the last code commit `beda8d1` and the report's header alone), for this branch:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `09829c3bf24e7fa0b7b3c4e41d676daffcb1d3fc` (short `09829c3`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T16:15:20Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52784058946
```

`gh pr checks 296`: 46 checks pass, the sixteen numbered lanes and the smoke, e-mail, webkit and repeat lanes, the staging preflight, the component tests, the red law and the page-size budget included; `Lovable branch guard (DEC-413)` and `Promote to main` are skipped on this pull request. No red on this run and no re-run. The flake ledger holds no line for it.

## 12. Limits

- Local runs use the stand-ins; no provider was called. Whether the wide net catches more, and whether thinking `low` fits the 10-second deadline, is shown by the next test runs on ethio-prod.
- `gemini-4-carbon` (`tasks.ts:404`) and `gemini-3.1-flash-image` (`tasks.ts:566`, `:742`) have no price row and keep the unit price, as J1 says.
- No names are entered and no screen enters names or prices yet.
- No browser test covers the first page's market; FSP-12 to FSP-14 hold it.
- Production was not read or applied here.
- The steps `bun run checks` names NOT RUN (section 5).
- Scratch, the operator's to remove: `/tmp/ethio-scratch/cursor-judges-net/`.

## 13. Findings

1. Correction to my stop report, whose census said every other pricing of an AI call is the admin page's: `screening_test_close` also prices by the unit price (`supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql:177-179`). See section 6.
2. The comment at `src/features/categories/category-tree.ts:519` still says the server's first names are every market's. The file is outside scope.
3. The flake ledger holds three or more lines in seven days for OFF-1 (INC-1601, `docs/tracking/incidental-findings.md:10795`) and for HM-2 and HM-3 (INC-1118, `:6333`). Each has its incident.

## 14. Records

INC — INC-1959 a, b and c closed in code: an AI call is priced by the tokens its provider counted, the first AI is a wide net, and it knows each market's own names. The proof is the next test runs on ethio-prod, which start by themselves on the new rules version. Item d is left, only if misses remain after them.

INC — INC-1969 closed: `admin_set_country_exclusions` is dropped; the categories console writes the whole scope through `admin_set_category_markets`.

register row — under "An AI call passes the feature switch and the budget, and spends only what it used": cursor-judges-net; `src/server/ai/usage.ts` reads the provider's token counts, `ai_model_prices` holds each model's dated price and `ai_call_cost` is the one function that prices a call for `ai_record_spend` and `ai_record_call`; staff doors `admin_ai_model_prices` and `admin_set_ai_model_price`; guards AIG-67, AIG-68, AIM-3, GWC-9.

register row — under "screening pipeline (base)": cursor-judges-net; `screening_policy_names` holds each market's names for what a code refuses, `screening_code_names` is their one text for `screening_rulebook` and `screening_policy_version`, `admin_set_screening_names` writes them, and the first judge alone reads them; guards SDM-6, SJW-14.

register row — the manifest's lines: `admin_ai_model_prices()`, `admin_set_ai_model_price(text,date,integer,integer,integer)` and `admin_set_screening_names(text,character,text,text)` join `scripts/doors/manifest.txt`; `admin_set_country_exclusions(uuid,text[])` leaves it.

changelog — The first AI is a wide net that knows each market's own names, and an AI call costs what it used

slip — before the stop, a command used `git -C`; the hook refused it and nothing ran.

slip — a command that tested the E2E variables in a loop was refused by the hook; nothing ran, and each name was tested in the allowed form.

slip — a command listing processes was refused by the hook; nothing ran.

slip — a command that chained the review line's commit with the push was refused by the push judge; nothing ran, and the commit was made first.
