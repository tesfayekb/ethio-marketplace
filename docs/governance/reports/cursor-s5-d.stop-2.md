MIGRATION — cursor-s5-d part ruling 1: one further file (the teller's queue and the rename)

DONE: ruling 1, steps 1 to 4 (up to this stop); the brief's STEP 0 to STEP 3 stand as in stop 1
LEFT: the staging apply and read-back of c17e4d90, then the brief's STEP 4 with the OWED RUN, and STEP 5

CI: my two new commits are not yet run. The last run read is the pull request's on the Base:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `01fb3cf8bf1d0efb8eb6f7010287cbabcc318a74` (short `01fb3cf`)
- Conclusion: **FAILURE**
- Completed (UTC): 2026-12-27T15:00:15Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52124938185
```

The one red in it is `E2E preflight (migration parity, staging)`, the red the brief named; it was not re-run.

`origin/dev` has moved: [#276](https://github.com/tesfayekb/ethio-marketplace/pull/276) merged as `0a1be9e91` (2026-12-27T16:16:34Z), while the checks below were running. It changes eight files this lane changes too: `src/features/notices/notice-words.ts`, the six locale files (`en-` and `am-` for admin, mail, member) and `src/routeTree.gen.ts`; it adds no migration. GitHub answers #277 `MERGEABLE`. I did not merge or rebase. Every result below is from this branch's own tree, not from the merge with the new `dev`, which the next CI run tests.

FILES: `git diff --name-only bbea5f558` (69 files, and this report)

```
docs/features/feed-engine.md
docs/features/notifications-core.md
docs/features/routes.md
docs/features/saved.md
docs/governance/briefs/cursor-s5-d-ruling-1.md
docs/governance/briefs/cursor-s5-d.md
docs/governance/reports/cursor-s5-d.stop-1.md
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
supabase/migrations/20261228100200_c17e4d90-6b2a-4f38-8d55-0e9a73bc4f12.sql
```

Review: READY · 0 BLOCKER · 0 MAJOR · 11 MINOR · on fdf4ed4 · tree b66899e606a3618b3c534e663810c97c6664147c

## Commits since stop 1

- `f18ef2256` cursor-s5-d: ruling 1 saved
- `fdf4ed444` cursor-s5-d: ruling 1's patch c5d-2-teller applied

The ruling's sha256 (`7930fc80365aacec41b69920fe93b19ca249cbf5a7de902102c3c037f48a465f`) and the patch's (`cd690998c2a6f9aa258eb5fcb5cbf1e5cf2a35d9eebea82be89eaf84837e14d5`) matched; the patch passed `git apply --check` and applied whole.

## The file

### `supabase/migrations/20261228100200_c17e4d90-6b2a-4f38-8d55-0e9a73bc4f12.sql`

- sha256: `a7516ab86fbf0f0418136bc6a7dfd461c7ab1afcc2fbe6d3ab565bf805053cff`
- mark: `20261228120200`
- creates nothing; redeclares `saved_search_set` and `saved_news_tell`, and restates their grants
- proofs: (a) the two bodies and their grants; (b) of three persons the one with a live drop alone is told, not the one whose ad was removed and not the closed account; (c) a new name sent with alerts that are on keeps what is owed, and alerts turned on drop what came before
- md5 of bodies, `md5(replace(prosrc, chr(13), ''))`:
  - `saved_search_set` `d6568a766a0d77f57500286e1f45d1d1`
  - `saved_news_tell` `7daacd3d8b47c5838ad204ada8ab3d83`

apply c17e4d90 → expect mark 20261228120200

Each body, diffed against file 2's: `saved_search_set` marks what came before as told only when the search was not telling already; `saved_news_tell` puts in its queue only persons with a live ad to tell, and only active accounts. Nothing else differs.

## Gates

- `db:proof PASS (production-shaped) — applied 784/784, the turn's 4 file(s) applied after the reference rows were planted, acceptance check OK (225 write doors), CLI 2.120.0, cold, 227 s`
- `bash scripts/check-migrations.sh`: `Self-marking guard OK (floor 20260817054246).` and `Migration guard OK.`
- Migration-reading conformance tests: 18 files, 173 tests passed
- pre-stop scan: 7 of 8, c17e4d90 — point 4 in part (finding 11 below)
- `checks (fast): 28 PASS · 0 FAIL · 1032s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
- `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1137s` (Typecheck and Lint among the passes; 0 NEAR; the NOT RUN reasons as in stop 1)
- `bunx vitest run scripts --maxWorkers=2` on this stop's tree:

```
 Test Files  235 passed (235)
      Tests  1363 passed | 1 skipped (1364)
   Start at  11:17:37
   Duration  255.25s (transform 3.15s, setup 802ms, import 66.17s, tests 425.61s, environment 449ms)
```

STOP REDS: the staging preflight alone, until the apply; no other red is expected.

## Findings

Closed since stop 1: its MAJOR 1 (INC-2018) and findings 3 (INC-2019) and 4 (for this job; its sibling is INC-2020) by this file; finding 2 by the ruling's withdrawal of "or changed".

Open, all MINOR:

- 1 and 2: stop 1's findings 5 (INC-2021) and 13 (INC-2022)
- 3 to 9: stop 1's findings 6 to 12, which the ruling leaves as they are
- 10. `20261228100200` proof (b) does not show that a removed ad's person holds no place in the queue: file 2's body told that person nothing either, and the queue's place shows only at the 5,000 limit. What the proof would catch in the old body is the closed account.
- 11. `20261228100200` proof (c) reads two of staff's rows without parking them (`saved_searches_max`, `saved_alerts_max`), and (b) needs the event `ads.saved_news` switched on (rule 30, scan point 4). Staff who set the alerts limit to 0, or switched the event off, before an apply would see the proof fail. On production the four files apply in one sequence, after file 1 seeds the rows.

Records, for the report: INC-2018 to INC-2022 and the ruling's decisions.
