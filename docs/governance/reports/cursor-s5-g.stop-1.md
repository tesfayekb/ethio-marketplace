MIGRATION — cursor-s5-g parts C5J and R5D: the two jobs' rows, the limits reader, the rebuild's lock

DONE: steps 0, 1, 2 and 3 (the package applied byte for byte; the census; the read of file 1 and the list; the proofs)
LEFT: the staging apply and its read-back; steps 4 and 5 and the owed browser runs

CI: `dev` at the newest commit read (`origin/ci-evidence:docs/tracking/ci-status.md`); no run of this branch yet

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `593e338054b7ac9fdd7af7348f62aeca948f16f3` (short `593e338`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-30T21:23:34Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52839731781
```

FILES: `git diff --name-only e1aa213ef`. The five marked (dev) came with `dev`'s own PR #298, not from this lane.

```
docs/features/admin-operations.md
docs/features/catalog-finder.md
docs/features/feed-engine.md
docs/features/rate-dials.md
docs/governance/briefs/cursor-s5-g.md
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

Review: READY · 0 BLOCKER · 4 MAJOR · 4 MINOR · on aeff802 · tree 340295813bfeb866e104088b81b1984a50733aa3

## QUESTION FIRST: the two marks are behind the clock. Please rule before the staging apply

The files declare `20261230200000` and `20261230200100`. The package was committed at 21:14 UTC on
30 December (`aeff8024c`), after both. Rule 30 says:

> "THE MARK'S VALUE is chosen at the commit, never earlier: the UTC hour of the commit rounded up to
> the next hour plus one hour, then +100 for each further part of the same stop […] A mark chosen
> before the commit and overtaken by the clock is a STOP, not a file edit (G39)."

No byte of either file was changed. What I checked:

- Both marks are above the newest mark in `dev`'s files (`20261230140100`), above their own file
  stamps, and in file-name order. `check-migrations.sh` and `db:proof` pass with them.
- `dev` gained no migration since the Base, and no pull request is open into `dev`.
- I did not read either database's ledger.
- By the rule's formula, this commit's marks would have been `20261230230000` and
  `20261230230100`. A later re-stamp takes a later value.

The answer is either (a) apply the files as they are, by your ruling, or (b) a new patch or ruling
that re-stamps the marks and the lines that name them.

The pairing lines as the files stand:

apply 9d393496 → expect mark 20261230200000
apply 5b0e7c1a → expect mark 20261230200100

## The two files

File 1: `supabase/migrations/20261230180000_9d393496-3f76-4219-8940-030b8bca3ac5.sql`

- sha256 `66df3efb3a1665df97eea26062a29a428cf0b91b5b21af94aabf7a47f4d1281d`; mark `20261230200000`.
- Drops and declares anew `find_refresh_run(uuid[])`, which now answers `jsonb`, with its comment,
  REVOKE and GRANT. Redeclares `fx_apply(text[])` with its comment, REVOKE and GRANT.
- Proofs: (a) bodies, answer type, grants; (b) three scratch ads, the oldest refused; (c) two scratch
  currencies, one write refused; then no scratch row or stand-in left.

File 2: `supabase/migrations/20261230180100_5b0e7c1a-9f42-4d6e-a3b8-2c71d94e6f05.sql`

- sha256 `58a581c32ef37e63bd150f7de6f26d46ca879f14b486d3fda3facd54b5e49954`; mark `20261230200100`.
- Creates the index `rate_limits_window_start_idx` and `limits_reached_read(jsonb,integer)` (service
  role only). Redeclares `catalog_find_refresh(boolean)`.
- Proofs: (a) body, shape, grants, index; (b) the reader's counts, no key, five refusals; (c) the
  rebuild over a scratch category and over its removal.

The three bodies, `md5(replace(prosrc, chr(13), ''))`, computed from the files and asserted by their
proofs on `db:proof`:

| function | at the Base | after |
| --- | --- | --- |
| `find_refresh_run` | `2e8ddd42657c11380d1db92ee12dd1c6` | `4fbea13e09f7cea3eb1444560cef1f54` |
| `fx_apply` | `6fbaa4fd19aa1a92b7531fb2eebe2f95` | `6cbd9f3cb246082a381b5cd08e367ea7` |
| `catalog_find_refresh` | `89f6dacd379ecb6ed60231abcee9d8f8` | `9508d43fe5fba612e54e6ad262a3123c` |

Guard lines of `bash scripts/check-migrations.sh` (exit 0): `Born-closed guard OK`, `Definer guard
OK`, `Self-marking guard OK (floor 20260817054246)`, `Public-surface guard OK`, `Real-row proof guard
OK`, `Spanning-literal guard OK`, `Mark guard OK`, `Migration guard OK.`

pre-stop scan: 8 of 8, `9d393496`, `5b0e7c1a`

`bun run db:proof --fresh`, last line:

```
db:proof PASS (production-shaped) — applied 823/823, the turn's 2 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 247 s
```

`bunx vitest run scripts --maxWorkers=2` on the committed tree `aeff8024c`:

```
 Test Files  238 passed (238)
      Tests  1374 passed | 1 skipped (1375)
   Start at  16:26:51
   Duration  260.16s
```

Also on that tree's content: `bun run typecheck` exit 0; `bun run lint` exit 0; the two new test
files with `door-words`, `scheduled-jobs` and `feed-bench`, 45 of 45.

`bun run checks` whole, before this first push, on the same code tree: its fast line and its last
line.

```
checks (fast): 28 PASS · 0 FAIL · 1026s
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1116s
```

The fast line is cut before its list of jobs. NOT RUN, by reason: GitHub-only reads and uploads
(scope, lovable-guard-ran, red-law, SARIF); installs (dependencies are already installed);
`actionlint` and `gitleaks` (the pinned binaries are linux/x64); the job-times read (it would make
the clone shallow); the staging preflight (needs staging credentials); the browser-lane merge; and
promote. So no secrets scan ran here; CI's is the proof.

## STEP 1: the census

**consumers.** Job cores after this task:

- `find_refresh_run`: uses. `fx_apply`: uses.
- `conversations_erase_core`, `minor_close_core`: use.
- `feed_index_check_sweep`, `designation_sweep_core`: bypass (left, INC-1760).
- `case_close_core`: bypasses, with its reason on its allowlist line.

Limits: the new `limits_reached_read` is the one reader of who reached a limit (the two greps at the
Base answer nothing). Writers of `rate_limits`: `consume_rate_limit`, `rate_limits_prune`, and also
`rate_gate` (newest body in `20261023100132`), which inserts directly. The brief's CONSUMERS and
WRITERS lines do not name `rate_gate`; see finding M2.

Rebuild: `catalog_find_refresh` is the one writer of `catalog_find_marks`; it now locks. No category
writer calls the rebuild inside its own transaction, and `catalog_find_index` has no foreign key to
`categories`, so the marks statement is the right one.

**definition.** Read in `unguardedRowCores` (`scripts/conformance/scheduled-jobs.ts`): the registry's
`sql` cores and each `public.…_core` they call outside a loop.

**tests.** CF-JOB-ROWS-1 passes with the two lines gone. The landed proofs that call either function
are in files stamped before file 1, so on a fresh database they run against the Base's bodies.

**lists.** `scripts/conformance/job-rows-allowlist.txt`, read by
`scripts/conformance/scheduled-jobs.test.ts`. `ROUTE_PERMISSIONS`, read by `door-words.test.ts`. No
doors manifest line (both functions are the service's), no public-surface line, no pool-reset line.

**old-file-readers.** `git grep -n "find_refresh_run" e1aa213ef -- src e2e scripts` answers the two
lines the brief names. In SQL, only comments, the registry row and landed proofs name it.

**second-readers.** `job_run` (`20261227111400`) runs `SELECT to_jsonb(public.<core>())` and reads
`failed` from an object. One consequence: a `find-refresh` run now stores `{done, failed}` in
`job_runs.summary` and leaves `job_runs.done` null. `admin_job_health` and `admin_jobs_health` select
neither column.

CENSUS-ITEM chunk-graph: not applicable — no client code changes but one line of a type and one
generated permission entry.

CENSUS-ITEM environments: not applicable — no build option changes.

**mechanisms.** Read: `job_run`, `unguardedRowCores`, `defineRoute` use, `DIALS`, `dialLimit`,
`envDial`, `ok` and `routeJson`.

**first-download.** Built at `593e338` (the base) and at this tree; `check-bundle-size.mjs` is OK on
both.

- Entry `index-*.js`: 492,299 bytes on both. `shared-shell-*.js`: 104,899 bytes on both.
- `use-may-call-*.js`: 21,400 → 21,455 bytes, the new `ROUTE_PERMISSIONS` entry.
- Up 0.1 KiB as printed: `/admin/ai`, `/admin/attributes`, `/admin/categories`, `/admin/channels`,
  `/admin/countries`, `/admin/inbox_/decisions`, `/admin/inbox_/drafts`, `/admin/legal`,
  `/admin/legal_/$versionId`, `/admin/legal_/edit`, `/admin/listings_/$listingId`,
  `/admin/locations`, `/admin/roles_/$roleId`, `/admin/safety_/exceptions`, `/admin/safety_/policy`,
  `/admin/safety_/words`, `/admin/translations`, `/admin/users`, `/my-listings`, `/post_/$listingId`.
- Down 0.1 KiB as printed: `/dev/tall`, `/help_/confirm`, `/offline`.
- No page is within 0.4 KiB of its ceiling (the tightest gap is 0.5). No ceiling moves.
- The build regenerated `src/routeTree.gen.ts` with no difference from the patch.

**premises.**

1. Holds: the grep answers nothing at the Base and on `origin/dev`.
2. Holds: the md5s of the files' pre-checks equal the bodies computed from the Base's files, and
   `db:proof --fresh` passes. I read neither database.
3. Holds, run here: with file 1 moved aside, CF-JOB-ROWS-1 failed with
   `expected [ 'find_refresh_run', 'fx_apply' ] to deeply equal []`; the file was put back (same
   sha256) and the test passed 6 of 6. The planted-fault controls for proofs (b) and (c) are the
   supervisor's; I did not run them.

`dev`'s tree differs from `81b55dc707ee`. `git diff --name-only 81b55dc707eed146d33aefd835473f3a5cf7e939 origin/dev`:

```
src/features/ad-page/public-listing.test.ts
src/features/ad-page/public-listing.ts
src/lib/page-head.test.ts
src/lib/page-head.ts
src/test/price-unit-noun.census.test.ts
```

**callee-codes.** `listing_find_refresh` calls `feed_index_refresh`, `listing_facets_refresh` and
`listing_search_refresh`; the block counts any error of theirs. `fx_rate` and `fx_reference` are read
in the loop's query, outside the blocks, as at the Base.

**whole-app-calls.** Security lints: not affected by reading (service-only, fixed `search_path`); the
live counts were not read. Doors manifest: not affected. Dial census: not affected. Failure crawl:
not affected (a server route, no page).

**findings.** Below, under the review.

**gate-reach.** As the brief states: the route asks `operations:view`; PM-4's two scratch roles each
hold `admin_panel:access` and one permission. PM-4 has not run.

**seeded-gates.** None; the proofs' scratch rows go with their rollback.

**user-cases.** OPL-1 to OPL-5 pass; PM-4 has not run.

CENSUS-ITEM permission-owner: not applicable — no permission is read or given; both functions are the
service's.

**queued.** The grep finds this brief, roadmap line 3 and earlier turns' notes that INC-1760's older
cores wait. `C5J` appears only in this task's brief and line 3.

## STEP 2: file 1 against contracts 1 to 3, the list against contract 4

The bodies do what contracts 1 and 2 say. Against the Base's text, the only changes are the block for
each row, the failed count, the move to the back (queue job) and the answer. The proof does what
contract 3 says. The list has lost exactly the two lines. `catalog_find_refresh` differs from its Base
body by `FOR KEY SHARE OF c` alone. One thing is not as written; it is finding M3.

## The review (rule 80): findings

SCOPE: the patch's paths, the brief and roadmap line 3; `briefs-allowlist.txt` had no line to remove.

**M1 (MAJOR)**: the two marks, the question above. It is counted here and not as a BLOCKER because
rule 30 answers it with this STOP, and no edit of mine may cure it.

**M2 (MAJOR)**, read from the code and not run: `over` will read 0 for a door's limit that refuses by
raising. `rate_gate` adds to the count and the door then raises (`door_context` through
`door_refuse`, or `RAISE EXCEPTION 'rateLimited'`), which rolls the increment back. For those limits
`reached` means "used the whole allowance", and refusals are not counted. Counts stay for the dials
spent by the server (`consume_rate_limit`). `docs/features/rate-dials.md` and contract 6 do not say
this.

**M3 (MAJOR)**: contract 1 leaves a failed entry where it is when another writer holds it or queued it
again. No proof runs either case. The comment in file 1's proof (b), "an entry queued again since it
was read is not moved", is followed only by the empty-run check.

**M4 (MAJOR)**: rule 30 says "List RPCs ship their index and an EXPLAIN in the proof".
`limits_reached_read` ships its index; file 2's proof has no EXPLAIN.

**m1 (MINOR)**: `src/routes/api/admin/operations/limits.ts` declares its query shape in the route.
Rule 10 puts shapes in `src/lib/schemas/`. Many routes at the Base declare theirs inline (`feed.ts`,
`search.ts`, `geo/search.ts`, the three export routes and more) and no guard judges it. The folder is
outside this task's scope.

**m2 (MINOR)**: file 2's proof (c) calls the whole `catalog_find_refresh(true)`, not a core with an id
scope (rule 30). Landed proofs do the same (`20261226100100`, `20261229100000`).

**m3 (MINOR)**: OPL-5 reads a header set by the test's own mock of `routeJson`. It shows the route
does not override it; the real helper sets `no-store` (`src/server/supabase/user-client.ts`).

**m4 (MINOR)**: casts in the new tests (`client as never`; the route read through a `const route:
unknown` and then cast).

BEHAVIOUR, ONE MECHANISM, SECURITY and banned patterns: nothing further. DOCS: the four feature
documents came with the package; the records go in the final report.

## Scratch, the operator's to remove

`/tmp/ethio-scratch/cursor-s5-g/` (logs, one md5 script, and `base/`, the comparison build, whose
`node_modules` is a symlink to this checkout's) and `/tmp/ethio-s5g-scripts.log`.
