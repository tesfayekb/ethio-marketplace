# Stage 5, Cursor's lane C5W: a search understands everyday words and places — report

Base: 468766b88fd57462f830d1447711961fb5ed5d1c · Final commit: f32116daa · Brief: docs/governance/briefs/cursor-s5-e.md (sha256 8f591c1aa38c04e645ffdc5a20de4829e8abba12814974b2e435909d79b7586a)
Review: READY · 0 BLOCKER · 0 MAJOR · 5 MINOR · on f32116d · tree 8915e455efad59570e6b624e648c284685838754

## 1. Done / not done, by part and step

- Contracts 1–6: done (the package's patch).
- Ruling 1 (file 2's three faults): done. Ruling 2 (`/api/rates` holds the
  reference currency): done.
- Steps 0–4, the OWED RUN and step 5: done. Stop 3 was answered `continue`.
  Nothing is left.

## 2. Files changed

`git diff --name-only 468766b88` on the final code commit, plus this report:

```
docs/features/catalog-finder.md
docs/features/routes.md
docs/features/search.md
docs/governance/briefs/cursor-s5-e-ruling-1.md
docs/governance/briefs/cursor-s5-e-ruling-2.md
docs/governance/briefs/cursor-s5-e.md
docs/governance/reports/cursor-s5-e.stop-1.md
docs/governance/reports/cursor-s5-e.stop-2.md
docs/governance/reports/cursor-s5-e.stop-3.md
e2e/exchange-rates.spec.ts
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
src/routes/api/feed.readers.test.ts
src/routes/api/rates.ts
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

New files, by `git ls-files` over the added paths: the three briefs, the three
stop reports, this report and the three migrations.

## 3. Behaviour contract

| Surface | At the Base | Now |
|---|---|---|
| `GET /api/search` | a `for` parameter is not read; every read spends `searchAddress`, 240 an hour | `for=typing` spends `suggestAddress` alone, 1,200; any other read spends `searchAddress`, 600; another `for` value answers 400 |
| its `words[].kind` | `exact`, `fuzzy`, `prefix`, `none` | the same and `category` |
| what a search finds | an ad's own words | also the ads of a category called by its everyday word, and ads by the names of their place and the places above it |
| `GET /api/catalog/find` | `market` and `for` are not read; `catalogFind` 120 | `market` adds that country's words; `for=typing` counts under its own key at 1,200; `catalogFind` 300; a bad value answers 400; each row carries `live` |
| the finder's order | — | a category's phrase before its words one by one; a whole word of its own name first; the country's words before every country's; a whole word before a word that begins alike; an old `name_am` only where no approved translation stands |
| `GET /api/rates` | `{day, rates}` as stored | the same with the reference currency at 1; 500 if `fx_table` names none (its source is a fixed value) |
| `RateSpec` | every dial counts every request | `only` names the requests an after-parse dial counts |
| `consume_catalog_find_rate` | limit to 120, a bare hash key | limit to 10,000, a 64-hex key |
| staff doors | none | `admin_category_words` (`search:view`), `admin_category_words_set` and `admin_category_word_clear` (`search:manage`, step-up) |

With no rate stored at all, `/api/rates` answered `rates: {}` and now answers
the reference alone. The ad page is its one reader of the states, and draws
`none` and `stale` with the same line.

## 4. Censuses

The brief's STEP 1 census is in
`docs/governance/reports/cursor-s5-e.stop-1.md`, item by item, with the queued
grep. It stands, with two changes:

- The first-download measurement still holds: ruling 2 changed no browser code.
- Ruling 2's readers of the rates route (`rg -n "api/rates" src e2e scripts`):
  `scripts/e2e-select.ts:418`, `src/routes/api/feed.readers.test.ts:82,92`,
  `e2e/find-bar.spec.ts:33`, `e2e/exchange-rates.spec.ts:85,95,174`,
  `src/features/permissions/door-permissions.generated.ts:346`,
  `src/features/feed/find-reads.ts:27`,
  `src/features/feed/find-names.census.test.ts:15,25,79`,
  `src/features/feed/find-reads.test.ts:197,241,243,262`, and the generated
  route tree. None changed by hand beyond the patch.

## 5. Tests

- New: SRQ-6, CFR-6, RT-40, one test in `src/server/catalog-find.test.ts`
  (typed reads under their own key and limit), SRCH-7, SRCH-8, SRU-3, APW-3.
- Changed: CFR-3 expects the finder's fourth argument; FNDR-6 expects the
  reference in the rates (ruling 2); `find-readers` gains `search_count`.
- Red-first, FNDR-6 on the old route: 1 failed, 2 passed; with the fix 3 passed.
- Red-first, APW-3 on the old route: 2 failed; the answer held the day and the
  market's rate and no reference rate. With the fix: 2 passed.
- APW-3 as sent failed with the fix too: a database with no stored rate
  answers no day. It now sets the day through `serveRates`; no assertion
  changed. My first run on the old route failed for that cause, so it proved
  nothing and was run again after the correction.
- The ids, both projects, retries 0: SRCH-7, SRCH-8, SRU-3, APW-1, APW-2
  `10 passed`; APW-3 `2 passed`.
- The OWED RUN with `e2e/exchange-rates.spec.ts`, whole, both projects,
  retries 0, against ethio-staging: `Running 162 tests` … `162 passed (12.9m)`.
  It is wider than rule 00's by-id run because the brief orders it.
- `[ssr-error]` lines in those logs: 0.
- J-audit (e2e changed): new rows are scratch and go with their scratch
  category or ad; SRCH-7 writes an alias on its own scratch place; no wait,
  retry, skip or raised timeout was added.
- `bunx vitest run scripts` (on the first patched tree): 235 files, 1364
  passed, 1 skipped. `bun run typecheck` and `bun run lint` pass.
- Unit totals on this branch joined with `dev` `3906eedee` (CI's component
  tests, run 52235580721): 1193 files, 8847 tests passed.
- The local browser runs were made before pull request 280 was merged; CI's
  lanes prove the joined tree.
- CI's full run 52237961753: unit 1193 files, 8847 tests passed; browser lanes
  3573 passed, 0 failed, 0 flaky, 474 skipped; the repeat lane repeated 31 of
  31 tests, the changed specs 3 of 3. No `[ssr-error]` line is in a lane's job
  log.
- `bun run checks` on `f32116daa`:
  `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1126s`.
  NOT RUN, by reason: GitHub's API or uploads (7); the browser lanes (6); the
  promote token (4); the staging credentials (4); dependencies already
  installed (6); linux-only binaries, actionlint and gitleaks (2); a fetch
  that would make the clone shallow (1).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-e.md --at
  468766b88`:

```
[check-go] at 468766b88fd57462f830d1447711961fb5ed5d1c (--at 468766b88): the tree laws and every other COUNT read its snapshot …
[check-go] no finding
```

## 6. K2 — siblings that bypass the mechanism

- `src/components/shell/search-matches.tsx:69` asks without `for=typing`, so
  typed reads spend the search's own dial until Lovable's next lane.
- `src/server/route.ts:390`: `only` is not read on a `beforeParse` dial
  (INC-2028; no such dial carries it).
- Greps: `rg -n "RateSpec|catalogSearch"` and the census of stop 1. No other
  place reads the words table or the rates table past these mechanisms.

## 7. Allowlists and guards

| List | Lines, Base → now |
|---|---|
| `scripts/doors/manifest.txt` | 404 → 407 |
| `scripts/doors/permission-register.txt` | 400 → 401 |
| `scripts/public-surface-allowlist.txt` | 426 → 429 |
| `scripts/acceptance-doors-allowlist.txt` | 215 → 217 |
| `scripts/doors/allowances/standing-allowlist.txt` | 207 → 208 |

The one new allowance: `reader-names-other admin_category_words` — the words
are the search's own rows; each names its category by its id, never the
category's own data — until 2027-05-31. Guard self-tests ran inside
`bun run checks`.

## 8. Strings

None.

## 9. Migrations

| File | sha256 | Mark |
|---|---|---|
| `20261229100000_6d0c2b8f…` | `b145a9e71e29ad4229c4f6f51896a10218fc8afe453b243e0a42298e9de9b5e5` | 20261229120000 |
| `20261229100100_b94e7a13…` | `feaf5904f626802ac4d9f012ede16f7cc40df5db7177722ab5f1fa5c10f36afa` | 20261229120100 |
| `20261229100200_2f71c5e8…` | `eb1bf16ea215aa9c123fc5f503a8e5834ec3e9199f8794bd4305fb27d4ad3297` | 20261229120200 |

apply 6d0c2b8f → expect mark 20261229120000
apply b94e7a13 → expect mark 20261229120100
apply 2f71c5e8 → expect mark 20261229120200

All three are applied on ethio-staging and read back (ruling 2). The md5 of
each body is in stops 1 and 2. `bun run db:proof --fresh` on `f32116daa`, last
line:

```
db:proof PASS (production-shaped) — applied 787/787, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (227 write doors), CLI 2.120.0, cold, 203 s
```

## 10. Departures

- STOP 1 (migration): ruling 1 corrected file 2 in place, before any apply.
- STOP 2 (migration): ruling 2 added the rates correction, four files
  (`rates.ts`, `feed.readers.test.ts`, `exchange-rates.spec.ts`,
  `docs/features/routes.md`) on the operator's word.
- `e2e/exchange-rates.spec.ts`: APW-3 sets the rates' day (section 5), as
  ruling 2 allows for a defect in the test itself.
- The brief says no client code changes; `src/lib/dials.ts` and the generated
  permissions are browser code. Two chunks grow (stop 1's table); 35 pages
  print +0.1 KiB; no ceiling moves. On the gate's build the entry reads 221.5
  of 222 KiB, 0 NEAR. On the tree joined with `dev`, CI reads
  `JS: 222.1 KiB / 223 KiB — ok` and `Bundle budget OK.`
- STOP 3 (rule 00, one executor at a time): pull request 280, merged into
  `dev` after ruling 2, also changes `e2e/search.spec.ts`. Answered
  `continue`: stay on the branch, no rebase and no merge; a later Lovable merge
  that only shares that file is no stop.
- Step 5's one push was stop 3's (the code was on it); marking the pull
  request ready then ran CI.
- A safety hook refused two commands of mine that touched an environment file
  (a link into a scratch copy; a test of whether a file exists), and one that
  chained a commit and a push. Nothing in them ran.
- Scratch files are under `/tmp/ethio-scratch/cursor-s5-e/`, for the operator
  to remove.
- Files 1 and 2 are past rule 30's size guide; ruling 1 keeps them whole.

## 11. CI

The Base, from `ci-evidence:docs/tracking/ci-status.md` at the turn's start:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `468766b88fd57462f830d1447711961fb5ed5d1c` (short `468766b`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T23:15:49Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52185422219
```

Reds of this branch:

- Run 52205000605 (`0a569fc29`) and run 52217593282 (`5ebd07293`): class (a),
  `E2E preflight (migration parity, staging)` alone, waiting for the three
  files. Not re-run.

Run 52235580721 (the draft, on `671ae99e1`): every job that ran passed; the
browser lanes and the bundle budget are skipped on a draft.

The last code tree, `ci-evidence:docs/tracking/branches/cursor/s5-e/ci-status.md`
(its commit is the pull request's head then, `671ae99e1`):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `671ae99e15ed40e3b83c0e194ada1f1fe7f5e473` (short `671ae99`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-28T06:43:12Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52237961753
```

It ran on the merge with `dev` `3906eedee`, lanes included. Nothing was re-run.

## 12. Limits

- Until the curator's file is imported no word is stored, and a search differs
  by its places alone.
- The category finder reads a new word at its next sweep, a search at once.
- Until the next Lovable lane the header's box asks without `for=typing`.
- The browser runs here were against ethio-staging with the stand-ins; the
  full suite is CI's.
- The two faults of ruling 1 were found by reading; the proof rows that now
  cover them ran in `db:proof`.

## 13. Findings

- `src/server/route.ts:390` — INC-2028, above.
- Nothing else beyond the task was met in the files read.
- Minor, standing: `live` counts an active ad in any market (ruled); a word
  other ads use keeps the kind `category` (ruled); files 1 and 2 are large;
  `live` adds bytes inside the finder's 2,048-byte budget.

## 14. Records

DEC — DEC-860, DEC-861: everyday words are data, read at once by a search; no
outside call is made when a person searches.

DEC — DEC-868: no empty category is offered: the finder's rows say whether an
ad stands there.

DEC — ruling 1: file 2 was corrected in place before any apply; `live` stands
as built (an active ad in any market; a screen counts its own ads).

DEC — ruling 2: `/api/rates` writes the reference currency at 1; a word other
ads use keeps the kind `category`; the lane grew by the rates correction on the
operator's word of 27 December.

INC — INC-2009 closed once the curator's file is imported; INC-2010, INC-2013,
INC-2014, INC-2015, INC-2016 closed by this lane.

INC — INC-2025, INC-2026, INC-2027 (file 2's faults, fixed before any apply)
closed; INC-2028 open, for the next lane that opens `src/server/route.ts`;
INC-2029 closed.

register row — the search's row (a typed word finds an ad), amended:
`category_words`, the places, `search_category_of`.

changelog — a search understands everyday words and place names; staff have
three doors for the words; typed matches spend a dial of their own; the
exchange rates answer holds the reference currency.

slip — a test sent without a run relied on a stored rate, and a first red-first
run of it was read by its failing line alone; a red run counts when the served
answer shows the cause.
