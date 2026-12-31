STOP — cursor-s5-g part C5J: file 1's proof (c) compares two rows in no fixed order, and `db:proof` failed on it

DONE: ruling steps 1, 2 and 3 (the ruling saved, the docs patch, the brief's STEP 4 and the owed run; the owed run has 7 reds, below); of step 4, `typecheck`, `lint`, `checks` and `check-go`
LEFT: the rest of step 4 (`gh pr ready`, the final push, CI, the final report); `db:proof` on the final tree does not pass

CI: `dev` at `593e338`, and this branch at its last pushed commit

```
- Commit: `593e338054b7ac9fdd7af7348f62aeca948f16f3` (short `593e338`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T21:23:34Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52839731781

- Commit: `3e9f2c012875798639eb673ac779f884ee9e0640` (short `3e9f2c0`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-30T22:09:14Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52847382741
```

FILES: `git diff --name-only e1aa213ef`. The five marked (dev) came with `dev`'s own PR #298.

```
docs/features/admin-operations.md
docs/features/catalog-finder.md
docs/features/feed-engine.md
docs/features/rate-dials.md
docs/governance/briefs/cursor-s5-g-ruling-1.md
docs/governance/briefs/cursor-s5-g.md
docs/governance/reports/cursor-s5-g.stop-1.md
docs/governance/reports/cursor-s5-g.stop-2.md
e2e/permissions-move.spec.ts
roadmap.md
scripts/conformance/job-rows-allowlist.txt
scripts/feed-bench.ts
src/features/ad-page/public-listing.test.ts          (dev)
src/features/ad-page/public-listing.ts               (dev)
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/page-head.test.ts                            (dev)
src/lib/page-head.ts                                 (dev)
src/routeTree.gen.ts
src/routes/api/admin/operations/limits.test.ts
src/routes/api/admin/operations/limits.ts
src/server/limits-reached.test.ts
src/server/limits-reached.ts
src/test/price-unit-noun.census.test.ts              (dev)
supabase/migrations/20261230180000_9d393496-3f76-4219-8940-030b8bca3ac5.sql
supabase/migrations/20261230180100_5b0e7c1a-9f42-4d6e-a3b8-2c71d94e6f05.sql
```

Review: READY · 0 BLOCKER · 4 MAJOR · 4 MINOR · on 0e79a9a · tree f34aee23da0da4d01ce73a4d96aa15ed1cdf80d8

(READY is the push judge's form. The pull request is not ready to merge until the question below is ruled.)

## The question

`supabase/migrations/20261230180000_9d393496-3f76-4219-8940-030b8bca3ac5.sql`, proof (c), line 275:

```
string_agg(CASE q.listing_id WHEN v_bad THEN 'bad' WHEN v_one THEN 'one' ELSE 'two' END, '+' ORDER BY 1)
```

Inside an aggregate, `ORDER BY 1` sorts by the constant 1, not by the first argument, so the two ids
come out in whatever order the rows are read. The proof expects `XTS:100,bad+one`.

`bun run db:proof --fresh` on the final tree: the first pass passed (`db:proof PASS — applied
823/823, acceptance check OK (231 write doors), CLI 2.120.0, cold, 245 s`), then the
production-shaped pass failed:

```
ERROR: cursor-s5-g file 1 proof (c): the apply answered {"failed": 1, "queued": 2, "currencies": ["XTS"]}, then XTS:100,one+bad
db:proof FAIL — 20261230180000_9d393496-3f76-4219-8940-030b8bca3ac5.sql failed (server record: stream)
```

The answer is exactly the expected one; only the order of the two names differs, so this output shows
no fault in either function. The same file passed both passes at stop 1 (sha256 unchanged:
`66df3efb3a1665df97eea26062a29a428cf0b91b5b21af94aabf7a47f4d1281d`). I did not run `db:proof` again
after the failure.

What it can do if the file lands as it is:

- every CI job that builds a backend from the migrations can fail at this file at random, on this
  pull request and, after the merge, on `dev` and every other lane;
- the ethio-prod apply can fail at it. `scripts/ci/apply-migrations.ts` runs a file with
  `--single-transaction`, so a failed apply keeps nothing.

The rules I stop under: THE RED LAW (4), "A red whose cause is in a migration file is a STOP", and
rule 30, "a FAIL is fixed before the push". This push carries records and documents, not a fix.
The file is applied on ethio-staging, so I have not touched it.

**What I propose (a ruling or a patch from the supervisor):** in line 275 only, replace `ORDER BY 1`
with `ORDER BY CASE q.listing_id WHEN v_bad THEN 'bad' WHEN v_one THEN 'one' ELSE 'two' END`. It is
in the proof alone: no function body and no md5 changes, and the mark can stand. A later migration
cannot cure it, because a fresh backend still runs this file. The file's sha256 changes, so the
ethio-prod line takes the new one. The other choice is to leave it and accept the random failures.

A search of `supabase/migrations/` for the same one-line form finds this file alone.

## What else ran

- STEP 4: `limits-reached.test.ts`, `limits.test.ts`, `door-words.test.ts`: `Test Files 3 passed (3)`,
  `Tests 19 passed (19)`. `scheduled-jobs.test.ts`: `Test Files 1 passed (1)`, `Tests 6 passed (6)`.
- `bun run typecheck` exit 0; `bun run lint` exit 0.
- `bun run checks` on the code tree of this push: `checks: 39 PASS · 1 FAIL · 30 NOT RUN · 1193s`.
  The one FAIL is `dependency-audit › Audit` with GHSA-rx28-c24h-x234 and GHSA-w7p6-25gg-jppr on
  `ws`, as the ruling names them (INC-2053).
- `check-go` at `593e33805`: `[check-go] no finding`.

## The owed run, on ethio-staging

Four spec files, both projects, retries 0, 62 tests.

- Run 1: `30 failed`, `32 passed (1.3h)`. The laptop's lid was closed at 18:54:47 New York and the
  machine slept through the run (`pmset -g log`). `[ssr-error]`: `/__root` 1, `/api/i18n/$lang` 1,
  `/api/categories/tree` 2, `/api/locations` 2. No path this turn changed.
- Run 2, the lid open: `7 failed`, `55 passed (8.6m)`; no `[ssr-error]` line. All of
  `admin-shell` and `permissions-move` passed in both projects, PM-4 among them.

The 7 reds are APW-2 and FXB-2 (both projects), FXB-1 (desktop), FND-3 and FND-14 (mobile). Each
fails in `e2e/helpers/currencies.ts:20` with `duplicate key value violates unique constraint
"currencies_pkey"`, for code `XDN` or `XTN`, at the fixture's own insert, before the turn's database
functions are called. Over both runs, five have passed in neither: FXB-2 in both projects, FXB-1 on
desktop, FND-3 and FND-14 on mobile. These tests existed at the Base; the brief's TOLERANCES name
such a red (no changed path) under Limits, with CI as judge.

**For the operator and the supervisor: scratch rows are left on ethio-staging.** My inference is
that run 1's cleanup failed while the machine slept; I did not read the database. Run 1 logged
`afterEach` hooks that ran out of time, the one of `exchange-rates.spec.ts` that removes the scratch
currencies among them, so other scratch rows may be left too. The maker picks a code by reading
`countries` only (`e2e/helpers/countries.ts:71-76`), and I found no step that removes a left-over
e2e currency, so the codes `XDN` and `XTN` can keep colliding, in the Nightly E2E too. Their names
hold `currency-<run>-<code>`. I removed nothing by hand.

## Scratch, the operator's to remove

`/tmp/ethio-scratch/cursor-s5-g/` and `/tmp/ethio-s5g-scripts.log`.
