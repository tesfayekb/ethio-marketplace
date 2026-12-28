MIGRATION — cursor-s5-e part 1: a search understands everyday words and places (three files)

DONE: parts contracts 1–6 (the package's patch, one commit), steps 0, 1, 2, 3
LEFT: steps 4, 5 and the OWED RUN (after the staging apply and `continue`)
CI: not yet run on this branch. Base (dev), from `ci-evidence:docs/tracking/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `468766b88fd57462f830d1447711961fb5ed5d1c` (short `468766b`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T23:15:49Z
```

FILES:

```
docs/features/catalog-finder.md
docs/features/search.md
docs/governance/briefs/cursor-s5-e.md
e2e/search-rules.spec.ts
e2e/search.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/find-readers.test.ts
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/lib/door-codes.generated.ts
src/routes/api/catalog.find.test.ts
src/routes/api/catalog.find.ts
src/routes/api/search.test.ts
src/routes/api/search.ts
src/server/catalog-find.server.ts
src/server/catalog-find.test.ts
src/server/route.test.ts
src/server/route.ts
supabase/migrations/20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql
supabase/migrations/20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql
supabase/migrations/20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql
```

Review: READY · 0 BLOCKER · 2 MAJOR · 5 MINOR · on 8020702 · tree b67587f81abf6d69e3bd8f3ffc10545ca37320fd

## READ BEFORE THE STAGING APPLY

Both findings are in file 2 (`b94e7a13`). They were found by reading the code.
Neither was run: the only database command allowed here is `db:proof`, and no
proof or test sends these queries. I did not edit the files (STEP 2). My advice
is not to apply file 2 as it stands.

**MAJOR A — a search with no usable word raises an error.**
`supabase/migrations/20261229100100_…sql:179-180`, in `search_query`:

```sql
FOR n IN REVERSE least(cardinality(v_words), 4) .. 2 LOOP
  FOR i IN 1 .. cardinality(v_words) - n + 1 LOOP
```

- `v_words` is NULL when no word has 2 characters or is a lone digit: `a`,
  `!!!`, `a a`, `-`, one Ethiopic letter.
- `LEAST` ignores NULL, so the outer loop starts at 4. The inner bound is then
  NULL, and PL/pgSQL raises "upper bound of FOR loop cannot be null".
- The body this replaces read `coalesce(v_words, '{}')` and answered.
- Reach: `GET /api/search` accepts `q` of 1 character or more, so `?q=a` would
  answer a server error. `find_normalise` (the feed's count and list with `q`)
  accepts the same. `saved_search_read` catches `P0D01` only.
- A fix would be `least(coalesce(cardinality(v_words), 0), 4)`, with a proof
  row for a query with no usable word.

**MAJOR B — an everyday word of a category with no ad can empty a two-word
search.** Same file, lines 212-222.

- When no ad writes the word and its category has no ad, the word gets kind
  `category` with `n = 0`, not `none`.
- `search_page` (`20261226100200_…sql:711-726`, unchanged) drops only words of
  kind `none` for a two-word query. Dropping each word in turn needs three.
- So "that word + another word" answers an empty page. Before, the word was
  `none`, was dropped, and the other word answered.
- The brief's failure-mode lens says the search goes on without such a word.
- Such a word also skips the spelling correction.

## The package and STEP 0

- sha256, proven with `shasum -a 256`: brief
  `8f591c1aa38c04e645ffdc5a20de4829e8abba12814974b2e435909d79b7586a` (the saved
  copy too), patch
  `40561e5cea9c9c19aed4aed17bd2bfdba387e2d859945cbd9b0aa0051c9af329`.
- `git merge-base --is-ancestor 468766b88 origin/dev` passed. `origin/dev` is
  `468766b88fd57462f830d1447711961fb5ed5d1c`, tree
  `b50319b6caf82f9fd3cf8ffe2e6e0fb515d273b0`, the supervisor's.
- `scripts/conformance/briefs-allowlist.txt` holds comment lines only: nothing
  to remove.
- Commits: `6adbf48ba` (task saved), `80207020e` (the patch, by `git apply`,
  every hunk applied).

## STEP 1 — the census

- **consumers:** all *use* the new behaviour, none bypasses it.
  `search_query` ← `find_normalise`, `search_page`, `saved_search_read`
  (`category` counts as an open word there). `catalog_find` ← `catalog_search`
  alone. `catalog_search` ← `src/server/catalog-find.server.ts` alone.
  `consume_catalog_find_rate` ← `catalog_search` alone.
  `listing_search_expected` ← `listing_search_refresh` alone.
- **definition:** `category_words` is read by `catalog_find_refresh`,
  `catalog_find_version`, `search_category_of`, `search_rules_changed` and the
  three doors.
- **tests** (`rg -n "api/search|catalog/find|catalogSearch" src e2e scripts`):
  - `src/routes/api/search.test.ts`, `src/routes/api/catalog.find.test.ts`,
    `src/server/catalog-find.test.ts`: changed by the patch.
  - `e2e/search.spec.ts`: the search route and the finder; SRCH-7, SRCH-8 new.
  - `e2e/post-wizard-finder.spec.ts:58,94,131,157`: stubs or watches the
    finder; sends no `market` or `for`; unchanged.
  - `e2e/fixtures.ts:137-151`: stubs the finder with 429; unchanged.
  - `e2e/posting-routes.spec.ts:51,~650-686`: `q=a` answers 400 and the limit
    429, both on the finder; unchanged.
  - `e2e/helpers/failure-crawl-judge.ts:72`, `src/test/failure-crawl.test.ts:70`,
    `scripts/e2e-select.ts:417`,
    `scripts/conformance/address-requests.test.ts:20,45-62`,
    `src/components/shell/search-matches.test.tsx:129`,
    `src/features/feed/use-feed.test.ts:273,351`,
    `src/features/feed/feed-page.test.ts:288`,
    `src/features/permissions/use-may-call.test.ts:52,61`: read paths or names
    that keep their form; unchanged.
- **lists → the test that reads each:** doors manifest and standing allowlist →
  `scripts/doors/check-doors.test.ts`; permission register →
  `scripts/doors/permission-register.test.ts`; public surface →
  `scripts/public-surface.test.ts`; acceptance allowlist →
  `scripts/check-acceptance-doors.ts` (also run live by `db:proof`); generated
  permissions → `scripts/conformance/door-permissions.test.ts`; generated codes
  → `scripts/conformance/door-words.ts` and `messages-codes.ts`; find readers →
  `scripts/conformance/find-readers.test.ts`; client types → typecheck.
- **old-file-readers:** `src/routes/api/search.ts` (the enum gains `category`);
  `src/routes/api/search.test.ts:66`; `e2e/search.spec.ts:405,515,524`;
  `feed-page.ts` `readingOf` reads `corrected`, `usedQuery`, `relaxed` and no
  word's kind; SQL `search_page` tests `<> 'none'` (see MAJOR B);
  `saved_search_read` tests `<> 'exact'`, so `category` is open.
- **second-readers:** `RateSpec`: `src/server/route.ts`,
  `src/routes/api/listings/photos.$id.ts` (unchanged). `catalogSearch`:
  `src/routes/api/catalog.find.ts` and its unit test.
- **chunk-graph:** not applicable as the brief says, with one correction:
  `src/lib/dials.ts` is also read by browser code
  (`src/features/posting/types.ts`), and
  `door-permissions.generated.ts` is browser code. Their growth is below.
- **environments:** not applicable — no build option changes.
- **mechanisms:** the MECHANISM line's functions were read before the patch was
  applied.
- **first-download:** base and tree built from two copies made the same way,
  without dotfiles; chunks compared by size. 398 chunks on each side; two
  differ:

  | chunk | base raw / gzip | tree raw / gzip | cause |
  |---|---|---|---|
  | `use-may-call.js` | 20966 / 3383 | 21161 / 3407 | 3 doors in `DOOR_PERMISSIONS` |
  | `wizard.js` | 230051 / 65444 | 230168 / 65478 | `suggestAddress` in `DIALS` |

  35 pages print +0.1 KiB: the 29 `/admin…` pages, `/account_/saved`,
  `/dev/style`, `/my-listings_/$listingId_/edit`, `/my-listings_/messages`,
  `/post`, `/post_/$listingId`. The entry and CSS print no change. On the
  gate's build the budget passed with 0 NEAR; no ceiling moves.
- **premises:**
  - (1) holds: no hit on dev.
  - (2) holds: every pre-check passed in `db:proof`.
  - (3) holds: `20261226100100`'s expected record writes no place's name.
  - (4) holds: the base's `search.ts` names `searchAddress` alone.
  - (5) holds: 108/110, the same two misses (q116, q141) as the reports of
    cursor-s5-b and cursor-s5-c.
  - (6) holds: `20261226100000`, line 391, reads `name_am` unconditionally.
  - (7) the supervisor's measurement, not repeated; its control, file 1 proof
    (e), passed.
  - (8) holds: the live counter refuses a limit past 120 and a non-hex key.
  - (9) holds.
- **callee-codes:** `door_context`: `notSignedIn`, `accountDeactivated`,
  `permissionDenied[:scope]`, `rateLimited`, and `P0009` for step-up; the doors
  pass each through. `door_refuse`: `P0D01` (or `PGRST` for a reader).
  `door_filter_categories`: null or empty is no filter; over 20 or a null
  member is `badValue:<field>`. `json_uuid`: absent is NULL, else
  `badShape:<key>`. `admin_category_words` answers `badCursor`, `badShape`,
  `badValue`; `…_set` answers `badValue` through `door_refused`; `…_clear`
  answers `nothingChanged`.
- **whole-app-calls:** doors manifest — affected (3 lines). Dial census —
  affected (one new dial, two raised). Failure crawl — not affected (it ignores
  the finder's read). Security lints — affected in that the new objects join
  the catalogue they count; every new function sets `search_path`, the table
  has row security and no browser grant. `db:proof` does not run them; CI does.
- **findings:** none major outside the task.
- **gate-reach:** no gate is new, as the brief says.
- **seeded-gates:** `search:address` and `suggest:address` on the tests' own
  address keys; no real row or switch changes.
- **user-cases:** no screen changes; SRCH-7 is the visitor's case.
- **permission-owner:** `search`, of cursor-s5-c; no role is given it.
- **queued:** the grep hits only this brief and `roadmap.md:3`.

## STEP 2 — other findings (MINOR)

- **C** `…b94e7a13…sql:195`: a held phrase word reports `'n', v_n`, a variable
  the word loop reuses; a word read earlier can overwrite it, and `search_page`
  orders its drops by `n`.
- **D** `…6d0c2b8f…sql:289`: `live` is "an ad with `status = 'active'` in the
  leaf". It is not `listing_is_public` (a recently sold ad does not count) and
  not by market (an ad in another country counts). The contract says "an ad
  that is shown".
- **E** `src/server/route.ts:390`: `only` is ignored on a `beforeParse` dial,
  and the type allows it.
- **F** files 1 and 2 are 32,033 and 28,949 bytes, past rule 30's "about 25 KB,
  split by concern".
- **G** `src/server/catalog-find.server.ts:47`: `live` adds about 13 bytes a
  row inside the 2,048-byte budget, so an answer near the budget can keep one
  row fewer.

## The migration files

### 1 — `20261229100000_6d0c2b8f-7e41-4a95-b3c8-1f5a90e7d264.sql`

- sha256 `b145a9e71e29ad4229c4f6f51896a10218fc8afe453b243e0a42298e9de9b5e5`
- Mark `20261229120000`; expects `20261228120100`.
- Creates: table `category_words` (closed, four deny policies); columns
  `catalog_find_index.market`, `catalog_find_terms.term_key`; `search_key`,
  `category_words_read`.
- Redeclares: `search_rules_changed`, `catalog_find_version`,
  `catalog_find_refresh`, `consume_catalog_find_rate`; drops and makes anew
  `catalog_find`, `catalog_search` (one more argument, `p_market`).
- Proofs: (a)–(f).
- md5 of each body:
  - `search_key(text)` `5f9209d96a377d9edd913400c49261e7`
  - `category_words_read()` `c2e38369a0bea00266b79ec215b704dd`
  - `search_rules_changed()` `b0671072359a951645222bcdcef1ee07`
  - `catalog_find_version()` `683799806970c97df30b1b03cc4f9938`
  - `catalog_find_refresh(boolean)` `89f6dacd379ecb6ed60231abcee9d8f8`
  - `consume_catalog_find_rate(text,integer)`
    `4ae39be1ce83ab3ae750edb56b8168b8`
  - `catalog_find(text,text,integer,text)` `47f7f5441d5e972181e4d904937147ba`
  - `catalog_search(text,text,integer,text,integer,text)`
    `f8d19d7dcb572bd9a5bb05b2d13f0386`

apply 6d0c2b8f → expect mark 20261229120000

### 2 — `20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql`

- sha256 `d86d24c54af14be98796824f6435f4bd4864c313030a61b22c45a880aa859f5d`
- Mark `20261229120100`; expects `20261229120000`.
- Creates: `search_category_of`, `search_count`.
- Redeclares: `listing_search_expected`, `search_terms_rebuild`,
  `find_search_off`, `search_query`. Writes every shown ad's record again.
- Proofs: (a)–(f).
- md5 of each body:
  - `listing_search_expected(uuid)` `04e5293ecb4f54a7ceda9b8218b77955`
  - `search_terms_rebuild(text[])` `c65f206872efccacee9d5402beca0c7c`
  - `find_search_off(uuid[])` `b8d1d4ead7fa7db758046933182b33a7`
  - `search_category_of(text)` `df901b9652242f16cdc7a358066fbef0`
  - `search_count(text)` `a0d1e32e5bec07a05e1f18eb80ce4aa4`
  - `search_query(text)` `66e7ec6f33862e5fce0ca2f1bdf58685`

apply b94e7a13 → expect mark 20261229120100

### 3 — `20261229100200_2f71c5e8-d3a4-4b60-8c97-54e18ba09f36.sql`

- sha256 `eb1bf16ea215aa9c123fc5f503a8e5834ec3e9199f8794bd4305fb27d4ad3297`
- Mark `20261229120200`; expects `20261229120100`.
- Creates the doors `admin_category_words`, `admin_category_words_set`,
  `admin_category_word_clear`.
- Proofs: (a)–(e). The file compares no md5; these three were computed from the
  file's text by a script whose output for files 1 and 2 matches theirs:
  - `admin_category_words(uuid[],text,jsonb,integer)`
    `1ca806ffb8943b3007aaa1c19077c710`
  - `admin_category_words_set(jsonb,boolean)`
    `60033ef719d27e957cb8f91d49006870`
  - `admin_category_word_clear(uuid)` `55b96fea465cae46102deab218d49c6a`

apply 2f71c5e8 → expect mark 20261229120200

## Checks

pre-stop scan: 8 of 8, 6d0c2b8f b94e7a13 2f71c5e8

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
db:proof PASS (production-shaped) — applied 787/787, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (227 write doors), CLI 2.120.0, cold, 221 s
```

The first pass: `db:proof PASS — applied 787/787, acceptance check OK (227
write doors), CLI 2.120.0, cold, 558 s`.

`bunx vitest run scripts --maxWorkers=2`, on the patched tree:

```
 Test Files  235 passed (235)
      Tests  1364 passed | 1 skipped (1365)
```

`bun run checks`, whole, on `80207020e`:

```
checks (fast): 28 PASS · 0 FAIL · 1010s
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1115s
```

The 30 NOT RUN, by reason: GitHub's API or uploads; the staging credentials;
the browser lanes' backend; the promote token; a linux-only binary
(actionlint); dependencies already installed.

Also: `bun run typecheck` and `bun run lint` passed; the four touched unit
files passed (53 tests).

## Limits and departures

- Not run: SRCH-7, SRCH-8, SRU-3 and the OWED RUN (STEP 4). The staging
  preflight will answer "STAGING BEHIND" until the three marks are applied.
- A safety hook refused one command of mine that linked the environment file
  into a scratch copy. Nothing in that command ran. The size copies were then
  made without any dotfile.
- Scratch, for the operator to remove: `/tmp/ethio-scratch/cursor-s5-e/`
  (copies `size-base/` and `size-tree/`, two scripts, logs).
- [#278](https://github.com/tesfayekb/ethio-marketplace/pull/278) is open on
  dev; it shares no file with this branch.
- Until the curator's file is imported no word is stored, and a search differs
  by its places alone. The finder reads a new word at its next sweep, a search
  at once. Until the next Lovable lane the header's box asks without
  `for=typing`.
