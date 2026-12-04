# Stage 2, the doors for the screens (part 4) — report
Base: cursor/stage2-a 96a403fe0 · Final commit: 8eda46316 · Brief: docs/governance/briefs/cursor-stage2-a4.md (sha256 234a02d97d7f18ecb7754b923387270210890d0d456817d930e3fe24b09263ee; ruling 3 sha256 99125875359c730d56a90528738ecd2c18ffcbcd935b1744990715b803c257dc, equal to the message's)
Review: READY · 0 BLOCKER · 0 MAJOR · 3 MINOR · on 8eda463

(The three MINOR are Departures 6, 7 and 8 in section 10: a wording edit, a test-id rename and two allowlist moves that a standing guard demanded; each is named there.)

## 1. Done / not done, by part and step
- STEP 0 done: the task saved at `a1a310a75`; `check-go` run at it (below).
- STEP 1 (the census) and STEPS 2 and 3 (the migrations and the migration stop): done in the first three chats; the census and the files are in `cursor-stage2-a4.stop-1.md`, `stop-2.md` and `stop-3.md`. Ten files, `20261204060000` to `20261204060900` (section 9).
- STEP 4 (this chat, after ruling 3): the types patch (`1b3be3530`); the lists with the regenerated door codes and the help lines (`5df4dcb9f`); the hook census asks the posting gate of every hook and at-publish door (`c67623a31`); Part E, the helpers and SCD-1 to SCD-14 with the caller lines pruned (`32729901e`); the three gains of ruling 3 on the migration guard (`a123a17d3`); Part F: INC-1473 (`0c42c6c06`), INC-1469 (`79afd299a`), INC-1470 (`31e98a9ee`); the feature documents (`0f672cf7f`); one fix commit (`8eda46316`).
- Part D's census (the posting gate asked at every door of the set): done inside `c67623a31` and `32729901e`; the hook list and its test carry it.
- STEP 5: typecheck, lint, `vitest run scripts`, `bun run checks`, the browser ids, `check-go` (section 5).
- STEP 6: one push, `8eda46316`, to `cursor/stage2-a`; PR #168 stays as it is (ready, never merged by me).
- STEP 7: this report.
- Not done: nothing the brief names is left. Not built, by the brief's own limits: any screen; the judge of a first appeal; the list read afterwards.

## 2. Files changed
`git diff --name-only 96a403fe0` (61 paths):
```
.github/workflows/ci.yml
docs/features/doors.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-stage2-a4-ruling-1.md
docs/governance/briefs/cursor-stage2-a4-ruling-2.md
docs/governance/briefs/cursor-stage2-a4-ruling-3.md
docs/governance/briefs/cursor-stage2-a4.md
docs/governance/reports/cursor-stage2-a4.stop-1.md
docs/governance/reports/cursor-stage2-a4.stop-2.md
docs/governance/reports/cursor-stage2-a4.stop-3.md
e2e/global-setup.ts
e2e/helpers/countries.ts
e2e/helpers/scratch-market-rows.ts
e2e/helpers/screening-moves.ts
e2e/helpers/screening-paths.ts
e2e/screening-pipeline.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/ci/turn-checks-allowlist.txt
scripts/ci/turn-checks.ts
scripts/conformance/changed-tests.test.ts
scripts/conformance/changed-tests.ts
scripts/conformance/ci-deadlines.test.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.ts
scripts/conformance/non-null-allowlist.txt
scripts/conformance/perm-vocabulary-allowlist.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.test.ts
scripts/conformance/screening-hooks.ts
scripts/conformance/screening-hooks.txt
scripts/destructive-red.test.ts
scripts/destructive-red.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/i18n-usage-map.test.ts
scripts/i18n-usage-map.ts
scripts/list-action-labels.test.ts
scripts/list-action-labels.ts
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
scripts/route-budgets.test.ts
src/features/my-listings/my-listing.ts
src/features/permissions/door-permissions.generated.ts
src/features/posting/refusal-text.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
supabase/migrations/20261204060000_a09fe317-4b0d-410d-a7be-6d794e6263e9.sql
supabase/migrations/20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql
supabase/migrations/20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql
supabase/migrations/20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
supabase/migrations/20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql
supabase/migrations/20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql
supabase/migrations/20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql
supabase/migrations/20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql
supabase/migrations/20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql
supabase/migrations/20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql
```
New files (git ls-files proof): the ten migration files, `e2e/helpers/scratch-market-rows.ts`, `docs/governance/briefs/cursor-stage2-a4.md`, `cursor-stage2-a4-ruling-1.md`, `-ruling-2.md`, `-ruling-3.md`, `docs/governance/reports/cursor-stage2-a4.stop-1.md`, `.stop-2.md`, `.stop-3.md`, this report.

## 3. Behaviour contract — answer tables before → after
The doors' answer tables (every refusal code, the status, the body keys) are in the three stop reports, one table per door, read from the files that make them; this turn's app side changes no door. What this turn's app side changes:
- `e2e/helpers/screening-moves.ts`: `pipelineMove(..., flagged)` and `reviewMove` send `p_reason: "rules"` where they sent none (the door of file 3 asks it). Callers: the five specs that import it; each runs.
- `e2e/helpers/countries.ts`, `e2e/global-setup.ts`: the scratch-market remover and the global sweep delete a market's screening rows (`screening_appeals`, `screening_policy`, `screening_dials`) before the market (INC-1475). Before: they failed on a market with such rows. After: they remove them. One test of each of the nine other specs that call `destroyCountry` ran green (section 5).
- `src/features/posting/refusal-text.ts`, `src/features/my-listings/my-listing.ts`: a comment-level `generic` declaration reworded (Departure 6); no answer changes.
- The first download: section 5.

## 4. Censuses
- Every census of STEP 1 is answered in the stop reports (stop 1 holds the twenty-one items; stops 2 and 3 their corrections).
- Part D's gate-reach census: `rg -n "openPipelineMarket|pipelineMove" e2e` was read in `c67623a31`'s message and the hook list; every door of the set is asked by the hook census's new rule (`scripts/conformance/screening-hooks.ts`).
- `rg -n "destroyCountry" e2e --glob '*.spec.ts'` (this turn): admin-locations 19/1255, admin-countries 15/68, my-listings-promote 6/186, screening-pipeline, shell 40/2629, door-refusals 2, admin-monetisation 10/380, legal-certify 27/116, legal-doors 15, my-listings-levels 6/213. One test of each ran (section 5).
- The proofs' remaining site rows (answer 3 of ruling 2): `proof-site-rows` census in `stop-3.md`.
- The three gains' own search: `rg --pcre2` of a dial-writing door with a dial literal not starting `e2e_mig_` finds no hit on the ten files (and the rule is in the guard now, MGR-17).

## 5. Tests
- `bun run typecheck`: pass (tsc, both projects). `bun run lint`: pass, 0 warnings.
- `bunx vitest run scripts --maxWorkers=2` on `8eda46316`: `Test Files  185 passed (185)`, `Tests  1089 passed | 1 skipped (1090)`.
- `bun run checks` on the tree before the review's last commit (the only change after it was a test id and an allowlist count, both then judged by the vitest run above): `checks: 39 PASS · 0 FAIL · 28 NOT RUN · 913s`. The 28 NOT RUN are the steps that need a backend or a browser, or GitHub's own upload (e.g. `semgrep › Upload SARIF`, `semgrep › Warn: the SARIF upload failed`); each is printed with its reason in `checks.txt` (kept under /tmp/ethio-scratch/cursor-stage2-a4/).
- Tests added: SCD-1 to SCD-14 (`e2e/screening-pipeline.spec.ts`); MGR-16, MGR-17, MGR-18, MGR-19 (`migration-guards.test.ts`: the lock-order, dial-literal and park rules, each proven on a planted bypass, red on the base); CF-CID-12 and CF-CID-13 (`ci-deadlines.test.ts`: the changed-tests job and its cap, INC-1473); UMAP-7, DR-5, ALL-1 (the three label tools read `tv(`, INC-1470, red on the base); RBL-3 (`route-budgets.test.ts`: `src/lib/fill.ts`); the cap's tests in `changed-tests.test.ts`; the hook census's test (`screening-hooks.test.ts`).
- Browser, by `--grep`, through `bun run e2e:local`, ethio-staging: SCD-1 to SCD-14 and SCP-1 to SCP-7: 21 passed in `desktop-1280` and 21 passed in `mobile-360`. For the remover: `DRF-1, MON-1, LGC-1, LVP-1, LDR-1, LG-1, CO-1, LS-11, LT-17` (one test of each of the nine specs that call `destroyCountry`): 9 passed in `desktop-1280` and 9 passed in `mobile-360` (the first mobile run stopped at the preflight with "STAGING UNREACHABLE", a network outage; the same command re-run passed).
- J-audit line: e2e/** changed: `e2e/screening-pipeline.spec.ts` (the file's tests are SCP-1..7, SCD-1..14), `e2e/helpers/*`, `e2e/global-setup.ts`. No `.first()`, `waitForTimeout`, `.only` or non-null assertion was added (grep of the added lines, none found). EL-4 holds (at most two pooled leases per test; staff, strangers and extra members are fresh accounts), CF-DOOR-1 holds (the publish call of SCD-8 is read through `doorAnswer`).
- No red-first for a defect fix is owed except the three rules' and the three tools' planted-bypass tests above, each shown red on the base, as its commit message says (UMAP-7, DR-5 and ALL-1 fail on the base's tool; CF-CID-12 is red on the base's workflow with five findings; the three migration rules are each proven on a planted file). I did not re-run those red-first runs in this last pass.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage2-a4.md --at a1a310a75`: `[check-go] no finding`.
- First download, before (`cursor/stage2-a` f787e325e, the same lock-exact local build) → after (this tree), chunk by chunk, local numbers (CI reads about 0.1 KiB higher):
  - entry `index`: 130.7 → 130.6 KiB; `shared-shell`: 31.8 → 31.8 KiB; every other chunk of the entry's closure the same; JS 210.3 / 211 → (the same ceiling).
  - pages that moved, by 0.1 KiB down: /admin/ai 317.8 → 317.7; /admin/countries 329.1 → 329.0; /admin/errors 248.5 → 248.4; /admin/listings 348.7 → 348.6; /admin/listings_/$listingId_/edit 431.5 → 431.4; /admin/translations_/$lang 326.0 → 325.9; /my-listings 317.4 → 317.3; /my-listings_/$listingId 328.0 → 327.9; /my-listings_/$listingId_/edit 410.8 → 410.7; /post 410.8 → 410.7; /post_/$listingId 410.7 → 410.6. Every other page's number is the same.
  - Cause: Part F's one line in `scripts/route-budgets.mjs` (`src/lib/fill.ts` joins the shared shell modules, INC-1469; RBL-3 names it): the entry and the shared shell are the two chunks that differ, by a hash and 0.1 KiB. No page grew. (The commit message of `79afd299a` counted 14 pages lower on an earlier build; this table, from the final tree, shows the 11 above.)

## 6. K2 — siblings that bypass the mechanism
Greps run: `rg -n "createClient|new Response|request\.json" supabase src/server scripts/ci` over the touched areas, and `rg -n "destroyCountry|removeScreeningRowsOf" e2e`.
- The scratch sweeps: every remover of a scratch market goes through `e2e/helpers/countries.ts` (`destroyCountry`) and `e2e/global-setup.ts`; both now call `removeScreeningRowsOf`. No other remover found.
- `scripts/conformance/migration-guards.ts` and `check-migrations.sh`: the three new rules run through `--real-rows`, not through a new mode of `check-migrations.sh` (Departure 5); nothing bypasses them.
- Nothing else found outside the brief's scope.

## 7. Allowlists and guards
- `scripts/doors/check-doors-allowlist.txt`: +57 lines before the gains (the new doors' lines), then 16 `grant-without-caller` lines removed once the doors are called by name under `src/` or `e2e/`; the net of this chat is −16.
- `scripts/doors/manifest.txt` +22 −6; `scripts/doors/permission-register.txt` +18 −1; `scripts/acceptance-doors-allowlist.txt` +9; `scripts/public-surface-allowlist.txt` +16; `scripts/conformance/refusal-classes.txt` +15; `scripts/conformance/screening-hooks.txt` +3 −1; `scripts/conformance/perm-vocabulary-allowlist.txt` −1 (the `resource:screening` line, now that its key exists); `scripts/ci/turn-checks-allowlist.txt` +1 (the new job's install step, `with-deadline`); `scripts/conformance/non-null-allowlist.txt` `scripts/destructive-red.ts` 5 → 4. Each new line carries its reason and until as the files' form asks.
- Guard self-tests: as section 5 says (planted file or base tool for MGR rules, CF-CID-12, UMAP-7, DR-5, ALL-1); `wired.test.ts` names their callers (the vitest run above judges).

## 8. Strings
The supervisor's patch only (`f66ef8201`); no key of mine. EN and AM are in `en-admin.ts` / `am-admin.ts`, copied by the supervisor: `admin.roles.perm.resource.screening` "Ad screening"; `admin.roles.perm.action.decide` "Decide", `.dials` "Change settings", `.policy` "Edit policy", `.stop` "Emergency stop", `.switch` "Switch on"; `admin.roles.perm.help.screening.decide`, `.dials`, `.policy`, `.stop`, `.switch`, `.view` (the six help lines). The Amharic values are the supervisor's text, not mine. `bun run i18n:usage` is part of `bun run checks` (green).

## 9. Migrations
Ten files (sha256 on the final tree; apply pairing lines are in the stop reports; nothing was applied by me anywhere but the local stack):
```
226ba9947dd537fcd088eb6a137dc1f2e9e0dbf31796628c2a37e4917efa2dae  20261204060000_a09fe317-4b0d-410d-a7be-6d794e6263e9.sql
e7392a63d7d12fa76b2052c3ccf1078086b1dac514f7b68ee49ca3940101953c  20261204060100_cde62b62-59e9-43da-9f34-680722576476.sql
4b19d548c8b7c55047e4a06008f31d59d14f9699a565da15369e9aab897ad240  20261204060200_1d840609-2446-4d57-87a5-15cb764df6d0.sql
deb9d0e548a8b401ab801465d06515491fda85ae6d95d8394a11c0b76e259353  20261204060300_5e85fd7f-a89a-40de-a02a-a57caa297038.sql
1e7b095b23dce5afef78189183ff0df8e1573b2ba101542e856f13676b3efa80  20261204060400_7b3c1e52-90a4-4d68-8f2e-6a1d5c0b9e41.sql
240ff92c549bed926e3ca1c641679a9235ee05c3ccf23a482a19b7434bdd685f  20261204060500_c4d8a7f3-2b1e-4a96-bd05-3e7f9a1c6d28.sql
16489dd62a572a40ad7c2af02c175e4e6ab0e8dc8bb8da5861fe45d385c765c7  20261204060600_e1a97b34-5c60-4d28-9f3e-8b2d4c7a1f05.sql
779212abd657325090799c5a90e7ba50e2cc598535d055ba335999593887fcef  20261204060700_f29c6d18-7a43-4b05-8e1d-0c5a9b3e7d62.sql
6d029ca75f10f0e6b585c6de756058a4bb97a55ed1dec97170dc4d4ebb1d6a22  20261204060800_7017a9ae-d4a0-4a69-8e21-0f4ffb56aece.sql
ed9cdfbc16541c236cba290a764f2449fbea3d67c62ebdf387fcd94ad535608e  20261204060900_444008ad-b7d0-4a05-bcb7-9991e6a68941.sql
```
`bun run db:proof --fresh` on the tree of stop 3 (this chat changed no SQL): `db:proof PASS (production-shaped) — applied 606/606, the turn's 17 file(s) applied after the reference rows were planted, acceptance check OK (134 write doors), CLI 2.120.0, cold, 62 s`. The operator's steps: the staging apply of the ten files has been done and read back by the supervisor (ruling 3); the production apply waits for the merge.

## 10. Departures
1. The mark floor, the file split and the three reworked proofs: as the rulings 1 and 2 ordered (stop 2 and stop 3 name them).
2. Ten migration files, not seven or eight: files 9 and 10 were ordered by rulings 1 and 2.
3. `scratchStaffer` and the other extra members (strangers, the third seller, reviewers) are fresh accounts (`createUser`), because EL-4 allows two pooled leases per test.
4. The 16 pruned `grant-without-caller` lines of `check-doors-allowlist.txt`: DOORS-4 and DOORS-6 demand it once a door is called by name (the brief's Part E: "caller lines pruned").
5. The three gains run through `scripts/conformance/migration-reader.ts --real-rows` (and `migration-guards.ts`), so `scripts/check-migrations.sh` is unchanged.
6. MINOR — mechanical edits a standing guard demanded, in `src/features/` (the brief's SCOPE allows "a mechanical edit a standing conformance guard demands"): `src/features/posting/refusal-text.ts` and `src/features/my-listings/my-listing.ts` declarations reworded (VS-2 forbids the name of a vendor in them); the `turn-checks` step key renamed and its allowlist line added; `non-null-allowlist.txt` 5 → 4.
7. MINOR — INC-1475's fix sits in the Part E commit `32729901e`, not its own commit (its helper and the sweep belong to one change).
8. MINOR — a test id renamed MGR-15 → MGR-19 (TI-1 clash found by the laws), commit `8eda46316`.
9. Rulings read: ruling 1 (on stop 1), ruling 2 (on stop 2), ruling 3 (on stop 3, this chat: the types patch, the help patch, the three gains, STEPS 4 to 7). Stops: three migration stops.

## 11. CI
- The base's CI (`cursor/stage2-a` f787e325e): `FAILURE` in `branches/cursor/stage2-a/ci-status.md` (run 47313526424, completed 2026-12-04T10:31:45Z): the expected reds the rulings named (the door guard static and live, CF-SHK-1, CFRR-10, DOORS-4, DOORS-6, E2E preflight, the E2E verdict). Dev's root `ci-status.md`: commit `4a8b0f1`, `SUCCESS`, run 47350753632.
- Reds of an earlier turn fixed first: the five expected reds above, the lists commit (`5df4dcb9f`) and `c67623a31` are the rulings' fixes for them; whether each is green in CI is in the line below.
- This pull request's own runs on `8eda46316`: run 47356230758 on `8eda4631677218bb1f21fe7b13258a6380148bb9`: conclusion `success`; `gh pr checks 168` reads 45 pass, 2 skipping (Promote to main, a job that runs on dev only, and the Lovable branch guard DEC-413, which skips on a cursor branch), 0 fail, 0 pending. No red on this pull request's own runs, so no re-run and no fix commit.

## 12. Limits
- No market's switch is on, so on a real backend no door of this part meets an applied automatic decision; the pass marks stay unsealed, so the open door refuses every market until the operator's private values are set: its success path cannot run on ethio-staging, and a non-zero value for a private dial's market row cannot be tested the same way (the proofs on `db:proof` cover both).
- A first appeal is answered by no one until the second pull request's judge; a person may decide it only while its market's switch is off; the list read afterwards and its marks are the second pull request's; no screen shows any of this until Lovable's Stage 2 screens.
- A renewal can answer the status `screening`, and `admin_decide_appeal` answers `staleAppeal` for an overturn of a stale appeal: for the screens task.
- Staging had a DNS outage during some browser runs ("STAGING UNREACHABLE", ENOTFOUND; seven SCD tests and the first `mobile-360` run of the remover set); each was re-run and passed. Nothing is claimed from a run that did not finish.
- The first-download table is a local build (CI reads about 0.1 KiB higher).
- 28 NOT RUN steps of `bun run checks`, section 5.
- The remover's set is one test of each of nine specs by the brief's own order; the full 65 specs are CI's.
- Logs read: this turn's local runs; the stop reports. CI logs: see section 11.
- Scratch copies and run output live under `/tmp/ethio-scratch/cursor-stage2-a4/` and are the operator's to remove.

## 13. Findings
- `admin_stop_screening` closes every switch row that is on, the site's own row included (file 6, in the proof at lines 589 and 605 of `stop-3.md`'s numbering): named, not changed (stop 3, finding 1).
- File 1's proof (c) counts the site's rows (stop 3, finding 2): judgment call for the supervisor.
- File 10 reads the appeal's ad from `screening_appeals.listing_id`; an appeal of another kind would lock nothing (stop 3, finding 3).
- `scripts/destructive-red.ts`'s non-null count in the allowlist fell from 5 to 4 (CF-NN-1 demands that a count only falls); fixed in `8eda46316`. I did not isolate which change removed the assertion.

## 14. Records
- INC — The decision door locked an appeal before its ad, the reverse of every writer, and the ask door opened an appeal with no lock on the ad; found by the executor and by the supervisor's lock census; FIXED by file 10; prevented by the lock-order rule of the migration guard (MGR-18). (INC-1480.)
- INC — The proofs of files 5, 6 and 8 still wrote or expected a site row; FIXED by ruling 2's answer 3; prevented by the dial-literal and park rules of the migration guard. (INC-1478's remainder.)
- INC — INC-1473 FIXED: the changed test files alone run in their own job with a cap; the census rule is CF-CID-12 and CF-CID-13.
- INC — INC-1475 FIXED: the sweeps remove a scratch market's screening rows first (`e2e/helpers/scratch-market-rows.ts`).
- INC — INC-1470 FIXED: the three label tools read `tv("key", values)` as well as `t("key")`.
- INC — INC-1469's follow-up DONE for Cursor's line: `src/lib/fill.ts` joins the shared shell modules; the page head's fill is Lovable's, after the merge.
- DEC — The lock-order law (DEC-566): a door that writes an ad and its appeals locks the ad first, then its appeals; the migration guard judges it.
- DEC — The allowance of ruling 2's answer 4 (DEC-566's companion): named in `stop-3.md`.
- register row — the screening doors by family (the admin readers; the staff writers of dials, policy, the stop and the open door; the two decide doors; the seller's result and appeal doors; the public reasons reader; the posting gate), the permission `screening` and its five actions, the migration guard's three rules (`park`, `dial-literal`, `lock-order`), the `changed-tests` job: see `docs/features/screening-pipeline.md` and `docs/features/doors.md` for the wording.
- changelog — Stage 2, the doors for the screens — the permissions of screening; the admin area's readers and writers; the emergency stop and the market's switch; a person's decision of an exception and of an appeal; the seller's result and appeal; the public reasons; the posting hold, the refused-tries limit and renewals through the pipeline.
- roadmap — Stage 2 part 4 (the doors for the screens) done, awaiting the production apply after the merge.
- slip — none.
