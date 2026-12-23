QUESTION — cursor-s5-a STEP 1: the census disproves premises of contracts 1, 3, 4 and 7; five rulings needed

DONE: STEP 0; STEP 1 in part (the items named under CENSUS SO FAR)
LEFT: STEP 1's remaining items, STEPS 2 to 8 (no migration, patch, route, guard or test is written)
CI: the base, dev `4c9cb1231b0effe94dc224f86d073bc753f8d7a0`:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `4c9cb1231b0effe94dc224f86d073bc753f8d7a0` (short `4c9cb12`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-22T13:34:40Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51066287736
```

FILES:

```
docs/governance/briefs/cursor-s5-a.md
roadmap.md
```

Review: READY · 0 BLOCKER · 0 MAJOR · 0 MINOR · on 41aee24 · tree d133cd2c232643bb7779f235f32c852ced94e22f

This report takes the name `stop-1`, so the migration stop of STEP 3 will be `stop-2`.

## Q1 — a price edit would leave `feed_index.cmp_price` stale (contract 4)

- `feed_index_on_listing_update` refreshes only when `status`, `published_at`, `category_id`, `location_id`, `tier`
  or `sold_at` changes (`supabase/migrations/20261015023155_3600a562-cf32-4d54-9319-940dfc144aeb.sql:150-156`).
- `edit_my_listing` keeps the status for a price-only edit
  (`supabase/migrations/20261221061900_b97b51ab-2a13-4fe2-ad64-3cf44c6b0dcd.sql:176-233`).
- Contract 4's new price trigger calls `listing_facets_refresh` alone, which does not write `feed_index`, and
  `facets_off` compares facet rows alone. The stored comparison price would stay old until a rate move or an
  unrelated refresh, and both price sorts read it.

Proposed: the new trigger calls `listing_find_refresh` when `price_amount`, `price_currency`, `price_mode` or
`price_period` changes, and `listing_facets_refresh` when only `attributes` changes.

## Q2 — there is no photo trigger to call from (contract 4)

Contract 4 says "the photo triggers that change a cover call it too". `listing_photos` has two triggers:
`acceptance_guard` (`20261021035320_…sql:134-136`) and `listing_photos_files_queue`
(`20261129145400_…sql:108-109`). Neither refreshes anything, so the `$photo` row would go stale when a photo is
added, removed or approved.

Proposed: new statement-level AFTER INSERT, UPDATE and DELETE triggers on `listing_photos` that call
`listing_facets_refresh` for the ads touched.

## Q3 — existing tests with exact lists (contracts 1, 3 and 4)

- FE-13 (`e2e/feed-index.spec.ts:417-436`) asserts the nine keys of `feed_index_check_sweep`'s answer. Contract 4
  adds `facets_off`. It is a browser spec at the base, so THE RED LAW (3) and rule 20 need the edit named.
  Proposed: the ruling names FE-13 and the new keys, `facets_off` (the check's) and `facets_repaired` (the sweep's
  "how many"), and adds that spec to the scope.
- CF-JOBS-1 (`scripts/conformance/scheduled-jobs.test.ts:41-66`) pins seventeen job names and eleven `job_run`
  lines. The three new jobs make them twenty and fourteen.
- SLB-9 (`scripts/security-lints.test.ts:95-112`) pins the lint baseline's names. A lint in `security_lints()`
  (contract 3) needs one line in `scripts/security-lints-baseline.json` and one name in SLB-9.

I read CF-JOBS-1 and SLB-9 as covered by the brief's "mechanical edit a standing conformance guard demands".
Please confirm that for both.

## Q4 — three more functions build a `coverPhotoId` object (contract 7, FRD-2)

The brief's consumers are `feed_page` and `seller_feed_page`. The newest declarations of `my_listings` and
`my_listing` (`20261126023616_…sql:32` and `:171`) and of `my_saved_listings` (`20261130050700_…sql:693`) build one
too, so FRD-2 as worded would fail on all three, and its allowlist admits only contract 8's reason.

Proposed: three standing allowlist lines, each with its own reason (the owner's rows for the first two; the saver's
list, which carries `savedAt` and an unavailable form, for the third). No redeclaration in this task.

## Q5 — rule 30 against contract 1's table shapes

Rule 30 says "a column naming a person references `public.profiles(user_id)`" and "every table has `created_at` /
`updated_at`". Contract 1 writes `set_by uuid NOT NULL` with no reference, and the contracts' new tables have no
such timestamps.

Proposed: `set_by` references `public.profiles(user_id)` and gets its `e2e/helpers/pool-reset-map.ts` line; the
columns stay otherwise as the contracts write them (as `feed_reindex_queue` does), recorded as the exception.

## CENSUS SO FAR

- premises (1): both dials are in `src/lib/dials.ts:156-165`.
- premises (2): the seven callers named in the brief are the newest-declaration callers of `feed_index_refresh`.
- premises (3): the lint home is `security_lints()` (`20261209050600_…sql`), read by `scripts/security-lints.ts`
  against `scripts/security-lints-baseline.json`.
- premises (4): `validate_listing_attributes`, four arguments, has the stated md5 (the answer forms are not yet read).
- premises (6): the only `from("languages")` readers found in `src/` select `code, rtl`
  (`src/server/mail/mail-words.ts:63,75`); the other language reads go through RPCs.
- premises (7): computed from the Base's files, `feed_index_refresh`, `feed_index_check`, `feed_page`,
  `seller_feed_page`, the importer's four bodies match the brief. The callers' md5s at the Base:
  `feed_index_check_sweep` a0bc8809aa25ff0b71bbded89e29c15f, `…_on_listing_insert`
  43184f599e49db90f191e23adf41d446, `…_on_listing_update` f3c47c62acda88445645717aea936dcb, `…_on_place_insert`
  aab693ca9b6d19ef06b26a2beccbb8f5, `…_on_place_update` 5eb21471d7de19099ff694eac03acdba, `…_on_place_delete`
  bb05d9c33d602370c474e5adca5cd91f, `feed_reindex_sweep` 24e5f47b90fa917d0b10b0c9b04b7374. `security_lints`
  c27f2d3efcd2c9ac7d907e75c0fc72e3.
- definition: no function reads the facet or rate tables; `feed_index_refresh` alone writes `feed_index`.
- old-file-readers (export): CSV headers come from the registry's columns (`src/server/imports/csv.ts:49-50`), so
  the export's new key changes no header.
- COUNT: `rg -l` answers 24, which counts files; 31 functions' newest declarations use the DECLARE form.
- patches: `git apply --check` passes for both, each alone, on the Base.
- findings: under `no-new-string`, the three new jobs show their identifiers on the operations screen
  (`src/features/admin-operations/job-names.ts` has no name for them).

## CHECKS

- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-s5-a.md --root .`: `[check-go] no finding`.
- `bunx vitest run scripts --maxWorkers=2`: 210 files passed; 1278 tests passed, 1 skipped.
- `bun run checks`: not run; this push holds records only.
- One command of mine was refused by the hook (rule 50, code-string): I fed a Python snippet on standard input to
  compare the carrier's text with the brief file. I did not retry it. The brief's sha256 was proven with `shasum`.
