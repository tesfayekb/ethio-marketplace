# Stage 2, Cursor's task s2f1: people and reports — report

Base: 7525d8814 · Final commit: 0dd9210 · Brief: docs/governance/briefs/cursor-s2f1.md (sha256 07a637c47869f5db5b856c6e3c209a73fbe690bb001eafcaa6b8ffef33d7dc4c)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 0dd9210 · tree 9339d59b019bcd0cb1d3345f0a69574139648e1b

## 1. Done / not done, by part and step

Done: every step of the brief, both rulings' items, and contracts 1 to 20.

| step | what |
| --- | --- |
| STEP 0, 1 | the lane; the census (stop 1) |
| STEP 2, 3 | Part A's migrations, files 1 to 7 (contracts 1 to 9); the first migration stop |
| STEP 4 | both types patches' first; Part A's server (claim shape, `screening_report`, one settling, the minute run); Part B's migrations, files 8 to 17 (contracts 10 to 19) |
| STEP 5 | the second migration stop |
| Ruling 1, items 4 and 5 | built in files 9 and 14 |
| Ruling 2, items 2 to 4 | types patch 2 and the job's name; file 18 (correction A); correction B |
| STEP 6 | the scheduled job (file 11) with its census; guards CF-STOP-1 to 6 and MGR-39 |
| STEP 7 | browser tests S2F1-A1 to A4, B1, B2, R1 to R5, with ruling 2's three readings |
| Contract 20 | the five documents |
| STEP 8 | the gate, the self-review, ready for review, the push, this report |
| Ruling 3 | the two lines of the notice allowlist |

Not done: nothing of the brief. No screen calls the new doors until lane LS2F1 (outside this brief).

## 2. Files changed

`git diff --name-only 7525d8814` (83 paths):

```
docs/features/account-actions.md
docs/features/auth-email-door.md
docs/features/conversations.md
docs/features/screening-pipeline.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-s2f1-ruling-1.md
docs/governance/briefs/cursor-s2f1-ruling-2.md
docs/governance/briefs/cursor-s2f1-ruling-3.md
docs/governance/briefs/cursor-s2f1.md
docs/governance/reports/cursor-s2f1.report.md
docs/governance/reports/cursor-s2f1.stop-1.md
docs/governance/reports/cursor-s2f1.stop-2.md
docs/governance/reports/cursor-s2f1.stop-3.md
e2e/account-bans.spec.ts
e2e/account-stops.spec.ts
e2e/helpers/account-stops.ts
e2e/helpers/pool-reset-map.ts
e2e/helpers/users.ts
e2e/report-endings.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/account-stops.test.ts
scripts/conformance/account-stops.ts
scripts/conformance/ai-task-versions.txt
scripts/conformance/door-words-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-store.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/wired.test.ts
scripts/doors/allowances/cursor-s2f1-allowlist.txt
scripts/doors/judge.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.ts
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/admin-inbox/inbox-refusals.ts
src/features/admin-operations/job-names.ts
src/features/admin/users/access-refusals.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/integrations/supabase/types.ts
src/lib/door-codes.generated.ts
src/server/ai/gateway.test.ts
src/server/ai/response-schema.test.ts
src/server/ai/tasks.ts
src/server/jobs/message-minute.ts
src/server/jobs/screening-run.test.ts
src/server/jobs/screening-run.ts
src/server/jobs/screening-test-run.ts
src/server/messages/report-review.test.ts
src/server/messages/report-review.ts
src/server/screening/claim-shape.ts
src/server/screening/judge-material.test.ts
src/server/screening/report-judge.test.ts
src/server/screening/report-judge.ts
src/server/screening/worker-types.ts
src/server/screening/worker.test.ts
src/server/screening/worker.ts
supabase/migrations/20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql
supabase/migrations/20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql
supabase/migrations/20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql
supabase/migrations/20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql
supabase/migrations/20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql
supabase/migrations/20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql
supabase/migrations/20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql
supabase/migrations/20270101222400_1e62ac0a-618f-4ab3-aff5-a03893c1682e.sql
supabase/migrations/20270101222401_41b3e316-1720-4bf1-a5e3-6e6c16f22638.sql
supabase/migrations/20270101222402_8d94f869-4817-49c8-8f22-b0679425e930.sql
supabase/migrations/20270101222403_1202ad3b-238f-489c-89d0-69a83da17bbb.sql
supabase/migrations/20270101222404_fc878de9-4f01-4715-a93f-63451774aae2.sql
supabase/migrations/20270101222405_8ea79223-7c4d-424b-bfb7-8f31752b8a6d.sql
supabase/migrations/20270101222406_a35aaab9-f492-42ef-ba94-ceea77c1cb01.sql
supabase/migrations/20270101222407_ae76f5f6-305d-4980-ae99-d2dca34accbe.sql
supabase/migrations/20270101222408_4929e6d4-393f-42b5-beb7-d0996171f387.sql
supabase/migrations/20270101222409_a14370b7-ff2e-48a7-aed4-3fc62485a61f.sql
supabase/migrations/20270102040800_d88379c1-19d1-44e4-a70e-43221bbfc4b5.sql
```

New files, `git ls-files` over `git diff --name-only --diff-filter=A 7525d8814` (36 paths; no
file is deleted):

```
docs/features/account-actions.md
docs/governance/briefs/cursor-s2f1-ruling-1.md
docs/governance/briefs/cursor-s2f1-ruling-2.md
docs/governance/briefs/cursor-s2f1-ruling-3.md
docs/governance/briefs/cursor-s2f1.md
docs/governance/reports/cursor-s2f1.report.md
docs/governance/reports/cursor-s2f1.stop-1.md
docs/governance/reports/cursor-s2f1.stop-2.md
docs/governance/reports/cursor-s2f1.stop-3.md
e2e/account-bans.spec.ts
e2e/account-stops.spec.ts
e2e/helpers/account-stops.ts
e2e/report-endings.spec.ts
scripts/conformance/account-stops.test.ts
scripts/conformance/account-stops.ts
scripts/doors/allowances/cursor-s2f1-allowlist.txt
src/server/screening/report-judge.test.ts
src/server/screening/report-judge.ts
supabase/migrations/20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql
supabase/migrations/20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql
supabase/migrations/20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql
supabase/migrations/20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql
supabase/migrations/20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql
supabase/migrations/20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql
supabase/migrations/20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql
supabase/migrations/20270101222400_1e62ac0a-618f-4ab3-aff5-a03893c1682e.sql
supabase/migrations/20270101222401_41b3e316-1720-4bf1-a5e3-6e6c16f22638.sql
supabase/migrations/20270101222402_8d94f869-4817-49c8-8f22-b0679425e930.sql
supabase/migrations/20270101222403_1202ad3b-238f-489c-89d0-69a83da17bbb.sql
supabase/migrations/20270101222404_fc878de9-4f01-4715-a93f-63451774aae2.sql
supabase/migrations/20270101222405_8ea79223-7c4d-424b-bfb7-8f31752b8a6d.sql
supabase/migrations/20270101222406_a35aaab9-f492-42ef-ba94-ceea77c1cb01.sql
supabase/migrations/20270101222407_ae76f5f6-305d-4980-ae99-d2dca34accbe.sql
supabase/migrations/20270101222408_4929e6d4-393f-42b5-beb7-d0996171f387.sql
supabase/migrations/20270101222409_a14370b7-ff2e-48a7-aed4-3fc62485a61f.sql
supabase/migrations/20270102040800_d88379c1-19d1-44e4-a70e-43221bbfc4b5.sql
```

## 3. Behaviour contract

At the base → now. Everything not listed answers as at the base.

| route, door or function | at the base | now |
| --- | --- | --- |
| `report_listing` | writes an `open` row; nothing ends it | judged reasons: `review` with a job where the market decides by itself and the newest decision is not a person's, else `open`; `under18` opens the under-18 check (`reportingPaused`, `reasonUnavailable`); `alreadySold` asks the seller; `alreadyReported` while one is in `review` or `open` |
| a reported live ad | not read again | read by the second judge with the reasons as codes; a refusal is an ordinary refusal; a pass moves nothing |
| an ad's move to `rejected`, `held`, `removed`, or its end | reports stay open | its reports close `confirmed` or `gone`; the reporter gets `ads.report_closed` once |
| the minute's settling (`reviewReports`) | message reports | message and ad reports through one reading of the jobs |
| `listing_still_available` (new) | no door | the owner's answer closes the `alreadySold` reports `cleared` |
| `admin_listing_reports_waiting`, `admin_listing_report_close` (new) | no door | staff list and end `open` reports; never their own (`permissionDenied:own`) |
| `admin_listing_reports`, `admin_open_report_counts` | count `open` | count `review` as not closed too |
| ads in `screening` with no job | stay | queued by `admin_open_screening_market` and by the minute run; `staff.item_unread` once from the run |
| the minute run, a failed queueing | (new step) | kept; the claim and the work run, and the run then ends `failed` with it |
| `screening_record`, a `restricted` seller | as anybody | always the second pass |
| `admin_set_account_status` | writes the status | a 90-day suspension or a lift through the core; a null status `badValue`; already stopped: ok, nothing changes |
| `admin_standing_decide` | `suspend` writes the status | `suspend` and `ban` go through the core and ask `profiles:update`; takes `lift`, `keep`, `allow` |
| `admin_account_action`, `admin_account_action_preview`, `admin_ban_hits` (new) | no door | suspend, ban, lift; its preview; the day's counts |
| a stopped account's ads | stay live | paused (suspension) or removed (ban) through the state machine; no move makes one live |
| a lift beside the under-18 close | gives the account back | ends the action alone; `ads` 0, one `account.lift` audit row, no notice |
| a suspension's end | none | job `suspension-end` lifts it every 15 minutes |
| `my_account_state`, `my_account_appeal` (new) | `accountDeactivated` | the only two doors that answer a stopped account; one appeal an action (`notAppealable`, `alreadyAppealed`) |
| `hook_before_user_created` | pause and throwaway domains | also the ban list: `signupRefused` |
| a new identity, e-mail, phone or Telegram link | accepted | refused when the detail is on the list |
| `publish_listing`, `edit_my_listing` | no contact list, no day cap | a banned contact: `contactNotAccepted`, nothing written, one `ban_return` case; publish only: a `new` seller over the cap: `dailyCap` |
| a banned person's sign-in | accepted | refused by the Auth service; sessions ended; an old token is refused `accountDeactivated` |
| `minor_to_person` | `report` cases | `report` and `minor` cases with a reporter |
| Admin, Operations | — | the job `suspension-end` has its name |

## 4. Censuses

STEP 1's census is in `cursor-s2f1.stop-1.md` (each key word), with ruling 1's additions in
`cursor-s2f1.stop-2.md`. Read again on the final tree:

- `rg -n "account_status_set\(" supabase/migrations`: the core's newest body
  (`20270102040800_d88379c1-19d1-44e4-a70e-43221bbfc4b5.sql:74`, `:119`) and `minor_close_core`
  (newest declaration before this turn, unchanged). The other hits are proofs and bodies file 18
  replaced. CF-STOP-1 judges it.
- `rg -n "listing_reports" src e2e scripts`: the app's readers are
  `src/features/admin-listings/use-listing-reports.ts:41` (the door),
  `src/features/admin-listings/listing-page.tsx:153` (its permission) and
  `src/server/messages/report-review.ts:184`. No app file writes the table (CF-STOP-6).
- `rg -c "accountDeactivated" src e2e scripts`: the hits the turn adds are
  `e2e/account-stops.spec.ts` and `e2e/account-bans.spec.ts`; the code's meaning is unchanged.
- `rg -n "dailyCap|posts_per_day" src e2e scripts`: none found (the cap is the database's).
- `git grep -n "S2F1-" 7525d8814 -- src scripts e2e`: none found.
- Specs that first-publish more than `posts_per_day.new` (10) ads for one account in a day: none
  found. Accounts are leased per test; the largest loop publishes 4 (`e2e/legal-certify.spec.ts`,
  LG-29); `e2e/my-listings-levels.spec.ts` plants `published_first_at` a day or more back.
- Lock census: as stop 1 and the brief; no holder of a new order was added after stop 2 (file 18
  redeclares the core with the same locks).
- First download, `scripts/check-bundle-size.mjs` on a base build and on this tree: entry JS
  223.6 / 225 KiB and CSS 22.8 / 24 KiB on both; 0 NEAR. Measured on the tree of c68452c; no file
  the app is built from changed since. Most `/admin/*` pages read 0.1 KiB more
  (the job's name in the admin strings and its line in `job-names.ts`); a few other pages move by
  0.1 KiB either way. No new chunk and no ceiling moved.

## 5. Tests

Unit ids added: S2F1-U1 to U3 (`worker.test.ts`), U4 to U6 (`report-judge.test.ts`), U7 and U8
(`screening-run.test.ts`), U9 to U11 (`report-review.test.ts`); guards CF-STOP-1 to 6
(`account-stops.test.ts`, named in `wired.test.ts`), each with a planted case; MGR-39.
Re-pointed with the new task and reading: the exact lists and mocks of `gateway.test.ts`, AIRS-1,
SJT-2, SJK-2, SJK-4, MMW-1, MMW-2, `report-review.test.ts` (departure 52, stop 2), and
`scheduled-jobs.test.ts` for the new job.

Browser ids added: S2F1-A1 to A4 (`account-stops.spec.ts`), B1 and B2 (`account-bans.spec.ts`), R1
to R5 (`report-endings.spec.ts`).

Red-first: S2F1-U8 run against the former `screening-run.ts` (the tree before 69e06a5):
`Tests  1 failed | 14 skipped (15)`; the file was then restored from HEAD and `git status` was
clean. No browser test has a red-first run: the doors they call do not exist at the base. The
migrations' behaviour is proven by each file's own proofs.

`bun run checks`, whole, on the final tree (0dd9210), typecheck, lint, the laws and the component
tests included:

- `checks (fast): 28 PASS · 0 FAIL · 1130s`
- `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1237s`
- NOT RUN, by reason: exist only in a GitHub run (scope, the branch guard's run, red law, SARIF
  upload and its warning); pinned linux/x64 binaries on this arm64 Mac (actionlint, gitleaks);
  dependencies already installed (the install steps); a shallow fetch it will not make (dev's job
  times); staging credentials the script never holds (preflight and its cache steps); the browser
  lanes' artifacts (e2e); the promote token (promote).

Component tests in CI, run 53255855283: `Test Files  1257 passed (1257)`, `Tests  9314 passed
(9314)`.

E2E in CI, run 53255855283 (before the two lines): `Passed: 3979 · Skipped: 500 · Failed: 6`, no
flaky pass; the six are NCT-4, NCT-7 and NTC-10 in both projects; every S2F1- test passed in both
projects, R2 included; the repeat lane `458 passed`, 18 skipped, and `40 passed`, 4 skipped.
`[ssr-error]` lines in that run's lane logs: 91 (`screening-start` 21, the import routes' tests the
rest); a run of `lovable/next` without this task (53249473641) shows 85, with the same
`screening-start` refusals (23).

Browser, by id, on ethio-staging's scratch rows, both projects, 2 workers, retries 0:
`bun run e2e:local -- e2e/report-endings.spec.ts e2e/account-stops.spec.ts e2e/account-bans.spec.ts
--grep "S2F1-" --retries=0` → `20 passed (2.1m)`, `2 skipped` (S2F1-R2 in both projects). `[ssr-error]`
lines in the run's output: 0. Transport retries: 0.

- Before it: one attempt stopped at the parity check (file 18 not yet on ethio-staging), and one run
  answered 8 failed, 14 passed: R1, R2 and R4 planted a pass mark that the site's closed band
  refuses on ethio-staging, and A1 expected the old end date where a resumed ad keeps the time it
  had left. Fixed in 15c1c10.
- CI proves the rest: every lane, the repeat lane, and R2 on a temporary backend with the lane seed.
- For stop 3, with the two lines in place: `bun run e2e:local -- e2e/notice-control.spec.ts
  e2e/notifications-core.spec.ts --grep "NCT-4 |NCT-7 |NTC-10 " --retries=0` → `6 passed (17.6s)`;
  `notice-events.test.ts` `Tests  4 passed (4)`. The committed lines are the same bytes.

J-audit (`e2e/**` changed): each test makes its own scratch market, people and ads and removes them
in `afterEach` and by the harness's teardown (J1, J3); no real account is suspended, banned or read;
the site's own switches are turned on nowhere (G27). `e2e/helpers/users.ts` and
`pool-reset-map.ts` delete a leased account's actions. A3 plants the under-18 close's rows itself.

## 6. K2 — siblings that bypass the mechanism

- The account's status: `minor_close_core` calls `account_status_set` directly, by the brief (the
  under-18 close keeps its own record). No other caller (the grep in section 4; CF-STOP-1).
- A report's ending: `listing_report_close` alone (CF-STOP-4). A message's report keeps its own
  settling door, `message_report_settle`, by design; both are read by one minute reading.
- A stopped account answered: the two doors alone (CF-STOP-2).
- The ban list: written by the core and, for `allow`, by the desk's door; read by `ban_mark_hit`
  alone (CF-STOP-3).
- Left as it is: `my_account_state` and `admin_account_action_preview` read the under-18 close from
  `minor_pauses` alone where the core also asks the erasure queue (section 13).

## 7. Allowlists and guards

| list | before → after |
| --- | --- |
| `scripts/acceptance-doors-allowlist.txt` | 223 → 227 |
| `scripts/public-surface-allowlist.txt` | 438 → 446 |
| `scripts/doors/manifest.txt` | 416 → 424 |
| `scripts/doors/permission-register.txt` | 438 → 485 |
| `scripts/doors/allowances/cursor-s2f1-allowlist.txt` (new) | 0 lines; comments only |
| `scripts/conformance/door-words-allowlist.txt` | 36 → 39 |
| `scripts/conformance/notice-events-allowlist.txt` | 0 → 5 |
| `scripts/conformance/refusal-classes.txt` | 202 → 203 |
| `scripts/conformance/screening-hooks.txt` | 95 → 97 |
| `scripts/conformance/market-columns.txt` | 72 → 73 |
| `scripts/conformance/ai-task-versions.txt` | 27 → 28 |
| `scripts/conformance/uncalled-writers-allowlist.txt` | 14 → 14 |
| `scripts/conformance/non-null-allowlist.txt` | 138 → 138 |

New lines that end:

- door words, INC-1307 (words owed): `reportingPaused report_listing`, `reasonUnavailable
  report_listing`, `nothingChanged admin_standing_decide`.
- notice events, until 2027-03-31, reason "its list lines and words are lane LS2F1's":
  `ads.report_closed`, `listing.sold_question`, `staff.item_unread`, and by ruling 3
  `account.suspended`, `account.restored`.

Guard self-tests: CF-STOP-1 to 6 on planted cases; MGR-39 on a planted proof; `check-doors.ts` and
the e2e selector's self-test pass in `bun run checks`.

## 8. Strings

One key, added by the supervisor's patch (ruling 2, item 2):

| key | EN | AM |
| --- | --- | --- |
| `admin.operations.jobs.name.suspension_end` | Account suspension end | የአካውንት ጊዜያዊ እገዳ ማብቂያ |

## 9. Migrations

All eighteen are on ethio-staging (files 1 to 17 read back by the supervisor; file 18 applied by the
supervisor, and the preflight passed on the next attempt). ethio-prod: one run of the Apply
migrations workflow after the merge.

| file | sha256 | pairing line |
| --- | --- | --- |
| `20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql` | `8bb310fda347d8b5dab47b288339251db296266ce0854dc0c38e5f7c0e9cc04b` | apply ad1926dd → expect mark 20270101180000 |
| `20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql` | `fd983698fabbe845671839f8f9e96519611a4ea4675a86f725da32517cfea094` | apply 1bc7ee4a → expect mark 20270101180100 |
| `20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql` | `688544b5310a449d690177b118f03122f1504fda68624d477d68c3424aaf2f38` | apply cecfccf5 → expect mark 20270101180200 |
| `20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql` | `548193b1ee78e22efec1ebb3fce250280e43acaccd1dd3955b2e1a88429269eb` | apply 7d88c317 → expect mark 20270101180300 |
| `20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql` | `a28cf41caf79c97d8a1973fec24f0d2bb2a8ca5beda0cde3a56ef3c00d3fc171` | apply 29f40af8 → expect mark 20270101180400 |
| `20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql` | `4bc483ba346788fb2d781afdf618a14c1d0df8ec6c388b4860322f7ca7dd672b` | apply 78c08341 → expect mark 20270101180500 |
| `20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql` | `ad37bdf3c36fb157ae1dd207144877936e605577026f6817d5467a16245cf8a9` | apply c5949134 → expect mark 20270101180600 |
| `20270101222400_1e62ac0a-618f-4ab3-aff5-a03893c1682e.sql` | `2bf3c5c960c8f977d4b659a2bf290a42a106d8d6ea86bf1f65b3a67b80cb51e6` | apply 1e62ac0a → expect mark 20270102040000 |
| `20270101222401_41b3e316-1720-4bf1-a5e3-6e6c16f22638.sql` | `2d2de713a70ccd0e30404fde9cc31465c5308004ed018de373bf133af5d5aa3f` | apply 41b3e316 → expect mark 20270102040100 |
| `20270101222402_8d94f869-4817-49c8-8f22-b0679425e930.sql` | `7e5592444d5300102ae8aa7579500a096ae51cd11d99f32a16e644ea7097c029` | apply 8d94f869 → expect mark 20270102040200 |
| `20270101222403_1202ad3b-238f-489c-89d0-69a83da17bbb.sql` | `49b410dbecb6558a044015eae6e39c031c359a8e582adb9fe0b3623d815ac079` | apply 1202ad3b → expect mark 20270102040300 |
| `20270101222404_fc878de9-4f01-4715-a93f-63451774aae2.sql` | `3e9cfdfa8acb1c1ae73ef27de09de4739d8336ff2cdcf7a510292e243f6338d0` | apply fc878de9 → expect mark 20270102040400 |
| `20270101222405_8ea79223-7c4d-424b-bfb7-8f31752b8a6d.sql` | `03821a10a6703d8ac2104bb52b526a871447118b5389dcc6a5f700db98d71a01` | apply 8ea79223 → expect mark 20270102040500 |
| `20270101222406_a35aaab9-f492-42ef-ba94-ceea77c1cb01.sql` | `b6a460646df402159b3f0dafbb34ed05c2ccac527ec51469da20e69b97600513` | apply a35aaab9 → expect mark 20270102040600 |
| `20270101222407_ae76f5f6-305d-4980-ae99-d2dca34accbe.sql` | `042a5418035dcfd135df165a2b149b430cac6fa3258d7a2af789eef241ce0b10` | apply ae76f5f6 → expect mark 20270102040700 |
| `20270101222408_4929e6d4-393f-42b5-beb7-d0996171f387.sql` | `72d27790026c19ef28db7ef141887ab3345a0fc12f9a8379ea27d3fbc05dc81b` | apply 4929e6d4 → expect mark 20270102040800 |
| `20270101222409_a14370b7-ff2e-48a7-aed4-3fc62485a61f.sql` | `c298716b7ae29b398e77aad5c30dd99b2f00738e63e5fce7c9373c5fd75c6abc` | apply a14370b7 → expect mark 20270102040900 |
| `20270102040800_d88379c1-19d1-44e4-a70e-43221bbfc4b5.sql` | `622038b600f24912453b7abf9325949ed560ff4123991b633d276d5283034bad` | apply d88379c1 → expect mark 20270102060000 |

`bun run db:proof --fresh`, last line, run on the tree of c68452c; no file under `supabase/` or
`scripts/ci/` changed since:

`db:proof PASS (production-shaped) — applied 856/856, the turn's 18 file(s) applied after the reference rows were planted, acceptance check OK (237 write doors), CLI 2.120.0, cold, 275 s`

## 10. Departures

STOPs and rulings: stop 1 (migration, Part A), answered by ruling 1; stop 2 (migration, Part B, and
the job's name), answered by ruling 2; stop 3 (`cursor-s2f1.stop-3.md`: NCT-4, NCT-7 and NTC-10,
tests of the base, red because `account.suspended` and `account.restored` had no allowlist line),
answered by ruling 3, which allows the two lines.

Departures 1 to 25 are in `cursor-s2f1.stop-1.md` (accepted, ruling 1 item 3). Departures 26 to 52
are in `cursor-s2f1.stop-2.md` (accepted, ruling 2 item 5). Since ruling 2:

53. File 18 reads the under-18 close as standing only while the person waits in the erasure queue
    for it, so an account staff have given back is suspended and lifted as any other.
54. File 18 changes the cause of `account.restored` for a lift with no open action: the former one
    was longer than `notices_cause_check` allows, so that road failed.
55. The review before the early push of file 18 read the commits after stop 2's reviewed tree; the
    final review read the whole diff.
56. S2F1-A3 (and file 18's proofs) plant the under-18 close's rows: the real close removes paused
    ads, so it cannot produce the case ruling 2 asks to see.
57. S2F1-B1 asks the refused e-mail change through the Auth service's admin road, which mails
    nothing.
58. S2F1-R2 needs the lane seed (DEC-627) and skips on ethio-staging; R1 plants no pass mark.
59. S2F1-A1 asserts that the end date moves by the length of the stop (the ad's kept time).
60. The browser specs were committed (b40c000) before a local run of them was green: ethio-staging
    did not yet hold file 18. Rule 20 says a spec file not fully green is not committed. They were
    green at 15c1c10.
61. Outside the scope's folders: `scripts/e2e-select.ts` (the selector's self-test asks that an
    area names each spec); the three files of the job's name (ruling 2's leave); the files of
    departures 20 and 49.
62. The comment lines of the door allowances were left as the file's whole content: every door has
    a caller.
63. `docs/features/account-actions.md` named five guards of the six; corrected in c68452c after
    run 53255855283.
64. Stop 3's push was made with the pull request back in draft, so its run proves no browser lane.

## 11. CI

The base, 7525d8814: its `dev` push run [53156538412](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53156538412)
is `success` (`gh run list --commit`). The root `ci-status.md` now describes `dev`'s newer head:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `89e0b8a926efc4c3dda8f55ae266a6afc0627baf` (short `89e0b8a`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-02T06:45:57Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53260811269
- Lanes: skipped — the code tree was proven by run 53258399365 (pull_request, lovable/next, head 468b3aa)

```

No red of an earlier turn was fixed here.

This pull request's runs:

| run | commit | result | class, cause, fix |
| --- | --- | --- | --- |
| [53173481555](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53173481555) | a86d85d | failure | (a) the staging preflight, before Part A's apply |
| [53239419995](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53239419995) | c2e1719 | failure | (a) the preflight, before Part B's apply; (e) JNC-1, the job had no name, fixed in 523d2dc by ruling 2's patch |
| [53249908617](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53249908617) attempt 1 | 37303c8 | failure | (a) the preflight, for file 18 alone |
| the same, attempt 2 | 37303c8 | success | started 05:28:05 UTC under the account `tesfayekb`; this chat has no record of starting it; browser lanes skipped (draft) |
| [53255843740](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53255843740) | 37303c8 | cancelled | (d) superseded by the next push |
| [53255855283](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53255855283) | 37e01a5 | failure | (e) lanes 1 and 16: NCT-4, NCT-7, NTC-10, my missed allowlist lines; stop 3, fixed in 0dd9210 by ruling 3. Every other job passed |
| [53259323871](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53259323871) | 8df0372 | success | stop 3's push, a draft: browser lanes and bundle budget skipped |

`ci-status.md` of the branch, last read (the draft run):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `8df03729b5e52adee000090f9f46f19dfd50cfc0` (short `8df0372`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2027-01-02T06:34:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53259323871
- Lanes: skipped: draft pull request

```

The run that proves the final tree is the one this report's push starts: the pull request was marked
ready before that push, so its browser lanes run. Its result is not known at this writing; "every
check green" goes in the pull request's comment.

## 12. Limits

- S2F1-R2 was not run locally: ethio-staging holds no lane seed. CI's temporary backends run it.
- No screen calls the new doors until lane LS2F1 is published: the seller's question, the account's
  pages and staff's report list have none.
- The Auth service's refusal is read on ethio-staging for sign-in, refresh and an e-mail change
  (S2F1-B1). Linking a banned Google identity has no browser test; file 13's proofs show the
  trigger.
- This chat read nothing on ethio-prod.
- Commands refused by the hook (rule 50), none of which ran: reading the environment, handing code
  to an interpreter as a string or on standard input, and naming the E2E environment file in a
  listing.
- The push judge refused one command that committed a report and pushed in one line; the report was
  then committed alone and pushed.
- One `db:proof` run on b8287d2 failed on time alone on a slow computer (stop 2); later runs passed.
- `dev` moved during the task, to 89e0b8a at this writing. Both sides changed
  `docs/features/conversations.md`, `docs/features/staff-desks.md`, `roadmap.md`, `am-admin.ts` and
  `en-admin.ts`; `git merge-tree` is clean. No merge and no rebase was made. `dev` also took
  `@lovable.dev/vite-tanstack-config` 2.28.0, which this machine's builds do not carry; CI builds
  the merge.
- Scratch under `/tmp/ethio-scratch/cursor-s2f1/` (the base tree copy in `base/`, logs and the
  migration builders) is the operator's to remove.

## 13. Findings

- For lane CS2F2, the review's MINOR, as stop 3 words it: "`my_account_state` and
  `admin_account_action_preview` reading the under-18 close from `minor_pauses` alone". So an
  account staff have given back and then suspended is answered `closed`; ruling 2 limited file 18
  to `account_action_apply`.
  `supabase/migrations/20270101222408_4929e6d4-393f-42b5-beb7-d0996171f387.sql`,
  `supabase/migrations/20270101222402_8d94f869-4817-49c8-8f22-b0679425e930.sql`.
- The notice census reads the events file and the allowlist, not the rows the migrations store, so
  an event in neither is found only by the browser lanes (`scripts/conformance/notice-events.ts`).
- MINOR (stop 1): an edited, reported ad whose second reading needs a retry after an unusable
  answer waits for a person (`screening_first_unread`). It fails safe.
- Closed since stop 1 and 2: the close outside the caller's market is refused in S2F1-R3; the
  missing audit row of a lift beside the under-18 close is written by file 18.
- A suspension ending by time on an account the under-18 rule closed ends its record only; the
  account stays closed (file 18).

## 14. Records

DEC — cursor-s2f1: DEC-1006 is built. A report of an ad starts a judgement and always ends
(`review`, `open`, `closed` with `confirmed`, `cleared` or `gone`); a switched-on market leaves no
ad in `screening` without a job; every stop of an account is one record written by one core, its ads
move through the one state machine, and a banned person's details are refused when they come back.
The part of DEC-458 bundle 5 this task builds is built.

INC — cursor-s2f1: INC-1975 (a stopped account's ads stayed live) is closed.

INC — cursor-s2f1: INC-1976 (ads in `screening` with no job waited for ever) is closed.

register row — An account is stopped · `account_action_apply` (with `admin_account_action`,
`account_action_expire_core`) · guard `scripts/conformance/account-stops.test.ts` CF-STOP-1, 2, 5, 6.

register row — The ban list · `account_bans`, written by the core, read by `ban_mark_hit` alone ·
guard `scripts/conformance/account-stops.test.ts` CF-STOP-3.

register row — A report's ending · `listing_report_close`, one minute reading with messages
(`report-review.ts`) · guard `scripts/conformance/account-stops.test.ts` CF-STOP-4.

changelog — cursor-s2f1: reports of ads are judged and always end; ads with no job are queued; staff
suspend, ban and lift with one action and the ads follow; banned details are refused at sign-up,
linking, publish and edit; a person reads why their account is stopped and appeals once; a new
seller's day has a cap.

slip — cursor-s2f1: stop 1 said `seller_level` counts approved ads; file 7 counted sent ones.
Corrected in Part B (departure 34).

slip — cursor-s2f1: the browser specs were committed before a green local run (departure 60).

slip — cursor-s2f1: the class is "an event's database row lands before its list lines, and the
allowance list is not given its line" (INC-1675's). It showed only at the last push because the two
migration-stop pushes ended at the staging preflight and the push of file 18 ran as a draft. No new
guard: `CF-NTC-4` judges the list's lines and the three browser tests judge the rows; the gap was
the order of the runs, closed here by `gh pr ready` before the push.

## What the operator sets

Nothing at once. The dials (`report_unfounded_count`, `report_unfounded_days`, `report_sold_days`,
`report_reading_hours`, `level_new_days`, `level_established_ads`, `level_trusted_ads`,
`level_history_days`, `posts_per_day.new`) are on Admin, AI and safety, Dials, when another number
is wanted. From the production apply on, before any screen, a new seller's 11th first publish within
24 hours is refused and reads as the general line.
