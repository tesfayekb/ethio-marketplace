# Stage 5 lanes C5J and R5D (cursor-s5-g) — report

Base: e1aa213ef7d407bb94f669d3572dd11852271334 · Final commit: 0f8a47f9fd3c997fe5c37aadba758f43ae41dbdc · Brief: docs/governance/briefs/cursor-s5-g.md (sha256 7ac9a30c52bf9b8cd6d537c6e91326e5569796afe5f0d54a0e03a15931fd1852)
Review: READY · 0 BLOCKER · 2 MAJOR · 4 MINOR · on 0f8a47f · tree 01c09570705004b58ea67d583a74ebf30641162b

The two MAJOR are M3 and M4 of stop 1, each ruled to stand (ruling 1, decisions 3 and 4). The four
MINOR are m1 to m4 of stop 1 (ruling 1, decision 5).

## 1. Done / not done, by part and step

- Brief STEP 0 to STEP 3: done; stop 1 (the migration stop).
- Ruling 1: the ruling saved (sha256 `03ebe831cf793122e294768d2d7533b9b864750729c594649fae302f1309f44c`),
  the docs patch applied, the brief's STEP 4 run, the owed run made; stop 2 (`db:proof` red at file
  1's proof (c)).
- Ruling 2: the ruling saved (sha256 `1e96e91b0b3fd05090b349d5bba63cd65ba6a9e46ca807d88d5e8041562ba0ac`),
  the one-line patch applied, `check-migrations.sh` and `db:proof --fresh` pass, the seven reds' five
  ids pass.
- Brief STEP 5: `typecheck`, `lint`, `checks`, `check-go`, the self-review; then `gh pr ready`, the
  push and this report.
- Not done: `checks` and CI are not green. The one failure in each is the dependency audit (section
  12); every other CI job that ran passed (section 11).

## 2. Files changed

`git diff --name-only e1aa213ef`. The five marked (dev) came with `dev`'s own PR #298.

```
docs/features/admin-operations.md
docs/features/catalog-finder.md
docs/features/feed-engine.md
docs/features/rate-dials.md
docs/governance/briefs/cursor-s5-g-ruling-1.md
docs/governance/briefs/cursor-s5-g-ruling-2.md
docs/governance/briefs/cursor-s5-g.md
docs/governance/reports/cursor-s5-g.report.md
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

New files, by `git ls-files` (this report joins them with its commit): the three briefs, the two stop
reports, `limits.ts`, `limits.test.ts`, `limits-reached.ts`, `limits-reached.test.ts`, the two
migrations, and (dev) `price-unit-noun.census.test.ts`. Deleted files: 0.

## 3. Behaviour contract

| what | before (Base) | after |
| --- | --- | --- |
| `find_refresh_run(uuid[])` | answers a count; one ad's error ends the run and keeps nothing | answers `{done, failed}`; each ad in its own block; a failed ad goes to the back of the queue unless another writer holds it or queued it again |
| `fx_apply(text[])` | `{currencies, queued}`; one currency's error ends the run | `{currencies, queued, failed}`; each currency in its own block; a failed one keeps its applied rate and its ads are not queued |
| job `find-refresh` / `fx-apply` outcome | failed only when the whole run fails | also failed (`rows_failed`) when a row was left behind |
| `catalog_find_refresh(boolean)` | a category removed under it can fail the rebuild on the mark's foreign key | that category is left out (`FOR KEY SHARE OF c`); the answer is unchanged |
| `limits_reached_read(jsonb,integer)` | none | counts per limit, service role only, `badValue` on a bad shape |
| `scripts/feed-bench.ts` | 15 find shapes | 16: "price range, every currency" |

`GET /api/admin/operations/limits` is new:

| caller or input | answer |
| --- | --- |
| visitor | 401 |
| signed in without `operations:view` | 403 `forbidden` |
| `hours` outside 1 to 744, or another name | 400 `badShape` |
| the read fails | 500, never an empty list |
| staff with `operations:view` | 200 `{hours, limits}`, `no-store`, counts only |

That `catalog_find_refresh` survives a removal was shown by the supervisor with two sessions; one
session cannot show it, and I did not.

## 4. Censuses

- consumers: `find_refresh_run` and `fx_apply` now use the job-row mechanism;
  `conversations_erase_core` and `minor_close_core` use it; `feed_index_check_sweep`,
  `designation_sweep_core` and `case_close_core` keep their lines
  (`scripts/conformance/job-rows-allowlist.txt:2-4`).
- definition: `unguardedRowCores`, `scripts/conformance/scheduled-jobs.ts:187`.
- tests: CF-JOB-ROWS-1 passes with the two lines gone.
- lists: the allowlist above; `ROUTE_PERMISSIONS`, judged by `door-words.test.ts`. No doors manifest,
  public-surface or pool-reset line.
- old-file-readers: `git grep -n "find_refresh_run" e1aa213ef -- src e2e scripts` answers
  `scripts/conformance/job-rows-allowlist.txt:5` and `src/integrations/supabase/types.ts:12609`.
- second-readers: `job_run`
  (`supabase/migrations/20261227111400_f547b960-5a2e-4bd3-a196-3d0aeb45cfdf.sql:34`) takes an object
  with `failed`; a `find-refresh` run's summary now holds `{done, failed}` and `done` is null.
- `fx_apply`'s callers: `e2e/helpers/currencies.ts:28`, `scripts/feed-bench-market.ts:275` (each reads
  the error alone).
- limits reader: `git grep "limits_reached\|limits-reached"` at the Base over `src supabase e2e
  scripts` answers 0 lines; now `src/server/limits-reached.ts:43` is the one caller and
  `src/routes/api/admin/operations/limits.ts:11` its one importer.
- writers of `rate_limits`: `consume_rate_limit`, `rate_limits_prune`, and `rate_gate`
  (`20261023100132_…sql:34`), which the brief's line did not name (INC-2050).
- writers of `catalog_find_marks`: `catalog_find_refresh` alone; it now locks.
- callee codes: the block counts whatever `listing_find_refresh` raises; `fx_rate` and `fx_reference`
  stay outside the blocks, as at the Base.
- whole-app calls: security lints, doors manifest, dial census and failure crawl not affected, from
  reading; the live lints were not read.
- premises: (1) holds by grep; (2) holds, `db:proof --fresh` passes and the md5 pre-checks match;
  (3) holds, red-first below.
- chunk-graph, environments, permission-owner: not applicable (no client code but one type line and
  one generated entry; no build option; no permission read or given by the two functions).
- queued: INC-1760's older cores only; `C5J` appears only in this task's brief and roadmap line 3.
- CONFORMANCE: no new mechanism needs a new guard; the reader is new and has no census of its own
  (its route is held by DW-1, its shape by LRR-4 and LRR-5).

First download, built at `593e338` and at `aeff802` (no client code has changed since);
`check-bundle-size.mjs` OK on both:

- entry `index-*.js` 492,299 bytes on both; `shared-shell-*.js` 104,899 bytes on both;
- `use-may-call-*.js` 21,400 → 21,455 bytes, the new `ROUTE_PERMISSIONS` entry;
- up 0.1 KiB as printed: `/admin/ai`, `/admin/attributes`, `/admin/categories`, `/admin/channels`,
  `/admin/countries`, `/admin/inbox_/decisions`, `/admin/inbox_/drafts`, `/admin/legal`,
  `/admin/legal_/$versionId`, `/admin/legal_/edit`, `/admin/listings_/$listingId`,
  `/admin/locations`, `/admin/roles_/$roleId`, `/admin/safety_/exceptions`, `/admin/safety_/policy`,
  `/admin/safety_/words`, `/admin/translations`, `/admin/users`, `/my-listings`, `/post_/$listingId`;
- down 0.1 KiB as printed: `/dev/tall`, `/help_/confirm`, `/offline`;
- the tightest gap to a ceiling is 0.5 KiB; no ceiling moves.

## 5. Tests

- Added: PM-4 (`e2e/permissions-move.spec.ts`), OPL-1 to OPL-5, LRR-1 to LRR-5. Re-pointed: none.
- Red-first: at stop 1, with file 1 moved aside, CF-JOB-ROWS-1 failed with
  `expected [ 'find_refresh_run', 'fx_apply' ] to deeply equal []`, then passed 6 of 6. Proof (c)'s
  old line failed `db:proof` at stop 2 (`XTS:100,one+bad`); the new line passes.
- STEP 4: the two new test files with `door-words`: `Tests 19 passed (19)`;
  `scheduled-jobs.test.ts`: `Tests 6 passed (6)`.
- `bun run typecheck` exit 0; `bun run lint` exit 0.
- `bun run checks` on the final code tree: `checks: 39 PASS · 1 FAIL · 30 NOT RUN · 1140s`. In it:
  component tests `Test Files 1233 passed (1233)`, `Tests 9116 passed | 1 skipped (9117)`; scripts
  `Test Files 238 passed (238)`, `Tests 1374 passed | 1 skipped (1375)`.
- NOT RUN, by reason: installs (dependencies are installed); `scope`, `lovable-guard-ran`,
  `red-law` and the SARIF steps (GitHub only); `actionlint` and `gitleaks` (linux/x64 binaries); the
  job-times read; the staging preflight (staging credentials); the browser-lane merge; promote.
- `check-go` at `593e33805`: `[check-go] no finding`.

Browser, on ethio-staging, both projects, retries 0:

| run | what | result | `[ssr-error]` |
| --- | --- | --- | --- |
| 1 | the four owed files | `30 failed`, `32 passed (1.3h)`: the laptop slept, lid closed | `/__root` 1, `/api/i18n/$lang` 1, `/api/categories/tree` 2, `/api/locations` 2 |
| 2 | the four owed files | `7 failed`, `55 passed (8.6m)`: `currencies_pkey` for `XDN`, `XTN` | 0 |
| 3 | APW-2, FXB-1, FXB-2, FND-3, FND-14 by id, after the operator removed the two rows | `10 passed (2.5m)` | 0 |

So each of the 62 owed tests passed in run 2 or run 3. CI's run of section 11 passed every browser
lane.

J-audit (`e2e/**` changed): PM-4 uses two pooled accounts, scratch roles through `grantScratchRole`
and one `rate_limits` row under a key `e2e-pm4-<uuid>` (J1), written through the service client (J5)
and removed with the roles in `afterEach`, which throws on failure (J3); it asks only that the counts
are at least its own row's, since other keys may be counted then. It opens no page.

## 6. K2 — siblings that bypass the mechanism

- Job rows: `feed_index_check_sweep`, `designation_sweep_core` (INC-1760);
  `case_close_core` with its reason (`scripts/conformance/job-rows-allowlist.txt:2-4`).
- Query shapes declared in a route and not in `src/lib/schemas/` (INC-2052):
  `src/routes/api/admin/operations/limits.ts:16`, `src/routes/api/feed.ts:42`,
  `src/routes/api/search.ts:33`, `src/routes/api/geo/search.ts:42`,
  `src/routes/api/admin/categories/export.ts:25`, `src/routes/api/admin/locations/export.ts:25`,
  `src/routes/api/admin/attributes/export.ts:24`. Left: no guard judges it and the folder is outside
  this task.

## 7. Allowlists and guards

- `scripts/conformance/job-rows-allowlist.txt`: 5 → 3 lines; none added.
- `scripts/conformance/briefs-allowlist.txt`: 0 → 0 lines.
- `bash scripts/check-migrations.sh` exit 0, its self-tests OK, `Migration guard OK.`
- CF-JOB-ROWS-2 (the planted case) runs inside `scheduled-jobs.test.ts`.

## 8. Strings

None: `git diff --name-only e1aa213ef -- src/i18n` answers nothing.

## 9. Migrations

| file | sha256 | mark |
| --- | --- | --- |
| `20261230180000_9d393496-3f76-4219-8940-030b8bca3ac5.sql` | `9dfd3b34b511bc0f78cdfa35b268ce4815f2ac6d44ca01abdb56e4ea1d13b803` | `20261230200000` |
| `20261230180100_5b0e7c1a-9f42-4d6e-a3b8-2c71d94e6f05.sql` | `58a581c32ef37e63bd150f7de6f26d46ca879f14b486d3fda3facd54b5e49954` | `20261230200100` |

apply 9d393496 → expect mark 20261230200000
apply 5b0e7c1a → expect mark 20261230200100

Both are on ethio-staging (ruling 1, decision 1); nothing is applied there again (ruling 2, decision
2). The `files` value for ethio-prod, after the merge:

```
9dfd3b34b511bc0f78cdfa35b268ce4815f2ac6d44ca01abdb56e4ea1d13b803:20261230180000_9d393496-3f76-4219-8940-030b8bca3ac5.sql 58a581c32ef37e63bd150f7de6f26d46ca879f14b486d3fda3facd54b5e49954:20261230180100_5b0e7c1a-9f42-4d6e-a3b8-2c71d94e6f05.sql
```

`bun run db:proof --fresh` on the final tree, last line:

```
db:proof PASS (production-shaped) — applied 823/823, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 230 s
```

## 10. Departures

- Stop 1: both marks were behind the clock at the commit. Ruling 1, decision 1: they stand.
- Ruling 1: a docs patch beyond the brief's package (three feature documents, INC-2050).
- Stop 2 and ruling 2: one line of file 1's proof (c) changed after the file was applied on
  ethio-staging, a correction in place (DEC-345); no body, grant or mark changes.
- Five files of `dev`'s PR #298 are in the diff against the brief's Base.
- The package carries files outside Cursor's lane, as the brief says ("LOVABLE'S LANE").
- The owed files ran twice: run 1 was lost to the laptop's sleep, and run 2 was made with that cause
  removed. The seven reds of run 2 were then run by id (ruling 2, decision 4).
- At stop 2, THE RED LAW (3) calls a red in a test of the Base a STOP, and the brief's TOLERANCES
  name a red on no changed path under Limits. The stop named both facts; ruling 2 settled the reds.
- Two commands of mine were refused by the hooks; see section 14.
- This report's own push will be a second red run, by the dependency audit alone (INC-2053, ruled
  not to stop the lane). It changes this report only, and no push follows it.

## 11. CI

The base's CI, `dev` at the commit judged (`593e338`):

```
- Commit: `593e338054b7ac9fdd7af7348f62aeca948f16f3` (short `593e338`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T21:23:34Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52839731781
```

No red of an earlier turn needed a fix. This pull request's earlier runs:

- 52847382741 on `3e9f2c012`: the staging preflight, waiting for the two files (class a, expected);
  not re-run.
- 52883526622 on `61876f15f`: the dependency audit alone (INC-2053); not re-run.

The run of the final code tree: 52895266489 on `27d509eeb` (the report commit over `0f8a47f`, so the
same code). Marking the pull request ready started a run on `61876f15f` (52895252105), which the push
cancelled. `branches/cursor/s5-g/ci-status.md`, with the two-step check (the commit is the one judged):

```
- Commit: `27d509eeba69e6df14caed31edde1bfe75ce55f6` (short `27d509e`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-31T03:59:02Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52895266489
```

Its 42 jobs: 40 success, 1 failure, 1 skipped.

- failure: the dependency audit (class: INC-2053, the Base's lockfile); not re-run.
- skipped: promote to main.
- success, among the rest: the staging preflight, build/typecheck/lint, component tests, the
  migration linter, the red law, gitleaks, Semgrep, the bundle budget, all sixteen numbered browser
  lanes with smoke, email, webkit and repeat, and the merged E2E verdict.

The flake ledger holds no line for `permissions-move`, `exchange-rates` or `find.spec`.

## 12. Limits

- The dependency audit fails here and in CI (INC-2053; FLAGS holds `no-package-change`). Since 31
  December it names four high advisories on `ws`: GHSA-rx28-c24h-x234, GHSA-w7p6-25gg-jppr,
  GHSA-8862-65x6-997w and GHSA-25qv-j4h4-x525. So not every check is green.
- Contract 1's two branches (an entry queued again; an entry held by another writer) are "proven by
  the supervisor at stop 1, not by the file's proof".
- Run 3 had no red, so decision 4's duplicate-key allowance was not used.
- An ad that fails at every try is tried again each minute at the queue's back and shows the job as
  failed until its cause is mended. `feed_index_check_sweep` and `designation_sweep_core` still write
  for each row with no block of their own.
- The reader counts a key once for its highest count in the hours asked. A limit whose window is
  longer than a day is not read. A door's own override for one account (`rate_overrides`) is not
  read. The route's page line is not built here.
- `over` stays 0 for a limit a door spends inside the database (INC-2050).
- INC-1787's cure cannot be shown by a proof in one session.
- No secrets scan ran here (the pinned binary is linux/x64); CI's is the proof. I read neither
  database: the staging read-back is the supervisor's.
- Run 1 may have left other scratch rows on ethio-staging; I did not read the database.
- Scratch, the operator's to remove: `/tmp/ethio-scratch/cursor-s5-g/` and
  `/tmp/ethio-s5g-scripts.log`.

## 13. Findings

- A scratch currency left by a dead run blocks its code: `e2e/helpers/currencies.ts:16` draws from the
  codes no scratch market holds and reads no currency (INC-2055, lane R5T).
- An aggregate ordered by a bare number is not ordered, and no guard judged it (INC-2054).
- The `ws` advisories (INC-2053).
- Security holes met: none, from the diff read.

## 14. Records

DEC — DEC-879 (the operator, 30 December 07:01 New York): the Stage 5 review's findings are fixed, and
Cursor is Stage 5's for them.

DEC — DEC-880 (the operator, 30 December 10:02 New York: "build the check now"): this lane is its
watch, the reader of limits reached and its route.

INC — INC-1760 stays open with three lines of its allowlist; two are retired by this lane.

INC — INC-1787: confirmed with two sessions and mended by the rebuild's lock. Its class: a child row
written from a snapshot of its parent while the parent may be removed.

INC — INC-2049: owner lane R5T (named by number only).

INC — INC-2050 (one number whose meaning differs by where the count is kept): the reader's `over`
stays 0 for a door's limit, which loses the refused call's count with the refusal. Ruling 1, decision
2: the three documents say what `over` counts; lane L5R leads with `reached`.

INC — INC-2051 (a rule's sentence behind its own guard): rule 30 still asks a list reader's proof for
an EXPLAIN, which `scripts/check-migrations.sh` refuses to compare. Ruling 1, decision 4: none added;
the sentence goes to the next Cursor rules turn.

INC — INC-2052: a route's query shape declared in the route; many routes do the same and no guard
judges it. Ruling 1, decision 5: it stands, for the main supervisor's tests lane.

INC — INC-2054 (a proof whose verdict rests on the order rows are read in): file 1's proof (c) ordered
an aggregate by the constant 1. Ruling 2, decisions 1 and 2: the sort names its expression, a
correction in place. A guard in `scripts/check-migrations.sh` and a point in rule 30's scan are the
main supervisor's rules lane, with INC-2051. Supervisor's slip S1652.

INC — INC-2055 (a fixture that draws from a fixed set and does not clear its own stale rows; INC-428's
law): `e2e/helpers/currencies.ts`. Ruling 2, decision 3: the operator removed `XTN` and `XDN`; lane
R5T makes the fixture clear its own stale currency.

register row — Who reached a limit: `limits_reached_read` (service role only) behind
`src/server/limits-reached.ts` and `GET /api/admin/operations/limits` (`operations:view`), counts only;
tests LRR-1 to LRR-5, OPL-1 to OPL-5, PM-4. The scheduled jobs' row (`scheduled_jobs` + `job_run`) is
cited, unchanged.

changelog — Stage 5 (cursor-s5-g): the find refresh and rate jobs give each row its own block and
report rows left behind; staff with `operations:view` can read which limits were reached; the category
finder's rebuild leaves out a category removed while it runs.

roadmap — none.

slip — Stop 1's slip S1651 (the supervisor's): a mark fixed in a package and overtaken before the
paste.

slip — The executor ran a command that expanded variables by name and named the E2E env file;
the rule 50 hook refused it and nothing ran. The values were then tested by name only.

slip — The executor chained a report commit and a push in one command; the rule 80 hook refused it,
reading the tree before the commit, and nothing was committed or pushed. The two were then run apart.
