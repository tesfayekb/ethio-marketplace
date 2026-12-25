MIGRATION — cursor-s5-b part 1: the search's three database files (STEP 3)

DONE: steps 0, 1, 2, 3 (patch 1 applied unchanged; census; reading; db:proof)
LEFT: steps 4 (types patch, patch 2), 5 (SRCH, SDN by id), the owed spec run, 6 (Feed bench), 7
CI: dev at the Base. `ci-evidence` root `ci-status.md`, first six lines, names `b24a991`, not `f374e4bb7` (STALE for the Base):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `b24a991444cd5b53750b6ca5be403180a2bdc595` (short `b24a991`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-25T10:55:50Z
```

`gh run list` for `f374e4bb757b6afb06abd8891d6df359aa3de576`: CI run 51810561049 completed, success.
This branch: not yet run.

FILES: `git diff --name-only f374e4bb7` before this report

```
.github/workflows/local-backend-proof.yml
docs/governance/briefs/cursor-s5-b.md
roadmap.md
scripts/ci/local-backend-db.sh
scripts/conformance/find-readers.test.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/schema-template-allowlist.txt
scripts/conformance/shared-value-tables.txt
scripts/db-proof.sh
scripts/doors/permission-register.txt
scripts/search-quality/catalogue.json
scripts/search-quality/corpus.jsonl
scripts/search-quality/judge.ts
scripts/search-quality/run.test.ts
scripts/search-quality/run.ts
scripts/search-quality/set.jsonl
src/features/admin-operations/job-names.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
supabase/migrations/20261226100000_5e2c7a90-1f43-4b68-9d27-a4c1e80b3f51.sql
supabase/migrations/20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql
supabase/migrations/20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql
```

Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on be3ed6c · tree 7366049d4cfbb6af41c13f3e94b5752c4ad1c289

MINOR: (1) `supabase/migrations/20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql:107` selects `own`, which nothing reads. (2) The three files are 39537, 30405 and 59730 bytes, over rule 30's "about 25 KB"; they are split by concern already and left as sent. (3) `scripts/db-proof.sh:400` prints the search-quality lines only on a miss.

## The files

| File | sha256 | Mark |
| --- | --- | --- |
| `20261226100000_5e2c7a90-1f43-4b68-9d27-a4c1e80b3f51.sql` | `96c1fbd49f810a428ebaa01874b06ef9fd20f53ac6015a376b81c5796e208edf` | 20261226120000 |
| `20261226100100_b81d4f36-7c0a-4e59-8a12-6f3d92c7e045.sql` | `6dcaeec39aa0421ca913ca7d4fc346a661436fa376a417cb24cfa1f59e7239bb` | 20261226120100 |
| `20261226100200_94a6e3d7-2b58-4c1f-b0e9-17d5c8f2a63e.sql` | `e0585e330455cdafa2d5b7f6e784d31d7ba2779289ad5fb2ba88f665526f36a5` | 20261226120200 |

apply 5e2c7a90 → expect mark 20261226120000; apply b81d4f36 → expect mark 20261226120100; apply 94a6e3d7 → expect mark 20261226120200

Objects:
- File 1: tables `search_folds`, `search_fold_map`, `search_roman`, `search_affixes`, `search_settings`, `search_aliases`, `catalog_find_marks` (born closed); functions `search_rules_changed`, `search_norm`, `search_stem`, `search_roman_of`, `search_roman_key`; three statement triggers; `catalog_find_norm`, `catalog_find_version`, `catalog_find`, `catalog_find_refresh` redeclared. Proof (a) to (e).
- File 2: tables `listing_search`, `search_terms`; `search_vector`, `listing_search_expected`, `listing_search_refresh`, `search_terms_rebuild`, `listing_search_on_edit`, `listing_search_on_translation`, `find_search_off`; two triggers; the job `search-terms`; `listing_find_refresh`, `find_facets_off`, `feed_find_repair` redeclared; the old `search_tsv` trigger, function and index dropped; every shown ad's record written. Proof (a) to (f).
- File 3: `search_query`, `find_filter_set`, `search_ids`, `search_page`; `find_passing`, `find_ids`, `find_normalise`, `find_page` redeclared. Proof (a) to (g).

md5 of `replace(prosrc, chr(13), '')`, copied from each file's proof block (the proof raises on a difference, and db:proof applied all three):

```
public.search_norm(text) 2ccf04b623557c02ae3af968a41404f4
public.search_stem(text) ad57d8ce1230868c1c6c70e571170045
public.search_roman_of(text) a0530e12914d3c20d0cf60053677d3a2
public.search_roman_key(text) 7f00a3ce852c8d2ab3488b8faa34e357
public.search_rules_changed() 87c0dea8661a53abb0f94b6fd382c180
public.catalog_find_norm(text) 0ab3b482f4f6b64cda72bc965fe115d7
public.catalog_find_version() b78ad56eaf312854cc3d720374d162a5
public.catalog_find(text,text,integer) 48b901be02bdc9e42eb799cb06dbd16b
public.catalog_find_refresh(boolean) d9a9a65aa660a7a8b9725d188223147c
public.search_vector(text,text) 495afec1103218f7b1bdbcf2537b8959
public.listing_search_expected(uuid) 411dea6176bdf54d5764318a8c133542
public.listing_search_refresh(uuid) 4da7582379429d62f2bdf8d042bf39fc
public.search_terms_rebuild(text[]) fcf9ce940f969c3cce3498a577b8dd2a
public.listing_search_on_edit() 80bc0a9d22d4d140fff5258a7876b5b1
public.listing_search_on_translation() c96280bfa5843bd1a36a168438d8e5d9
public.find_search_off(uuid[]) 7a29ad38205df0d55cd7ae65087305ce
public.listing_find_refresh(uuid) c50bd5c99357291be259fcfec9a89095
public.find_facets_off(uuid[]) 02956f9fc3dad6bfe9c08d5919869db7
public.feed_find_repair(uuid[]) 8c3346467da8a3469b613372e0d751e9
public.search_query(text) 92527cf8ba3cca4a99ce4bb57b75e61b
public.find_filter_set(jsonb,integer) 6745d116e74f82af64e1db8cbb3e1e77
public.find_passing(uuid[],jsonb) f60df8b1b5a58140a8f7396259cb8405
public.find_ids(uuid,uuid,uuid,jsonb,text,jsonb,integer) 3e673072730ecdc3be941991de333670
public.find_normalise(uuid,jsonb) f4aac940ab4c4215fcfae483adce2426
public.find_page(uuid,uuid,jsonb,jsonb,integer) ff6d7eeb8e986e7f04010d5526c077fa
public.search_ids(uuid,uuid,uuid,jsonb,jsonb,integer) a33c79f889dfb30be223bc53c558ff49
public.search_page(text,uuid,uuid,jsonb,jsonb,integer) c233ef46547876e616829705c59de8f6
```

## Proofs and checks on this tree

`bun run db:proof --fresh`, both passes; its last lines:

```
db:proof PASS — applied 754/754, acceptance check OK (200 write doors), CLI 2.120.0, cold, 186 s
db:proof PASS (production-shaped) — applied 754/754, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (200 write doors), CLI 2.120.0, cold, 183 s
```

The search's quality: **the lines are not pasted here.** db:proof runs `search_quality_check` before it prints PASS and fails below a mark, so both passes held the marks; the counts are written to a log under `~/.cache/ethio-db-proof/`, which rule 50 forbids opening. CI's smoke lane prints them on this push.

`bash scripts/check-migrations.sh` ends `Migration guard OK.` (exit 0).

pre-stop scan: 8 of 8, 5e2c7a90, b81d4f36, 94a6e3d7

`bunx vitest run scripts --maxWorkers=2`, on the code tree this stop sends:

```
 Test Files  226 passed (226)
      Tests  1327 passed | 1 skipped (1328)
```

`bun run typecheck` exit 0; `bun run lint` exit 0; `bun run i18n:usage` changed no file.

`bun run checks`: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1025s`. NOT RUN, by job: `scope` (2 steps), `lovable-guard-ran`, `red-law` (2), `promote` (4), `e2e` (6) and the Semgrep SARIF upload (2) need GitHub; `e2e-preflight` (4) needs staging credentials; actionlint and gitleaks are linux/x64 binaries on this darwin/arm64; the install steps are skipped because dependencies are installed. With gitleaks not run, I read the staged diff and searched the data files for secret-shaped text, e-mails and long digit runs: none.

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-b.md --root .`:

```
[check-go] no finding
```

Brief sha256 `278216ae4297cefb822fed923fd17e79a29b3d52d552b31f36b62a37af579a6d`. Patches and task checked with `shasum -a 256 -c expected.txt`: all OK. `origin/dev^{tree}` at STEP 0 was `e80b878ff5cff03b0d7de4b04848d47e9c57544d`, the supervisor's tree.

## Census (STEP 1)

- consumers: `listing_find_refresh` and its callers (`feed_find_repair`, `feed_index_check_sweep`, `feed_index_on_listing_insert`, `feed_index_on_listing_update`, `feed_index_on_place_delete`, `feed_index_on_place_insert`, `feed_index_on_place_update`, `feed_reindex_sweep`, `find_refresh_run`, `listing_facets_on_edit`): uses. `find_page`, `find_count`: use (`find_normalise`; `find_count` counts through `find_last_step` and `find_ids`). `catalog_find`, `catalog_find_refresh`: use (`catalog_find_norm` → `search_norm`). `listings.search_tsv` with its trigger: no reader, writer gone. `name_folds`: bypasses, on purpose.
- definition: readers of `listing_search` are `find_filter_set`, `find_passing`, `find_search_off`, `listing_search_refresh`, `search_ids`, `search_query`, `search_terms_rebuild`, which is FRD-5's member list. The one normaliser of a typed search word is `search_norm` (`catalog_find_norm`, `search_vector`, `search_query`, `search_terms_rebuild` call it; `search_roman_key` keys a Latin reading). Other folding functions serve other concerns: `name_fold`, `name_fold_am` (`20261004011235_…:535`, `:545`) and `name_unaccent` (`20261018142444_…:172`) for imitated names; `import_norm_text` (`20261119150900_…:89`) for import matching; `admin_set_screening_word` (`20261208140300_…:58`), `case_text` (`20261223230400_…:284`), `conversation_report` (`20261223231000_…:1380`), `translation_term_put_core` (`20261205090000_…:146`) for input checks.
- tests: `e2e/posting-routes.spec.ts` PR-9 reads `/api/catalog/find` (slug, Amharic path, size, 429, 400): same shape from the redeclared `catalog_find`. PR-19 reads `catalog_find_index.catalog_version`: still written; the version now also names the rules' version. `e2e/post-wizard-finder.spec.ts` reads real finder answers (`:58`) and stubs (`:131`, `:157`): same shape. `e2e/find.spec.ts`, `e2e/feed-route.spec.ts` read `/api/feed` and the count: same keys; a find cursor carries `l`. `feed.test.ts`, `feed.readers.test.ts`, `catalog.find.test.ts`, `src/server/catalog-find.test.ts` mock the doors: unchanged. `e2e/helpers/posting.ts:174` calls `catalog_find_rebuild`. No test reads `listings.search_tsv`.
- lists: `permission-register.txt` (9 lines; `permission-register.test.ts`), `shared-value-tables.txt` (3; `lanes.test.ts`), `schema-template-allowlist.txt` (2; `schema-template.test.ts`), `scripts/e2e-select.ts` (patch 2; `e2e-select.test.ts`), the job list in `scheduled-jobs.test.ts`; in `find-readers.test.ts` the facet readers' `find_ids` becomes `find_filter_set`.
- old-file-readers: `/api/feed` and `/api/feed/count` are read by `src/features/feed/` (`feed-page.ts`, `use-feed.ts`, `find-reads.ts`), `src/server/first-screen.ts` and the ad page's similar list; shapes unchanged; none decodes the cursor.
- second-readers: not applicable — `pageOf` and `pageAnswer` are new names.
- chunk-graph: not applicable as the brief has it. To be exact: patch 1 adds one line to `job-names.ts` and one key to the admin layer, and patch 2 adds a dial to `src/lib/dials.ts`, which `src/features/posting/types.ts` imports.
- environments: server and database only.
- mechanisms: `find_normalise`, `find_ids` and the nine other redeclared functions were compared body by body with their newest text at the Base; every difference is one the brief names. (Read after patch 1 was applied to the tree, before this stop.)
- first-download: `bun run checks` passed the budget on this tree; `/settings` is in the NEAR band at 299.6 / 300 KiB, grew +0.0. The chunk-by-chunk list follows on the final tree.
- premises: (1) `git grep -E "searchAddress|search-terms" f374e4bb7 -- src scripts`: nothing. (2) db:proof PASS, every pre-check held. (3) `search_tsv` in `src`, `e2e`, `scripts`: the client types only; in SQL the trigger, the index and five doors that subtract the column (`admin_edit_listing_core`, `admin_listing_detail`, `copy_my_listing`, `edit_my_listing`, `submit_listing`). (4) SQT-3 and SQT-4 fail planted answers below the marks; control: db:proof's runner passed.
- callee-codes: `door_context('public')` returns with no gate for the service client. `door_refuse` raises the code it is given. `search_page` raises `badQuery`, `badCursor`. `find_page` raises `badSize`, `badCursor`, and passes on `find_normalise`'s (`badFind`, `unknownFilter`, `badFilterValue`, `tooManyFilters`, `unknownCurrency`, `noRate`) and `find_scope`'s (`unknownCategory`, `unknownPlace`). `search_query` refuses nothing. `json_integer`, `json_numeric`, `json_uuid` failures inside `find_page` become `badCursor`. The route maps each through `findRefusal` (patch 2 adds `badQuery`); anything else is `readFailure`.
- whole-app-calls: security lints — affected (new tables closed with deny policies, new functions with `search_path`, no browser grant; the migration guards are OK). Doors manifest — not affected (no browser-callable function). Jobs census — affected, green. Route censuses — affected by patch 2. Failure crawl — not affected (`/api/search` is no page route).
- findings: see below.
- gate-reach: GATE REACH: SDN-2's limit is opened by its own address's counter row.
- seeded-gates: SEEDED GATES: the dial `searchAddress`, 240 an hour, reached by SDN-2 through its own counter alone.
- user-cases: SRCH-1 to SRCH-6, SDN-1 to SDN-3, SRQ-1 to SRQ-5; no screen changes.
- permission-owner: not applicable — no staff door and no permission row.
- queued: `rg -n "C5B|cursor-s5-b" roadmap.md docs/governance/briefs docs/governance/reports`: this brief and roadmap line 3; INC-1915 and INC-1917 (`cursor-s5-a` report `:451`, rulings 4, 6, 7); INC-1910 and INC-1911; `catalog_find` (`cursor-s5-c2` report `:458`); the rates job's line (`cursor-s5-a.md:27`), which this brief leaves to lane C5C.

## Contracts read (STEP 2)

The three files, the runner, the judge and the lists do what contracts 1, 2, 3, 5 and 8 say (e2e-select's part is in patch 2). Nothing was edited.

## Departures so far

- The branch is `cursor/s5-b`, as STEP 0 names it (rule 00 would name it `cursor/cursor-s5-b`).
- The search-quality lines of STEP 3 are absent (above).

## Findings

- For lane L5B: when `search_page` answers `relaxed`, `/api/feed/count` asked with the original words counts 0; the screen should count with `usedQuery`.
- `admin-categories-console.spec.ts` CT-8 has three flake-ledger lines since 20 December; the incident I found for it (`docs/tracking/incidental-findings.md:3046`, INC-384) is older and marked fixed.
- `/settings` is 0.4 KiB under its ceiling at the Base.

## Waiting for

`continue` with the types patch, after the three files are applied on ethio-staging. Until then the staging preflight reads STAGING BEHIND.
