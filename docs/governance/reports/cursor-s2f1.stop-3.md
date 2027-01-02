STOP — cursor-s2f1 STEP 8: three browser tests of the base are red in CI (NCT-4, NCT-7, NTC-10)

DONE: parts A and B; STEP 0 to STEP 7; STEP 8 as far as the push and its CI run
LEFT: the edit asked for below; the final report; every check green

CI: `branches/cursor/s2f1/ci-status.md`, read for 37e01a5:

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `37e01a562994c8f0a1f0e531e3779877f061a242` (short `37e01a5`)
- Conclusion: **FAILURE**
- Completed (UTC): 2027-01-02T06:16:57Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53255855283
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-f39f5f2a74a5… (0 read)

```

`origin/dev` moved during the task, 7525d8814 to e804682 (its CI reads SUCCESS).
`git merge-tree` is clean. No merge and no rebase was made.

FILES: `git diff --name-only 7525d8814`, and this report

```
docs/features/account-actions.md
docs/features/auth-email-door.md
docs/features/conversations.md
docs/features/screening-pipeline.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-s2f1-ruling-1.md
docs/governance/briefs/cursor-s2f1-ruling-2.md
docs/governance/briefs/cursor-s2f1.md
docs/governance/reports/cursor-s2f1.report.md
docs/governance/reports/cursor-s2f1.stop-1.md
docs/governance/reports/cursor-s2f1.stop-2.md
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
docs/governance/reports/cursor-s2f1.stop-3.md
```

Review: READY · 0 BLOCKER · 1 MAJOR · 1 MINOR · on c68452c · tree 65887c807a78c39a770f259fb4a9c7d3341208aa

The MAJOR is the red below. The MINOR is `my_account_state` and `admin_account_action_preview`
reading the under-18 close from `minor_pauses` alone.

## The red

Run [53255855283](https://github.com/tesfayekb/ethio-marketplace/actions/runs/53255855283):
`Passed: 3979 · Skipped: 500 · Failed: 6`. Lanes 1 and 16 failed, and the merged verdict with them;
every other job passed. Three tests that existed at the base, each in both projects, each failing
its retry too:

NCT-4, `e2e/notice-control.spec.ts:268`

```
Error: NCT-4: each member event with its control data and no channel while email is off
- Expected  -  0
+ Received  + 14
+     "account.restored", "account", "important", "account", Array [],
+     "account.suspended", "account", "important", "account", Array [],
```

NCT-7, `e2e/notice-control.spec.ts:540`

```
Error: NCT-7: every event-channel row of a listed event is enabled
- Array []
+ { "channel": "email", "enabled": false, "event": "account.suspended" }
+ { "channel": "email", "enabled": false, "event": "account.restored" }
```

NTC-10, `e2e/notifications-core.spec.ts:515`

```
Error: NTC-10: the table holds the events file's rows
- Expected  - 0
+ Received  + 2
+   "account.restored | member | -",
+   "account.suspended | member | -",
```

(The bodies of NCT-4 and NCT-7 are the log's, set on fewer lines.)

## Cause

File 10 stores the events `account.suspended` and `account.restored` with switched-off e-mail rows
(contract 14, departure 35). Part A's three events have their lines in
`scripts/conformance/notice-events-allowlist.txt`; these two have none and are not in
`scripts/notices/events.txt`. The three tests read an event ahead of its lists by that line alone
(INC-1675). The database's rows are as the brief has them; the missed list is mine (rule 40, class
e). It shows only now because this is the first run in which Part B met the browser lanes: the two
migration-stop pushes stopped at the staging preflight, and the push of file 18 ran as a draft.

## The edit asked for

Two lines in `scripts/conformance/notice-events-allowlist.txt`, no test and no migration touched:

```
account.suspended | cursor-s2f1: its list lines and words are lane LS2F1's | 2027-03-31
account.restored | cursor-s2f1: its list lines and words are lane LS2F1's | 2027-03-31
```

Tried here with the two lines in place, then removed (`git status` clean):

- `scripts/conformance/notice-events.test.ts`: `Tests  4 passed (4)`.
- `bun run e2e:local -- e2e/notice-control.spec.ts e2e/notifications-core.spec.ts --grep
  "NCT-4 |NCT-7 |NTC-10 " --retries=0` on ethio-staging: `6 passed (17.6s)`, both projects.

## Why this is a stop

Rule 00, THE RED LAW (3): "a red in such a test is a STOP naming the test and its body, unless the
task or a ruling names the edit." The brief: "A browser test of the base that goes red names a rule
this task broke, and is a STOP with the test's id". Ruling 2 says there is no further stop, but
neither it nor the brief names this edit.

**Question:** may I add the two lines, push that one fix and finish the task?

## Also

- The task's own browser tests passed in CI, S2F1-A1 to A4, B1, B2 and R1 to R5 in both projects,
  R2 included (seeded backend). The repeat lane: `458 passed` with 18 skipped, and `40 passed` with
  4 skipped; no failure.
- Finding: the notice census reads the events file and the allowlist, not the rows the migrations
  store, so an event in neither is found only by the browser lanes.
- Since the last push, one commit: c68452c corrects the count of guards in
  `docs/features/account-actions.md`.
- `bun run db:proof --fresh` on this tree, last line: `db:proof PASS (production-shaped) — applied 856/856, the turn's 18 file(s) applied after the reference rows were planted, acceptance check OK (237 write doors), CLI 2.120.0, cold, 275 s`
- The final report is drafted in `/tmp/ethio-scratch/cursor-s2f1/report.tpl.md`;
  `docs/governance/reports/cursor-s2f1.report.md` is still the early one.
