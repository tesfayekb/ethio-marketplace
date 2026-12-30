MIGRATION — cursor-judges-net part 1: model prices, a market's own names, one door dropped

DONE: STEPS 0, 1, 2 and 3; contracts J1, J2 and J4 (the SQL, its proofs, the lists, the generated door files and
the three existing tests that read what changed)

LEFT: STEPS 4, 5 and 6: the types patch, `code.patch` (J3), SNM-1, SNM-2 and AMP-1, the four feature documents,
`check-go`, the report

CI: not yet run on this branch. The base's, read from `ci-evidence`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `e0f211e2acecb6d9fdbe1893dd3daab1e23518dc` (short `e0f211e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T11:44:05Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52740673302
```

FILES:

```
docs/features/categories.md
docs/governance/briefs/cursor-judges-net.md
e2e/admin-categories-console.spec.ts
e2e/helpers/pool-reset-map.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/catalogue-readers.txt
scripts/conformance/market-columns.txt
scripts/conformance/uncalled-writers-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/notices/audit-actions.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql
supabase/migrations/20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql
```

Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 47e7c31 · tree ad14dc17d69f6bf51475c26b9319547aa4005d9f

The MINOR is Departure 3.

## The two files

Apply in this order.

### 1. `20261230120726_ed6f27eb-6c48-43e9-b44b-212a4b5983a9.sql`

- sha256: `7d2171d02ebd73a3d70c6c913e69ee10506420b1373b8b989d54ae1a5626ee11`
- Mark: `20261230140000`. The pre-check requires `20261230130300`. Header: `-- e2e-areas: admin-services`.
- Creates: table `ai_model_prices` (born closed, three rows); `ai_call_cost`; five columns on `ai_calls`;
  `admin_ai_model_prices`; `admin_set_ai_model_price`.
- Redeclares (old signature dropped, grants restated): `ai_record_spend`, `ai_record_call`.
- Pre-check md5s: the brief's two. The post-check proves `ai_record_spend` differs from the old body by the cost
  line alone.
- Proofs: headers and grants; the price in force, tomorrow's not read, cached price, rounding up, NULL cases; the
  spend door by two names and by seven; the call door with and without counts; the refusals, the audit rows, the
  reader and `unpriced`.

| Body                       | md5                                |
| -------------------------- | ---------------------------------- |
| `ai_call_cost`             | `5827966e333f40ee3ae8c8544fc9a7c0` |
| `ai_record_spend`          | `813703be591aa54458b6288ac518add4` |
| `ai_record_call`           | `d0e97d674f4156e62fdde785c7293fc1` |
| `admin_ai_model_prices`    | `53d08fbbbb3f3247f01d916b9a6bd42a` |
| `admin_set_ai_model_price` | `d26602d25743fdec11b70db3a2bd3a55` |

apply ed6f27eb → expect mark 20261230140000

### 2. `20261230120727_61486ed0-ca1b-4c5e-8cbf-0efdd0e946e3.sql`

- sha256: `31b1076eeb3fc073613b21dcfeb038112546bb5bc12b24aa546e0a8ff01d6b51`
- Mark: `20261230140100`. The pre-check requires `20261230140000`. Header:
  `-- e2e-areas: admin-screening, admin-safety, admin-categories`.
- Creates: table `screening_policy_names` (born closed, no row); `screening_code_names`;
  `admin_set_screening_names`; the told action `screening.policy_names`.
- Redeclares whole: `screening_rulebook`, `screening_policy_version`, `admin_screening_policy`.
- Drops: `admin_set_country_exclusions(uuid, text[])`.
- Pre-check md5s: the brief's three, and `admin_set_country_exclusions` `d6a2b85c0f7899b4f1dc0ea3d558eaca`. The
  post-check proves that removing the added expression from the rulebook and from the version gives the old md5.
- Proofs, on free scratch codes: with no row both markets' versions equal the old body's (a temporary copy of it in
  `pg_temp`, held to the old md5, then dropped); the refusals write nothing; a row for every market and a market's
  row, in order; each moves only the versions it should; blank deletes and the versions return; the audit rows; the
  reader for a global and a one-market holder; the grants and the cascades.

| Body                        | md5                                |
| --------------------------- | ---------------------------------- |
| `screening_code_names`      | `c20710d84169362a9b9ecf3fd09da12e` |
| `screening_rulebook`        | `2bb47335cef02d78e1f0ce2f9630ce8f` |
| `screening_policy_version`  | `73d34a9bbc98e687772e7d2b29f592b9` |
| `admin_screening_policy`    | `4cf7314b805ede8c2745e9c10045e339` |
| `admin_set_screening_names` | `01704a343c941f859072f61e59a64959` |

apply 61486ed0 → expect mark 20261230140100

## Proof and checks

- pre-stop scan: 8 of 8, ed6f27eb, 61486ed0
- `bash scripts/check-migrations.sh`: `Born-closed guard OK (floor 20261007143529).` `Definer guard OK.`
  `Self-marking guard OK (floor 20260817054246).` `Public-surface guard OK (floor 20261003215043).`
  `Real-row proof guard OK (floor 20261007000000).` `Mark guard OK (floor 20261219010000).`
  `Migration guard OK.`
- `bun run db:proof --fresh`, last line:
  `db:proof PASS (production-shaped) — applied 821/821, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 244 s`
- `bunx vitest run scripts --maxWorkers=2` on this tree: 238 files passed; 1374 tests passed, 1 skipped.
- `bun run typecheck` and `bun run lint`: pass.
- `bun run checks`, last line: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1108s`
- The first whole run ended `checks: 36 PASS · 2 FAIL · 32 NOT RUN · 4255s`: the component tests and the migration
  guard's self-tests went past their deadlines while the computer was asleep (`pmset -g log` shows lid-closed sleep
  in that window). The second whole run, on the same tree, passed both (532 s and 6 s).
- NOT RUN, 30: the steps that need GitHub (scope, lovable-guard-ran, red-law, SARIF upload, e2e merge, promote),
  dependency installs, actionlint and gitleaks (linux/x64 binaries only), the job-times read, and the staging
  preflight. CI runs them.
- Expected red on the pull request: the staging preflight alone ("STAGING BEHIND"), until the apply.

## The census of STEP 1

- consumers: `ai_record_spend` ← `src/server/ai/meter.ts:111` ← `src/server/ai/gateway.ts:402`;
  `ai_record_call` ← `src/server/ai/audit.ts:36` ← `gateway.ts:417`; no newest SQL body calls either.
  `screening_rulebook` ← `screening_claim` (`20261219160400_…:441`), `screening_test_claim`
  (`20261216081500_…:210`); both lines are read by `src/server/screening/claim-shape.ts:198`, which ignores a key it
  does not know. `screening_policy_version` ← `screening_rules_version` (`20261206150243_…:95`),
  `admin_screening_tests` (`20261214124725_…:226`). `admin_screening_policy` ←
  `src/features/admin-safety/safety-service.ts:415` (reads named keys only). `admin_set_country_exclusions` ←
  CT-5 alone (removed); no newest SQL body calls it.
- definition: the priced calls are `gateway.ts:402` alone; the readers of a rulebook are the two claims.
- tests: spend — `meter.test.ts`, `e2e/admin-services.spec.ts` (:261, :345, :381, :497), `e2e-ai-keys.test.ts`,
  landed proofs `20261013184636`, `20261206150443`. call — `identity.test.ts` (:224, :233), landed proofs
  `20261025005245`, `20261025011447`, `20261208025200`, `20261214124725`. rulebook —
  `e2e/helpers/screening-reads.ts:39`, landed proofs `20261210064600`, `20261210064700`, `20261212200244`.
  version — SME-1, landed proofs `20261206150243`, `20261208140100`, `20261209050200`, `20261210064800`,
  `20261211062100`, `20261214124725`. policy reader — SCD-1, SME-1, SME-3, `e2e/admin-services.spec.ts`,
  `safety-service.test.ts`, `policy-page-states.test.tsx`, `rail-items.test.ts`, `nav-layer.test.ts`, landed proofs
  `20261204060400`, `20261207075610`.
- lists: manifest and permission-register (`check-doors`): 3 manifest lines added, 1 removed, 2 register rows.
  public-surface (`check-migrations.sh`): 3 added, 1 removed. acceptance-doors (db:proof's acceptance check): 2
  added, 1 removed. market-columns (`market-columns.test.ts`): 1 added. door-words-allowlist
  (`door-words.test.ts`): no line. refusal-classes (`refusal-readers.test.ts`): no line, the codes exist.
  migration-real-row-allowlist (`check-migrations.sh`): no line. `e2e-select.ts` areas: `admin-services`,
  `admin-screening`, `admin-safety`, `admin-categories` all exist.
- old-file-readers: `meter.ts`, `audit.ts`, `meter.test.ts`, `identity.test.ts`, `e2e/admin-services.spec.ts`,
  `e2e/admin-ai-providers.spec.ts` (a comment), `e2e-ai-keys.test.ts`, the generated types, and landed migrations.
- second-readers: not applicable — no export moves.
- chunk-graph: at this stop only the two generated door files change under `src/`;
  `door-permissions.generated.ts` rides in the `use-may-call` chunk.
- environments: no new secret and no new setting.
- mechanisms: the door shell, the policy version, the claims' rulebook; the gateway is untouched at this stop.
- callee-codes: price writer `badValue`; names door `badValue`, `noteRequired`, `noteTooLong`, `unknownCode`,
  `unknownMarket`; both also the shell's `permissionDenied` and step-up. No screen calls them.
- cell-meaning: as the brief says.
- first-download: no page grows. Built from the base's `src/` and from this tree; `check-bundle-size.mjs` OK.
  Entry JS 223.6 and CSS 22.8 KiB on both. Every page is equal except these, each 0.1 KiB smaller:

| Page                             | Base  | Tree  |
| -------------------------------- | ----- | ----- |
| `/`                              | 253.1 | 253.0 |
| `/admin/`                        | 242.3 | 242.2 |
| `/admin/inbox_/drafts`           | 353.4 | 353.3 |
| `/admin/inbox_/holds`            | 341.4 | 341.3 |
| `/admin/legal`                   | 317.8 | 317.7 |
| `/admin/listings_/$listingId`    | 373.2 | 373.1 |
| `/admin/operations`              | 328.0 | 327.9 |
| `/admin/search`                  | 337.4 | 337.3 |
| `/admin/translations`            | 352.7 | 352.6 |
| `/c/$slug`                       | 253.1 | 253.0 |
| `/help`                          | 234.7 | 234.6 |
| `/help_/contact`                 | 248.2 | 248.1 |
| `/l/$slug`                       | 281.4 | 281.3 |
| `/my-listings_/$listingId_/edit` | 433.0 | 432.9 |
| `/my-listings_/shop`             | 241.2 | 241.1 |
| `/post_/$listingId`              | 432.9 | 432.8 |
| `/settings`                      | 307.8 | 307.7 |

- premises: (1) not checked here: the source is `ethio-prod`'s runs, read by the supervisor. (2) holds:
  `meter.ts:111-114` and `audit.ts:36-47` call by name without the new arguments. (3) holds: the newest
  `screening_test_claim` calls `screening_rulebook`. (4) holds: Google's price page, read today, says the output
  price includes thinking tokens, and shows the brief's prices for both models and the 2027 change.
- whole-app-calls: no screen's call changes.
- findings: none. Read: every other pricing of an AI call (`rg -n "unit_cost_microusd|cost_microusd" src`) is the
  admin page's display and edit of the fallback price.
- gate-reach: `services:view`, `services:manage`, `screening:policy` exist; each proof grants them to a scratch role
  and counts three.
- seeded-gates: none. user-cases: not applicable.
- permission-owner: as the brief says; no new permission.
- queued: INC-1959 a, b, c — built here. INC-1959 d — left (only if misses remain after the next proof). The staff
  screens of the prices and the names — left (Lovable lanes). J3 and SNM/AMP — left (STEPS 4 and 5).

## Departures

1. `screening.policy_names` is listed `yes` in `scripts/notices/audit-actions.txt`, and file 2 inserts it into
   `notice_audit_actions`: it is a changed screening setting, like a code's meaning. Staff then get the generic
   "setting changed" notice with no link (`notice-words.ts:529-533`); no new string. To flip it: drop the insert and
   mark the line `no`.
2. A new service-only function, `screening_code_names(code, country)`, holds the one text of a code's names; the
   rulebook and the version both read it.
3. `admin_set_ai_model_price` locks its own price row (`FOR UPDATE`) before reading the old values, as
   `admin_set_ai_feature` does its feature row. The brief's lock census names no such lock. The upsert locks the
   same row anyway.
4. List lines the brief did not name: `uncalled-writers-allowlist.txt` (2, until INC-2032);
   `standing-allowlist.txt` (3 `grant-without-caller`, until 2027-03-31; 1 `filter-off-helper` for the names door);
   `audit-actions.txt` (1). STEP 5 must remove each `grant-without-caller` line whose door its tests then name, or
   the line is stale.
5. `e2e/helpers/screening-reads.ts` is unchanged: it holds no shape of a rulebook line, only the function's name.
6. Of the feature documents only `categories.md` changes here. The four of STEP 6 wait, because `code.patch`
   touches some of them.

## Limits and slips

- No browser test ran: ethio-staging does not hold these files. SCD-1 now expects `names: []` and passes only where
  file 2 is applied.
- slip — one command used `git -C`; the hook refused it (rule 50). It did nothing; the read was run again from the
  repository's folder.
- Scratch, the operator's to remove: `/tmp/ethio-scratch/cursor-judges-net/` (scripts, logs, and `base/`, the
  comparison build, whose `node_modules` is a symlink to this lane's).
