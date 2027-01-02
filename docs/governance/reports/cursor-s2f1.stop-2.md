MIGRATION — cursor-s2f1 part B: account stops, their ads, the ban list, a new
seller's day

DONE: STEP 4 (types patch; Part A's server; Part B, ten migration files),
STEP 5
LEFT: STEP 6 (types patch 2, job tests, guards), STEP 7 (browser tests),
STEP 8 (gate, self-review, report); the rest of contract 20's documents

CI: last read on this branch, `ci-status.md` (a86d85d, the push of stop 1):

- Commit: `a86d85d121df375fef0f7a7be15097615930f778` (short `a86d85d`)
- Conclusion: **FAILURE**
- Completed (UTC): 2027-01-01T17:44:18Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53173481555

Its one failing check was the staging preflight (marks not yet applied then).
`origin/dev` moved during the task, 7525d8814 to 5acd616ef (pull requests #309
to #316). One file changed on both sides: `roadmap.md` (line 3). No merge and
no rebase was made.

Expected red until the apply: the staging preflight (STAGING BEHIND, marks
20270102040000 to 20270102040900). One further red is known and is outside the
brief's stop reds: JNC-1 (the question below).

FILES: `git diff --name-only 7525d8814`, and this report
docs/features/conversations.md
docs/features/screening-pipeline.md
docs/governance/briefs/cursor-s2f1-ruling-1.md
docs/governance/briefs/cursor-s2f1.md
docs/governance/reports/cursor-s2f1.stop-1.md
e2e/helpers/pool-reset-map.ts
e2e/helpers/users.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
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
scripts/doors/allowances/cursor-s2f1-allowlist.txt
scripts/doors/judge.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/admin-inbox/inbox-refusals.ts
src/features/admin/users/access-refusals.ts
src/features/permissions/door-permissions.generated.ts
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
docs/governance/reports/cursor-s2f1.stop-2.md

Review: READY · 0 BLOCKER · 3 MAJOR · 2 MINOR · on 650f092 · tree 26f625d4f6d8cbf99d47bd06e2cc6b110383f30e

## QUESTION — the new job has no name, and naming it needs words

File 11 registers the job `suspension-end` (contract 13).
`src/features/admin-operations/job-names.census.test.ts` (JNC-1) fails until
`src/features/admin-operations/job-names.ts` names it. No English key that
exists says what the job does, and a new key ships in English and Amharic; I
write no Amharic, and `src/i18n/**` is outside this brief. I did not reuse a
wrong name to pass the census.

Please give, with your answer, the words of
`admin.operations.jobs.name.suspension_end` in both languages and leave to add
the key and its line at STEP 6 (or rule another way). Until then the laws are
red on JNC-1.

## Ruling 1's two additions

**Addition 4 (contracts 8 and 12).** `screening_unread_core` leaves out an ad
whose seller's account is stopped, by `account_is_deactivated` (file 9). Proof,
file 9 (b): a scratch seller is stopped with one ad in `screening`; a claim ends
its job `done:stale`; two runs of the core for the scratch market queue 0 and 0
and write no `staff.item_unread` notice; after the account is given back one run
queues 1 and the next 0. The proof stops the seller by `account_status_set`: the
account core is the next file.

**Addition 5 (contract 2).** `minor_to_person` takes a case of the kind
`report` or `minor` that has a `reporter_id` (file 14). Proof, file 14 (d): a
scratch reporter's ad case closed as `clear` counts against them
(`reporter_limit` answers `reasonUnavailable`); after `minor_to_person` the case
is in `review` and `reporter_limit` answers nothing.

## The files, in apply order

Every body's md5 is `md5(replace(prosrc, chr(13), ''))`. Each file pre-checks
the previous mark and the live md5 of what it redeclares, carries its proofs
under a sentinel rollback and marks itself. The first file needs Part A's last
mark, 20270101180600.

### File 8 — one record of every stop

- `20270101222400_1e62ac0a-618f-4ab3-aff5-a03893c1682e.sql`
- sha256 `2bf3c5c960c8f977d4b659a2bf290a42a106d8d6ea86bf1f65b3a67b80cb51e6`
- apply 1e62ac0a → expect mark 20270102040000
- Creates: table `account_actions`, born closed, with its indexes.
- Proofs: closed to every browser role; one open row a person; an erased
  person's row stays without the name.

### File 9 — the ads follow the account

- `20270101222401_41b3e316-1720-4bf1-a5e3-6e6c16f22638.sql`
- sha256 `2d2de713a70ccd0e30404fde9cc31465c5308004ed018de373bf133af5d5aa3f`
- apply 41b3e316 → expect mark 20270102040100
- Creates: `listings.stopped_by` and its index.
- Bodies: `transition_listing_core` 7d00d963577cc3e8b5c9d9549a39749b (was
  f15b9cb0), `screening_claim` 63750a69becabcd10ee2d2b553a89d7a (was 0bd9a180),
  `screening_apply` 02f31985236b91948c06b7c61a5a6d97 (was 21369524),
  `screening_unread_core` 7dd6395a77844ce876038d289e007ce3 (was 48ce5004).
- Proofs: addition 4; the account's move; no road makes a stopped account's ad
  live; a verdict for one is stale.

### File 10 — one door and one core

- `20270101222402_8d94f869-4817-49c8-8f22-b0679425e930.sql`
- sha256 `7e5592444d5300102ae8aa7579500a096ae51cd11d99f32a16e644ea7097c029`
- apply 8d94f869 → expect mark 20270102040200
- Creates: `account_action_apply`, `account_action_permit`,
  `admin_account_action`, `admin_account_action_preview`; events
  `account.suspended` and `account.restored` with switched-off e-mail rows.
- Bodies: `account_action_apply` af055c36300e88e4f0c068b70ffcf9c7 (new here),
  `admin_set_account_status` 10ab9d163bbd29ccdf10d6180f8aa12c (was 41e250a2),
  `admin_standing_decide` 09ec3c64b731e86418eef7673c32b127 (was df571617),
  `seller_level` e0722e724733b0cd288020637b4f278b (was a518b238).
- Proofs: grants; a suspension; a ban over it and its lift; today's screen and
  the desk's suspend; an ad sent and never approved is not an approved ad.

### File 11 — a suspension ends by itself

- `20270101222403_1202ad3b-238f-489c-89d0-69a83da17bbb.sql`
- sha256 `49b410dbecb6558a044015eae6e39c031c359a8e582adb9fe0b3623d815ac079`
- apply 1202ad3b → expect mark 20270102040300
- Creates: `account_action_expire_core`; job `suspension-end`, every 15 minutes.
- Proofs: the grant and the job; due, not due, and closed by the under-18 rule.

### File 12 — the ban list and its one reader

- `20270101222404_fc878de9-4f01-4715-a93f-63451774aae2.sql`
- sha256 `3e9cfdfa8acb1c1ae73ef27de09de4739d8336ff2cdcf7a510292e243f6338d0`
- apply fc878de9 → expect mark 20270102040400
- Creates: tables `account_ban_secret` (one random row), `account_bans`,
  `account_ban_hits`, `mailbox_providers`; `ban_mark`, `ban_mark_hit`,
  `admin_ban_hits`.
- Bodies: `account_action_apply` 73d2f716ccbd4306c945bba21edcb4ea (was
  af055c36).
- Proofs: grants and providers; each detail's mark; another spelling of an
  address; counts by kind; the permission; a lift.

### File 13 — sign-up and linking

- `20270101222405_8ea79223-7c4d-424b-bfb7-8f31752b8a6d.sql`
- sha256 `03821a10a6703d8ac2104bb52b526a871447118b5389dcc6a5f700db98d71a01`
- apply 8ea79223 → expect mark 20270102040500
- Creates: two guard functions and their triggers on `auth.identities` and
  `auth.users`.
- Bodies: `hook_before_user_created` cb5c78732f02dc943a900b56667d5dbb (was
  367e8e5d, now VOLATILE), `telegram_link_take`
  408871e532739b3de8ee777dc072fd16 (was d2ec7abb).
- Proofs: grants; the hook; a second account's identity, address, phone and
  chat; after a lift.

### File 14 — two kinds of case

- `20270101222406_a35aaab9-f492-42ef-ba94-ceea77c1cb01.sql`
- sha256 `b6a460646df402159b3f0dafbb34ed05c2ccac527ec51469da20e69b97600513`
- apply a35aaab9 → expect mark 20270102040600
- Creates or changes: kinds `account` and `ban_return`, decisions `lift`,
  `keep`, `allow`; `account_case_open`.
- Bodies: `admin_standing_decide` 527819f4d6159eca5d4fa067a156b3c0 (was
  09ec3c64), `admin_standing_cases` 0d39b7b0ef3df4e98c35768a1b2dcdf1 (was
  497c4365), `minor_to_person` 01feea9d9a3340c768770cc4c278a67e (was e7505d60).
- Proofs: the grant; an appeal case; a ban_return case; addition 5.

### File 15 — publish and edit

- `20270101222407_ae76f5f6-305d-4980-ae99-d2dca34accbe.sql`
- sha256 `042a5418035dcfd135df165a2b149b430cac6fa3258d7a2af789eef241ce0b10`
- apply ae76f5f6 → expect mark 20270102040700
- Creates: `listing_contact_banned`.
- Bodies: `publish_listing` 1df35d709e13f010185a1b6c5e5fdc5b (was 7bc9e5cf),
  `edit_my_listing` 5e34b4f369d2846245eeed74658e5f68 (was 9efc097a).
- Proofs: the grant; a refused publish and edit; one case.

### File 16 — the person's two doors

- `20270101222408_4929e6d4-393f-42b5-beb7-d0996171f387.sql`
- sha256 `72d27790026c19ef28db7ef141887ab3345a0fc12f9a8379ea27d3fbc05dc81b`
- apply 4929e6d4 → expect mark 20270102040800
- Creates: `rate_gate_core`, `my_account_state`, `my_account_appeal`.
- Bodies: `rate_gate` e150244bd24c5ff8ff5333aafab965c6 (was ee56a11f),
  `rate_gate_core` ef7cedc1962b6ff1435e74af0a54d46c,
  `door_context` 82c91411269e6090ef29411ff6fe5ad8 (was 0cb7e9f7),
  `door_refused` e1ebabf6565c41c1a88e55ca9540502e (was 8ba961a8).
- Proofs: grants; the states; one appeal an action; another door still refuses;
  a ban and a lift each answer an open appeal.

### File 17 — a new seller's day

- `20270101222409_a14370b7-ff2e-48a7-aed4-3fc62485a61f.sql`
- sha256 `c298716b7ae29b398e77aad5c30dd99b2f00738e63e5fce7c9373c5fd75c6abc`
- apply a14370b7 → expect mark 20270102040900
- Creates: dial `posts_per_day.new` 10, floor 1, ceiling 100.
- Bodies: `publish_listing` 11462206b72f8b41043008e579ce2208 (was 1df35d70).
- Proofs: the grants; the cap; where it does not answer.

## What the files do to rows like the ones that exist

- No account action exists; the table is new. The ban list is empty, so sign-up,
  linking, publish and edit answer as today until a ban is made.
- `listings.stopped_by` is null on every row. The case checks are widened only.
- `account_ban_secret` gets its one random row at each database's apply.
- **From the apply on, before any screen:** a `new` seller's 11th first publish
  within 24 hours is refused `dailyCap`, which reads as the general line until
  lane LS2F1 words it.
- `seller_level` now counts approved ads (`published_at`), not sent ones, so
  some sellers read `new` who read `established` under file 7.
- The job `suspension-end` runs from the apply and finds nothing to end.

## Guard lines and proofs run

On the final code tree (650f092):

- `db:proof PASS — applied 855/855, acceptance check OK (237 write doors), CLI 2.120.0, cold, 254 s`
- `db:proof PASS (production-shaped) — applied 855/855, the turn's 17 file(s) applied after the reference rows were planted, acceptance check OK (237 write doors), CLI 2.120.0, cold, 269 s`
- Migration guard: `Mark guard OK (floor 20261219010000).`,
  `EXPLAIN-text guard OK (floor 20261219010000).`, `Migration guard OK.`
- `bunx vitest run scripts` (the gate's laws-first step):
  `Test Files  239 passed (239)`,
  `Tests  1384 passed | 1 skipped (1385)`
- pre-stop scan: 8 of 8, 1e62ac0a 41b3e316 8d94f869 1202ad3b fc878de9 8ea79223
  a35aaab9 ae76f5f6 4929e6d4 a14370b7.

`bun run checks`, whole, on 650f092:

- `checks (fast): 26 PASS · 1 FAIL · 1122s`
- `checks: 38 PASS · 1 FAIL · 31 NOT RUN · 1236s`
- The FAIL is the component tests, by JNC-1 alone:
  `Test Files  1 failed | 1243 passed (1244)`,
  `Tests  1 failed | 9189 passed | 1 skipped (9191)`.
- The gate skipped the slow component tests after that FAIL; run alone on the
  same run's report: `slow-tests: 9190 tests timed, 0 past 0.8 of their timeout
  (fail), 0 of the past allowed, 0 past 0.5 (warned)`.
- NOT RUN, by reason: GitHub Actions only (scope, the branch guard's run, the
  red law, SARIF upload); pinned linux binaries on this arm64 Mac (actionlint,
  gitleaks); dependencies already installed (the install steps); staging or
  promote credentials the script never holds (preflight, promote); the browser
  lanes' artifacts (e2e); a shallow fetch it will not make (dev's job times).

## The self-review's findings

- MAJOR: contract 20's documents of Part B are not written
  (`docs/features/account-actions.md`, `staff-desks.md`, `auth-email-door.md`).
- MAJOR: STEP 6's guards are not written, the census of `listing_report_close`
  among them.
- MAJOR: JNC-1, the question above. It is not called a BLOCKER because its fix
  is words only you can give.
- MINOR: a suspension that ends by time on an account the under-18 rule closed
  ends its record and writes no audit row.
- MINOR: files 10, 12 and 14 are over about 25 KB (whole bodies with their
  proofs) and are not split further.
- Fixed before this stop: `admin_set_account_status` answered a null status as
  done; an appeal case stayed open when its suspension ended by another road,
  and then refused the next suspension's appeal.
- Found by the first run of the gate and fixed (650f092): the report task's
  pattern was built from unescaped text (RXE-3), and two proofs spelled an
  address at a public mail provider (CF-MAIL-1). The pattern is now written
  whole with the same source; no function body changed.

## Departures

Departures 1 to 25 are stop 1's.

26. The account core is the third file, after the record and the ads that
    follow: it calls the ads' moves.
27. A record's public number is a random eight digits.
28. The state machine takes the account's move for the one ad named in the
    transaction setting `account.move`.
29. A claim and an apply also end an appeal's job of a stopped seller.
30. A lift leaves an ad paused when no free place is left.
31. A suspension ending by time never reopens an account the under-18 rule
    closed.
32. A notice carries the end date and the action only; a ban tells nobody.
33. `admin_set_account_status` on an account already stopped answers ok and
    changes nothing; a null status is refused `badValue`.
34. `seller_level` reads account actions within `level_history_days`, and
    "approved" is `published_at`. **Correction to stop 1:** file 7 counts
    `published_first_at`, which is set when an ad is sent.
35. The two new events' e-mail rows are switched off.
36. `ban_mark_hit` answers the mark's id. A link refused by the Auth table
    trigger rolls back with its count, so it is not counted.
37. The sign-up hook is VOLATILE: it asks the pause first, then the list.
38. A phone mark and a contact mark of the same number match each other.
39. `account_case_open` is the one writer of the two kinds of case.
40. `lift`, `ban` and `allow` on the desk also ask `profiles:update`; an appeal
    is lifted only while its action is open; `allow` removes the matched mark
    everywhere it stands.
41. An appeal case is closed by the core when its suspension is lifted (`lift`)
    or becomes a ban (`keep`).
42. Addition 5 is read literally: a report case with no reporter is no longer
    put back.
43. `my_account_state` answers `stopped` with the action's facts, and `closed`
    for a deactivated account with no action.
44. New refusal code `notAppealable`.
45. `door_refused` and `rate_gate` are redeclared so the appeal's dial is
    counted for a stopped account; `scripts/doors/judge.ts` names the two doors
    of the class `stopped`.
46. The manifest's audit cell of `admin_account_action` is `-` (the core logs
    `account.suspend`, `account.ban`, `account.lift`); its preview asks
    `profiles:update`.
47. `unknownDial` of `admin_set_account_status` stays under the standing
    allowance.
48. The cap reads the dial of the ad's market, counts first publishes whatever
    the ad's status now, and answers before certification.
49. Guard-demanded edits outside the named folders:
    `access-refusals.ts` (types only), `inbox-refusals.ts` (`unknownUser` reads
    `failure.gone`; `nothingChanged` owed, INC-1307),
    `door-permissions.generated.ts`, `door-codes.generated.ts`, and the lists
    under `scripts/`.
50. `account_ban_secret` joins the real-row proof lint from the file that makes
    it (`migration-guards.ts`, MGR-39); its seed row stands outside a proof
    block.
51. `e2e/helpers`: the pool's reset and the reaper delete a person's account
    actions.
52. Part A's server: the report task's `allow` is a pattern over the closed
    list; its paragraph stands before "Return JSON only:"; the unread ads are
    queued though a judge is off; an ad's reports are counted with a message's;
    the exact lists and mocks of `gateway.test.ts`, AIRS-1, SJT-2, SJK-2,
    SJK-4, MMW-1, MMW-2 and `report-review.test.ts` changed with the new task
    and reading. Unit ids S2F1-U1 to S2F1-U11.

## Limits

- No browser test ran yet (STEP 7).
- The Auth service's own refusal of a banned sign-in is not yet proven: the
  proofs show the ban date set and the sessions gone.
- No screen calls the new doors until lane LS2F1 is published.
- One `db:proof` run on b8287d2c7 failed on time alone: five files of the base
  took 42 to 51 s, over the 30 s limit, while this computer was running very
  slowly. The runs after it passed with nothing about those files changed.
- One earlier run of `bunx vitest run scripts` ended with three timeouts
  (CF-MAIL-1, PRD-1, PIM-1) over 1632 s on the same slow computer.
- The marks of b8287d2c7 (030000) were replaced at the next commit of the same
  files (27d0339, 040000); neither had been pushed or applied.
- A command that handed code to an interpreter on standard input was refused by
  the hook (rule 50); nothing ran.

## Records

Written in the final report.
