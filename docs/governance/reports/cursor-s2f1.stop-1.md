MIGRATION — cursor-s2f1 part A: ad reports, ads with no job, the seller's level

DONE: STEP 0, STEP 1 (census below), STEP 2 (seven migration files)
LEFT: STEP 4 (types patch; server: the claim's `reports`, task
`screening_report`, settling, the minute run's queueing; Part B migrations),
STEP 5 (second stop), STEP 6 (scheduled job, guards), STEP 7 (browser tests),
STEP 8 (gate, self-review, report); the documents of contract 20

CI: not yet run on this branch (this is its first push). `origin/dev` moved
during the task, 7525d8814 to 1a2cbfe44 (pull request #309), whose CI reads
SUCCESS. One file changed on both sides:
`scripts/conformance/uncalled-writers-allowlist.txt` (dev removes the
`my_messaging_pref_set` line; this branch adds the `listing_report_settle`
line). No merge and no rebase was made.

Expected red until the apply: the staging preflight (STAGING BEHIND, marks
20270101180000 to 20270101180600).

FILES:
docs/governance/briefs/cursor-s2f1.md
docs/governance/reports/cursor-s2f1.stop-1.md
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-words-allowlist.txt
scripts/conformance/messages-store.ts
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/uncalled-writers-allowlist.txt
scripts/doors/allowances/cursor-s2f1-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/permissions/door-permissions.generated.ts
src/lib/door-codes.generated.ts
supabase/migrations/20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql
supabase/migrations/20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql
supabase/migrations/20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql
supabase/migrations/20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql
supabase/migrations/20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql
supabase/migrations/20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql
supabase/migrations/20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql

Review: READY · 0 BLOCKER · 2 MAJOR · 2 MINOR · on 37084fb · tree c4ea9eadb4ab5595becb2bf71243a4685d7fb39a

## The files, in apply order

Every body's md5 is `md5(replace(prosrc, chr(13), ''))`. Each file pre-checks
the previous mark and the live md5 of what it redeclares, carries its proofs
under a sentinel rollback and marks itself.

### File 1 — a report has an ending

- `20270101153858_ad1926dd-b266-4082-9ce6-dba53d4f3b91.sql`
- sha256 `8bb310fda347d8b5dab47b288339251db296266ce0854dc0c38e5f7c0e9cc04b`
- apply ad1926dd → expect mark 20270101180000
- Creates or changes: statuses `review`, `open`, `closed` and the outcome
  check; `listing_reports.case_id` and its index; the two partial indexes; the
  own-read policy; event `ads.report_closed` with its switched-off e-mail row;
  two triggers.
- Bodies: `listing_report_close` 1813155c0624aff8593e094043d78299,
  `listing_reports_follow_status` 5bbf9dcc50a503106d1a69fc98d300c2,
  `listing_reports_follow_case` afef845cf6a61761f4de3edf4dbf2c48,
  `admin_listing_reports` fb3ffcc5e43b006aa2ff5cfd789ade4d,
  `admin_open_report_counts` 444e1447846af5be33c33e065b069b66.
- Proofs: grants; one unclosed report a person; one ending and one notice; each
  road of an ad; the under-18 case; the readers.

### File 2 — what the judge reads of a reported ad

- `20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql`
- sha256 `fd983698fabbe845671839f8f9e96519611a4ea4675a86f725da32517cfea094`
- apply 1bc7ee4a → expect mark 20270101180100
- Bodies: `listing_report_judged_reason` bc1986c333dca665d701200dbc9dd790,
  `listing_report_reading` 10709d93cc9e521a08be752824590847,
  `listing_report_codes` 2f0b10aa7d7583cecab42e1dba431a7f,
  `screening_claim` 0bd9a1806ab8bae8f1c873fe62c467d4 (was 11803fcf),
  `screening_record` 8ea88a83009758f96324b55ffc49ff43 (was 0e636530).
- Proofs: the helpers; the claim of a reported live ad; an edited ad.

### File 3 — what a reading moves

- `20270101153900_cecfccf5-fd73-43e6-981a-4b0773ed7f79.sql`
- sha256 `688544b5310a449d690177b118f03122f1504fda68624d477d68c3424aaf2f38`
- apply cecfccf5 → expect mark 20270101180200
- Bodies: `screening_apply` 2136952439ed977421f881a2abd147dd (was cfd7c089),
  `transition_listing_core` f15b9cb089e27a3fa32ccfa44dab6a9f (was 1230229a).
- Proofs: in the file's head; the site's `second.pass_mark` is parked and a
  scratch market holds its own row, all rolled back.

### File 4 — the road is chosen by the reason

- `20270101153901_7d88c317-009b-4d5c-acf6-f8ea71fa82bd.sql`
- sha256 `548193b1ee78e22efec1ebb3fce250280e43acaccd1dd3955b2e1a88429269eb`
- apply 7d88c317 → expect mark 20270101180300
- Creates or changes: dials `report_unfounded_count` 3,
  `report_unfounded_days` 30, `report_sold_days` 3, `report_reading_hours` 24;
  event `listing.sold_question` with its switched-off e-mail row.
- Bodies: `report_listing` 2b4d4e7d31c01d043cc2966331a474a8 (was 0c1adc0b),
  `minor_case_check` 64cc31f9ad512a7ee394be81bb945e03 (was 30f80eca).
- Proofs: grants; one job, joined; the roads to a person; a recent reading
  settles at once; already sold; under 18.

### File 5 — how a report ends where no job ends it

- `20270101153902_29f40af8-9408-4334-8408-3f76e73ea2e5.sql`
- sha256 `a28cf41caf79c97d8a1973fec24f0d2bb2a8ca5beda0cde3a56ef3c00d3fc171`
- apply 29f40af8 → expect mark 20270101180400
- Creates: index `listing_reports_waiting_idx` and four functions.
- Bodies: `listing_report_settle` 27fe553617cdfa02202bcbcb1ba67130,
  `listing_still_available` f4ea5c72313ceb717c22169b20da46f8,
  `admin_listing_reports_waiting` 08a30c785050fa27f9368282baa79ca4,
  `admin_listing_report_close` ed82fe649a3476f1c8b302a3be076d45.
- Proofs: grants and index; settling; the owner's answer; the list and the
  close.

### File 6 — no ad is left behind

- `20270101153903_78c08341-3ffb-4215-a6df-d36a8851b8d2.sql`
- sha256 `4bc483ba346788fb2d781afdf618a14c1d0df8ec6c388b4860322f7ca7dd672b`
- apply 78c08341 → expect mark 20270101180500
- Creates or changes: event `staff.item_unread` with its switched-off e-mail
  row.
- Bodies: `screening_unread_core` 48ce50043e4ee1b4b7d8716c885104e8,
  `screening_unread_enqueue` 5b933ddc86d1925f088ed03285490804,
  `admin_open_screening_market` f334e16d0f5e2b9e0748675d04ea93d4 (was
  fcb7a006).
- Proofs: in the file's head, on a scratch market.

### File 7 — the seller's level

- `20270101153904_c5949134-cd8a-44d5-9901-0d32ef42dcb5.sql`
- sha256 `ad37bdf3c36fb157ae1dd207144877936e605577026f6817d5467a16245cf8a9`
- apply c5949134 → expect mark 20270101180600
- Creates or changes: dials `level_new_days` 30, `level_established_ads` 3,
  `level_trusted_ads` 20, `level_history_days` 180.
- Bodies: `seller_level` a518b2383ab07f189f4ccaa148d5c092, `screening_record`
  96a67bda80b2420bbeefaa1c6d77b1bc (was 8ea88a83).
- Proofs: the grant; the four levels.

## Rows like the ones that exist

- `listing_reports`: none on ethio-prod (the brief's read). File 1's new check
  refuses a closed row with no outcome; no function at the base writes a closed
  row.
- 12 ads wait in `screening` on ethio-prod, 7 in the switched-on market. The
  files move none. They are queued by the first minute run after the server of
  STEP 4 is published (or by opening a market).
- Dials: eight site rows are added; no market row.

## Guard lines and proofs run

On the final code tree (37084fb):

- `db:proof PASS — applied 845/845, acceptance check OK (235 write doors), CLI 2.120.0, cold, 256 s`
- `db:proof PASS (production-shaped) — applied 845/845, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (235 write doors), CLI 2.120.0, cold, 263 s`
- `bash scripts/check-migrations.sh`: `Mark guard OK`, `EXPLAIN-text guard OK`,
  `Migration guard OK.`
- `bunx vitest run scripts --maxWorkers=2`: `Test Files  239 passed (239)`,
  `Tests  1383 passed | 1 skipped (1384)`.
- pre-stop scan: 8 of 8, ad1926dd 1bc7ee4a cecfccf5 7d88c317 29f40af8
  78c08341 c5949134.

`bun run checks`, whole, ran on 85dc603; after it one line of file 7 changed
(the self-review), and the three runs above were made again.

- fast line: `checks (fast): 28 PASS · 0 FAIL · 1098s`
- last line: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1201s`
- NOT RUN: dependency installs (already installed); actionlint and gitleaks
  (pinned linux/x64 binaries, this machine is darwin/arm64; the diff was
  searched by hand for secret-shaped lines); the staging preflight (no staging
  credential in that script); steps that exist only in a GitHub run (scope,
  guard-ran, red-law, the lanes' merged report, SARIF, promote) and dev's job
  times.

## The self-review's findings

- MAJOR: the documents of contract 20 are not written yet.
- MAJOR: `listing_report_close` as the one writer of an ending has no census
  yet (STEP 6).
- MINOR: file 5's proof does not show a close outside the caller's market
  refused; an `S2F1-` browser test owes it.
- MINOR: an edited, reported ad whose second reading needed a retry after an
  unusable answer waits for a person (`screening_first_unread`), as a reported
  message does. It fails safe.
- Fixed before this stop: the new events had no e-mail row, which NCT-7 reads
  for an event ahead of its lists; `seller_level` read the strikes with a
  default of zero.

## STEP 1 — the census

- consumers, `listing_reports` at the base: `report_listing`,
  `admin_listing_reports`, `admin_open_report_counts`; in the app
  `use-listing-reports.ts`, the listing page and `features/ad-page/report.ts`;
  in the tests `helpers/users.ts`, `helpers/scratch-market-rows.ts`,
  `helpers/pool-reset-map.ts`, `ad-page.spec.ts`, `ad-page-doors.spec.ts`,
  `admin-listings.spec.ts`.
- consumers, `account_status_set`: `admin_set_account_status`,
  `admin_standing_decide`, `minor_close_core`.
- consumers, `account_is_deactivated`: `assert_caller_active`, `door_context`,
  `has_permission_core`, `has_permission_scoped_core`, `join_code_holder`,
  `message_gate`, `shop_right`, `telegram_link_take`.
- consumers, `screening_enqueue` at the base: `appeal_listing`,
  `appeal_strike`, `conversation_report`, `listing_question_answer`,
  `listing_question_ask`, `message_store`, `screening_listing_entry`. Now also
  `report_listing` and `screening_unread_core`.
- consumers, an ad to `active` or `reduced`: through `transition_listing_core`
  alone; `edit_my_listing` keeps a live status it found.
- consumers, `transition_listing_core` and the move asked:
  `admin_move_listing_core` (its `p_to`), `set_listing_level` and
  `resume_listing` (the resume status), `designation_sweep_core` (`expired`),
  `transition_listing` and `admin_review_listing` (their new status),
  `admin_decide_exception`, `admin_decide_appeal` (`active`),
  `screening_apply` (the verdict's status), `appeal_decision_undo` (`active`,
  `screening`, `rejected`), `minor_close_core` (`removed`).
- consumers, identity roads: sign-up (`hook_before_user_created`, trigger
  `on_auth_user_created`); link (the Auth service at Google sign-in; no link
  call in the app; trigger `on_email_identity_unlinked`); change of e-mail
  (`auth-service.ts` `changeEmail`); change of phone (no call in the app);
  Telegram (`telegram_link_take`, called by `routes/api/public/telegram.ts`).
- definition: as the brief writes them.
- tests: each file's proofs. Unit tests that STEP 4 touches:
  `screening-run.test.ts`, `report-review.test.ts`, the gateway census. Browser
  specs that report: AP-27, AP-28, AP-29, AL-31. They read `open`, which holds
  where the reporter's ad is in a market whose switch is off (CI's temporary
  backend); on ethio-staging a switched-on home market would read `review`, so
  STEP 7 checks that market before it runs them.
- tests, over 10 first publishes a day for one account: none found. The pool's
  reset deletes a leased account's ads; the publish call sites
  (`legal-certify.spec.ts`, `screening-pipeline.spec.ts`, the posting specs)
  were read by call site and none publishes in a loop.
- tests, ids: `S2F1-` has no hit in `src`, `scripts` or `e2e` at the base.
- lists: manifest (three lines, and `report_listing`'s codes), permission
  register, public-surface and acceptance-doors allowlists, notice events
  (allowance lines and switched-off e-mail rows), `screening-hooks.txt`,
  uncalled-writers, door words, door allowances. No new table, so no reset-map
  line; no new market column. `ai-task-versions.txt` is STEP 4's.
- old-file-readers: `rg -n "listing_reports" src e2e scripts` (hits as in
  consumers and lists); the status is read by `use-listing-reports.ts` (accepts
  `open` and `closed`, which the door still answers) and `listing-page.tsx`.
  `rg -c "accountDeactivated" src e2e scripts` hits `e2e/admin-users.spec.ts`,
  `e2e/auth-caller-gates.spec.ts`, `e2e/door-refusals.spec.ts`, the refusal
  families under `src/features/`, `reader-failure.ts`, `routes/settings.tsx`,
  `app-shell.tsx`, `server/messages/send.ts` and the member strings. Part B
  changes none of the code's meaning.
- second-readers: claim fixtures in `screening-run.test.ts` (left; `reports`
  is absent for an unreported ad); report fixtures in
  `use-listing-reports.test.tsx` and `listings-page-reports.test.tsx` (left;
  same shape); the deactivated state in `settings-states.test.tsx` (left).
- environments: no new secret.
- mechanisms: `screening_claim`, `screening_apply`, `screening_record`,
  `transition_listing_core` changed from their newest declarations, whose md5
  the pre-checks match on the proof stack; `screening_gate`, `standing_state`,
  `minor_close_core` and the hook read from their newest declarations. Jobs:
  `job_call`, `scheduled_jobs`, `job_run`, `scheduled-jobs.test.ts`. Notices:
  `notify_emit`, the outbox, `notice-events.test.ts`.
- cell-meaning: `listing_still_available` — dial `revise`, no country cell.
  `admin_listing_reports_waiting` — no dial; filtered to the caller's
  countries. `admin_listing_report_close` — dial `staff_moderation`; the ad's
  `home_country_code`, matched.
- callee-codes: `admin_open_screening_market` now reaches `screening_enqueue`
  with kind `listing`, whose refusals (`badValue` for kind, item or appeal)
  that call cannot meet; `notify_emit` is not reached (it tells nobody). The
  other two doors' cores are Part B's.
- premises: all six read and confirmed.
- stored-words: `lift`, `keep` and `allow` join the decision check in Part B.
- existing-rows: above. whole-app-calls: no new call from the app.
- chunk-graph, first-download: no new chunk and no page grows. Base and branch
  builds: entry JS 223.6 / 225 KiB and CSS 22.8 / 24 KiB on both; pages read
  the same or 0.1 KiB lower. The browser files changed are generated types and
  two lines of door permissions.
- findings: none beyond this task.
- gate-reach, seeded-gates: proofs open their gates on scratch markets inside a
  rolled-back block; the site's switch is never set.
- user-cases: not applicable.
- permission-owner: no permission is added.
- queued: INC-1789's open lines stay with their owners; the removal request,
  the child-safety procedure and a photo's hash are Phase 2's.
- lock census: the new holders take the ad, then its report
  (`listing_report_settle`, `listing_still_available`,
  `admin_listing_report_close`); `report_listing` takes the ad; the unread core
  takes ads and skips held ones. The case-close trigger takes report rows while
  the case is held; no holder of an under-18 report asks for its case, so no
  cycle.

## Departures

1. `report_listing` is `own-path` in `screening-hooks.txt`, not `hook`: the
   hook class requires the posting gate, which must not stop a reporter.
2. A new event has its row, a switched-off e-mail row and an allowance line;
   its words and list lines are lane LS2F1's.
3. A reporter reads their unclosed reports alone (a closed row names who ended
   it).
4. `admin_listing_reports` answers `open` for a report in review.
5. An under-18 report ends with its check, not with its ad's move.
6. `alreadySold` on a sold ad closes `confirmed` at once.
7. An edited, reported ad runs the rules check, then the second judge.
8. Two dials the brief does not name: `report_reading_hours`,
   `level_history_days`.
9. `reporter_limit` is asked on the under-18 road only.
10. A passing read of a live reported ad is not held for a missing first
    reading.
11. A live ad refused or held keeps the time it had left.
12. `listing_report_settle` (service only) and the three report helpers are
    new; `minor_case_check` also finds an ad's report.
13. `admin_listing_report_close` ends an `open` report only.
14. `staff.item_unread` is told by the minute run only; opening a market tells
    nobody.
15. The claim answers `reports` for a reported ad only.
16. `report_listing` now holds the ad's row while it writes.
17. A verdict older than the report sends the job to be judged again.
18. `p_after` of the waiting list is a report id; the answer carries `next`.
19. Part A is seven files.
20. Guard-demanded edits outside the named folders:
    `src/features/ad-page/ad-page-refusals.ts` (types only; words owed,
    INC-1307), `src/features/permissions/door-permissions.generated.ts`
    (regenerated), and the two allowlists at `scripts/`.
21. `screening_unread_core` is ad-only in the messages census;
    `screening_record` tests `listing_id IS NOT NULL`.
22. `screening_unread_core(…, p_tell)` sits under `screening_unread_enqueue`.
23. The large bodies are changed by computed insertion over
    `pg_get_functiondef`, as earlier files do.
24. A report of a sold ad for a judged reason waits for a person: the judge
    reads live ads.
25. A report filed while its ad's job is already being read is settled by that
    reading, though its code was not given to the judge.

## Limits

- No browser test ran yet (STEP 7).
- Until lane LS2F1 is published, the seller's question and staff's report list
  have no screen.

## Records

Written in the final report.
