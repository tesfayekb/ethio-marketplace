MIGRATION — cursor-s5-d part STEP 3: three migration files (rates, saved ads, saved searches and the daily notice)

DONE: STEP 0, STEP 1 (census below), STEP 2 (findings below), STEP 3 up to this stop
LEFT: the staging apply and read-back (supervisor and operator), then STEP 4 (SVN-1 to SVN-5 and the owed run) and STEP 5

CI: my commits are not yet run. The last run read is dev's at the Base:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `bbea5f558678a1becb82814fa89dbb6695d4563c` (short `bbea5f5`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-27T12:31:57Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52106941229
```

FILES: `git diff --name-only bbea5f558` (66 files, and this report)

```
docs/features/feed-engine.md
docs/features/notifications-core.md
docs/features/routes.md
docs/features/saved.md
docs/governance/briefs/cursor-s5-d.md
e2e/auth-callback.spec.ts
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/scratch-market-rows.ts
e2e/helpers/ui.ts
e2e/helpers/users.ts
e2e/legal-accept.spec.ts
e2e/saved-searches.spec.ts
e2e/shell.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/address-requests.test.ts
scripts/conformance/door-words-allowlist.txt
scripts/conformance/door-words.test.ts
scripts/conformance/market-columns.txt
scripts/conformance/messages-doors.ts
scripts/conformance/page-wide-selectors.test.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/schema-template-allowlist.txt
scripts/conformance/screening-hooks.txt
scripts/doors/allowances/standing-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/feed-bench.test.ts
scripts/feed-bench.ts
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/admin-operations/job-names.ts
src/features/notices/notice-places.test.ts
src/features/notices/notice-row.tsx
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/am-mail.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-admin.ts
src/i18n/locales/en-mail.ts
src/i18n/locales/en-member.ts
src/i18n/mail-words.census.test.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
src/lib/schemas/jobs.ts
src/routeTree.gen.ts
src/routes/api/feed.cards.ts
src/routes/api/feed.readers.test.ts
src/server/catalog-find.server.ts
src/server/jobs/fx-fetch.test.ts
src/server/jobs/fx-fetch.ts
src/server/jobs/route.ts
src/server/rates/fetch.test.ts
src/server/rates/fetch.ts
supabase/migrations/20261228090000_9b6f1c3e-27d4-4a58-9e0b-5d1c7a42f6e3.sql
supabase/migrations/20261228100000_4e7b91c3-2d68-4f05-9a3e-b1c06d8f5a27.sql
supabase/migrations/20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql
```

Review: READY · 0 BLOCKER · 1 MAJOR · 12 MINOR · on c7acd8b · tree 76dd8a582c2ff5c44ed37955d5912408c3bc6615

## Commits

- `d3333d62c` cursor-s5-d: task saved
- `c7acd8b7e` cursor-s5-d: the supervisor's patch c5d-1-saved applied

`origin/dev` is still the Base (`bbea5f558`), its tree `0b3430489d1d5b82f449ab30b4d58beb253069bf`, the one the brief names. Both sha256 values matched and the patch applied whole. `scripts/conformance/briefs-allowlist.txt` held comments only, so no line was removed.

Open pull requests now: #276 (`lovable/next`), opened after the turn began. Its file list shares no path with this turn.

## The three files

### `supabase/migrations/20261228090000_9b6f1c3e-27d4-4a58-9e0b-5d1c7a42f6e3.sql`

- sha256: `0bcc2f361d01055c786b879d9a40cf89eb7ccc6792009e6c77062755009fbe6a`
- mark: `20261228110000`
- creates `fx_held_rates` (closed to both browser roles); redeclares `fx_store`; adds the job `fx-fetch` (route job, `10 3 * * *`)
- proofs: a far reading is held; a later day's reading within 30% of the held one is stored (scratch currency)
- md5 of bodies:
  - `fx_store` `54f22dc9f170c30abc2a649c4df06b5d`

apply 9b6f1c3e → expect mark 20261228110000

### `supabase/migrations/20261228100000_4e7b91c3-2d68-4f05-9a3e-b1c06d8f5a27.sql`

- sha256: `4ae5bd169c8d76c0c689f5e2f211b8d92b058ac6b717727c4c1ca7619e474ce2`
- mark: `20261228120000`
- creates six `search_settings` rows, `countries.saved_news_hour`, five columns of `saved_listings`, the tables `listing_price_moves` and `saved_search_mark`, the trigger `saved_price_moved`, `search_number`, `saved_state`, `save_listing_note`, `find_cards`; redeclares `save_listing`, `my_saved_listings`, `find_count`
- proofs: on scratch rows inside a rollback (the price of the day, a drop, the note, the limit, the cards, the count's cap)
- md5 of bodies:
  - `search_number` `b11ae558bf2691354f11014b397e762d`
  - `saved_price_moved` `ce1f91bce797cb9c7625d7e290a493da`
  - `save_listing` `f0b95031e98f5b59cedb4d4928b5cffd`
  - `my_saved_listings` `bcf1e990205936a792a3c97c43441679`
  - `saved_state` `30b929133a59b4af4df4b854f0a18938`
  - `save_listing_note` `0deb9349f477b23155872d90ceeec5a2`
  - `find_cards` `c35a99b542aac0d1855cf55b72ee838d`
  - `find_count` `4a1b998b824d8724bc99666318256cae`

apply 4e7b91c3 → expect mark 20261228120000

### `supabase/migrations/20261228100100_8a20f6d4-51b9-4c7e-8e13-7f92ab3c0d61.sql`

- sha256: `6c524a5ab285ce7f45c1b4e7a27000d53ae3a79a2e26101c4cb71fd30b14275a`
- mark: `20261228120100`
- creates `saved_searches`, `saved_search_hits`, the dial `saved_search`, `saved_find`, `saved_search_read`, the doors `save_search`, `my_saved_searches`, `saved_search_set`, `saved_search_opened`, `saved_search_delete`, `saved_moved`, `saved_search_match`, `saved_news_tell`, the event `ads.saved_news` with its e-mail, the jobs `saved-match` and `saved-news`, an index on `listings.published_first_at`; redeclares `notice_facts_ok`
- proofs: on scratch rows inside a rollback (the doors and their refusals, the matcher, the teller, the list's count, rest and wake)
- md5 of bodies:
  - `saved_find` `1d6b86b7ce2be446d2d694f6bf67921b`
  - `saved_search_read` `2a8f2fa7edf45c619a870f5dd68990c8`
  - `save_search` `605f69df1c5d0e2fededda06a6e5f512`
  - `my_saved_searches` `84b6bf0ab9e04a8dd7eb8f5bf2a03bcf`
  - `saved_search_set` `679cbddc91b116d00661f263dc89e754`
  - `saved_search_opened` `fc7c52a64ded3970d1687ff0fe06739f`
  - `saved_search_delete` `81f83e1129b86de73943a75684d2b9c3`
  - `saved_moved` `efc3e023059d5a9c824f43039b38cec5`
  - `saved_search_match` `945ed0df42c8a4e962ccc77ce76bb093`
  - `saved_news_tell` `773dba05fbc8a7addea5c0b21e70df37`
  - `notice_facts_ok` `110b6a6d12b5ed2783b499450b22bec5`

apply 8a20f6d4 → expect mark 20261228120100

The md5 values are `md5(replace(prosrc, chr(13), ''))` computed from the files' text; each equals the value its file declares.

Redeclared bodies, each diffed against its newest earlier declaration: `fx_store` (the held rate), `save_listing` (the limit, the price of the day), `my_saved_listings` (two members; `door_context` moved into the body; the cursor's uuid through `json_uuid`), `find_count` (the cap from `count_most`), `notice_facts_ok` (three keys). Nothing else differs.

## Gates

- `db:proof PASS (production-shaped) — applied 783/783, the turn's 3 file(s) applied after the reference rows were planted, acceptance check OK (225 write doors), CLI 2.120.0, cold, 203 s`
- `bash scripts/check-migrations.sh`: `Self-marking guard OK (floor 20260817054246).` and `Migration guard OK.`
- Migration-reading conformance tests: 18 files, 173 tests passed
- pre-stop scan: 7 of 8, 9b6f1c3e 4e7b91c3 8a20f6d4 — point 6 in part: file 1's pre-check reads mark `20261227120100`, not file 0's `20261228110000`
- `bun run typecheck` and `bun run lint`: exit 0. `bun run i18n:usage`: no file changed
- `checks (fast): 28 PASS · 0 FAIL · 1087s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
- `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1186s`
- NOT RUN, by reason: dependencies already installed (6); the staging preflight needs staging credentials (4); the e2e merge needs CI's lanes (6); promote is CI's (4); steps that read the Actions API or upload to GitHub (7); gitleaks and actionlint are linux/x64 binaries (2); the job-times fetch would make the clone shallow (1)
- `bunx vitest run scripts --maxWorkers=2` on this stop's tree:

```
 Test Files  235 passed (235)
      Tests  1363 passed | 1 skipped (1364)
   Start at  09:41:16
   Duration  238.94s (transform 2.99s, setup 749ms, import 61.09s, tests 399.61s, environment 431ms)
```

STOP REDS: the staging preflight ("STAGING BEHIND") until the apply; no other red is expected.

## STEP 1 — the census

**consumers**

- `save_listing`, `my_saved_listings`: use (redeclared, members and one refusal more)
- `unsave_listing`, `listing_viewer_state`, `listing_counts`, `saved_gone_notify`, `public_listing_json`: use `saved_listings`, unchanged; `listing_saved` was already dropped at the Base
- `src/features/ad-page/save.ts`: uses, unchanged (reads by named members)
- `find_count` and `/api/feed/count`: use; the answer's form is unchanged

**definition**

- `saved_listings` is read by `save_listing`, `my_saved_listings`, `saved_state`, `save_listing_note`, `saved_price_moved`, `saved_news_tell`, `unsave_listing`, `listing_viewer_state`, `listing_counts`, `saved_gone_notify`, `public_listing_json`
- `saved_searches` is read by `save_search`, `my_saved_searches`, `saved_search_read`, `saved_search_set`, `saved_search_opened`, `saved_search_delete`, `saved_search_match`, `saved_news_tell`

**tests** (each reads members more, none less)

- `src/features/ad-page/save.test.ts`, `src/lib/door-error.test.ts`, `src/routes/api/feed.readers.test.ts`, `src/routes/api/search.test.ts`, `src/lib/find-reads.test.ts` (a comment), `scripts/conformance/door-words.test.ts`
- `e2e/ad-page-doors.spec.ts` (AP-24), `e2e/account-saved.spec.ts`, `e2e/auth-caller-gates.spec.ts`, `e2e/ad-page.spec.ts`, `e2e/find-bar.spec.ts`, `e2e/saved-searches.spec.ts`
- Existing assertions the patch changes: `address-requests.test.ts` (one route more); `scheduled-jobs.test.ts` (32 jobs, 22 through `job_run`); `door-words.test.ts` (the planted fixture gains `savedLimit`); `mail-words.census.test.ts` (three facts); the three notice tests (one event, 54 keys); `feed.readers.test.ts` (FNDR-7 added); `feed-bench.test.ts` (FB-19 added); five selectors in four browser files now start at `main`

**lists** (contract 7, each with what reads it)

- doors' manifest and standing allowlist: `scripts/doors/check-doors.test.ts`; permission register: `scripts/doors/permission-register.test.ts`
- public surface: `scripts/public-surface.test.ts`; acceptance doors: `scripts/check-acceptance-doors.ts` (in `db:proof` and CI)
- refusal classes: `refusal-readers.test.ts`; door words: `door-words.test.ts`
- screening hooks: `screening-hooks.test.ts`; market columns: `market-columns.test.ts`
- messages' doors: `messages-store.test.ts`; notice events: `notice-events.test.ts`, `notice-words.census.test.ts`
- job names: `job-names.census.test.ts`; scheduled jobs: `scheduled-jobs.test.ts`
- schema template: `schema-template.test.ts`; `e2e-select.ts`: `e2e-select.test.ts`
- pool reset map: `src/test/pool-reset-map.test.ts`; address-dialled routes: `address-requests.test.ts`; scratch market remover: `e2e-helpers.test.ts`
- generated lists: `door-words.test.ts`, `messages-store.test.ts`, `door-permissions.test.ts`; route tree and client types: `bun run typecheck`
- dials: `dials.test.ts`

CENSUS-ITEM old-file-readers: not applicable — no answer loses a member and no file moves.

CENSUS-ITEM second-readers: not applicable — no export under `src/` changes its form.

**chunk-graph**: `notice-words` (the words and the `/account/saved` link), `en-member` and `am-member`, `en-mail` and `am-mail`, `en-admin` and `am-admin`, `admin.operations` (job names), `wizard` (the `findCardsAddress` dial)

CENSUS-ITEM environments: not applicable — no build option changes.

**mechanisms**: `find_scope`, `find_normalise` (newest in `20261227130000_7d3f0a52…`), `find_passing` and `feed_index`; `notify_emit` and `notice_events`; `scheduled_jobs` and `job_run`; `src/server/jobs/route.ts` with `runLeasedJob`; `upstream`; `search_settings`. Read before the files were judged.

**first-download**: the entry is unchanged (JS 220.8/222 KiB, CSS 22.5/24). No ceiling moved, 0 NEAR. Base and tree were both built here.

- Chunks, gzipped: `en-member` +84 B, `am-member` +118 B, `en-admin` +64 B, `am-admin` +80 B, `en-mail` +68 B, `am-mail` +78 B, `notice-words` +41 B, `admin.operations` +31 B (three job names), `wizard` +14 B (the dial)
- Pages +0.1 KiB: `/admin/attributes`, `/admin/categories`, `/admin/inbox`, `/admin/inbox_/answers`, `/admin/inbox_/reports`, `/admin/monetisation`, `/admin/notices`, `/admin/places`, `/admin/search`, `/admin/translations_/$lang`, `/my-listings_/settings`
- `/account_/legal` −0.1 KiB (rounding); every other page unchanged

**premises**

1. Holds: the grep answers nothing under `supabase/migrations` and `scripts`; under `src/` only `number-names.ts` and the two admin string files.
2. Holds: `db:proof` passed, every pre-check's md5 included.
3. Holds: FB-19 passes.
4. Holds: file 1's proof (e) ran in `db:proof`.
5. Holds: `fx_store` appears under `src/` in `types.ts:12004` alone.
6. Holds: CF-E2E-PAGE-1 and 2 pass.
7. Holds: `catalog-find.server.ts:73` read `isE2E ? 2` at the Base; `stand-in.test.ts` passes.

**callee-codes**

- `door_context`: `notSignedIn`, `accountDeactivated`, `rateLimited`; each shell door answers them through `door_refused`
- `door_refuse`: raises `P0D01`; the shell catches it, and `saved_search_read` catches it into `reads_code`
- `find_scope`: `unknownCategory`, `unknownPlace`; passed to the caller of `save_search`, or kept as the search's `readsCode`
- `find_normalise`: `badFind`, `badFilterValue`, `tooManyFilters`, `unknownCurrency`, `unknownFilter`; the same two ways
- `notify_emit`: an id (the teller marks what it told); NULL, event off or hourly cap (the teller goes on and marks nothing); a raise (counted as failed)

**whole-app-calls**

- security lints: affected (new definer functions); the migration guard passed, CI's advisor lints judge on their lane
- doors manifest: affected (nine lines: seven new doors, two changed)
- notice censuses: affected (one event)
- scheduled jobs census: affected (three jobs)
- failure crawl: not affected (no `/api/feed` in its helpers)

**gate-reach**: no permission is added and no existing caller asks a new gate. The SVN doors are opened by a signed-in person's session, the matcher and teller by the service client.

**seeded-gates**: the dials `save` and `saved_search`, spent by leased test accounts; no feature switch and no real row; SVN-3 removes its scratch market. The proofs park four staff limit rows inside their rollback (`saved_ads_max`, `count_most`, `saved_alerts_max`, `saved_searches_max`); the brief says three.

**user-cases**: SVN-1 to SVN-5 (written, not yet run); the bell's notice leads to the Saved page (`notice-places.test.ts`, passes).

CENSUS-ITEM permission-owner: not applicable — every door is the caller's own rows.

**queued** (at the Base): `roadmap.md:3`; `cursor-s5-c-ruling-1.md:18,19,25,29`; `cursor-s5-c.report.md:107,226,228`.

## Findings (STEP 2 and the review; nothing was edited)

MAJOR

1. `8a20f6d4:427-449` — the teller takes at most 5,000 persons by `user_id`, and a person with nothing tellable is never marked. A drop on an ad since sold or removed keeps `dropped_at`, so such persons stay candidates every hour (the same when `notify_emit` answers NULL). Past 5,000 of them, later ids are never told.

MINOR

2. `4e7b91c3:115` — contract 1 says a "lowered or changed price" is kept in `listing_price_moves`; only a lowered one is (the brief's performance line says lowered too). A price raised into a search's minimum is not found.
3. `8a20f6d4:235-237` — `IF p_alerts` also runs when alerts were already on, so a rename that sends `alerts: true` drops pending hits from the notice. The list's count is not affected.
4. `8a20f6d4:425-436` — the teller does not skip a deactivated account, and neither does `notice_outbox_claim_core`, so a closed account could get the mail (as with `ads.saved_gone` today).
5. `4e7b91c3:159-165` — `save_listing` takes no lock before its limit count, so concurrent saves can pass the limit (`save_search` locks).
6. `4e7b91c3:13` — the pre-check does not chain from file 0's mark (rule 30, scan point 6).
7. `4e7b91c3:85,96`, `8a20f6d4:77-78` — one `FOR ALL` deny policy where rule 30 names four; the effect is the same and earlier migrations use this form.
8. `4e7b91c3:200` — a saved-list cursor with a malformed uuid now answers `badShape`, before `badValue`. No caller or test depends on it.
9. `src/server/rates/fetch.ts:12,14` — the base currency is a literal, named in a comment (K4).
10. `src/server/rates/fetch.test.ts:22` — a literal stand-in key where rule 50 asks for a random one.
11. `e2e/auth-callback.spec.ts:59-60` — the two "no such field" assertions now look inside `main` only, as contract 0b directs.
12. `scripts/e2e-select.test.ts` — named in SCOPE, not changed.
13. `src/server/catalog-find.server.ts:30` — the test's rate-key header is still gated on the build flag alone, so a development server honours it (sibling of INC-2007, K2).

Also noted, no action needed: contract 7 says the types gain three `search_settings` columns, which the Base's `types.ts` already had. Both new files' `-- e2e-areas:` lines name `saved`, which is no area, so every spec is selected.

## Limits and a slip

- SVN-1 to SVN-5 and the owed run have not run; they need the apply.
- `slip —` during the review I passed a short read-only script to `python3` on standard input. The hook refused it under rule 50 and nothing ran; I read the same facts with the search tool.
- Scratch, yours to remove: `/tmp/ethio-scratch/cursor-s5-d/` (the Base's copy and build, logs, two small scripts and the bodies they wrote).
