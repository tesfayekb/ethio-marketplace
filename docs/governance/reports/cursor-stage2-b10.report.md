# Stage 2, Cursor's task b10: the notifications core — report
Base: dev 99d8c65a9 · Final commit: b5b557a4e · Brief: docs/governance/briefs/cursor-stage2-b10.md (sha256 cb3e42c6e6fd483139fff89c9ccf97d641d9c71199760f2a949adb14bf7feca6) · Ruling: docs/governance/briefs/cursor-stage2-b10-ruling-1.md (sha256 0b0f3436bd4e8579bc9e9ca30b254611c41c0d325d6775c4987d1632ad2e4f01)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on b5b557a

CI at the base: dev 99d8c65a9 was SUCCESS (run 48905361388, read at the stop). CI on this pull request's last code commit: see §11.

## 1. Done / not done, by part and step

Done, in order:
- Chat 1 (the stop, `docs/governance/reports/cursor-stage2-b10.stop-1.md`): steps 0 to 3. Part A (the seven tables, `notice_facts_ok`, the seeds), part B (`notify_emit`), part C (the four trigger functions and their triggers), part D (`notices_staff_scope` and the four doors), part E (`notices_prune` and its job), the SCRIPTS patch (the notice census CF-NTC-1 to CF-NTC-4), the guide `docs/features/notifications-core.md`. Five migration files, written and proven by `bun run db:proof`, not applied by me.
- The supervisor's ruling 1 saved byte for byte (`5fc6d2ac9`, sha256 equal to the carrier's: 0b0f3436…4e01). It records that the five files were applied on ethio-staging and read back, and answers the eight questions and accepts the fourteen departures.
- Step 4 (`e60b307d1`): the supervisor's client-types patch, applied by `git apply` from `/Users/tesfayemackbookpro/Downloads/cursor-stage2-b10-ruling-1` in its own commit, never committed as a file. It adds 308 lines to `src/integrations/supabase/types.ts`: the eight tables (`notice_audit_actions`, `notice_channels`, `notice_event_channels`, `notice_events`, `notice_outbox`, `notice_seen`, `notices`, `notices_prune_runs`) and the eight functions (`admin_screening_notices`, `my_notices`, `my_notices_seen`, `my_notices_unseen`, `notice_facts_ok`, `notices_prune`, `notices_staff_scope`, `notify_emit`). `scripts/conformance/executor-hooks.test.ts` and `scripts/conformance/type-casts.test.ts` pass on the patched tree (they are inside the whole `bunx vitest run scripts` run of §5).
- Step 5 (`b5b557a4e`): `e2e/notifications-core.spec.ts` (NTC-1 to NTC-10), its helper `e2e/helpers/notice-paths.ts`, its line in the screening area of `scripts/e2e-select.ts` and the selector test SEL-4 in `scripts/e2e-select.test.ts`, the four `grant-without-caller` lines leaving `scripts/doors/check-doors-allowlist.txt` in the same commit, and the feature guide's browser-tests section. NTC-1 to NTC-10 each run alone, both projects, retries 0: green (§5). The owed runs: `e2e/my-listings-screening.spec.ts` and `e2e/admin-screening.spec.ts` whole, both projects, green; `e2e/screening-pipeline.spec.ts` whole is NOT one green run, see §5 and §12 for exactly what ran and why.
- Step 6: typecheck, lint, `bunx vitest run scripts --maxWorkers=2`, `bun run checks`, `check-go`, the first-download comparison with the base, the self-review, `gh pr ready 205`, one push of `cursor/stage2-b10`.
- Step 7: this report.

Not done and not mine: the apply on ethio-prod (the operator's, after the merge, §10 "Operator's steps"); the pull request is never merged by me; the notice screens (LS2H) and the e-mail channel (b11) follow.

## 2. Files changed

`git diff --name-only 99d8c65a9` at the last code commit (32 files; this report is added by its own commit):

```
docs/features/admin-screening.md
docs/features/notifications-core.md
docs/governance/briefs/cursor-stage2-b10-ruling-1.md
docs/governance/briefs/cursor-stage2-b10.md
docs/governance/reports/cursor-stage2-b10.stop-1.md
e2e/helpers/notice-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/notifications-core.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/notice-events.test.ts
scripts/conformance/notice-events.ts
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/wired.test.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/notices/allowlist.txt
scripts/notices/audit-actions.txt
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
src/features/permissions/door-permissions.generated.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql
supabase/migrations/20261212010700_90668941-2466-4e75-9a65-abf7d8dacc0b.sql
supabase/migrations/20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql
supabase/migrations/20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql
supabase/migrations/20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql
```

New files, proven by `git ls-files --error-unmatch`: `e2e/helpers/notice-paths.ts` and `e2e/notifications-core.spec.ts` (the brief's SCOPE: "a new helper file beside it when one is needed (no existing helper file changes)"). `roadmap.md`: line 3 only (`git diff 99d8c65a9 -- roadmap.md` is the one line). No i18n file is in the list (`git diff --name-only 99d8c65a9 | grep -ci "i18n\|locales"` answers 0). `scripts/doors/check-doors-allowlist.txt` is not in the list: its four lines were added at the stop and left in the spec's commit, so it equals the base (160 lines before, 160 after).

## 3. Behaviour contract — answer tables before → after

Nothing an existing route, door or screen answers changes. The four tables a trigger is added to (`listings`, `screening_appeals`, `screening_jobs`, `audit_log`) are written by the triggers' functions never: they write only `notices` and `notice_outbox`.

| Thing | At 99d8c65a9 | After |
| --- | --- | --- |
| An ad's UPDATE of `status` to a decision status (`transition_listing_core` is the only writer that can) | nothing beside the update | a deferred constraint trigger, at commit, raises `listing.person_decision` (a person's verdict), `listing.held` + `staff.severe_hold` (a hold, in the ad's `home_country_code`), `listing.needs_edits` (a refusal whose codes are all `fixable`, at least one) or `listing.refused`; an automatic pass or reduce, an appeal's answer verdict, any other status, tell nothing. The UPDATE's own answer is unchanged. |
| `screening_appeals.state` leaves `open` | nothing | `appeal.result` to the appellant (facts `listing`, `appeal`, `level`, `state` = `overturned` / `upheld`; `left` when upheld with no answer verdict) |
| `screening_jobs.state` to `failed` | nothing | `staff.item_failed` in the ad's country (none when the job has no ad) |
| An `audit_log` row whose action is a `yes` line of `scripts/notices/audit-actions.txt` | nothing | `staff.setting_changed` (no country) |
| `my_notices(p_limit integer default 20, p_before uuid default null)` | absent | `{items, next, unseen}`; item keys `created_at, event, facts, id, listing, seen` (`listing` is `{id, public_id, title}` of the caller's own ad named by the fact `listing`, else null); `badValue` for a limit outside 1 to 50 or a position that is not the caller's notice; `notSignedIn` |
| `my_notices_unseen()` | absent | `{member, staff}`; `staff` null unless the caller holds `screening:view` |
| `my_notices_seen(p_audience text)` | absent | `{seen_at}`; `badValue` for an audience that is not `member` or `staff`; dial `notice_seen` 300 in 3600 |
| `admin_screening_notices(p_limit integer default 20, p_before uuid default null)` | absent | `{items, next, unseen}`; item keys `country, created_at, event, facts, id, seen`; the shell's refusal (`permissionDenied`) for a caller without `screening:view` |
| `src/integrations/supabase/types.ts` | no notice entry | the 8 tables and 8 functions; every other line byte for byte (the patch's own proof) |

Read by the browser tests: NTC-1, NTC-3, NTC-5, NTC-6, NTC-7, NTC-9 (the shapes and refusals above, each from the helper's shape guards in `e2e/helpers/notice-paths.ts`, which fail on a key more or fewer).

## 4. Censuses

The step 1 census (consumers, definition, tests, lists, mechanisms, callee-codes, whole-app calls, seeded gates, permission owner) is the stop report's section "THE CENSUS" (`docs/governance/reports/cursor-stage2-b10.stop-1.md`); the ruling accepted it. What this chat ran again on the final tree:

- Writers of the notice tables outside this task's own files: `rg -n "notice_outbox|notice_seen|notify_emit|public\.notices|from\(\"notices\"\)" e2e src scripts` (leaving out the spec, the helper, the census and its lists, and the generated types) finds only the lists that name the tables or doors: `scripts/doors/permission-register.txt` :80 to :82, `scripts/doors/manifest.txt` :245, `scripts/acceptance-doors-allowlist.txt` :118, `scripts/public-surface-allowlist.txt` :297, `e2e/helpers/pool-reset-map.ts` :71 and :73. No other writer.
- Writes from this chat's files: `rg -n "\.(insert|update|upsert|delete)\(" e2e/notifications-core.spec.ts e2e/helpers/notice-paths.ts` finds one, `e2e/helpers/notice-paths.ts` :190, which scopes a scratch role's `user_roles` row to the scratch market. No test writes a notice, an outbox row or a seen mark but through the doors and the triggers (CF-NTC-1 judges the migrations; the spec's writes are this one line).
- K4: `rg -n "'(am|en|ET|ER)'|\"(ETB|ET|am|en)\"|'en-US'"` over the five files, `scripts/conformance/notice-events.ts` and its test, the spec and the helper finds none.
- Migrations' grants and definers: the `GRANT` lines of the five files give the tables and `notices_staff_scope`, `notify_emit`, `notices_prune` to `service_role` alone, and the four doors to `authenticated` and `service_role`; every `SECURITY DEFINER` function carries `SET search_path TO 'public'` (the two header-comment lines in files 2 and 3 that mention the words are not functions). Each migration's SHA-256 equals the stop's table (§9).
- Doors: `bun scripts/doors/check-doors.ts static`: "check-doors self-test OK: 36 finding kinds fired on their planted fixtures, the clean pair fired nothing" and "check-doors static OK: 275 manifest lines reconcile with the migrations' catalogue", with the four `grant-without-caller` lines gone.
- The helper census CF-HELPERS (`scripts/conformance/e2e-helpers.test.ts`) found three reads of `.data` with no read of `error` in the first version of the spec (`e2e/notifications-core.spec.ts`, two `my_notices_unseen` reads and the `notice_seen` control read); fixed before the commit (§5).

## 5. Tests

Ids added: NTC-1 to NTC-10 (`e2e/notifications-core.spec.ts`), SEL-4 (`scripts/e2e-select.test.ts`). No existing test changes, no id is re-pointed. Titles begin with the id and a space, so `--grep "NTC-1 "` selects NTC-1 alone (NTC-6's title once named NTC-3; it no longer does).

Each NTC id alone, `mobile-360` and `desktop-1280`, `--retries=0`, `bun run e2e:local` (E2E values set; ethio-staging), output kept under `/tmp/ethio-scratch/cursor-stage2-b10/ntc-<n>.log`:

| id | result | `[ssr-error]` lines |
| --- | --- | --- |
| NTC-1 | 2 passed (18.1s) | 0 |
| NTC-2 | 2 passed (18.5s) | 0 |
| NTC-3 | 2 passed (24.6s) | 0 |
| NTC-4 | 2 passed (18.9s) | 0 |
| NTC-5 | 2 passed (27.3s) | 0 |
| NTC-6 | 2 passed (24.5s) | 0 |
| NTC-7 | 2 passed (21.2s) | 0 |
| NTC-8 | 2 passed (27.4s) | 0 |
| NTC-9 | 2 passed (9.9s) | 0 |
| NTC-10 | 2 passed (8.6s) | 0 |

What happened before those lines (kept as `ntc-first-pass.log`, `ntc-3.overlap.log`, `ntc-<n>.before-census-fix.log`):
- The first run of the whole file: 19 passed, 1 failed. NTC-6 on `mobile-360`: `{member: 0, staff: 2}` where the test expected 1. Cause: a scratch market's staff notices outlive the market (INC-1589, no foreign key, the reaper names no notice table) and the market's code is drawn again from the worker's five-code slot, so a new market of the same code already held an earlier test's `staff.severe_hold`. The test now reads the holder's staff count before the hold and asserts the difference (`standing + 1`), after creating the holder first; the by-fact reads (`aboutAd`) were already exact. This is not a loosened assertion: the difference is exact, and the one-notice-for-the-ad read is unchanged (Departure 3).
- `bunx vitest run scripts --maxWorkers=2`, the first time: 1 failed (CF-HELPERS, the three reads above); fixed (`unseenOf` from the helper reads the door's error and its two keys; the control read now reads its `error`), then NTC-1, NTC-6 and NTC-9 ran again alone and passed.
- The `--grep "NTC-3 "` run once also selected NTC-6, whose title carried "NTC-3 "; NTC-6's title was changed and NTC-3 ran again alone (2 passed, 24.6s).

The owed runs (the brief's OWED RUN), both projects, retries 0, whole files:
- `e2e/my-listings-screening.spec.ts`: 14 passed (1.6m), 0 `[ssr-error]`.
- `e2e/admin-screening.spec.ts`: 60 passed (6.5m), 0 `[ssr-error]`.
- `e2e/screening-pipeline.spec.ts`: two whole runs, neither all green, each failure named: (1) 64 passed, 4 failed (11.7m) — SCD-4, SCD-8, SWL-3 and SWL-4 on `mobile-360`, all with `[e2e:l2b] every user-assigned code in slot 0 is taken` (`e2e/helpers/countries.ts` :44), never an assertion: three stale scratch markets of an earlier local run held three of slot 0's five codes (§13 finding 1); `desktop-1280` (slot 1) passed all 34. (2) After the harness's own maintenance pass removed one of the four (§12), 67 passed, 1 failed (10.2m): SCD-8, SWL-3 and SWL-4 passed; SCD-4 on `mobile-360` failed at `e2e/screening-pipeline.spec.ts` :825 (its first market's switch row read 0 where it expected 1, before its own stop). SCD-4 is `@global-state`: its stop sets every switch row on staging to 0, and the `desktop-1280` run of the same file runs its own stop in the same window; that is my reading, not shown by a trace (the failure body holds no other writer), and CI runs `@global-state` tests serially (`--grep "@a11y|@global-state" --workers=1`, `scripts/ci/lane-plan.ts`). (3) SCD-4 on `mobile-360` alone, off slot 0 (it needs three codes at once and slot 0 had two; `bun run e2e:local -- e2e/notifications-core.spec.ts e2e/screening-pipeline.spec.ts --project=mobile-360 --grep "NTC-10 |SCD-4 "`, NTC-10 being the only other test): 2 passed (30.2s). So every one of the 34 tests of the file has passed on `desktop-1280` in both whole runs, and on `mobile-360` 33 passed in the second whole run and SCD-4 alone; no test of the file has failed on an assertion that names a path this task changed. CI's full lane is the proof of the file whole.
- `[ssr-error]` lines in these logs: 0, 0, 0 and 0 (the two whole `screening-pipeline` runs, the owed pair above and the alone run).

Unit and laws, on the final tree: `bun run typecheck` exit 0; `bun run lint` (`eslint . --max-warnings 0`) exit 0; `bunx vitest run scripts --maxWorkers=2`: `Test Files  198 passed (198)` · `Tests  1177 passed | 1 skipped (1178)` · `Duration  203.94s`, exit 0.

`bun run checks`, last lines (fast line, then the last line):
`checks (fast): 27 PASS · 0 FAIL · 863s — laws-first, scope, lovable-guard-ran, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)`
`checks: 39 PASS · 0 FAIL · 28 NOT RUN · 952s`
NOT RUN, each with the reason the script gave: `scope` (2 steps) and `lovable-guard-ran` read the Actions API, which exists only in a GitHub run; `build-and-check › Workflow lint (actionlint, pinned)` and `secrets-scan › Secrets scan (gitleaks, pinned)` (the pinned binaries are linux/x64, this machine is darwin/arm64; my read of every `git diff --cached` before each commit is the local substitute, CI's gitleaks is the judge); the five `Install dependencies` steps (already installed); `dependency-audit` (the advisory service is not reachable from here); `e2e-preflight` (4 steps: the staging credentials the script never holds); `e2e` (6 steps: GitHub's artifacts and the lanes' backend and browsers); `promote` (4 steps: only CI promotes); `semgrep` (2 steps: GitHub's SARIF upload). Semgrep itself ran: install, rules, self-test and scan PASS.

`bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-b10.md --at 99d8c65a9`:
```
[check-go] at 99d8c65a9e1afd3ae4879bcef0bc76af26d5956e (--at 99d8c65a9): the tree laws and every other COUNT read its snapshot …; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

First download (the brief: "a page's first download grows only by a named cause the report lists chunk by chunk"): the base tree (`git archive 99d8c65a9` into `/tmp/ethio-scratch/cursor-stage2-b10/base-tree`, `bun run build`, `node scripts/check-bundle-size.mjs`) against this tree's build, same command. 64 pages. The entry chunk and the shell chunk have the same size at one decimal (`index` 132.4 KiB, `shared-shell` 31.3 KiB; only their hashes differ); no page grows; 9 pages read 0.1 KiB smaller on this tree: `/` 231.1 → 231.0, `/account_/saved` 231.2 → 231.1, `/admin/legal_/$versionId` 298.2 → 298.1, `/admin/roles_/$roleId` 291.8 → 291.7, `/admin/safety_/languages` 327.4 → 327.3, `/c/$slug` 231.1 → 231.0, `/legal/accept` 221.6 → 221.5, `/post` 412.8 → 412.7, `/settings` 287.3 → 287.2 (KiB, gzip). I did not find the cause of the decrease (the only client-reachable files this task changes are the two generated door lists, one line each, and the type-only types file); it is not growth, and `bundle-budget` reads 0 NEAR. No ceiling moved: `scripts/route-budgets.mjs` and `scripts/check-bundle-size.mjs` are not in the diff. Scratch tree `/tmp/ethio-scratch/cursor-stage2-b10/base-tree` is the operator's to remove.

J-audit (e2e changed): J1 every fixture is a scratch row made by the existing helpers (fresh sellers, scratch staff and roles, scratch markets with their `E2E-Scratch-` names; the one new write is the scratch role's scoping at `notice-paths.ts` :190, asserted to touch exactly one row); J2 not applicable (no sweep, no catalogue key); J3 every row is reaped in `afterEach` by `reapScreening`, no real reference row is edited, and the one residue is the scratch markets' staff notices (INC-1589); J4 counts and lists are read by DB truth or by the door's own shape guard (NTC-7 reads the table's order, NTC-9 the table's marks); J5 not applicable (no locators, no page); J6 every list assertion reads the test's own ad by the fact `listing`, no real row by position; J7 each fact is seeded before it is read; J8 no `@global-state` test added (every switch row is the test's own market's); J9 no pooled identity (fresh accounts), no auth state mutated.

Red-first: the brief asks none (new tests, no defect fixed). The one red this spec showed on its way is NTC-6's, above.

## 6. K2 — siblings that bypass the mechanism

Greps run: `rg -n "scope_country\s*:" e2e`; `rg -n "refusedOn|permission denied\|row-level security" e2e/screening-pipeline.spec.ts`; `rg -n "TRIGGER_CREATE" scripts/conformance/migration-reader.ts`; `rg -n "removeScratchMarketRows|scope_country" e2e/global-setup.ts e2e/helpers/scratch-market-rows.ts`.
- Scoped staff holders are made inline by four other specs: `e2e/ad-translation-counts.spec.ts` :294 to :299 and :328 to :333 (an `update` of `user_roles`), `e2e/admin-locations.spec.ts` :1334 to :1338 (the same, by `role_id`), `e2e/door-refusals.spec.ts` :61 to :67 (an `insert`). `scopedStaffer` in `e2e/helpers/notice-paths.ts` :180 onward is a fifth form of the same concern; the brief forbids a change to an existing helper, so no shared helper was made. Left: one shared helper (`scratchStaffer` taking a country) is the supervisor's call.
- `closedTo` (`e2e/notifications-core.spec.ts` :69 onward, the four-verb closed-table check) is the form of `refusedOn` (`e2e/screening-pipeline.spec.ts` :153), copied with the table list as a parameter; the same two checks live in two files.
- The lock-order reader's trigger pattern, `scripts/conformance/migration-reader.ts` :621 (`TRIGGER_CREATE`), matches `CREATE TRIGGER` and not `CREATE CONSTRAINT TRIGGER`: file 3's deferred trigger on `listings` is invisible to the guard that judges what an ad's UPDATE reaches (INC-1521). File 3's function takes no row lock, so nothing is out of order. Not changed (outside scope); reported at the stop and again here.
- The scratch-market remover, `e2e/helpers/scratch-market-rows.ts` :154 (the `user_roles` delete by `scope_country`), and the reaper that calls it, `e2e/global-setup.ts` :855: no notice table is removed (INC-1589, below), and a market whose scoped rows include a base `user` row cannot be removed at all (§13 finding 1).
- The scratch-country draw, `e2e/helpers/countries.ts` :35 to :47, takes a random free code of the worker's five and nothing remembers which codes held notices.

## 7. Allowlists and guards

Lines before (99d8c65a9) → after (this tree), each from `wc -l`:
- `scripts/doors/manifest.txt` 282 → 286 (the four doors, their lines are in the stop report's file 4).
- `scripts/doors/permission-register.txt` 269 → 278 (the eight new tables and one `reference` line).
- `scripts/public-surface-allowlist.txt` 294 → 298 (four doors, each with its reason).
- `scripts/acceptance-doors-allowlist.txt` 147 → 148 (`my_notices_seen(text) | account | …`).
- `scripts/conformance/screening-hooks.txt` 63 → 64; `scripts/conformance/market-columns.txt` 37 → 38 (`notices.country_code | residency`); `e2e/helpers/pool-reset-map.ts` 109 → 115 (three EXEMPT entries).
- `scripts/doors/check-doors-allowlist.txt` 160 → 160: four `grant-without-caller` lines (until 2026-12-31) were added at the stop and left in the spec's commit, the day its callers landed.
- `scripts/notices/{events,audit-actions,allowlist}.txt` are new (12, 19 and 3 lines); CF-NTC-1 to CF-NTC-4 judge them and are named in `scripts/conformance/wired.test.ts` (+6 lines; the test reads `CF-NTC-4` in `scripts/conformance/notice-events.test.ts`).
- No allowlist line was added by this chat. `e2e/screening-pipeline.spec.ts`, `scripts/conformance/shared-value-tables.txt` and the lane census (`lanes.test.ts`) need no line (green without one).
Guards run: the whole `bunx vitest run scripts` (§5, including CF-NTC-1 to CF-NTC-4 with their planted bypasses, CF-HELPERS, DOORS-4 and DOORS-6, CF-SHK-1, CF-SCHEMA-TEMPLATE-1, CF-MARKET-COLUMNS-1), `check-doors` static and its self-test, `bash scripts/check-migrations.sh` through `bun run checks › migration-lint`.

## 8. Strings

None. The brief's FLAG `no-new-string`; no key is added or changed. Proven by `git diff --name-only 99d8c65a9 | grep -ci "i18n\|locales"` answering 0.

## 9. Migrations

Five files, unchanged since the stop's final tree (`git diff --stat af22afc5c HEAD -- supabase/` is empty); each applied on ethio-staging by the operator and read back by the supervisor (ruling point 1). sha256 of each in the tree now:

| file | sha256 | mark (last statement) | apply pairing |
| --- | --- | --- | --- |
| `20261212010600_97faa70d-9b13-4da9-9d59-35e744568455.sql` | c8525b473bbb1813906129abc245f16c81faf03ca6c5bcb99fb258640924eb8e | 20261212030000 | `apply 97faa70d → expect mark 20261212030000` |
| `20261212010700_90668941-2466-4e75-9a65-abf7d8dacc0b.sql` | 807d9795d837a1dd5706ba37493380b33f3906aed2d0d55ddc4d0042351fa975 | 20261212030100 | `apply 90668941 → expect mark 20261212030100` |
| `20261212010800_93608ba0-de6b-498d-b81c-ab21b28accf0.sql` | 85a93486389127ed1b382697dec58fd342d2fd234fdbbcccf57a7ef8d188ad72 | 20261212030200 | `apply 93608ba0 → expect mark 20261212030200` |
| `20261212010900_ef4b15a2-a3b3-4d37-b9e2-864ca97fcb40.sql` | cebe11252f03f3b63975f4cf42748782af4dd34240f18bffe967dae5f893e191 | 20261212030300 | `apply ef4b15a2 → expect mark 20261212030300` |
| `20261212011000_fc1be894-d07c-4e9f-9c5a-f0e3d8ed8f6b.sql` | f65c097bf475031c70732fc08dfabc58c8e8f95b2dc89f66fd9521d277829713 | 20261212030400 | `apply fc1be894 → expect mark 20261212030400` |

`bun run db:proof --fresh` on the final tree `b5b557a4e` (a first start of it was cut off by this chat's shell before it printed a verdict, so it ran again whole; the lines below are the second, complete run), the verdict line of each of its two passes:

```
db:proof PASS — applied 672/672, acceptance check OK (147 write doors), CLI 2.120.0, cold, 94 s
db:proof PASS (production-shaped) — applied 672/672, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (147 write doors), CLI 2.120.0, cold, 95 s
```

## 10. Departures

From the stop (all accepted by the ruling, point 10): the fourteen of the stop report (four deny policies; staff candidates by role then `has_permission_scoped_core`; `screening_status_decision` for the four decision statuses; `scheduled-jobs.test.ts` edited; `my_notices_seen` by `UPDATE` then `INSERT … ON CONFLICT`; three EXEMPT lines in the pool reset map; four `grant-without-caller` lines; the two generated door lists regenerated; lists the files demanded; the register's owner column reads `none`; `bun run checks` run early; the guide and a section in `admin-screening.md`; scratch causes prefixed `e2e-mig-`; the manifest's refusal codes per door).

New in this chat:
1. A new helper file `e2e/helpers/notice-paths.ts` (the brief: "a new helper file beside it when one is needed"). It imports `objectOf` from `e2e/helpers/ad-translation.ts` (b9's one narrowing guard; an import, no change to that file) and the spec imports `rowsOf`, `EVENTS_FILE` and `AUDIT_FILE` from `scripts/conformance/notice-events.ts` (e2e already imports from `scripts/`); the brief's NTC-10 reads those files.
2. `closedTo` copies `refusedOn`'s form (§6), because no existing helper may change.
3. NTC-6 asserts the holder's staff count as a difference (`standing + 1`, the holder created first) and not as `1`: the brief's "a count is asserted only as 0 after the mark, or on a scratch user the test made for itself" names a user the test made; this holder is one, but its market's staff notices can pre-exist (INC-1589, §5). The count after the mark is still asserted as 0 and the notice for the ad is still read by its fact, exactly.
4. The owed `e2e/screening-pipeline.spec.ts` is not one green whole run on both projects (§5); the brief's OWED RUN says whole, both projects, retries 0. The runs, their causes and the single-test run of SCD-4 are named; CI's lane is the whole proof.
5. `origin/dev` moved from 99d8c65a9 to 84d3f5f4d (Lovable's LS2H part 1). `git diff --name-only 99d8c65a9 origin/dev` names `src/features/notices/**` (nine files) and `src/i18n/locales/{am,en}-{admin,member}.ts`; none is in this lane's scope or in its diff, so, as the rules say, nothing was merged or rebased; the supervisor rules.
6. The harness's own maintenance pass was run once by hand (`E2E_MAINTENANCE=1`, DEC-142) to clear stale scratch rows (§12).

The self-review (rule 80, the whole `git diff 99d8c65a9..HEAD` read heading by heading; the base version of each changed list read with `git show 99d8c65a9:<path>`): no BLOCKER, no MAJOR. Scope: all 32 files are in the brief's SCOPE or the standing allowance, `roadmap.md` is line 3 only. Banned patterns: none in the spec and helper (`rg` for `?? 0`, `?? '`, `as unknown as`, `any`, `@ts-`, `.first()`, `waitForTimeout`, `test.only` and non-null `!` finds none); no real row is a fixture; no assertion was loosened. One mechanism: the census is named in `wired.test.ts`. Three MINORs, each named above: (1) `closedTo` repeats `refusedOn`'s form (§6, Departure 2); (2) `scopedStaffer` is a fifth inline form of the scoped holder (§6); (3) NTC-6 asserts a difference where the brief writes a count (Departure 3).

Every STOP and ruling in the turn: the migration stop (stop 1) and the ruling that answers it (`docs/governance/briefs/cursor-stage2-b10-ruling-1.md`). No other STOP.

Operator's steps after the merge: the apply of the five files on ethio-prod by the Apply migrations workflow, in file order (the marks above); no Publish is needed for this task; no new string. Before the next local run of any screening spec: the stale scratch rows of §13 finding 1.

## 11. CI

Base: `docs/tracking/ci-status.md` of the base's run, read at the stop: commit `99d8c65a9e1afd3ae4879bcef0bc76af26d5956e`, SUCCESS, completed 2026-12-12T00:33:46Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48905361388 (lanes skipped: the code tree was proven by run 48902630283). Dev now (`origin/dev` 84d3f5f4d, two-step read: the reported commit equals it): SUCCESS, completed 2026-12-12T03:05:41Z, run https://github.com/tesfayekb/ethio-marketplace/actions/runs/48921573036.

This pull request's earlier run, on the stop's push `bd690ce5d`: FAILURE (run 48919884236), the staging preflight alone, class (a) "STAGING BEHIND" as expected after a migration stop (the ruling read it job by job); the operator's apply on ethio-staging cleared it. No code commit fixed it.

This pull request's checks on the last code commit `b5b557a4e` (the head of the pull request, read with `gh pr view 205`), `gh pr checks 205`: 45 pass, 2 skipping (`Lovable branch guard (DEC-413)` and `Promote to main (fast-forward on green)`, both by design on a pull request), 0 fail, 0 pending, 0 cancelled. Every E2E lane (1–16, smoke, email, webkit, repeat) and `E2E (Playwright, ethio-staging)` is `success`. No check was re-run.

The branch's evidence file, read at the end (`git fetch origin ci-evidence`, `docs/tracking/branches/cursor/stage2-b10/ci-status.md`; the two-step read: the file names the commit I am reporting, then its conclusion):

```
- Commit: `b5b557a4eff634a1b4ed61e0804749a89524c1da` (short `b5b557a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-12T10:23:07Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/48960813298
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-cfd402e75a16… (0 read)
```

Before the final run finished, the same file named `bd690ce5d` with a CANCELLED conclusion (run 48960804895); I did not investigate it: it is not the head's run, and the head's own run (48960813298) is the one above. This report's own commit changes records only.

## 12. Limits

- I did not connect to ethio-prod or run any migration; the only database that ran anything of mine is the throwaway stack of `db:proof` and the browser tests' scratch rows on ethio-staging.
- The outbox row, the job's event (`staff.item_failed`) and the audit's event (`staff.setting_changed`) are proven by the migration files' own proofs alone; no browser test fails a real job three times or changes a real setting (the brief's LIMITS TO STATE). The channel `email` ships off and no test turns it on; b11's sender proves the outbox end to end.
- Staff notices raised by my browser runs in scratch markets stay on ethio-staging until the 180-day prune (INC-1589).
- The staging maintenance pass was run by hand once, `E2E_MAINTENANCE=1 bun run e2e:local -- <a read-only probe spec> --project=desktop-1280`, because `e2e:local` skips it by default (`e2e/global-setup.ts` :678 to :686); the probe spec (it only read `countries`, `user_roles` and `roles`) was deleted before any commit and never committed. The pass reaped 6 stale scratch languages and the scratch market QU, then stopped with `removing the rows of QM failed at scoped roles: base user role cannot be removed` (§13 finding 1). I wrote nothing by hand: no delete, no update beyond what the harness's pass does.
- Three stale scratch markets (QM, XC, XK) are still on ethio-staging; they cost slot 0 of the scratch pool three of its five codes, which is why the first `screening-pipeline` run lost four tests (§5). They are the operator's to clear (§13).
- No timing baseline was measured against the base for the owed runs; the whole `screening-pipeline` file took 11.7m and 10.2m, `admin-screening` 6.5m, `my-listings-screening` 1.6m, and no test reached its timeout. The brief's "a slowed test with a notice trigger in its trace is a STOP with the measurement" was not triggered by any failure; CI's lane times are the comparison.
- `actionlint` and `gitleaks` could not run here (linux/x64 binaries on darwin/arm64); the Actions API, the staging credentials and GitHub's artifacts are not reachable from `bun run checks` (the NOT RUN list in §5).
- The 0.1 KiB decrease of nine pages' first download (§5) is unexplained.

## 13. Findings

1. **Stale scratch markets on ethio-staging block the maintenance reaper, and they keep three of slot 0's five codes.** `QM`, `XC` and `XK` (names `E2E-Scratch-<code>-local-0`, created 2026-12-11 20:12 to 20:13 UTC; `QU` was removed by the pass of §12) were left by a local run that died or failed to clean up. Two scratch staff accounts have, besides their scratch role, their base `user` role scoped to the market (`user_roles` rows with `scope_type = 'country'` on role `user`, created a second before the scratch role's). `removeScratchMarketRows` deletes `user_roles` by `scope_country` (`e2e/helpers/scratch-market-rows.ts` :154), the trigger `user_roles_protect` refuses a base-role row while its user exists (`supabase/migrations/20260809010922_edef5653-e1b6-40a8-b8a0-920ada89db08.sql` :24 to :27), and the setup reaper throws at the countries step (`e2e/global-setup.ts` :826 to :862) before it reaches the scratch users, so the markets can never be reaped by the harness. The timestamps put the leak six minutes before b9's step-5 commit (`bce65ed9a`, 2026-12-11 15:18 EST = 20:18 UTC), the commit that added `.in("role_id", reap.roles)` and the assertion "the holder's scratch role is scoped, no other" to the scoping in `e2e/ad-translation-counts.spec.ts` :294 to :301; I did not establish the origin beyond that. My helper scopes the scratch role alone and asserts exactly one row (`notice-paths.ts` :190 to :197), and no market of this chat is left (probe read after the runs: only QM, XC, XK). Fix (not mine, outside scope): delete the two stale scratch accounts (emails in the `e2e+…@ethio-e2e.invalid` namespace) so the base rows cascade, then run any local spec once with `E2E_MAINTENANCE=1`; and either reap scratch users before markets or have the remover delete only the scratch roles' rows. Until then `e2e/screening-pipeline.spec.ts` on `mobile-360` locally (worker 0, slot 0) cannot run SCD-4, which needs three codes at once. CI uses a temporary backend and is not affected.
2. **A staff count on a scratch market is not the test's own while notices outlive markets** (INC-1589): the market's code is drawn at random from the worker's five and may carry an earlier test's staff notices. Any future spec asserting a staff count on a scratch market must read the standing count first, as NTC-6 now does, until b12's reaper line lands.
3. **`e2e:local` runs both projects in parallel, so a `@global-state` test (SCD-4) can meet the other project's stop** (the second `screening-pipeline` run, §5; my reading of that red, not shown by a trace). CI runs these tests serially at one worker; locally the way is `--grep "@global-state" --workers=1` or one project at a time, and with slot 0 holding stale markets (finding 1) that one worker has too few codes. Nothing to fix in this lane; named so a local red of that kind is not read as a defect of the task.
4. Security: nothing found. No secret was printed or read (the E2E values were tested by name only); the new doors are closed to anon by their grants and by the shell; every function a browser can execute is in `scripts/public-surface-allowlist.txt`.

## 14. Records

INC — a scratch market's staff notices (`notices.country_code`, no person) are not removed by `removeScratchMarketRows` and stay until the 180-day prune. Class: test residue; mechanism: the scratch-market reaper. Owner: cursor-stage2-b12.
(INC-1589, assigned by ruling 1, point 5; the text is the ruling's, word for word.)

INC — a scratch market whose scratch staff account has its base `user` role scoped to the market cannot be removed: `removeScratchMarketRows` deletes `user_roles` by `scope_country`, `user_roles_protect` refuses the base role's row while its user exists, and the setup reaper throws at the countries step before it reaches the scratch users, so the maintenance pass stops and the market's code stays out of the worker's scratch pool. Seen on ethio-staging on 12 Dec: three markets (QM, XC, XK) from 11 Dec, which cost the first `screening-pipeline` run four tests. Class: test residue and reaper order; mechanism: the scratch-market reaper (`e2e/helpers/scratch-market-rows.ts`, `e2e/global-setup.ts`). Owner: the supervisor to assign.

register row — telling a person or staff about an event → `notify_emit` → the notice census (CF-NTC-1 to CF-NTC-4) → exceptions: none

changelog — Stage 2 b10: the notifications core (one emit function, the events as data, the notice list's doors, Stage 2's eight events raised by triggers; the e-mail channel ships off)

roadmap — Stage 2, b10 (the notifications core): done; LS2H (the notice screens) and b11 (the e-mail channel) follow

DEC — none asked by this lane.

slip — none.
