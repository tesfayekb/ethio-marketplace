MIGRATION — cursor-wider-market-core part STEP 2: the catalogue by market, five files

DONE: steps 0, 1, 2 and 3
LEFT: steps 4, 5, 6 and 7 (a new chat, after the ruling)

CI: the base `7a2af4538`, read from `ci-evidence/docs/tracking/ci-status.md`. It is that commit's run;
its browser lanes were skipped, the code tree being proven by run 52237961753.

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `7a2af4538ee7cdb621a60e7a29da89afb64401e6` (short `7a2af45`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T07:27:43Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52245573821
```

FILES: `git diff --name-only 7a2af4538` at `1a647f3`

```
docs/governance/briefs/cursor-wider-market-core.md
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/sql-locale-allowlist.txt
scripts/doors/allowances/cursor-wider-market-core-allowlist.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/public-surface-allowlist.txt
src/features/posting/refusal-text.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261229130000_87c20176-d8ad-40a1-a70d-52c50be48e9c.sql
supabase/migrations/20261229130100_75ff259d-bf7b-4409-8686-4b0fc9cd23e2.sql
supabase/migrations/20261229130200_685fc9da-4c19-4724-ae8b-b244d41628f6.sql
supabase/migrations/20261229130300_fb4ff0f1-2b33-4201-8d1e-a07d6a73dae4.sql
supabase/migrations/20261229130400_8ab7ceaf-4c3c-40bf-b5a1-bef28748ee41.sql
```

Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 1a647f3 · tree ad1ad35c70065c829fa826d2759142a0b3ce20d5

The MINOR is departure 1 below.

## To apply (staging, the operator's; in this order)

```
apply 87c20176 → expect mark 20261229140000
apply 75ff259d → expect mark 20261229140100
apply 685fc9da → expect mark 20261229140200
apply fb4ff0f1 → expect mark 20261229140300
apply 8ab7ceaf → expect mark 20261229140400
```

`685fc9da` DROPs and recreates four browser-callable functions, each with a new argument that has a
default, so a caller that passes no market still resolves. The only red expected until the apply is
the staging preflight.

## The files

| file     | sha256                                                             |
| -------- | ------------------------------------------------------------------ |
| 87c20176 | `31475c1044d10bda118a4c980d8a3a083df55816622ec01373204b8fbd1c1cb5` |
| 75ff259d | `23f399a95728837bedc652deeedd19dcc278ab2366789bead55ff1c0a8e745d5` |
| 685fc9da | `1a5bb7b55e8540f059f2e7d054f2e9fce888ce7a2f0bfc300e0c77076029eaae` |
| fb4ff0f1 | `9fad1755511416b2c19d93af9f3f9c4660db092b814c466b46ef92258c979b7e` |
| 8ab7ceaf | `0473bc57c633befdeb269fe666a7f00b070780c93bf8b5eb7d6808646f522c6f` |

Bodies, as `md5(replace(prosrc, chr(13), ''))`:

- **87c20176** (the scope and its resolver). Columns `market_scope` on `categories`, `attributes` and
  `category_attribute_links`; three triggers.
  - `catalog_scope_ok` f6346cfd5ecb8cf757b5bdd58f067b06
  - `catalog_scope_rank` 2661103ae530517af484941641f474fc
  - `catalog_scope_write` 43d8a9655dfbf5f1faa64b4cec7e8f23
  - `category_scope` d9529e58808f7e953299682afc6b3bb6
  - `category_in_market` bbd1520e18588b8910d3d4ff4f2aa766
  - `category_market_view` 74021d3972d0adbe1d9ba76b18693f87
  - Proof: catalog and grants; each shape; the resolver's cases; the write check on the four homes and
    the price page's question and link; a category's place; the exclusion rows; the view against the
    rule.
- **75ff259d** (the questions by market and the check).
  - `effective_category_links_for` d4f55dc48030661c170d6be082f0c987
  - `validate_listing_attributes_for` f9080e7cd0b03c6c05ab2134121f5480
  - `validate_listing_attributes` d25ad4d1e54c1524590655138b52d05a
  - `validate_listing_draft` 491536378cd106df1bc9c04359c93847 → 0581a331e124ab7869e123e7a86f6e81
  - Proof: grants; old against new with no scope; the sibling's rows and ranks; the check with scopes,
    a posted ad and its kept answers.
- **685fc9da** (the readers take the market).
  - `get_category_tree_version` 09c5085ab4394aedda79b1b64087934b
  - `my_recent_categories` 9337f7ab46284ebfd8aae8b8aecb8259
  - `get_posting_schema` 42539e614efdb0de648c33370a42f4dc
  - `get_attribute_options` fe199c36bf7bfafa36e434c96e96cd14
  - Proof: bodies, headers, grants, old argument lists gone; old against new for no market and each
    scratch market; each reader with scopes.
- **fb4ff0f1** (the line of examples). Column `category_attribute_links.example_use`.
  - `category_example_question` fe7c6a44e92c73ed126f4891b8abd88a
  - `category_examples_view` 60bca40b62b57a35b65618a7c8c1c391
  - Proof: catalog and grants; the question by order, `never`, `lead`; the answers; no line; the
    version.
- **8ab7ceaf** (the imports' undo names the new link columns).
  - `admin_undo_attribute_import` 124eacd05919570e14d89e15a8fdfba6 → 1ae2eb112bf7f751907fc75b05d7c772
  - `admin_undo_category_import` c1ad38c6cdf1cd49af13e83bd05cba45 → a62216f73537d230763dbf46dcc09f98
  - Proof: bodies and grants; an undone attribute import and an undone category delete.

## Proofs run

- `bun run db:proof --fresh`, last line:
  `db:proof PASS (production-shaped) — applied 792/792, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (227 write doors), CLI 2.120.0, cold, 212 s`
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  235 passed (235)` ·
  `Tests  1364 passed | 1 skipped (1365)`
- `bun run typecheck` and `bun run lint`: exit 0.
- `bash scripts/check-migrations.sh`: `Migration guard OK.`, with `Self-marking guard OK`,
  `Born-closed guard OK`, `Real-row proof guard OK` and `Mark guard OK` among its lines.
- `bun run checks` on `1a647f3`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1102s`. NOT RUN, by the
  script's own reasons: the steps that need the GitHub API, staging credentials, the browser lanes or
  the promote token; the linux-only pinned binaries (actionlint, gitleaks); the dependency installs;
  the SARIF upload.
- pre-stop scan: 8 of 8, 87c20176 75ff259d 685fc9da fb4ff0f1 8ab7ceaf
- Browser tests: none ran; this half changes no screen and no route, and STEP 6 writes them.

## Departures

1. `validate_listing_draft`'s inserted code reads the sent places as
   `FROM unnest(p_coverage) … JOIN public.locations`, the form the live body already uses. The first
   form (`FROM public.locations … = ANY (p_coverage)`) was refused by the real-row proof guard, which
   reads the inserted code's string inside the `DO` block as a proof statement; a new file can take no
   allowlist line. The answer is the same.
2. `validate_listing_draft`'s DEC-086 loop (the required exact-model question) also follows the
   market: it skips a question none of the ad's markets asks, and counts only the offered options. E4
   names this rule for the attribute check; the loop is a second place that requires an answer.
3. In `validate_listing_attributes_for`, an answer (and its prior) under a question no market asks no
   longer shows another question through `visible_when`.
4. `my_recent_categories` calls `door_context` as the body's first statement, not in `DECLARE`
   (CF-SQLC-3 refuses the old form once the function is redeclared). Same behaviour.
5. STEP 5's CF-SCOPE-2 must exempt `catalog_scope_write`: it gathers `market_scope` into a list
   before handing each entry to `catalog_scope_ok`, so the read is no direct argument of it.
6. A new allowance file, `scripts/doors/allowances/cursor-wider-market-core-allowlist.txt`: 11
   `callee-code-missing … badValue` lines (admin doors that write a scoped table and name neither
   `market_scope` nor `options`) and 2 `grant-without-caller` lines for the two views, which STEP 6
   removes with their routes.
7. The `sql-locale-allowlist.txt` line of the plate pattern moved with the body to
   `validate_listing_attributes_for`.
8. The file stamps are ahead of the UTC clock, following dev's newest (`20261229100200`).
9. The five files and their lists are one commit: apart, the manifest and allowlist guards fail.

## Findings (for lane CWM2; nothing stores a scope until then)

- `attr_option_shape` refuses an option key it does not know, `markets` among them
  (`supabase/migrations/20261004212627_e44f20e5-6ff8-46c6-bd2f-75bb6075dee1.sql:200`): the admin
  attribute doors and imports that validate options need the key.
- `admin_commit_attribute_import`'s link revision lists its columns
  (`supabase/migrations/20261222150200_078759d5-b2db-4388-8307-ae75c4784f54.sql:102`), without
  `market_scope` and `example_use`: a link the import unlinks and the undo puts back takes neither.
- `admin_undo_category_import` recreates a deleted category without `market_scope` (the live body,
  redeclared last by `supabase/migrations/20261222205000_5b0c7f2e-9a41-4d8e-b3f6-2c1d8a7e4f90.sql`
  and now by `8ab7ceaf`): its links get their cells back, the category's own scope does not.
- Nothing holds a child question's scope (`depends_on`) inside its parent's. A required child offered
  where its parent is not asked would be refused there with an answer (`dependentMissing`) and without
  one (`required`), so no ad of that category could be posted in that market.

## The census (STEP 1)

**consumers** — `rg -n "get_posting_schema|get_attribute_options|my_recent_categories|get_category_tree_version" src e2e scripts`
(70 lines). The calls; each passes no market after this task:

```
src/routes/sitemap-pages[.]xml.ts:47        rpc("get_category_tree_version")
src/routes/api/categories.tree.ts:51        rpc("get_category_tree_version")        (STEP 6 adds the market)
src/routes/api/attributes.$id.options.ts:41 rpc("get_attribute_options")            (STEP 6 adds the market)
src/features/posting/posting-service.ts:697 rpc("my_recent_categories")
src/features/posting/posting-service.ts:956 rpc("get_posting_schema")
e2e/posting-routes-catalog.spec.ts:683,695,706  my_recent_categories
e2e/admin-attributes-links.spec.ts:975      rpc("get_posting_schema")
```

The other lines are comments, generated types and codes, the mocks of
`src/routes/api/attributes.options.test.ts`, the wait at `e2e/post-wizard-recent.spec.ts:138` and
the manifest and allowlist lines. One SQL caller: `catalog_find_version` calls
`get_category_tree_version()`, which the default resolves. `src/server/first-screen.ts` asks the tree
route in process, and `src/features/posting/attribute-options.ts` calls the options route with no
query.

**definition** — the functions whose newest literal body, with each later computed block's strings,
names one of the six tables, on the final tree, with their class for STEP 5. `catalog_find` and
`find_filters` are the two `market` lines that go on the allowlist; `catalog_search` names none of the
six tables.

135 functions

- **market** (12): catalog_find, category_example_question, category_examples_view, category_in_market, category_market_view, effective_category_links_for, find_filters, get_attribute_options, get_posting_schema, my_recent_categories, validate_listing_attributes_for, validate_listing_draft
- **ad** (23): ad_translation_source, admin_seller_profile, deal_keys, edit_my_listing, effective_category_links, entity_source_value, feed_page, level_perks_for, listing_cards, listing_facets_expected, my_listing, my_listings, my_saved_listings, my_seller_profile, price_basis_conflict, price_basis_in_force, price_basis_keys, price_unit_labels, product_price_for, public_listing_json, seller_role_links, set_usual_role, transition_listing_core
- **staff** (73): admin_accept_category_image, admin_add_category_pointer_core, admin_attribute_option_coverage, admin_category_words_set, admin_commit_attribute_import, admin_commit_category_import, admin_commit_location_import, admin_create_category_core, admin_delete_attribute, admin_delete_category_core, admin_edit_package_price, admin_entity_translation_stats, admin_export_categories, admin_get_category_images, admin_link_attribute, admin_list_attribute_categories, admin_list_attributes, admin_list_categories, admin_list_category_attribute_links, admin_list_category_pointers, admin_list_countries, admin_list_effective_category_links, admin_list_entity_translations, admin_list_listings, admin_listing_detail, admin_merge_attributes, admin_move_category_pointer_core, admin_reactivate_category_core, admin_remove_category_pointer_core, admin_reorder_categories_core, admin_retire_category_core, admin_save_level_override, admin_save_package_price, admin_screening_queue, admin_set_attribute_link_order, admin_set_card_attributes, admin_set_category_images, admin_set_category_window_core, admin_set_country_exclusions_core, admin_set_country_root_order, admin_set_fact_attributes, admin_set_primary_pointer, admin_site_channel_set, admin_undo_attribute_import, admin_undo_category_import, admin_undo_location_import, admin_unlink_attribute, admin_update_attribute_link, admin_update_category_core, admin_upsert_attribute, attr_allowed_check, attr_cats_expand, attr_cell_check, attr_dep_cycle, attr_export_payload, attr_import_holders, attr_import_plan, attr_inherited_ranks, attr_link_cells_refusal, attr_link_origin, attr_link_path, attr_option_values, attr_postplan_cats, attribute_holders, cat_export_row, cat_export_rows, cat_import_plan, cat_import_undo_order, catalog_order_violations, category_slug_candidate, country_export_row, loc_import_plan, merge_attributes_impl
- **internal** (27): assert_parent_not_catchall, cat_descendants, cat_pointer_default_home, cat_pointer_promote_home, cat_primary_parent, cat_primary_pointer, catalog_find_path, catalog_find_refresh, catalog_find_version, catalog_order_guard, catalog_scope_write, category_pointer_no_cycle, category_scope, feed_keys, feed_reindex_enqueue_categories, find_links, find_normalise, find_scope, find_takes_periods, get_attribute_options_version, get_category_tree_version, name_brand_folds, name_folds_rebuild, search_category_of, security_lints, site_channel_scope_gone, suggest_seller_aliases

**tests** — after this task:

- `get_posting_schema`: the proof of 685fc9da; `e2e/admin-attributes-links.spec.ts:975` (no market,
  today's answer); `posting-service.test.ts:422` (a mocked refusal).
- `get_attribute_options`: the proof of 685fc9da; `attributes.options.test.ts` (the door mocked).
- `my_recent_categories`: the proof of 685fc9da; `e2e/posting-routes-catalog.spec.ts`;
  `e2e/post-wizard-recent.spec.ts`.
- `get_category_tree_version`: the proof of 685fc9da.
- `validate_listing_draft`, `validate_listing_attributes`: the proof of 75ff259d.
- the two undo doors: the proof of 8ab7ceaf.
- `rg -n "option_count|allow_other|scope_rank" e2e src`: `src/features/posting/schema-shape.ts:41-42`
  alone.

**lists** — changed: `manifest.txt` (the six lines; the four old keys left),
`public-surface-allowlist.txt` (two new lines), `acceptance-doors-allowlist.txt` and
`screening-hooks.txt` (two keys each), `standing-allowlist.txt` (one key), `refusal-classes.txt` (one
line), `door-codes.generated.ts`, `sql-locale-allowlist.txt` (departure 7), the new allowance file
(departure 6). Read and unchanged: `door-words-allowlist.txt`, `door-rows-allowlist.txt`,
`failure-crawl-allowlist.txt`, `security-lints-baseline.json`, `market-columns.txt`. The
`e2e-areas` headers pass `scripts/e2e-select.test.ts`. The route file's lists are STEP 6's.

**old-file-readers** — `get_posting_schema`'s keys are read by `schema-shape.ts`; no key is removed or
renamed, and `markets` is never served.

CENSUS-ITEM second-readers: not applicable — no export moves between modules.

**chunk-graph** — the two source changes are types only (`refusal-text.ts` gains a key inside the
`satisfies DoorFamily<…>` type; `door-codes.generated.ts` is types): no chunk gains code.

CENSUS-ITEM environments: not applicable — no new secret and no new setting.

**mechanisms** — `door_context`, `door_refuse`, `door_refused`, `effective_category_links`,
`market_row_check` (the precedent of the write check), the migration reader; the route kit is STEP 6's.

**callee-codes** — `door_context`'s codes are as the manifest held them; `categoryNotInMarket` is the
one new code, counted by `door_refused` like `categoryNotPostable`. The write check's `badValue` can
reach a door that writes a scoped table: the 11 doors of departure 6 cannot raise it,
`check-doors` passes for the others, `admin_set_country_exclusions` writes no triggered table, and no
revision holds a scope, so neither undo can meet it.

**cell-meaning** — `schema_read` and `options_read` ration as today; no staff line, so no country cell.

**first-download** — no page grows (chunk-graph). On the final tree `scripts/check-bundle-size.mjs`
answers `Bundle budget OK.`, 0 NEAR, `/post` 427.4 / 428 KiB and `/post_/$listingId` 427.4 / 428 KiB.
No separate build of the base was made; no ceiling moved.

**premises** — (1) confirmed: the four callers pass the ad's id last, `admin_edit_listing_core` passes
no places. (2), (3) confirmed. (4) confirmed; `buildTree` finds the catch-all by the slug prefix
`other-`, not `is_catchall`. (5) confirmed (`update_categories_updated_at`). (6) confirmed: nine
functions (`admin_commit_location_import`, `admin_delete_category_core`, `admin_list_categories`,
`admin_list_countries`, `admin_set_country_exclusions_core`, `admin_set_country_root_order`,
`admin_undo_location_import`, `cat_export_rows`, `country_export_row`). (7) corrected: an Other answer
is stored as `{"value":"other","text":…}`; `attr_answer_tokens` covers it, and nothing a person sees
changes. (8) confirmed.

**whole-app-calls** — no screen's call changes and each redeclared reader keeps its name; no new
failure path until STEP 6.

**findings** — above.

**gate-reach** — each proof makes its own scratch markets, categories, questions and rows inside a
rolled-back block; the browser tests are STEP 6's.

**seeded-gates** — no dial, switch or setting is added; no real category's, link's or option's scope is
written.

CENSUS-ITEM user-cases: not applicable — no screen changes.

CENSUS-ITEM permission-owner: not applicable — no new table and no new permission.

**queued** — `rg -n "wider-market|market_scope|country_root_order" docs/governance/briefs docs/governance/reports roadmap.md`:
outside this task's own files, the hits are earlier briefs and reports (bundle, f1-doors, foundations,
cursor-s5-b and -c, cursor-stage2-b4, cursor-bundle-c2b) and `roadmap.md:3`, this lane's line. The
per-market `catalog_find` is plan line W7.
