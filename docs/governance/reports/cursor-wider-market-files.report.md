# Stage 2, Cursor's task wider-market files: a market's list can be entered — report

Base: dev 7d819786d · Final commit: b742331 · Brief: docs/governance/briefs/cursor-wider-market-files.md
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on b742331 · tree d88feb9559b6cfee1fd121c6a5eacf71f52ff3c0

The MINORs: some commits were red on one guard and fixed by a later one (§10); files 6 to 14
are one commit; the branch of the held answer where another caller holds the lock is not
proven by a proof or asserted by a test.

## 1. Done / not done, by part and step

- Contracts S1 to S7: done. INC-1962 (S6) and INC-1965 (S5): done.
- STEPS 0 to 3 (task saved, census, fourteen migration files, proofs): done; stop 1.
- Ruling 1: the types patch (STEP 4), the fifteenth file, the two additions to CMS-6, CF-SCOPE-3
  reading both builders aside: done.
- STEP 5 (CF-SCOPE-3): done.
- STEP 6 (gate, registry, the two routes, their unit tests, the browser tests): done.
- OWED RUN (`e2e/posting-routes-catalog.spec.ts` whole, both projects, retries 0): done, 32 passed.
- STEP 7 (gate, check-go, feature documents, self-review, ready, push): done; stop 2.
- Ruling 2: IMK-7's control and the sentence of `categories.md`: done.
- Ruling 2, item 6 (a red of the first full browser run): AT-62 brought level: done.
- Ruling 3: file 14's proof corrected and proven by a new db:proof: done.
- Left by the brief: every screen (lane LWM) and the finder and filters by market (Stage 5).

## 2. Files changed

`git diff --name-only 7d819786d` (with this report):

```
docs/features/attributes.md
docs/features/categories.md
docs/features/geography.md
docs/features/imports.md
docs/features/routes.md
docs/governance/briefs/cursor-wider-market-files-ruling-1.md
docs/governance/briefs/cursor-wider-market-files-ruling-2.md
docs/governance/briefs/cursor-wider-market-files-ruling-3.md
docs/governance/briefs/cursor-wider-market-files.md
docs/governance/reports/cursor-wider-market-core.report.md
docs/governance/reports/cursor-wider-market-files.report.md
docs/governance/reports/cursor-wider-market-files.stop-1.md
docs/governance/reports/cursor-wider-market-files.stop-2.md
e2e/admin-attributes-editor.spec.ts
e2e/admin-attributes-import.spec.ts
e2e/admin-attributes-library.spec.ts
e2e/admin-attributes-links.spec.ts
e2e/admin-categories-console.spec.ts
e2e/admin-categories-lifecycle.spec.ts
e2e/helpers/categories.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/scratch-market-rows.ts
e2e/posting-routes-catalog.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/catalogue-readers-allowlist.txt
scripts/conformance/catalogue-readers.test.ts
scripts/conformance/catalogue-readers.ts
scripts/conformance/catalogue-readers.txt
scripts/conformance/e2e-helpers-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/scratch-market-removal.ts
scripts/doors/allowances/cursor-wider-market-core-allowlist.txt
scripts/doors/allowances/cursor-wider-market-files-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/routeTree.gen.ts
src/routes/api/admin/exports.test.ts
src/routes/api/categories.examples.test.ts
src/routes/api/categories.examples.ts
src/routes/api/categories.tree.test.ts
src/routes/api/categories.tree.ts
src/server/imports/csv.test.ts
src/server/imports/gate.test.ts
src/server/imports/gate.ts
src/server/imports/registry.ts
supabase/migrations/20261229150000_97254708-52d9-46eb-bba8-86b7c6e0a55a.sql
supabase/migrations/20261229150100_693002e1-2ebd-4e26-acec-55ad76672b98.sql
supabase/migrations/20261229150200_aa557637-9896-45ef-b5b0-79f4d5b32046.sql
supabase/migrations/20261229150300_6dcdef84-fbc2-46e8-a111-e90ae1952203.sql
supabase/migrations/20261229150400_e2787d5d-5787-47f7-af60-4f3b9d0b8e9b.sql
supabase/migrations/20261229150500_0fee3373-bb8a-4843-8db6-1e90471621a0.sql
supabase/migrations/20261229150600_fdfad98f-2afd-4b52-b6ec-ed9c1351d01f.sql
supabase/migrations/20261229150700_70d020be-de5a-4084-acb9-85b1171ee7fa.sql
supabase/migrations/20261229150800_10063ae8-08b0-4370-ae71-0662d2730cce.sql
supabase/migrations/20261229150900_0e24087a-f73e-4acd-ad46-0ed30b85750c.sql
supabase/migrations/20261229151000_6c6b399e-08db-43f0-9675-dd8e1fe438c6.sql
supabase/migrations/20261229151100_5379be7e-96e5-44a7-bb5a-75998bf2e954.sql
supabase/migrations/20261229151200_b0cf3aa6-b493-4e4d-82c2-724090a13119.sql
supabase/migrations/20261229151300_8a1a9bac-a6bd-4529-88b9-ffd342d8a332.sql
supabase/migrations/20261229151400_33a00b77-9161-423e-a05f-5e2ee42e1313.sql
```

## 3. Behaviour contract — before → after

With no scope entered and no market given, every reader answers as before and every new export
cell is blank.

| Door, reader or route | Before | After |
| --- | --- | --- |
| `admin_set_category_markets` | none | staff door, `categories:update`, takes the scope text; `badValue`, `permissionDenied`, `unknownCategory` |
| `admin_set_country_exclusions` | wrote the exclusions table | writes an `except` scope, no code clears it; over an `only` scope `badValue` (`market_scope`) and nothing written |
| `admin_list_categories` | excluded codes from the table | codes of an `except` scope; `markets` as the last column |
| `admin_upsert_attribute` | stored the options as sent | `p_markets` (NULL keeps, blank clears); keeps `facts`, `swatch`, `markets` a record does not name; null clears; `badValue` (`markets`) |
| `admin_update_attribute_link` | no scope | `p_markets`, `p_example_use`, same law; `badValue` |
| `admin_list_attributes`, the two link lists | no scope | `markets`; the link lists also `example_use`, `question_markets` |
| `admin_list_languages` / `admin_upsert_language` | no codes listed; an absent list cleared them | `country_codes`; NULL keeps, an empty list clears |
| category and attribute import, export, undo | no scope | the new cells; `excluded_country_codes` read-only; bad cells refused in the preview; an undo naming a market that is gone is refused whole |
| `effective_category_links_for` | a child asked without its parent | a child is left out where its parent is |
| `get_category_tree_version` | a value per asked code | every non-market text shares one value; no market unchanged |
| `category_market_view`, `category_examples_view` | walked on each call; examples closed to browsers | VOLATILE, answered from a held row; examples open to `anon` and `authenticated` |
| gate (`registry.ts`, `gate.ts`) | no scope column | type `scope` (`badValue`, `tooLong`); an option's non-object `markets` is `optionShape`; the categories file may stop before `markets` |
| `GET /api/categories/tree` | bodies held by the code asked | held by version (256); answers, ETags and statuses unchanged |
| `GET /api/categories/examples` | none | anon; `?market=`; 200 `{version, lines}`, 304, 400, 503/500; held 60 s; `Cache-Control: public, max-age=60, stale-while-revalidate=300` |

No screen changes. `admin_delete_category_core` loses its delete of the dropped table.

## 4. Censuses

The census of STEP 1 stands in `cursor-wider-market-files.stop-1.md`, "The census (step 1)", item
by item. Changes to it since:

- `category_examples_view`: its caller is now `src/routes/api/categories.examples.ts`.
- `category_country_exclusions`: the types and the pool reset line left with the types patch;
  the comment at `src/features/admin-categories/categories-service.ts:15` stands (outside scope).
- Premise 8 (`toOptionsJson` names no `facts`, `swatch` or `markets`): holds as read, and IMK-7
  asserts it on the request the screen sends.
- A miss: the brief's list of tests that read what changes, and the census of step 1, did not
  name `e2e/admin-attributes-links.spec.ts`, where AT-62 asserts the end of a link row. CI
  found it; no other browser test that ran failed.

## 5. Tests

- Added, unit: IMK-1, IMK-2, IMK-3; TREE-8; CEX-1 to CEX-4; CF-SCOPE-3 with its planted cases;
  planted cases of CF-SCOPE-2.
- Added, browser: CMS-6, CMS-7, IMK-4 to IMK-7.
- Re-pointed: TREE-7 (a version per market, as the door answers); the exact headers in
  `csv.test.ts`, `gate.test.ts`, `exports.test.ts`; AT-15, AT-18, AT-44, AT-72, AT-83 (the new
  trailing cells); CT-5, CT-13, CT-17 (read the category's scope, not the dropped table);
  AT-62 (the row ends in four empty cells after the order, not two). None was loosened.
- Red-first: none. IMK-7's red on the base's door cannot be shown (ruling 2, item 1): the old
  door's text was read, not run. Its place is taken by the control on the request.
- `bun run typecheck`: passes on b742331.
- `bun run checks`, whole, on b742331, before ruling 3's push:
  `checks (fast): 28 PASS · 0 FAIL · 1055s` and `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1158s`.
  NOT RUN: the Actions API steps (`scope`, `lovable-guard-ran`, `red-law`); the linux-only
  binaries (actionlint, gitleaks); the installs; the job-times fetch; the staging preflight;
  the browser merge steps; `promote`; the SARIF upload.
- AT-62 by id, local build against ethio-staging, retries 0, both projects: `2 passed (20.8s)`.
- check-go: `[check-go] at 7d819786deb35c329d6d240c8db707e44c00ea41 (--at 7d819786d): …` then
  `[check-go] no finding`.
- Browser, local build against ethio-staging on 7d9c0cc, retries 0, both projects:
  `e2e/posting-routes-catalog.spec.ts` whole `32 passed (4.4m)`, 0 `[ssr-error]`; by id
  (IMK-4 to IMK-7, AT-15, AT-18, AT-44, AT-72, AT-83, CT-5, CT-13, CT-17) `24 passed (3.2m)`,
  1 `[ssr-error]` (§13).
- J-audit (e2e changed): scratch markets, categories, pointers, questions, links and drafts
  only, removed in `afterEach`, markets last; staff and sellers from the pool; no real row
  written.

## 6. K2 — siblings

Greps: `rg -n "versionCache<" src/routes`; `rg -n "excluded_country_codes|excludedCountryCodes|category_country_exclusions" src`;
`rg -n "admin_set_country_exclusions|admin_upsert_attribute|admin_update_attribute_link|admin_upsert_language" src/features`.

- `catalog_find`, `find_filters`: market readers not yet given the market (allowlisted for the
  Stage 5 lanes until 2027-03-31).
- `src/features/admin-categories/categories-service.ts:173` and
  `src/features/admin-categories/category-dialogs.tsx:589`: the old exclusions field writes
  `except` only.
- `src/features/admin/translations/translations-service.ts:565`: sends `?? []`, so a save there
  with no countries still clears them.
- `src/features/admin-categories/categories-service.ts:15`: a comment naming the dropped table.
- The other `versionCache` readers in `src/routes` hold no market-scoped catalogue answer except
  `attributes.$id.options.ts`, which the lane before built.

## 7. Allowlists and guards

| Allowlist | before → after | New or re-keyed lines, reason, until |
| --- | --- | --- |
| `catalogue-readers-allowlist.txt` | 2 → 3 | `walk find_filters`: a reader of one category, 2027-03-31 |
| `acceptance-doors-allowlist.txt` | 217 → 220 | the new staff door; the two views as `helper` (they write only the held copy); four re-worded lines |
| `public-surface-allowlist.txt` | 431 → 432 | the new door; `category_examples_view` in place of its RETIRED line |
| `standing-allowlist.txt` | 208 → 206 | two `badValue` lines left; two re-keyed to the new argument list |
| `cursor-wider-market-files-allowlist.txt` | 0 → 3 | new door with no caller; the two VOLATILE public readers; 2027-05-31 |
| `cursor-wider-market-core-allowlist.txt` | 11 → 10 | the `callee-code-missing` line of the link door left |
| `e2e-helpers-allowlist.txt` | 111 → 111 | the lifecycle spec's count falls 14 → 13 |

`permission-register.txt` swaps the dropped table for `catalogue_market_answers`;
`market-columns.txt` loses the dropped column. Guard self-tests ran within `vitest run scripts`.

## 8. Strings

None. The brief allows no new string, and `git diff --name-only 7d819786d -- src/i18n` is empty.

## 9. Migrations

| # | sha256 | pairing |
| --- | --- | --- |
| 1 | ea3c1fed017f17d69fc7f0122cc3206a22ae05f8eee5e09e115f83393ceb97d1 | apply 97254708 → expect mark 20261229160000 |
| 2 | cf6f2e375d9f42c3d01b1e99afd1dfef338a483de4ace6a0d8fd9fbd0173537a | apply 693002e1 → expect mark 20261229160100 |
| 3 | 8642af67f4c2e03255398970c825b810972395863b2a916af7ebad12ad8e9d40 | apply aa557637 → expect mark 20261229160200 |
| 4 | 2870d9f9d00740354d1a46d26f402be0c6ac3838e27cfff08052244a037edb30 | apply 6dcdef84 → expect mark 20261229160300 |
| 5 | 63780247703da2270d5edefd8cebe45115264d4f39244199d025343c9696caad | apply e2787d5d → expect mark 20261229160400 |
| 6 | 3ab2cb700feec76b02874524014de1500c426a5166d7f805245f9a00afae7839 | apply 0fee3373 → expect mark 20261229160500 |
| 7 | 2e059d180c8db204b4eaadb91ccdf32bccbd9123266aacb173977060f87cdb0f | apply fdfad98f → expect mark 20261229160600 |
| 8 | 4224756796da2f7f66883616f29c6644de81db1e4bb62db865d9f69183e28ff8 | apply 70d020be → expect mark 20261229160700 |
| 9 | dccf638426e9476d9b9a0946843f4707acfa7552d1a8dc37af396b545f4949e8 | apply 10063ae8 → expect mark 20261229160800 |
| 10 | 1a5bd01259e0673e23a17904e5d698b007a631810aa09b2bebe6d7797351ff61 | apply 0e24087a → expect mark 20261229160900 |
| 11 | 4536cbf07f86a73bc71df41d19ee9b9ebc2ac1ee7fa7b207671701b161b2b73a | apply 6c6b399e → expect mark 20261229161000 |
| 12 | c690d008f164929b6372ab910876b4b5957d595cd4e1547699b70a79ea0cc706 | apply 5379be7e → expect mark 20261229161100 |
| 13 | a799eebc6e6311b7694d3f5f96848d610ed96dcb3ef6f613434bb3091574e9b8 | apply b0cf3aa6 → expect mark 20261229161200 |
| 14 | d6872cf508a9b9319d840bbdfc156284fccc0c5289594ab6147ff66c91e7ee67 | apply 8a1a9bac → expect mark 20261229161300 |
| 15 | 067a795db66b2307dba4ef11f7f4bd30d827d8180128008e61531b8f82b7137f | apply 33a00b77 → expect mark 20261229161400 |

Files 1 to 14 are applied on ethio-staging (ruling 1); file 15 went to ethio-staging with
ruling 2. The md5 of every body of files 1 to 14 stands in stop 1; file 15 replaces
`category_examples_view_build(text)` with the body md5 `245d3c8e98f20779c97c05a6eed6b9ed`.
Row 14 is the file as corrected by ruling 3. ethio-staging holds it as first written and is
not touched; its mark stands.

`bun run db:proof --fresh`, last lines (on the tree with the corrected file 14):

```
db:proof PASS — applied 808/808, acceptance check OK (230 write doors), CLI 2.120.0, cold, 246 s
db:proof PASS (production-shaped) — applied 808/808, the turn's 15 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 240 s
```

## 10. Departures

- File 14's proof is corrected under DEC-345 (ruling 3): nine lines in the proof; every schema
  statement, the mark and every grant are unchanged.
- AT-62 existed at the base and is edited. Ruling 2, item 6, gives "another test whose failure
  names a path of this task" to the executor. Its failure body names no file of this lane; I
  read "a path of this task" to cover the links export the lane widened, which is what the
  body shows. The edit is the two new empty cells in one pattern, and its message.
- STOP 1 (migration), ruling 1: its ten departures and two MINORs, accepted (ruling 1, item 3).
- STOP 2, ruling 2: IMK-7 without its red, with a control in its place (item 1); IMK-6 stays in
  `e2e/admin-categories-console.spec.ts` because the lifecycle spec is at its ceiling (item 2).
- The exact headers in the categories console, lifecycle and import-security specs are
  unchanged: the 21-column form is still accepted.
- IMK-2's "small or long code" is read as one or three letters; lower case passes, as the SQL
  reader raises it.
- The gate checks only that an option's `markets` is an object; its shape and codes are the
  database's.
- CMS-6's agreement reads a catch-all as the view's exclusion, not the rule's.
- CF-SCOPE-3's allowance helper was renamed for CF-KIT-7 in its own commit (a0c1a54f8);
  dd2c7aa8e is red on that guard alone.
- 825949bc5 to 847c4ba are red on RXE-3 (`SCOPE_RE` built with `new RegExp`); it is a literal
  since dfe9ace.
- Ruling 2 asked one commit for its items 1 and 4 (80f53bf); a second (7d9c0cc) narrows the
  control's listener to the POST.
- `docs/features/geography.md` and the lane-before report changed in the commits before stop 1
  (stop 1's file list; S7).

## 11. CI

The base, dev 7d819786d: run
[52288158313](https://github.com/tesfayekb/ethio-marketplace/actions/runs/52288158313),
`SUCCESS`. Dev at 451e1ee71 is green (run 52328851645); it shares no file with this branch.

This pull request's runs:

| Run | Commit | Red | Class and cause |
| --- | --- | --- | --- |
| [52320389826](https://github.com/tesfayekb/ethio-marketplace/actions/runs/52320389826) | f0d6379 | staging preflight | expected at the migration stop; answered by the apply |
| [52388204899](https://github.com/tesfayekb/ethio-marketplace/actions/runs/52388204899) | 4e61f3a | staging preflight | `STAGING BEHIND` for file 15, as ruling 1 expected; waited 28 attempts |
| 52408601902 | 4e61f3a | cancelled | started by `gh pr ready`, replaced by the push; no verdict |
| [52408610293](https://github.com/tesfayekb/ethio-marketplace/actions/runs/52408610293) | d67c5b5 | smoke lane | infrastructure: `actions/checkout@v5` timed out after 5 minutes; no test ran there |
| | | lane 11, both projects | AT-62, the pattern `,7,,$` against a row ending `,7,,,,`; fixed in 9fa5323 |

The other jobs of 52408610293 passed (3594 tests passed, 457 skipped, 2 failed), and CMS-6,
CMS-7 and IMK-4 to IMK-7 had their first CI run there with no failure. No run was re-run.
This is the one fix push after that red.

On 9fa5323, the last code commit before ruling 3, run
[52424472429](https://github.com/tesfayekb/ethio-marketplace/actions/runs/52424472429) (head
22a017f): every job succeeded, `promote` skipped as on every pull request; no flaky test.
`gh pr checks 284`: 46 pass, 2 skipping (`Promote to main`, `Lovable branch guard`). The
passing checks: build, typecheck, lint; component tests; changed test files, each alone;
migration linter; i18n map; hardcoded strings; import gate; listing-write seam; browse path;
marketplace weight; first-paint bundle budget; gitleaks; dependency audit; semgrep and CodeQL;
the red law; e2e preflight; the browser lanes 1 to 16, smoke, e-mail, webkit and repeat; the
merged E2E verdict.

`branches/cursor/wider-market-files/ci-status.md`, first six lines:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `22a017f5694de71d937a1b87f9de07c84be80605` (short `22a017f`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T01:48:25Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52424472429
```

The root `ci-status.md` (dev), first six lines:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `451e1ee71727da529372a8f5b0223df8ac5ef449` (short `451e1ee`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T15:57:09Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52328851645
```

`dev` moved during the turn to 469d844 (the merge of
[#285](https://github.com/tesfayekb/ethio-marketplace/pull/285)). The one file both sides
change is the generated `src/routeTree.gen.ts`, in separate route entries; GitHub reports this
pull request mergeable and clean. No merge or rebase was made.

The run of the push that carries ruling 3 is read in the pull request.

## 12. Limits

- File 14's proof as first written would have run about 211 s on ethio-prod, where a
  statement ends at 120 s (one build takes 12.4 s there, ruling 3). It now runs the builder
  over the whole tree twice; its time on ethio-prod is not measured.
- Until lane LWM: no screen passes a market, draws the line of examples or holds a scope
  control; the category import preview shows a bad `markets` cell by its code (no words for
  `badValue`; its words for `unknownCountry` stay unread).
- An `options` cell replaces the whole list, so a record without `markets` clears that answer's
  scope; the preview shows it.
- The finder and the filters do not narrow by market until the Stage 5 lanes.
- The first visitor after a catalogue change pays one rebuild for the market asked.
- The lock-held branch of the held answer is not proven: a proof has one session, and CMS-6's
  five requests together do not show which of them took which branch.
- No build of the base was made here: a command linking `.env` into a scratch copy was refused
  by the hook. The base's sizes are read from CI's run 52284200928 of the same merge tree: of
  88 lines on each side 83 are equal, 3 are 0.1 KiB up and 2 are 0.1 KiB down (local against
  CI); no ceiling moved; least headroom 0.6 KiB.
- On ethio-prod, db:proof's four calls of the old builder would cost about 50 s when file 15 is
  applied, inside the two-minute limit (from the 12,361 ms reading of ruling 1).

## 13. Findings

- `src/features/admin-categories/category-refusals.ts:67` words every `badValue` as the
  window-order message (filed for LWM).
- `src/features/admin-attributes/attribute-refusals.ts:80` lists `badValue` as unreachable; the
  attribute undo can answer it (filed for LWM).
- `src/features/admin/translations/translations-service.ts:565` clears a language's countries on
  a save with none (filed for LWM).
- `src/server/catalog-find.server.ts:104`: one local browser run, and once CI's shard 2,
  logged `[ssr-error] … catalog_find_refresh: … violates foreign key constraint
  "catalog_find_marks_category_id_fkey"`. A reading, not proven: the rebuild of the finder read
  a scratch category that a parallel test removed before the rebuild wrote its mark.
  `catalog_find_refresh` is not changed by this lane; the import itself succeeded (INC-432).
  In the green run the one such line came from the category import, on the key
  `find_refresh_queue_listing_id_fkey`.
- CI's census also lists `screening-start … refused transport` lines off the allowlist; the
  lane changes no screening file, and the same lines stand in the census of other branches
  (`cursor/wider-market-core`, `lovable/next`).

Scratch files of this lane are under `/tmp/ethio-scratch/cursor-wider-market-files/`, the
operator's to remove.

## 14. Records

- INC — "INC-1962 closed: the two readers over the whole catalogue answer from a held answer, and the examples reader is open to visitors again."
- INC — "INC-1965 closed: a save of a question keeps the facts, the swatch and the markets its screen does not name."
- INC — "INC-1966 opened and closed by ruling 1: the examples builder took 12,361 ms on ethio-prod's catalogue; it resolves the catalogue in one pass (317 ms), proven equal to the old builder."
- slip — "S1577: the brief asked for a red on a door its own stop had replaced, and named a spec file at its ceiling; `spec-room.py` of the supervisor refuses both."
- register row — the catalogue by market: gains the one text form (`catalog_scope_text`, `catalog_scope_read`, `catalog_scope_fault`) and the held answer (`catalogue_market_answers`, `catalogue_held_answer`); its guard gains CF-SCOPE-3.
- register row — door manifest lines: `admin_set_category_markets(uuid,text)` (staff, `categories:update`); `category_examples_view(text)` (public-reader, `anon,authenticated`).
- changelog — A market's list can be entered: the files, the staff doors and readers carry the scope, a question follows its parent, and the whole-catalogue readers answer from a held answer
- slip — a `bun -e` command was refused by the hook and was not retried; a script file did the work.
- slip — a `git -C .` inside a status command was refused by the hook; the plain `git status` was run.
- slip — a command linking `.env` into a scratch copy was refused by the hook (rule 50); nothing in it ran and no other route to the file was tried.
- slip — a command that tested for the E2E values' file was refused by the hook; the check was not needed and was dropped, and nothing was read.
- INC — "INC-1967 opened and closed by ruling 3: file 14's proof ran the old examples builder about 17 times, about 211 s on ethio-prod against a statement's 120 s; it now runs it over the whole tree twice."
- slip — "S1578: the supervisor held both numbers, the builder's cost on ethio-prod and the file's time on ethio-staging, and did not multiply them; `apply-time.py` of the supervisor refuses an ethio-prod apply without each file's time."
- slip — the push hook twice refused a push because the report was not committed yet; neither push went out.
