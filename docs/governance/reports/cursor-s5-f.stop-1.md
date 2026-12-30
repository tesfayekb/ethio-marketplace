MIGRATION — cursor-s5-f part 1: the last database work of the search (three files)

DONE: parts contracts 1–8 (the package's patch, one commit), steps 0, 1, 2, 3
LEFT: steps 4, 5 and the OWED RUN (after the staging apply and `continue`)
CI: not yet run on this branch. Base (dev), from `ci-evidence:docs/tracking/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `b1c7ba58e1858c345d26e058b027e70b5f38df7c` (short `b1c7ba5`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-29T22:09:14Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52618820842
```

FILES:

```
docs/features/categories.md
docs/features/ci-guards.md
docs/features/compare.md
docs/features/feed-engine.md
docs/features/imports.md
docs/features/routes.md
docs/features/search.md
docs/governance/briefs/cursor-s5-f.md
e2e/find-bar.spec.ts
e2e/find.spec.ts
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
```

Review: READY · 0 BLOCKER · 3 MAJOR · 11 MINOR · on 6754651 · tree 93e8968967e728e2a39ffca6707c79c99d7432c4

## READ BEFORE THE STAGING APPLY

These findings come from reading the code. None was run, and I edited nothing
(STEP 2). C is inside file 1, so mending it after the apply takes another
migration. A and B are in TypeScript and can be mended after the apply.

**MAJOR A — SV-2 and SV-5 will fail on CI.** `e2e/admin-services.spec.ts:107-122`
holds `LISTED_FEATURES`, the fourteen AI features. The patch does not add
`search_words` to it.

- `admin_ai_features` answers every row of `ai_features` but the `e2e-` ones,
  and file 2 inserts `search_words`.
- SV-2 (`:284`) asserts `rows.map((row) => row.feature).sort()` equals that
  list.
- SV-5 (`:690-692`) counts `LISTED_FEATURES.length + 1` options in the day
  picker, which `AI_FEATURE_ORDER` fills with fifteen features now.
- `scripts/e2e-select.ts:245` selects this spec for changes under
  `src/server/ai/`. Both tests existed at the base and the brief names no edit
  of them, so a ruling is needed (THE RED LAW 3).

**MAJOR B — three failures of the nightly job cannot be written to its run.**
`src/server/jobs/search-words.ts:63` returns
`{ outcome: "failed", reason: answer.reason }`.

- `job_runs.reason` takes only `^[a-z][a-z0-9_]{0,47}$`
  (`supabase/migrations/20261029072455_…sql:22`, never altered).
  `job_run_finish` writes the reason as given.
- `unavailable` and `timeout` fit. `unusableAnswer`, `providerError` and
  `providerBlocked` (`src/server/ai/gateway.ts:23-26`) do not.
- `src/server/jobs/job-core.ts:127` then logs `job_run_finish failed` and the
  run stays unfinished. The brief's failure lens says an answer out of shape
  "says so in its run".
- SWJ-3 (`search-words.test.ts:88-98`) checks the returned outcome only, over a
  mock that accepts any reason.
- The words also stay `waiting` with no count of tries, so a batch the provider
  blocks, or one row that fails `searchWordsOk` (a language such as `EN`), is
  sent again every night. The ad translation's queue stops after three tries.
- A fix would map each reason to a lower-case word and assert it in SWJ-3.

**MAJOR C — the cost of a changed letter grows with the square of the names and
words.** `supabase/migrations/20261230100000_…sql:50`, in `search_names_gone`:

```sql
… FROM jsonb_each(p_held) h WHERE NOT public.search_names_held() ? h.key
```

- `search_names_held()` builds one object of every `search_aliases` and
  `category_words` row. It is `SECURITY DEFINER` with its own `search_path`, so
  PostgreSQL does not inline it, and a `STABLE` call in a `WHERE` is evaluated
  for each row.
- Every change or removal of a letter (`:267`, `:296`) pays this. The import
  takes 500 words a part and the page writes a file "in parts of 500 rows"
  (`docs/features/search.md:40`).
- I did not measure it, and I do not know how many words the curator's file
  holds. On a fresh database the proof runs on sixteen.
- A fix would call it once, `(SELECT public.search_names_held()) ? h.key`, or
  look each key up in its table.

## The package and STEP 0

- sha256, proven with `shasum -a 256 -c expected.txt`: brief `edf6c5ec631c026e6ccd784bdbb8399d48848160439f12feb7599787c9654e47` (the
  saved copy too), patch `ef8ebd8e9865db9f735936bbc08259b4796e6d8b65a961a1b0846665aee048eb`.
- `git merge-base --is-ancestor b1c7ba58e origin/dev` passed. `origin/dev` is
  `b1c7ba58e1858c345d26e058b027e70b5f38df7c`, tree `b60ebeb33cff019b665f62c964254295acdd5fef`, the supervisor's.
- `scripts/conformance/briefs-allowlist.txt` holds comment lines only: nothing
  to remove. No pull request was open into dev.
- Commits: `42d2405ed` (task saved), `67546517b` (the patch, by `git apply`, every
  hunk applied: 134 files changed, 2211 insertions(+), 197 deletions(-)).

## STEP 1 — the census

- **consumers:** all *use* the new behaviour, none bypasses it.
  - `find_normalise` ← `find_page` (← `search_page`, `find_bench`),
    `find_count`, `save_search`, `saved_search_read` (← `saved_search_match`).
    `saved_find` keeps `price` whole, so `any` is kept. See G.
  - `get_category_tree_version` ← `src/routes/api/categories.tree.ts:71`,
    `src/routes/sitemap-pages[.]xml.ts:47`, `catalogue_answer_version` and
    `catalog_find_version`. The last two already followed the links; the site
    map is now also built anew when a link changes.
  - `/api/categories/tree` ← `src/features/categories/category-tree.ts` and
    `src/server/first-screen.ts:95`. Both parse by `parseCategoryTree`;
    `firstRailPayload` (`first-screen.ts:148`) carries `compare` along unread.
  - `RateSpec`: see second-readers.
- **definition:** `search_misses` is read by `search_miss_note`,
  `search_miss_claim` and `search_miss_record` alone. Outside the database only
  `e2e/search.spec.ts:60,537,551` touches it.
- **tests** (`rg -n "pmin|categories/tree" src e2e`):
  - `e2e/find.spec.ts:226,228` (FND-3): a price with and without a currency,
    no `pany`; unchanged.
  - `e2e/i18n-coverage.spec.ts:265`, `e2e/posting-routes-catalog.spec.ts:761,780`
    (CMS-1): ids, slugs, names and a 400; unchanged.
  - `e2e/security-headers.spec.ts:146` (CSP-1): headers; unchanged.
  - `e2e/shell.spec.ts:4608` (FRL-6), `src/lib/first-reads.test.ts:44,60`: the
    preload's address; unchanged.
  - `src/features/feed/find-address.test.ts:177`, `find-door.test.ts:16`,
    `find-names.census.test.ts`: the address's grammar; unchanged.
  - `src/features/feed/find-spec.test.ts`, `src/routes/api/feed.test.ts`,
    `src/routes/api/categories.tree.test.ts`: changed by the patch.
  - `src/server/first-screen.test.ts:226,266-307`: which reads are made;
    unchanged.
  - `src/test/failure-crawl.test.ts:174-212`: the path as a sample; unchanged.
- **lists → the test that reads each:** doors manifest →
  `scripts/doors/check-doors.test.ts`; public surface →
  `scripts/public-surface.test.ts`; permission register →
  `scripts/doors/permission-register.test.ts`; catalogue readers →
  `scripts/conformance/catalogue-readers.test.ts`; AI task versions →
  `src/server/ai/gateway.census.test.ts`; features shipped off →
  `scripts/conformance/ai-features-shipped-off.test.ts`; `AI_FEATURES` →
  `src/server/ai/meter.test.ts`, `scripts/conformance/e2e-ai-keys.test.ts`;
  `AI_FEATURE_ORDER` → `src/features/admin-ai/ai-spend-days.test.tsx`;
  scheduled jobs → `scripts/conformance/scheduled-jobs.test.ts`,
  `scripts/conformance/jobs.test.ts`, `src/routes/api/public/jobs.test.ts`,
  `src/features/admin-operations/job-names.census.test.ts`; generated codes and
  `SAVE_SEARCH_REFUSALS` → `scripts/conformance/door-words.test.ts`; client
  types → typecheck. The list the patch misses is MAJOR A.
- **old-file-readers:** `src/features/categories/category-tree.ts:257,354,412`
  (the parser copies the members it knows); `category-tree.test.ts:77,234` and
  `src/server/first-screen.test.ts:87` (samples).
  `src/server/imports/registry.ts:360`, `csv.test.ts:97`, `gate.test.ts:156`
  name the import's column. All unchanged.
- **second-readers:** `RateSpec` is named at
  `src/routes/api/listings/photos.$id.ts:71` and inside `src/server/route.ts`.
  Dials before the parse: `upload/photo.ts:530,537`, `geo/reverse.ts:85`,
  `geo/search.ts:98`, `error-reports.ts:31`, `listings/assist.ts:336,342`,
  `public/unsubscribe.ts:83` (under `src/routes/api/`). `only` stands in
  `search.ts:109-110` alone, after the parse. Typecheck accepts every one.
- **chunk-graph:** not applicable as the brief says, with one correction: the
  patch also changes `feed-find.tsx`, `ai-service.ts`, `job-names.ts` and
  `searches-refusals.ts`. No chunk is added; their growth is below.
- CENSUS-ITEM environments: not applicable — no build option changes.
- **mechanisms:** the MECHANISM line's four files were read before the patch
  was applied.
- **first-download:** built in place before and after the patch. 425 chunk
  names on each side; six differ in raw size:

  | chunk | base raw / gzip | tree raw / gzip | cause |
  | --- | --- | --- | --- |
  | `admin.ai.js` | 27564 / 8045 | 27667 / 8066 | one feature in `ai-service.ts` |
  | `admin.operations.js` | 12336 / 4149 | 12393 / 4158 | one job in `job-names.ts` |
  | `am-admin.js` | 319040 / 65634 | 319506 / 65763 | three Amharic strings |
  | `en-admin.js` | 233957 / 53497 | 234261 / 53590 | three English strings |
  | `feed-find.js` | 16672 / 6316 | 16732 / 6337 | two period names |
  | `find-spec.js` | 3684 / 1642 | 3698 / 1655 | two periods in `FIND_PERIODS` |

  `find-spec.js` is in the first download of `/`, `/c/$slug` and
  `/account_/saved-searches`; `admin.ai.js` and `admin.operations.js` each in
  their own page. The other three are not in the measured static closure of any
  page. 318 more chunks differ only in the hashed names they import, which
  raises a page's gzip by 10 to 195 bytes. Of 88 pages, 55 print
  +0.1 KiB, 11 print +0.2 KiB and 22 print no change. The entry and CSS print
  no change. The budget passed with 0 NEAR; no ceiling moves.
- **premises:**
  - (1) holds: no hit on dev.
  - (2) holds: every pre-check passed in `db:proof`.
  - (3) holds: line 184 reads an amount with no currency in the reference
    currency.
  - (4) holds: the base's `-find-query.ts:42` names four periods.
  - (5) holds: the old bodies audit no lost name, clear by the raw `p_from` and
    skip a failed job.
  - (6) holds: the base's `RateSpec` allowed `only` beside `beforeParse`.
  - (7) holds: `word()` asks for no vowel.
- **callee-codes:** `door_context`: `notSignedIn`, `accountDeactivated`,
  `permissionDenied`, `rateLimited` and `P0009` for step-up; the three staff
  doors turn `P0D01` into `door_refused` and pass `P0009` through.
  `door_refuse`: `P0D01`, or `PGRST` for a reader. `search_norm`: normalised
  text, empty for none; `search_miss_note` keeps a word of 3 to 30 letters.
  `find_scope`: `unknownCategory`, `unknownPlace`; no new or redeclared body
  calls it, and the four callers of `find_normalise` call it first.
- **whole-app-calls:** doors manifest — affected (one new line, one amended).
  Dial census — not affected (no dial changes). Failure crawl — not affected
  (no new browser read). Security lints — affected in that the new objects join
  the catalogue they count; every new function sets `search_path` and the table
  has row security and no browser grant. `db:proof` does not run them; CI does.
- **findings:** none major outside the task. The flake ledger, 23–29 December:
  OFF-1 four lines (INC-1601); HM-2 and HM-3 (`e2e/shell.spec.ts:4260`, `:4287`)
  three each, the race of INC-1118 that `cursor-stage3-x6.stop-1.md` raised.
- **gate-reach:** no gate is new, as the brief says.
- **seeded-gates:** the tests' own address keys, categories, currencies and
  words; no switch or real row changes. See M.
- **user-cases:** the brief says no screen changes. See K.
- **permission-owner:** `search`, of cursor-s5-c; no role is given it.
- **queued:** beside this brief and `roadmap.md:3`, only earlier lanes that
  left this work: INC-2004 (`cursor-s5-c-ruling-1.md`,
  `cursor-s5-c.report.md`, `cursor-s5-d.md`), C5K (`cursor-s5-d.md`,
  `cursor-s5-d.report.md`, `cursor-s5-t.md`), C5W2 (`cursor-s5-e.md`), INC-2028
  (`cursor-s5-e-ruling-1.md`, `cursor-s5-e.stop-2.md`, `cursor-s5-e.report.md`).

## STEP 2 — other findings (MINOR)

- **D** `src/features/admin-search/words-service.ts:51-59` drops `source`, which
  `admin_category_words` answers. Staff see and remove an `ai` word, as contract
  3 says, but cannot tell it from a curator's.
- **E** `search_query` splits the text at every sign before the route counts
  (`src/routes/api/search.ts:92`). `docs/features/search.md:23` says no address
  or e-mail is kept; the letter parts of one (`gmail`, `com`, a street's name)
  are.
- **F** `src/server/jobs/search-words.ts:44-48` reads the categories in one
  unpaged request, and the task takes 1,000 at most (`tasks.ts:1301`). Past
  that, later categories are left out in silence. The catalogue held 169 in
  October.
- **G** A kept search with `any` holds its converted amounts until
  `saved_search_match` reads it again, once a day
  (`20261228100100_…sql:337`), so it can differ from the list after a rate moves.
- **H** File 1 proof (d), `:476,479`, calls the whole-table
  `admin_search_prepare` inside the rollback. cursor-s5-c ruling 1 allowed this
  "for this file alone".
- **I** Comments that disagree with the code: the three headers cite contracts
  "1 to 3", 4 and 5 for 1, 3 and 4; file 1 `:346` says both sums are checked and
  only the old one is; `:366` says proof (e) covers the import's plan, which is
  checked by its text at `:408`; file 3 `:146` names a reader with a market and
  tests none.
- **J** File 1 is 29,526 bytes and holds four concerns, past rule 30's "about
  25 KB, split by concern".
- **K** The find panel now offers six periods (`src/features/feed/find-rows.ts:304`),
  though USER CASES says no screen changes. `feed-find.tsx`, `ai-service.ts`,
  `job-names.ts`, `searches-refusals.ts`, `src/lib/schemas/jobs.ts` and
  `find-rows.test.ts` are in the patch and outside the areas SCOPE names; I read
  them as contract 7's lists and their consequences.
- **L** `scripts/conformance/uncalled-writers.test.ts:73` leaves out the 8
  functions (of 1,050) whose body was computed, both as writers and as callers.
- **M** Older searches in `e2e/search.spec.ts` (`:279`, `:384`, `:521`, `:524`)
  now leave `qqxvwz` in `search_misses` on the test database. Only SRCH-9
  removes its row.
- **N** `e2e/find.spec.ts:5-6,116-120` moves `scratchRate` onto `seedCurrency`,
  which the brief does not name, and leaves the `scratchCountryCode` import
  unused.

## The migration files

The md5s marked *computed* are not compared in their file. A script computed
them from the text; its output matches every md5 the files do compare. For
`cat_import_plan` it replayed the two earlier computed changes, reached the
pre-check's md5, and applied this one.

### 1 — `20261230100000_5e2b9c74-1a6d-4f83-b0e7-93c4d816af25.sql`

- sha256 `d317f2bfb5fc04863cdef4e4177f8f7fc1a4abd9e091b75907b9c50bfd1a24fb`
- Mark `20261230120000`; expects `20261229170200`.
- Creates: `search_names_held`, `search_names_gone`.
- Redeclares: `find_normalise`, `admin_search_fold_set`,
  `admin_search_fold_clear`, `admin_search_prepare`; `cat_import_plan` by
  computed insertion. Widens `categories_capabilities_check`.
- Proofs: (a)–(e).
- md5 of each body:
  - `search_names_held()` `79b3f3f9375705f65cd618358d22c36d` (computed)
  - `search_names_gone(jsonb)` `dc4459bba315c7acca0783ee292985a7` (computed)
  - `find_normalise(uuid,jsonb)` `3c3af5ebedd8488f5997c6b79227e10f`
  - `admin_search_fold_set(text,text,text,text)` `e0957ecb4e685bd08eec42964ce48267`
  - `admin_search_fold_clear(text)` `cefc023a1f927285d31b3decf153a498`
  - `admin_search_prepare(text)` `bb938f8a732feb74b47d024f83796575`
  - `cat_import_plan(jsonb,text)` `4ecaa0af73e9513b4ab51694952b768b` (computed)

apply 5e2b9c74 → expect mark 20261230120000

### 2 — `20261230100100_c8f14d30-7b92-4e6a-a5d1-20e96b3f7c48.sql`

- sha256 `47d27543ba32b706b0a24f36945cb27e424e1745970780f33e69827e4def9e7a`
- Mark `20261230120100`; expects `20261230120000`.
- Creates: table `search_misses` (closed, four deny policies),
  `search_miss_note`, `search_miss_claim`, `search_miss_record`; the feature
  `search_words`, off, 5 cents a day; the job `search-words` at `25 2 * * *`.
  Widens `ai_features_feature_check`.
- Proofs: (a)–(d).
- md5 of each body:
  - `search_miss_note(text[],text)` `faab0213abc1de8603279096130af3fa` (computed)
  - `search_miss_claim(integer)` `0de54449a31cba3a2731396645f3e43f` (computed)
  - `search_miss_record(jsonb)` `2dc116e4591fc73910840f859151d783` (computed)

apply c8f14d30 → expect mark 20261230120100

### 3 — `20261230100200_a47e63b2-0c95-4d18-8f6a-5b1d92e7c340.sql`

- sha256 `19342ae06f4db405d8afa138961f4c395fa2fc727ed751fd6e9e3f933bc95862`
- Mark `20261230120200`; expects `20261230120100`.
- Creates: `category_compares`. Redeclares: `get_category_tree_version`.
- Proofs: (a)–(d).
- md5 of each body:
  - `category_compares()` `d983c2c8f21916783d004fcf993d6074`
  - `get_category_tree_version(text)` `8a3a91660c46dbd7cf79277bb054e21d`

apply a47e63b2 → expect mark 20261230120200

## Checks

pre-stop scan: 8 of 8, 5e2b9c74 c8f14d30 a47e63b2

Guard lines (`bash scripts/check-migrations.sh`):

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

`bun run db:proof --fresh`, both passes; the last line of the run:

```
db:proof PASS (production-shaped) — applied 814/814, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (230 write doors), CLI 2.120.0, cold, 248 s
```

The first pass: `db:proof PASS — applied 814/814, acceptance check OK (230 write doors), CLI 2.120.0, cold, 279 s`.

`bunx vitest run scripts --maxWorkers=2`, on the patched tree:

```
 Test Files  238 passed (238)
      Tests  1373 passed | 1 skipped (1374)
```

`bun run checks`, whole, on `67546517b`:

```
checks (fast): 28 PASS · 0 FAIL · 1292s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1386s
```

The 30 NOT RUN, by reason:

- looks the commit's code tree up in the Actions API's artifacts and uploads its index (DEC-375 a), which exist only in a GitHub run; CF-DOCS-1…10 are its local proof: `scope › Decide whether the lanes run`, `scope › Index the code tree the lanes prove`.
- reads the Lovable branch guard's run of the pull request from the Actions API, which exists only in a GitHub run; CF-GUARDRAN-1… are its local proof: `lovable-guard-ran › Judge the guard's run (INC-1460)`.
- reads the head branch's completed runs of ci.yml from the Actions API, which exists only in a GitHub run; CF-REDLAW-1… are its local proof: `red-law › The judge's own code, from the base (INC-1697)`, `red-law › Count the red pushes (INC-1681)`.
- pinned binary linux/x64 (actionlint_1.7.7_linux_amd64.tar.gz); this machine darwin/arm64: `build-and-check › Workflow lint (actionlint, pinned)`.
- the sandbox's dependencies are already installed; a package change is its own turn: `build-and-check › Install dependencies`, `component-tests › Install dependencies`, `changed-tests › Install dependencies`, `i18n-usage-map › Install dependencies`, `dependency-audit › Install dependencies`, `bundle-budget › Install dependencies`.
- a depth-limited fetch into this clone would mark it shallow; CI reads dev's times: `component-tests › Read dev's job times (CF-JOBTIME-1)`.
- pinned binary linux/x64 (gitleaks_8.24.3_linux_x64.tar.gz); this machine darwin/arm64: `secrets-scan › Secrets scan (gitleaks, pinned)`.
- compares migrations with ethio-staging through the staging credentials, which the script never holds: `e2e-preflight › Cache bun install`, `e2e-preflight › Bun cache hit?`, `e2e-preflight › Install dependencies`, `e2e-preflight › Migration parity preflight (staging)`.
- merges the browser lanes' artifacts from GitHub; the lanes need the temporary backend and browsers: `e2e › Download shard results`, `e2e › Download job log tails`, `e2e › Download error contexts`, `e2e › Verify the downloaded artifacts belong to this attempt`, `e2e › Publish merged E2E report`, `e2e › Verdict`.
- pushes main with the promote token; only CI promotes (DEC-020): `promote › Promote token present (DEC-210)`, `promote › Configure the actions bot`, `promote › Fast-forward guard (ff-only law — never merge/rebase here)`, `promote › Promote dev to main`.
- GitHub's code-scanning upload, only GitHub can receive it: `semgrep › Upload SARIF`.
- answers the GitHub-only upload above: `semgrep › Warn: the SARIF upload failed`.

Also: `bun run typecheck` and `bun run lint` passed; the 47 touched unit
files under `src/` passed (395 tests).

## Limits and departures

- Not run: FND-14, FND-15, SRCH-7, SRCH-9 and the OWED RUN (STEP 4). The staging
  preflight will answer "STAGING BEHIND" until the three marks are applied.
- `db:proof` and the laws started on the staged tree, before its commit; the
  content is the same.
- Scratch, for the operator to remove: `/tmp/ethio-scratch/cursor-s5-f/` (the
  base build's assets, extracted bodies, helper scripts, logs).
- The feature `search_words` ships off, so no word is filed until the operator
  turns it on. Until the next Lovable lane the price boxes ask for a currency
  and every category offers Compare.
