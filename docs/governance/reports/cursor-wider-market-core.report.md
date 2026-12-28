# Stage 2, Cursor's task wider-market core: the catalogue by market — report

Base: dev 7a2af4538 · Final commit: a9ce0cc · Brief: docs/governance/briefs/cursor-wider-market-core.md (sha256 f7c28a41550fa7800dc316fafe5c2e82664b0acce06cb6fb4b5928a8a845fa9b)
Review: READY · 0 BLOCKER · 1 MAJOR · 4 MINOR · on a9ce0cc · tree b4b579ad26c9e032653a52c6bba227aafaddd1da

The MAJOR, as judged before the push: CMS-1 to CMS-5 and the owed whole run had not executed. Both
were done after the push (sections 5 and 11). The MINORs: departures 2 and 9, the sibling of section
6, and the first item of section 13.

## 1. Done / not done, by part and step

- STEPS 0 to 3 (task saved, census, five migration files, their proofs): done; stop 1
  (`cursor-wider-market-core.stop-1.md`).
- Ruling 1 (`cursor-wider-market-core-ruling-1.md`, sha256
  3f669dfb1798f1b74190cb00e076f2394d6820829588652cbc11f0a2070fa3fe): saved; item 4's sixth file and its
  lists done.
- STEP 4 (the client types patch): done.
- STEP 5 (the guard CF-SCOPE-1 and CF-SCOPE-2): done.
- STEP 6 (tree and options routes with a market, TREE-5 to TREE-7, ATO-9, ATO-10, CMS-1 to CMS-5): done.
- STEP 7 (gate, check-go, feature documents, self-review): done.
- Not built, by ruling 1 item 5: the examples route, CEX-1 to CEX-4, CMS-6.
- Owed run (`e2e/posting-routes-catalog.spec.ts` whole, both projects, retries 0): done on
  ethio-staging after the sixth file was applied there.

## 2. Files changed

`git diff --name-only 7a2af4538` (with this report):

```
docs/features/attributes.md
docs/features/categories.md
docs/features/posting.md
docs/features/routes.md
docs/governance/briefs/cursor-wider-market-core-ruling-1.md
docs/governance/briefs/cursor-wider-market-core.md
docs/governance/reports/cursor-wider-market-core.report.md
docs/governance/reports/cursor-wider-market-core.stop-1.md
e2e/posting-routes-catalog.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/catalogue-readers-allowlist.txt
scripts/conformance/catalogue-readers.test.ts
scripts/conformance/catalogue-readers.ts
scripts/conformance/catalogue-readers.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/sql-locale-allowlist.txt
scripts/doors/allowances/cursor-wider-market-core-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/public-surface-allowlist.txt
src/features/posting/refusal-text.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/lib/schemas/primitives.ts
src/routes/api/attributes.$id.options.ts
src/routes/api/attributes.options.test.ts
src/routes/api/categories.tree.test.ts
src/routes/api/categories.tree.ts
supabase/migrations/20261229130000_87c20176-d8ad-40a1-a70d-52c50be48e9c.sql
supabase/migrations/20261229130100_75ff259d-bf7b-4409-8686-4b0fc9cd23e2.sql
supabase/migrations/20261229130200_685fc9da-4c19-4724-ae8b-b244d41628f6.sql
supabase/migrations/20261229130300_fb4ff0f1-2b33-4201-8d1e-a07d6a73dae4.sql
supabase/migrations/20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql
supabase/migrations/20261229130500_47cf155b-9afd-4bcf-a49e-3994081be646.sql
```

`git ls-files` lists the new guard files (`scripts/conformance/catalogue-readers*`), the allowance file
and the migrations.

## 3. Behaviour contract — before → after

`GET /api/categories/tree`

| request | at the base | now |
| --- | --- | --- |
| no query | every market's list; ETag `cat-tree-<version>` | the same |
| `?market=XX` | ignored | that market's list: hidden categories and their pointers out, the market's order in `display_order`; ETag `cat-tree-XX-<version>` |
| a market that is not two capitals, or another parameter | ignored | 400 `badShape` |
| `If-None-Match` | 304 | 304, per market |
| a door read fails | the reader's failure answer | the same, the market view included |

`GET /api/attributes/$id/options`

| request | at the base | now |
| --- | --- | --- |
| no query | the options; ETag `attr-options-2-<stamp>` | the same |
| `?market=XX` | ignored | the market's options; held and tagged per market, `attr-options-2-XX-<stamp>` |
| a bad market, or another parameter | ignored | 400 `badShape` |
| a bad id | 404 `unknownAttribute` | the same |

Doors (no screen passes a market; with none, each answers as before):

| function | at the base | now |
| --- | --- | --- |
| `get_category_tree_version` | `()` | `(p_market default null)` |
| `category_market_view` | none | `(market)`: hidden, also and root order ids; `anon`, `authenticated` |
| `get_posting_schema` | `(category)` | `(category, market)`: refuses `categoryNotInMarket`, asks the market's questions and options |
| `get_attribute_options` | `(attribute)` | `(attribute, market)` |
| `my_recent_categories` | `()` | `(market)` |
| `validate_listing_draft` | no market | judged by the markets of the ad's places: `categoryNotInMarket`, `questionNotInMarket`, `optionNotInMarket`; a posted ad keeps its category and answers |
| `validate_listing_attributes` | four arguments | the same answers, a call of `validate_listing_attributes_for` |
| the two undo doors | without the two new columns | name `market_scope` and `example_use` |
| `category_examples_view` | none | exists; `service_role` only (ruling 1 item 4) |

## 4. Censuses

- STEP 1's census is in stop 1 (consumers, definition, tests, lists, premises, mechanisms).
- Callers of the two routes: `rg -n "(categories/tree|/options)(\?|['\"\x60]\s*\+|\$\{)"` over
  `{src,e2e,scripts,public}`: the two unit test files and `e2e/posting-routes-catalog.spec.ts`. In `src/`
  the app's callers are `src/server/first-screen.ts` (`categoryTreeGet`, no query) and
  `src/features/posting/attribute-options.ts:184` (no query). So refusing an unknown parameter reaches no
  caller.
- A market's shape in `src/`: `rg -n "regex\(COUNTRY_CODE|marketCode\b" src`:
  `src/lib/schemas/primitives.ts:39,42` and `src/routes/api/catalog.find.ts:25`.
- `check-go --at 7a2af4538`:

```
[check-go] at 7a2af4538ee7cdb621a60e7a29da89afb64401e6 (--at 7a2af4538): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-y8s0qL; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

## 5. Tests

- Added: CF-SCOPE-1, CF-SCOPE-2 (`scripts/conformance/catalogue-readers.test.ts`, with planted
  bypasses); TREE-5, TREE-6, TREE-7 (`categories.tree.test.ts`); ATO-9, ATO-10
  (`attributes.options.test.ts`); CMS-1 to CMS-5 (`e2e/posting-routes-catalog.spec.ts`).
- Changed: the tree test's mock answers each function by name and records what was asked, and its call
  helper takes a query. No assertion was removed or loosened (the removed lines of the three files are
  two imports, the mock's two lines and the helper).
- Red-first: none owed (no defect is fixed).
- Focused run (the two route tests, `first-screen`, `rail-first-paint`, the new guard):
  `Test Files  5 passed (5)` · `Tests  35 passed (35)`.
- Laws on the final code tree: `Test Files  236 passed (236)` · `Tests  1366 passed | 1 skipped (1367)`.
- `bun run checks`, fast line: `checks (fast): 28 PASS · 0 FAIL · 977s`; last line:
  `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1067s`. `bun run typecheck` passes within it and again after
  the last spec change. NOT RUN, by the script's own reasons: steps that need the GitHub API, staging
  credentials, the browser lanes or the promote token; the linux-only pinned binaries; the dependency
  installs; the SARIF upload. The last spec commit (a9ce0cc) landed while it ran; after it, prettier and
  eslint on the file, typecheck and the laws were run again.
- Owed run, local, on ethio-staging
  (`E2E_RETRIES=0 bun run e2e:local -- e2e/posting-routes-catalog.spec.ts`): `28 passed (2.9m)`,
  transport retries 0. Only the last 60 lines of its output were kept, so its `[ssr-error]` lines were
  not counted.
- CI (run 52284200928): lane 7 `expected 188, skipped 10, unexpected 0, flaky 0`, with CMS-1 to CMS-5
  passed on `mobile-360` and `desktop-1280`; the repeat lane `168 passed (4.9m)`, 14 of 14 tests of the
  changed spec.
- CI server errors (DEC-083, all lanes): `83 line(s), 32 message(s): 5 off the allowlist, 27
  allowlisted`. None names the tree route, the options route or the schema door.
- J-audit (the new CMS tests): scratch categories, questions, markets and places only; a leased seller;
  cleanup in `afterEach`, markets last; no `waitForTimeout`, `.first()` or `test.only`.
- First download: `0 NEAR`; no ceiling moved.

## 6. K2 — siblings

- `src/routes/api/catalog.find.ts:25` declares its own `market: z.string().regex(COUNTRY_CODE)` beside
  the new `marketCode`. Outside scope; left.
- `get_category_tree_version` has one SQL caller, `catalog_find_version`, which takes the default.
- `catalog_find` and `find_filters` read the catalogue without a market: the guard's two allowlist lines,
  until 2027-03-31.

## 7. Allowlists and guards

Lines that are not comments or blank, base → now:

| file | count |
| --- | --- |
| `scripts/conformance/catalogue-readers-allowlist.txt` (new) | 0 → 2 (`catalog_find`, `find_filters`; 2027-03-31) |
| `scripts/doors/allowances/cursor-wider-market-core-allowlist.txt` (new) | 0 → 11 (`callee-code-missing … badValue`; 2027-05-31) |
| `scripts/public-surface-allowlist.txt` | 429 → 431 |
| `scripts/doors/manifest.txt` | 407 → 408 |
| `scripts/conformance/refusal-classes.txt` | 200 → 201 |
| `acceptance-doors`, `screening-hooks`, `sql-locale`, `standing` | 217, 94, 10, 208: unchanged counts, keys moved |
| `scripts/conformance/non-null-allowlist.txt` | 138 → 138 |

The new guard: 135 functions classed (market 12, ad 23, staff 73, internal 27); its planted cases run in
the same tests.

## 8. Strings

None.

## 9. Migrations

| file | sha256 | mark | apply pairing |
| --- | --- | --- | --- |
| `20261229130000_87c20176…` | `31475c1044d10bda118a4c980d8a3a083df55816622ec01373204b8fbd1c1cb5` | 20261229140000 | applied on staging |
| `20261229130100_75ff259d…` | `23f399a95728837bedc652deeedd19dcc278ab2366789bead55ff1c0a8e745d5` | 20261229140100 | applied on staging |
| `20261229130200_685fc9da…` | `1a5bb7b55e8540f059f2e7d054f2e9fce888ce7a2f0bfc300e0c77076029eaae` | 20261229140200 | applied on staging |
| `20261229130300_fb4ff0f1…` | `9fad1755511416b2c19d93af9f3f9c4660db092b814c466b46ef92258c979b7e` | 20261229140300 | applied on staging |
| `20261229130400_8ab7ceaf…` | `0473bc57c633befdeb269fe666a7f00b070780c93bf8b5eb7d6808646f522c6f` | 20261229140400 | applied on staging |
| `20261229130500_47cf155b…` | `3d2163e1dd12a8d98d3bd297af4491d0ba7b5d588ecf2e2d94704a06050779fe` | 20261229140500 | on staging (preflight of run 52284200928 passes) |

```
apply 47cf155b → expect mark 20261229140500
```

`bun run db:proof --fresh`, last line:
`db:proof PASS (production-shaped) — applied 793/793, the turn's 6 file(s) applied after the reference rows were planted, acceptance check OK (227 write doors), CLI 2.120.0, cold, 193 s`

## 10. Departures

1. Stop 1's nine departures, accepted by ruling 1 item 3.
2. `scripts/public-surface-allowlist.txt`: ruling 1 says the `category_examples_view` line leaves. It
   stays, marked `RETIRED`: without it the public-surface guard fails, because file 4 still holds the
   GRANT it reads. The manifest and allowance lines left as ruled.
3. Both routes' query shape is strict: an unknown parameter, ignored before, is now 400. No caller sends
   one (section 4).
4. Tree order: an "also" category at home still comes before a surfaced child (`buildTree` is unchanged);
   the market's order is written into both the node's and the pointer's `display_order`.
5. CF-SCOPE-2: the generated client types are left out of the `src/` read; `src/` is judged by naming
   patterns and option types; an option's `markets` cell is judged in functions that name `options`; an
   undo door may write the column in four named forms.
6. CF-SCOPE-1 takes a function to name a table only with `public.` or after `FROM`, `JOIN`, `UPDATE` or
   `INTO`, so an ad's own `attributes` column is not a table. `catalog_search` names none of the six
   tables and takes no allowlist line. The guard is a census file and its test file.
7. CMS-4 and CMS-5 post into scratch markets, per the brief's EVERY MARKET rule.
8. The shell hook refused two commands under rule 50: a script passed to an interpreter on standard
   input (the edit was then made with the editor), and a command ending in a `git -C` fetch (the fetch
   was not needed and was not retried; the log was searched with the search tool). Neither ran.
9. Commit 59e67a0b9 is red (CF-NN-1, two non-null assertions in a new test); 32d649f37 fixes it. History
   is not rewritten.

## 11. CI

Base (`7a2af4538`), as stop 1 read it:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `7a2af4538ee7cdb621a60e7a29da89afb64401e6` (short `7a2af45`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T07:27:43Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52245573821
```

`dev` has since moved to `529c0a3` (SUCCESS, run 52264690621); it shares no file with this lane.
Stop 1's lane run 52263325057 failed the staging preflight only (the apply pending).

This pull request's run: 52284200928 on `26fd17d84` (the code of a9ce0cc and the report),
**SUCCESS**, completed 2026-12-28T11:44:37Z. Every check passed; `Lovable branch guard (DEC-413)` and
`Promote to main` were skipped. The lanes ran (no proven code tree existed), 0 flaky.

```
- Commit: `26fd17d84401e81215d83b8db39b6faa61e2fc74` (short `26fd17d`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T11:44:37Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52284200928
```

No red of class (e). Run 52284188580 was started on the old head `a21760e84` by marking the pull
request ready, and was cancelled by the push that followed (class d). Nothing was re-run.

Pull request 282 was merged into `dev` at 2026-12-28T11:45:30Z (`7d819786d`), before this report was
completed. This completed report is on `cursor/wider-market-core` only.

## 12. Limits

- The completed report is not on `dev` (section 11).
- Nothing was read from or checked on ethio-prod.
- From the brief's LIMITS TO STATE: no screen passes a market and no scope is entered until lanes CWM2
  and LWM, so nothing a person sees changes at this task's merge; the price page's questions are asked in
  every market (a market chooses their answers, not whether they are asked); the category finder and the
  search and filter readers do not narrow by market until the Stage 5 thread's lanes (the allowlist's
  date, 2027-03-31); the words of the three returned reasons are the family's generic until lane LWM; a
  seller's usual role that a market does not offer is judged at the posting check, and the form's prefill
  of it follows the market in lane LWM; no screen draws the line of examples until lane LWM, and where a
  maker's list or the choice of sale or rent leads a category's form the line shows that until the
  curator's `example_use` says otherwise (lane CWM2 carries the cell).
- The examples reader is closed to browsers and no route serves it (ruling 1).
- A scratch copy used for comparisons stands at `/tmp/ethio-scratch/wider-market-core/`, for the operator
  to remove.

## 13. Findings

- The tree route holds one body per code asked, market row or not (contract E2 holds per market). For the
  next lane that touches the route: serve a code that no market row names from one shared hold.
- `scripts/conformance/type-casts-allowlist.txt:30` (INC-1239) and
  `scripts/conformance/browser-client-allowlist.txt:11` (INC-959) say
  `e2e/posting-routes-catalog.spec.ts` is cleaned when next changed. This task changed it and did not do
  that cleanup (existing code, outside the brief).
- Stop 1's four findings are filed with the next database task (ruling 1 item 6); none changed here.
- Run 52284200928, shard 13, one server error off the allowlist, from code this task does not change:
  `/api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue"
  violates foreign key constraint "find_refresh_queue_listing_id_fkey"`. Whether `dev` logged it before
  was not established.

## 14. Records

- INC — "INC-1962 opened by ruling 1 and closed for this task by the sixth file: the examples reader was open to every visitor at a cost of about 2,500 ms a call on ethio-staging; it is closed to the browser roles until its answer is held. The examples route, CEX-1 to CEX-4 and CMS-6 moved to the next database task."
- register row — the catalogue by market → `catalog_scope_rank` over the scope's four homes → `scripts/conformance/catalogue-readers.test.ts` → exceptions: `scripts/conformance/catalogue-readers-allowlist.txt`
- changelog — The catalogue by market: one scope, one resolver, the list, the form's readers, the check and the line of examples
- manifest lines:

```
category_market_view(text) | public-reader | anon,authenticated | - | - | - | - | - | - | - | public-data
get_attribute_options(uuid,text) | owner | authenticated | - | - | options_read | - | - | helper | attributeNotFound | a signed-in read that spends options_read: owner class for the dial it already spends (acceptance helper: it writes only the meter)
get_category_tree_version(text) | public-reader | anon,authenticated | - | - | - | - | - | - | - | public-data
get_posting_schema(uuid,text) | owner | authenticated | - | - | schema_read | - | - | helper | categoryInactive,categoryNotFound,categoryNotInMarket,categoryNotPostable | -
my_recent_categories(text) | signed-in-reader | authenticated | - | - | - | - | - | - | notSignedIn | -
```

- limits — section 12's list from the brief's LIMITS TO STATE.
- slip — two commands were refused by the shell hook under rule 50 (code on standard input; `git -C`); neither ran.
