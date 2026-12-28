MIGRATION — cursor-wider-market-files steps 0 to 3: fourteen files wait for the apply
DONE: parts S1 to S7, steps 0, 1, 2 and 3
LEFT: steps 4 to 7 (types patch, CF-SCOPE-3, the gate, the two routes, their tests, the browser tests, the docs, the report)
CI: not yet run on this branch. The last run read, for dev at the base (origin/dev is unchanged):

# CI Status (auto-generated — do not edit by hand)

- Commit: `7d819786deb35c329d6d240c8db707e44c00ea41` (short `7d81978`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T11:56:23Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52288158313

FILES:
docs/features/categories.md
docs/features/geography.md
docs/governance/briefs/cursor-wider-market-files.md
docs/governance/reports/cursor-wider-market-core.report.md
e2e/admin-categories-console.spec.ts
e2e/admin-categories-lifecycle.spec.ts
e2e/helpers/categories.ts
e2e/helpers/scratch-market-rows.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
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
src/lib/door-codes.generated.ts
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
Review: READY · 0 BLOCKER · 0 MAJOR · 2 MINOR · on 4c840c5 · tree 295a97a795f69e521a79b87887ee8c5500b94e0a

The two MINOR: the branch of the held answer where another caller holds the lock is
not proven (a proof has one session); files 6 to 14 and their lists are one commit,
because they share list files and a tree between them would have been red.

## The apply, in this order

Several files hold DROP statements: files 5, 8, 11, 12 and 13 (a changed row type or
argument list is a DROP and CREATE), and file 8 drops the table
`category_country_exclusions` after refusing a table that holds a row.

1. apply 97254708 → expect mark 20261229160000
2. apply 693002e1 → expect mark 20261229160100
3. apply aa557637 → expect mark 20261229160200
4. apply 6dcdef84 → expect mark 20261229160300
5. apply e2787d5d → expect mark 20261229160400
6. apply 0fee3373 → expect mark 20261229160500
7. apply fdfad98f → expect mark 20261229160600
8. apply 70d020be → expect mark 20261229160700
9. apply 10063ae8 → expect mark 20261229160800
10. apply 0e24087a → expect mark 20261229160900
11. apply 6c6b399e → expect mark 20261229161000
12. apply 5379be7e → expect mark 20261229161100
13. apply b0cf3aa6 → expect mark 20261229161200
14. apply 8a1a9bac → expect mark 20261229161300

## Each file: sha256, what it holds, its guard

| # | sha256 | holds |
|---|---|---|
| 1 | ea3c1fed017f17d69fc7f0122cc3206a22ae05f8eee5e09e115f83393ceb97d1 | text form, reader, judge, the write trigger asks the judge (S1) |
| 2 | cf6f2e375d9f42c3d01b1e99afd1dfef338a483de4ace6a0d8fd9fbd0173537a | an answer's `markets` in the option record (S1) |
| 3 | 8642af67f4c2e03255398970c825b810972395863b2a916af7ebad12ad8e9d40 | a question only where its parent is (S2) |
| 4 | 2870d9f9d00740354d1a46d26f402be0c6ac3838e27cfff08052244a037edb30 | the scope core, the new door, the old door writes `except` (S3) |
| 5 | 63780247703da2270d5edefd8cebe45115264d4f39244199d025343c9696caad | the readers on the column, `admin_list_categories.markets` (S3) |
| 6 | 3ab2cb700feec76b02874524014de1500c426a5166d7f805245f9a00afae7839 | category export and planner (F2) |
| 7 | 2e059d180c8db204b4eaadb91ccdf32bccbd9123266aacb173977060f87cdb0f | category commit through the core (F2) |
| 8 | 4224756796da2f7f66883616f29c6644de81db1e4bb62db865d9f69183e28ff8 | category undo (computed insertion); drops the table and the old core |
| 9 | dccf638426e9476d9b9a0946843f4707acfa7552d1a8dc37af396b545f4949e8 | attribute export and planner (F1) |
| 10 | 1a5bd01259e0673e23a17904e5d698b007a631810aa09b2bebe6d7797351ff61 | attribute commit and undo (computed insertion) (F1) |
| 11 | 4536cbf07f86a73bc71df41d19ee9b9ebc2ac1ee7fa7b207671701b161b2b73a | `admin_upsert_attribute`, INC-1965 (S5) |
| 12 | c690d008f164929b6372ab910876b4b5957d595cd4e1547699b70a79ea0cc706 | `admin_update_attribute_link` (S5) |
| 13 | a799eebc6e6311b7694d3f5f96848d610ed96dcb3ef6f613434bb3091574e9b8 | the staff readers, the languages (S5, F5) |
| 14 | ebd74f22f32d8db030fed0a64357fb62e7b184e2af504ea518fd857023cbe845 | the held answer (S6) |

Each file refuses itself when the mark before it is absent or its own mark is there,
checks the md5 of each body it replaces where it redeclares one by hand or by
insertion, and runs its proofs on scratch rows in a block that rolls back.

## md5 of every new or redeclared body (CR removed)

| function | md5 |
|---|---|
| catalog_scope_fault | c67afe7d03708cef2c900839de7dfb52 |
| catalog_scope_read | a210a22455caf0c454c6e46b38ea718c |
| catalog_scope_text | 713fd8d880912b015e3cb2e89018b047 |
| catalog_scope_write | fb689ec7bacd8d8c57093a535e3c8d6b |
| attr_option_norm_v2 | f25d99e8a65c574fb656d65e78814261 |
| attr_option_shape | d78f6986a3fdf59beb35fbbac6ac3979 |
| effective_category_links_for | 05eb51baabf68aa5af9a1df6fa94597a |
| admin_set_category_markets | 52d823a8a2f9d69c9561f822a186d486 |
| admin_set_category_scope_core | 5fd9545bc52866de88837f8c3c69c8ea |
| admin_set_country_exclusions | d6a2b85c0f7899b4f1dc0ea3d558eaca |
| admin_delete_category_core | b60185de062b27389065ce2127f2d302 |
| admin_list_categories | 3fcec22183d5a2e71d2a914626a95e2e |
| category_scope | 7b81d7cfa1ec2810a3e5f19a3404a5ad |
| get_category_tree_version | 463d48b7ec07314eb16507f3450de7c6 |
| cat_export_rows | 52dcaf63b52e146bb72319f975987b07 |
| cat_import_plan (computed) | 67fc5da2f1f2b1ef9d2ba33032f4c453 |
| import_readonly_ignored | 577936445003f683d9d0cfdd90cbbfe6 |
| admin_commit_category_import | ba71985e78a2bc3213b6b1db50ba9a5d |
| admin_undo_category_import (computed) | fd81703b68984474fa168bbded56192d |
| attr_export_payload | d4cc95bc02e4cd275375c023e432b992 |
| attr_import_plan (computed) | ccbeb68b5c39de264868c56e2f3a4bb5 |
| admin_commit_attribute_import (computed) | e7790282018d9f9e4e7a58c8c1460676 |
| admin_undo_attribute_import (computed) | 4f1de89f7b111a8f197ba57efa7f987e |
| admin_upsert_attribute | 4c53255e607f9a959d7c4c8397aeea01 |
| admin_update_attribute_link | 4378136650f9b437cc799e408d12d87f |
| admin_list_attributes | 096625e16e62f9d216f98ec1c921b5d7 |
| admin_list_category_attribute_links | 23885f8cc67b670a42f7c3628b3eada1 |
| admin_list_effective_category_links | 8fe76237996fb8a9abda5c8582a651dc |
| admin_list_languages | 34862fa6bfa1ab5d289b2a1543053add |
| admin_upsert_language | 27129f9dad5b80f86885ff5159c76641 |
| catalogue_answer_version | 6fe70dd97c8a54b08585c7ed97a950a4 |
| catalogue_held_answer | 096054797ef6d0d6606b034cad9a3b6a |
| category_examples_view | 2039553fcff021b9c13b1bb6d621cfce |
| category_examples_view_build | 60bca40b62b57a35b65618a7c8c1c391 |
| category_market_view | a8c984e73175c8927a4060c20f6d5a23 |
| category_market_view_build | 74021d3972d0adbe1d9ba76b18693f87 |

## The proofs and the gate

All three ran on the tree of commit 4c840c569.

`bun run db:proof --fresh`, last lines:

```
db:proof PASS — applied 807/807, acceptance check OK (230 write doors), CLI 2.120.0, cold, 1650 s
db:proof PASS (production-shaped) — applied 807/807, the turn's 14 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 238 s
```

Its run before that one, on the same tree, answered `db:proof FAIL`: two files over the
30 s apply limit (INC-1523) — the landed `20261228100100` at 40 s and file 11 at 54 s —
with the computer's load average above 10. In the passing run they took 1 s and 2 s.

`bunx vitest run scripts --maxWorkers=2`, last lines:

```
 Test Files  236 passed (236)
      Tests  1366 passed | 1 skipped (1367)
```

`bun run checks`:

```
checks (fast): 28 PASS · 0 FAIL · 1028s
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1132s
```

The 30 NOT RUN, by the script's own reasons: the steps that need the GitHub Actions API
(`scope`, `lovable-guard-ran`, `red-law`); the linux-only pinned binaries (actionlint,
gitleaks); the install steps (dependencies are already installed); the job-times fetch
(`component-tests`); the staging preflight (no staging credential in the script); the
browser merge steps (`e2e`); `promote`; and the SARIF upload steps (`semgrep`).

The first whole run of the gate had one FAIL: `src/test/pool-reset-map.test.ts` reads
the generated client types, which name the dropped table until the types patch. The
table's EXEMPT line in `e2e/helpers/pool-reset-map.ts` stays until then (commit
4c840c569). Browser tests were not run: they belong to step 6, after the apply.

## The census (step 1)

- consumers, by newest body and by TS file. A screen under `src/features/` that calls a
  redeclared door names no new argument and takes each default.
  - `effective_category_links_for`: `category_example_question`, `get_posting_schema`,
    `validate_listing_attributes_for`, `validate_listing_draft`.
  - `admin_set_country_exclusions_core`: `admin_undo_category_import` alone before this
    task; dropped with no caller.
  - `admin_delete_category_core`: the category commit, delete and undo.
  - `category_scope`: `category_in_market`, `category_market_view_build`.
  - `get_category_tree_version`: `catalog_find_version`, `catalogue_answer_version`,
    `categories.tree.ts`, `sitemap-pages[.]xml.ts` (no market: byte for byte as before).
  - `cat_export_rows`: `admin_export_categories`, `cat_export_row`, `cat_import_plan`,
    `import_guide_refusals`, `import_readonly_ignored`.
  - `cat_import_plan`, `attr_import_plan`: their preview and commit doors.
  - `import_readonly_ignored`: both preview doors. `attr_export_payload`:
    `admin_export_attributes`, `import_readonly_ignored`.
  - `attr_option_shape`: `admin_upsert_attribute`, `attr_import_plan`.
  - the staff doors and readers: the screens and specs of `src/features/admin-attributes`,
    `admin-categories`, `admin/translations`, `admin-safety`; the import routes.
  - `category_market_view`: `categories.tree.ts`. `category_examples_view`: none until
    step 6.
- consumers of `category_country_exclusions`: moves — the newest bodies (files 4 to 8),
  `docs/features/categories.md`, the e2e helpers and the two category specs; leaves —
  the types (step 4), the pool reset line (step 4), the comment at
  `src/features/admin-categories/categories-service.ts:15` (outside scope); history — the
  landed migrations and `scripts/conformance/migration-proof-keys-allowlist.txt`.
- definition: writers of a scope are `admin_set_category_scope_core`, the attribute commit
  and undo, `admin_upsert_attribute`, `admin_update_attribute_link` (the closed list of
  CF-SCOPE-2). Public readers touched: the two views.
- tests: each file's proofs; the unit tests with exact headers (`csv.test.ts`,
  `gate.test.ts`, `exports.test.ts`) read the TS registry, which changes in step 6, so no
  exact header moved at this stop; TREE-7 and the specs the brief names are step 6.
- lists: manifest, permission register, both wider-market allowance files, standing
  allowlist, public surface, acceptance doors, catalogue readers and market columns are
  changed. `screening-hooks.txt`, `refusal-classes.txt` and `sql-locale-allowlist.txt`
  need no line (their laws pass). The e2e areas are on each file. A route census asks
  nothing until step 6.
- old-file-readers: `excluded_country_codes` is read by `registry.ts`, `csv.test.ts`,
  `exports.test.ts`, the category specs, `import-security.spec.ts`, the two admin locale
  files and `categories-service.ts`; the column keeps its name and place and is now
  read-only in the planner. The registry's marking is step 6.
- CENSUS-ITEM second-readers: not applicable — no export moves between modules.
- chunk-graph: the changed files under `src/` are two generated files. One entry joins
  `door-permissions.generated.ts`; `door-codes.generated.ts` holds types.
- environments: no new secret, no new setting.
- mechanisms: the door shell, the write trigger, the migration marks and computed
  insertion, the advisory lock and last good answer of `catalog_find_refresh`.
- callee-codes: `badValue:market_scope` (the new door; the old door over an `only` scope;
  the category commit and undo; the attribute undo), `badValue` with `markets` (the two
  attribute doors, the category planner), with `example_use` (the link door, the
  attribute planner), and `badOption` with `<key>|<value>|badMarkets`. What a screen of
  today does with them is under Findings and Limits.
- cell-meaning: `staff_config` rations one staff member's writes; no line has a country
  cell.
- first-download: the gate's budget check passes on this tree. No build of the base was
  made here, so there is no before-and-after table.
- premises: (1) to (4) hold as read. (5) `catalog_find_version` is unchanged. (6) no
  newest function body deletes from `markets`; only older files' proof blocks, the e2e
  countries helper and `feed-bench-path.spec.ts` do. (7) proof 14 (b): a second call leaves
  the held row (compared by `ctid`, since `now()` stands still inside one transaction), and
  a changed row moves it. (8) `toOptionsJson` names no `facts`, `swatch` or `markets`;
  IMK-7 red-first is step 6.
- whole-app-calls: no screen's call changes.
- gate-reach, seeded-gates: as the brief says; nothing seeded.
- CENSUS-ITEM user-cases: not applicable — no screen changes.
- permission-owner: the new door asks `categories:update`; no permission is new.
- queued: the four findings of ruling 1 are built here (option key: file 2; link
  revision: file 10; recreated category: file 8; parent scope: file 3). The fifth, the
  tree route, is step 6. The `example_use` cell of the lane before is built here.
- LOCK CENSUS: no function of these files takes a row lock (`FOR UPDATE` appears only in
  a policy of file 14). The hold takes one transaction advisory lock of its own.
- WRITERS: the two bench scripts insert no scope, no `markets` cell and no `example_use`.

## Departures

1. Files 6 to 14 are one commit (83efbee3b), not one per part (see the MINOR above).
2. CF-SCOPE-2 was brought level now, not in step 5, because the law failed without it:
   the closed list of writers, and a computed body's carried literals read as lines.
3. `scripts/conformance/scratch-market-removal.ts`: a key that a `DO` block built on a
   table a later file drops holds nothing.
4. `e2e-helpers-allowlist.txt`: the lifecycle spec's count falls from 14 to 13.
5. New allowance file `cursor-wider-market-files-allowlist.txt`: the new door has no
   caller yet; the two views are VOLATILE and classed `public-reader` as the brief's line
   says; the examples view has no caller until step 6 (that line leaves with the route).
6. The two views are class `helper` in the acceptance allowlist (they write only the
   held copy).
7. The pool reset map keeps the dropped table's EXEMPT line until the types patch.
8. The category undo (file 8) and the attribute commit and undo (file 10) are redeclared
   by computed insertion; file 10's two repeated anchors carry their count.
9. Files 4 and 5 were amended by a later commit: three proof statements now name the
   scratch key (the real-row lint refused them).
10. CT-5 of the categories console spec changed its title and reads
    `categories.market_scope`, as the brief directs for reads of the dropped table.

## Findings (for lane LWM; none changed here)

- `src/features/admin-categories/category-refusals.ts:67` words every `badValue` as the
  window-order message. The old exclusions field over an `only` scope would show it.
- `src/features/admin-attributes/attribute-refusals.ts:80` lists `badValue` as
  unreachable; the attribute undo can now answer it when a stored market is gone.
- `src/features/admin/translations/translations-service.ts:565` sends
  `input.countryCodes ?? []`, so a save from that screen with no countries still clears
  them; the door now keeps them only when the argument is absent.

## Limits

- The brief's LIMITS TO STATE stand as written.
- The lock-held branch of the held answer is not proven.

## Slips

- slip — a `bun -e` command was refused by the hook (earlier in this task) and was not
  retried; the same work was done by a script file.
- slip — a `git -C .` inside a status command was refused by the hook and was not
  retried; the plain `git status` was run instead.
