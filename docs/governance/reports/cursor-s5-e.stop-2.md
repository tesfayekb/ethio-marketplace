MIGRATION — cursor-s5-e part 2: ruling 1's correction of file 2

DONE: parts contracts 1–6, ruling 1, steps 0, 1, 2, 3 and the ruling's 1–4
LEFT: steps 4, 5 and the OWED RUN (after the staging apply and `continue`)
CI: the last run read, from `ci-evidence:docs/tracking/branches/cursor/s5-e/ci-status.md`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `0a569fc290d48865fc55b8e94dd09d6f89eb3c7a` (short `0a569fc`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-28T02:05:14Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52205000605
```

Its one failed job is `E2E preflight (migration parity, staging)`, the stop red.
Dev is `048be6974121d0abe4fc0367c737ddbb321f4806`, CI SUCCESS; no file it
changed since the Base is one this branch changes.

FILES:

```
docs/features/catalog-finder.md
docs/features/search.md
docs/governance/briefs/cursor-s5-e-ruling-1.md
docs/governance/briefs/cursor-s5-e.md
docs/governance/reports/cursor-s5-e.stop-1.md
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

Review: READY · 0 BLOCKER · 0 MAJOR · 5 MINOR · on c79c5c2 · tree 85518d9e809afd80060d1937b9be702330bd2e51

## Ruling 1

- Ruling saved by copy, sha256
  `5ad47273a13dc19a95a91276c4e7b64538459f50fb7aacf0a3b349e0619a42de`
  (`f1cdcfc07`).
- Patch `c5w-2-words-fix.patch`, sha256
  `e6d075d8f97ece03f6a3b9834fef7f8495e63cfb659d91227d12caf95b1c9d08`;
  `git apply --check` passed, applied, one commit (`c79c5c253`).
- MAJOR A (INC-2025): fixed; proof rows ask six searches with no usable word.
- MAJOR B (INC-2026): fixed; proof rows read the kind of a word and a phrase
  whose category has no ad, and ask `search_page` for one beside a held word.
- Finding C (INC-2027): fixed; no proof row reads a held word's size.
- Finding D stands as built; E is INC-2028; F and G change nothing.

## The file that changed

`20261229100100_b94e7a13-08d6-4f2c-9a51-e3c7206fb85d.sql`

- new sha256
  `feaf5904f626802ac4d9f012ede16f7cc40df5db7177722ab5f1fa5c10f36afa`
- Mark `20261229120100`, unchanged; expects `20261229120000`.
- Creates: `search_category_of`, `search_count`.
- Redeclares: `listing_search_expected`, `search_terms_rebuild`,
  `find_search_off`, `search_query`. Writes every shown ad's record again.
- Proofs: (a)–(f).
- New md5: `search_query(text)` `f19c7a478f692b99ff1bb8631100b7ba`. Every other
  body is as stop 1 lists it.

Files 1 and 3 are unchanged: sha256
`b145a9e71e29ad4229c4f6f51896a10218fc8afe453b243e0a42298e9de9b5e5` and
`eb1bf16ea215aa9c123fc5f503a8e5834ec3e9199f8794bd4305fb27d4ad3297`.

apply 6d0c2b8f → expect mark 20261229120000
apply b94e7a13 → expect mark 20261229120100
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
db:proof PASS (production-shaped) — applied 787/787, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (227 write doors), CLI 2.120.0, cold, 214 s
```

The first pass: `db:proof PASS — applied 787/787, acceptance check OK (227
write doors), CLI 2.120.0, cold, 216 s`. Search quality in both: 108/110, the
same two misses.

`bun run checks`, whole, on `c79c5c253`, before this push:

```
checks (fast): 28 PASS · 0 FAIL · 1010s
checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1121s
```

The NOT RUN reasons are stop 1's.

## Minor findings that stand

- **D, E, F, G** as in stop 1, decided by ruling 1.
- **H** `…b94e7a13…sql`, `search_query`: a word or phrase whose category has no
  ad, but which other ads write, is still called `category`. The ads found are
  those that write it. For a phrase, the words' other names are not tried. No
  change is asked for here.

## Limits

- Not run: SRCH-7, SRCH-8, SRU-3 and the OWED RUN. The browser lanes and the
  database security lints are skipped while the pull request is a draft.
- The staging preflight will answer "STAGING BEHIND" until the three marks are
  applied.
