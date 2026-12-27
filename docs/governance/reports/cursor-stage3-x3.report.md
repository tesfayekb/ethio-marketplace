# Stage 3, Cursor's task x3 — report
Base: 42fa03d27 · Final commit: 9c5a3a9 · Brief: docs/governance/briefs/cursor-stage3-x3.md (sha256 b5e7b0d49666ba8b4ad7cf9aef8857cd28814e1361232d0b30f45b38c4e65f31)
Review: READY · 0 BLOCKER · 0 MAJOR · 1 MINOR · on 9c5a3a9 · tree 6feca3d8fe36571dd9098a1b41b43cece517894c

The MINOR is the migration files over about 25 KB, accepted at the stop and landed. Ruling 1: `docs/governance/briefs/cursor-stage3-x3-ruling-1.md` (sha256
1a5e76d5d34771477121b9ffc208d1be61e9bdd7e5bd179e9403356da3d7fd23).

## 1. Done / not done, by part and step

- STEPS 0 to 3: done in the first chat (`docs/governance/reports/cursor-stage3-x3.stop-1.md`: the census of STEP 1, the
  fourteen files and their lists).
- Ruling points 1 to 3: done. The types commit 1cd9cad06, the supervisor's patch dfa8c717e, the early push ed4929556.
  No repair to file 15 was needed.
- STEP 4: done (1cd9cad06).
- STEP 5: done. The adapter and the bot's words, the webhook, the `telegram-send` job, the `channel-posts` job and the
  check route, the under-18 check by market and its quote, the minute run's lease, the desk assistant (ruling 5), the
  contact route's topic and question, the confirm route, one link rule, the sitemap, the guards CF-TG, CF-SCH, CF-HOLD,
  CF-JOB-ROWS (ruling 4), the AI no-tool census, the lint rules of contracts 9, 10 and 13, the webhook's script and the
  feature guides.
- STEP 6: done. The browser tests are written, and the owed run passed once file 15 was applied (section 5).
- STEP 7: done.
- STEP 8: this report, the pull request marked ready, the final push. Its CodeQL check was red on two specs:
  stop 2 (`docs/governance/reports/cursor-stage3-x3.stop-2.md`); the operator ordered the fix. That fix push was red
  in the repeat lane on SIB-3: stop 3 (`docs/governance/reports/cursor-stage3-x3.stop-3.md`); the operator ordered its
  fix and allowed one more push. The gate then failed on dev's published job time: stop 4
  (`docs/governance/reports/cursor-stage3-x3.stop-4.md`); the operator's answer (DEC-741) takes the fix into that push.
  CI in section 11.

## 2. Files changed

The lane was cut from dev 6c0919ef4, as "THE BASE" of the brief orders. `git diff --name-only 6c0919ef4 HEAD`, the
lane's own 140 files (against 42fa03d27 the list also holds the files of #269 and #270: 206 names, 13 of them shared):

```
.github/workflows/ci.yml
scripts/ci/job-time.test.ts
docs/features/conversations.md
docs/features/legal.md
docs/features/notifications-core.md
docs/features/site-channels.md
docs/features/staff-desks.md
docs/governance/briefs/cursor-stage3-x3-ruling-1.md
docs/governance/briefs/cursor-stage3-x3.md
docs/governance/reports/cursor-stage3-x3.report.md
docs/governance/reports/cursor-stage3-x3.stop-1.md
docs/governance/reports/cursor-stage3-x3.stop-2.md
docs/governance/reports/cursor-stage3-x3.stop-3.md
docs/governance/reports/cursor-stage3-x3.stop-4.md
e2e/help-page.spec.ts
e2e/helpers/pool-reset-map.ts
e2e/messages-seller-tools.spec.ts
e2e/records-hold.spec.ts
e2e/site-channels.spec.ts
e2e/staff-inbox.spec.ts
e2e/telegram-deny.spec.ts
e2e/telegram-link.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/ai-task-versions.txt
scripts/conformance/ai-tools.test.ts
scripts/conformance/ai-tools.ts
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/holds.test.ts
scripts/conformance/holds.ts
scripts/conformance/job-rows-allowlist.txt
scripts/conformance/link-rule.test.ts
scripts/conformance/link-samples.ts
scripts/conformance/market-columns.txt
scripts/conformance/market-dials-allowlist.txt
scripts/conformance/market-dials.ts
scripts/conformance/messages-callers.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/migration-guards.test.ts
scripts/conformance/migration-guards.ts
scripts/conformance/migration-reader.test.ts
scripts/conformance/migration-reader.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/scheduled-jobs.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/site-channels.test.ts
scripts/conformance/site-channels.ts
scripts/conformance/sql-locale-allowlist.txt
scripts/conformance/telegram.test.ts
scripts/conformance/telegram.ts
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/e2e-select.test.ts
scripts/e2e-select.ts
scripts/notices/telegram-webhook.test.ts
scripts/notices/telegram-webhook.ts
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/admin-operations/job-names.ts
src/features/contact/contact-refusals.ts
src/features/messages/question-refusals.ts
src/features/messages/safety-refusals.ts
src/features/my-listings/listing-result.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/am-mail.ts
src/i18n/locales/en-admin.ts
src/i18n/locales/en-mail.ts
src/i18n/mail-words.census.test.ts
src/integrations/supabase/types.ts
src/lib/dials.ts
src/lib/door-codes.generated.ts
src/lib/links.ts
src/lib/reader-failure.ts
src/lib/schemas/contact.ts
src/lib/schemas/jobs.ts
src/lib/schemas/site-channels.ts
src/routeTree.gen.ts
src/routes/api/admin/site-channels/check.test.ts
src/routes/api/admin/site-channels/check.ts
src/routes/api/public/contact.confirm.ts
src/routes/api/public/contact.test.ts
src/routes/api/public/contact.ts
src/routes/api/public/telegram.test.ts
src/routes/api/public/telegram.ts
src/routes/sitemap.test.ts
src/server/age/age-run.test.ts
src/server/age/age-run.ts
src/server/age/age-tasks.ts
src/server/ai/gateway.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
src/server/ai/tasks.ts
src/server/channels/channel-check.ts
src/server/channels/post-content.ts
src/server/desk/assistant.test.ts
src/server/desk/assistant.ts
src/server/desk/case-mail.ts
src/server/jobs/case-minute-lease.test.ts
src/server/jobs/case-minute.ts
src/server/jobs/channel-posts.test.ts
src/server/jobs/channel-posts.ts
src/server/jobs/job-core.ts
src/server/jobs/message-minute.ts
src/server/jobs/notice-send.ts
src/server/jobs/route.ts
src/server/jobs/screening-run.ts
src/server/jobs/telegram-send.test.ts
src/server/jobs/telegram-send.ts
src/server/mail/open-link.test.ts
src/server/mail/open-link.ts
src/server/messages/links.ts
src/server/sitemap.ts
src/server/telegram/bot.test.ts
src/server/telegram/bot.ts
src/server/telegram/stand-in.ts
src/server/telegram/update.ts
src/server/telegram/webhook-secret.ts
src/test/link-boxes.census.test.ts
supabase/migrations/20261227110000_1d6f3b82-7c40-4e95-a2b8-5f09c3e7d101.sql
supabase/migrations/20261227110100_2e7a4c93-8d51-4fa6-b3c9-60ad14f8e202.sql
supabase/migrations/20261227110200_3f8b5da4-9e62-4b17-84da-71be25f90313.sql
supabase/migrations/20261227110300_4a9c6eb5-af73-4c28-95eb-82cf36fa1424.sql
supabase/migrations/20261227110400_5bad7fc6-b084-4d39-a6fc-93d047ab2535.sql
supabase/migrations/20261227110500_6cbe80d7-c195-4e4a-b70d-a4e158bc3646.sql
supabase/migrations/20261227110600_7dcf91e8-d2a6-4f5b-b81e-b5f269cd4757.sql
supabase/migrations/20261227110700_8ed0a2f9-e3b7-4a6c-892f-c6a37ade5868.sql
supabase/migrations/20261227110800_9fe1b30a-f4c8-4b7d-9a30-d7b48bef6979.sql
supabase/migrations/20261227110900_a0f2c41b-05d9-4c8e-ab41-e8c59cf07a8a.sql
supabase/migrations/20261227111000_b103d52c-16ea-4d9f-bc52-f9d6ad018b9b.sql
supabase/migrations/20261227111100_c214e63d-27fb-4ea0-8d63-0ae7be129cac.sql
supabase/migrations/20261227111200_d325f74e-380c-4fb1-9e74-1bf8cf23adbd.sql
supabase/migrations/20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql
supabase/migrations/20261227111400_f547b960-5a2e-4bd3-a196-3d0aeb45cfdf.sql
```

New files: 55 added paths, and `git ls-files` answers 55 of them. Deleted files: none.

## 3. Behaviour contract (before → after)

| route, job or function | at the base | now |
|---|---|---|
| POST `/api/public/telegram` | none | 401 `unauthorized` for a wrong, missing or unset secret header, before the body is read; 413 over 64 KiB; 200 `{ok:true}` otherwise, with nothing done for a group, an unknown update or a chat over `telegram:chat` |
| POST `/api/admin/site-channels/check` | none | `services:manage`; `{checked:true}`, `{checked:false, code}`, 404 `channelNotFound`, 503 `providerUnavailable`, 400 `badShape` |
| GET `/api/public/contact/confirm` | 200 `{ok:true}`, and it confirmed | 303 to `/contact/confirm` with the token (without it for a bad shape); confirms nothing |
| POST `/api/public/contact/confirm` | 200 `{ok:true}` | the same, and 429 over `contact:confirm` (10 an hour, one address) |
| POST `/api/public/contact` | a link off the site accepted; no topic or question | 422 `linkNotAllowed` before anything is written; takes `topic`, `question`; 400 `badValue:topic`, `badValue:question` |
| jobs `telegram-send`, `channel-posts` | refused as unknown jobs | run by the jobs route after its signature check |
| the minute run | claimed desk work whatever was left of its lease | claims none once less than one call's deadline is left; passes the claim's market to the AI gate |
| `/sitemap-pages.xml` | four fixed pages | five, with `/contact` |
| a mail's button with no link | the notices page | the event's own place |
| the desk assistant (feature off) | the first 40 answers by key | every answer of the case's market and of every market that stands on the Help page, at most 200; links read as `[link]` |
| `notify_emit`, `notice_outbox_claim`, `notice_outbox_record`, `my_notice_prefs` | e-mail only | a `telegram` row for a linked person alone; a named wait costs no try |
| eleven doors a browser calls | a link off the site accepted | `linkNotAllowed` before a row is written (file 14) |
| `case_reply` on a closed case | reopened within `case_reopen_days` | always a new case |
| `listing_questions`, `shop_log`, `shop_activity`, `shop_conversations`, `admin_cases`, `admin_case`, `my_case`, `my_cases`, `admin_desk_answers`, `admin_conversations`, `pause_state` | their keys | keys added only |

The 15 files' doors, refusals and proofs are listed file by file in the stop report; file 15 redeclares
`conversations_erase_core`, `minor_close_core` and `job_run`.

## 4. Censuses

- STEP 1's census, item by item: the stop report.
- `TELEGRAM_BOT_TOKEN` and `api.telegram.org`: one reader, `src/server/telegram/bot.ts:17` and `:68`; the only other hit
  is the guard's own list, `scripts/conformance/telegram.ts:119`–`:121`.
- `TELEGRAM_WEBHOOK_SECRET`: one reader, `src/server/telegram/webhook-secret.ts:9`.
- `aiCall(` outside tests: 15 files (categories ×2, listings ×3, age-run, desk assistant, name-check, screening-run,
  screening-test-run, media hold and policy, translation ×3). The no-tool census (CF-AIT) judges each task.
- `record_held(`: files 5, 6 and 15.
- Every function the 15 files declare, against `e2e/` (`rg -w -l`, 108 names). The names with a hit, as printed:

```
admin_cases: e2e/help-page.spec.ts e2e/shops-deny.spec.ts
admin_channel_objection_set: e2e/site-channels.spec.ts
admin_conversations: e2e/shops-deny.spec.ts e2e/staff-read-conversations.spec.ts
admin_desk_answer_delete: e2e/help-page.spec.ts
admin_desk_answer_place: e2e/help-page.spec.ts
admin_desk_answers: e2e/help-page.spec.ts
admin_help_topic_set: e2e/help-page.spec.ts
admin_help_topics: e2e/help-page.spec.ts
admin_hold_release: e2e/records-hold.spec.ts
admin_hold_set: e2e/records-hold.spec.ts
admin_holds: e2e/records-hold.spec.ts
admin_site_channel_posts: e2e/site-channels.spec.ts
admin_site_channel_set: e2e/site-channels.spec.ts
admin_site_channels: e2e/site-channels.spec.ts
ai_feature_gate: e2e/admin-ai-providers.spec.ts e2e/admin-services.spec.ts
appeal_listing: e2e/helpers/screening-paths.ts e2e/my-listings-screening.spec.ts e2e/screening-judge.spec.ts e2e/screening-pipeline.spec.ts
appeal_strike: e2e/messages-safety.spec.ts
case_contact_open: e2e/staff-inbox.spec.ts
case_open: e2e/help-page.spec.ts e2e/staff-inbox.spec.ts
channel_post_record: e2e/site-channels.spec.ts
channel_posts_claim: e2e/site-channels.spec.ts
channel_posts_find: e2e/site-channels.spec.ts
conversation_report: e2e/messages-safety.spec.ts
help_page: e2e/help-page.spec.ts
listing_question_answer: e2e/messages-seller-tools.spec.ts
listing_question_ask: e2e/help-page.spec.ts e2e/messages-seller-tools.spec.ts
listing_questions: e2e/help-page.spec.ts e2e/helpers/pool-reset-map.ts e2e/helpers/scratch-market-rows.ts e2e/messages-seller-tools.spec.ts
minor_appeal_claim_core: e2e/staff-inbox.spec.ts
minor_appeal_open: e2e/staff-inbox.spec.ts
minor_appeal_record: e2e/staff-inbox.spec.ts
minor_check_claim_core: e2e/staff-inbox.spec.ts
minor_check_record: e2e/staff-inbox.spec.ts
my_case: e2e/staff-inbox.spec.ts
my_notice_prefs: e2e/helpers/mail-scratch.ts e2e/helpers/notice-panel-paths.ts e2e/notice-control.spec.ts
my_telegram: e2e/telegram-deny.spec.ts e2e/telegram-link.spec.ts
notice_outbox_claim: e2e/helpers/mail-scratch.ts e2e/mail-sender.spec.ts
notice_outbox_record: e2e/mail-sender.spec.ts
notify_emit: e2e/helpers/mail-scratch.ts e2e/telegram-link.spec.ts
record_held: e2e/records-hold.spec.ts
report_listing: e2e/ad-page-doors.spec.ts e2e/admin-listings.spec.ts
saved_reply_set: e2e/messages-seller-tools.spec.ts
screening_dial: e2e/helpers/messages-scene.ts e2e/helpers/screening-reads.ts e2e/screening-pipeline.spec.ts e2e/staff-inbox.spec.ts
seller_away_set: e2e/messages-seller-tools.spec.ts
shop_conversations: e2e/shops-deny.spec.ts e2e/shops.spec.ts
standing_apply: e2e/messages-safety.spec.ts
standing_state: e2e/helpers/messages-scene.ts
telegram_link_start: e2e/telegram-deny.spec.ts e2e/telegram-link.spec.ts
telegram_unlink: e2e/telegram-deny.spec.ts e2e/telegram-link.spec.ts
```

## 5. Tests

Unit and guard ids added or changed: ACQ-1, CCN-1, CCN-2, CF-AIT-2, CF-HOLD-2, CF-JOB-ROWS-2, CF-LINK-2, CF-LINK-3,
CF-PAUSE-12, CF-SCH-1, CF-TG-1a, CTI-10, DSA-7 to DSA-9, HLE-1, LNK-1, MPA-21, MSD-8e, MWC-1, SCHK-1 to SCHK-3, SMP-2,
SPO-1 to SPO-11, TGA-1 to TGA-7, TGN-1 to TGN-4, TGW-1 to TGW-8.

Browser ids added: TGL-1, TGL-3, TGD-1, TGD-2, SCB-1, SCB-2, RHB-1, HPB-1, HPB-2, CCB-1, LKB-1, SIB-6, LQN-1. Changed:
SIB-3 (POST confirms, contract 12).

Tests that stood at the base and were changed or removed, each by a contract: LBX-4 removed (contract 17), SMP-2
(contract 13), MWC-1 (the eight new words join), CTI-4 and CTI-5 (contract 12), SIB-3, SEL-9 (five specs join the exact
list), the desk assistant's fake admin (ruling 5), and the lists of the stop report. No assertion is loosened and no
wait is raised.

Red-first, each against the base's own source written by `git show 6c0919ef4:<path>` and restored from HEAD:

| id | source at the base | at the base |
|---|---|---|
| HLE-1 | `case-minute.ts` | 1 failed: the run claimed `desk_assist_claim` |
| ACQ-1 | `age-run.ts`, `age-tasks.ts` | 1 failed: expected false to be true |
| DSA-7, DSA-8, DSA-9 | `assistant.ts` | 3 failed |
| CCN-1, CCN-2 | `contact.confirm.ts` | 2 failed: 200 where 303; no dial |
| MSD-8e | `open-link.ts` | 1 failed: the notices page where the conversation |

Totals on a9294bdcf, the tree of the whole gate:

- `bun run typecheck`: clean. `bun run lint`: clean.
- `bunx vitest run scripts --maxWorkers=2`: 232 files, 1349 passed, 1 skipped.
- `bunx vitest run census`: 59 files, 189 passed.
- `bun run checks`: component tests 1149 files, 8579 passed, 1 skipped;
  `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1402s`. NOT RUN: GitHub-only steps (scope index, lovable-guard-ran,
  red-law, the lanes' merge, SARIF, promote), dependency installs, the staging preflight, and the Linux-only pinned
  binaries (actionlint, gitleaks) on this arm64 Mac.
- The first run of the gate, on bd194e8d8, was `37 PASS · 2 FAIL`: MNC-1 and RT-23, both from this task's source,
  fixed in a9294bdcf.
- After a9294bdcf, two commits of the self-review: typecheck and lint clean, the jobs', channels' and check route's unit
  tests 98 passed, the laws 1349 passed, 1 skipped.
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-x3.md --at 42fa03d27`:

```
[check-go] at 42fa03d2770e2f5c3480912bb7b7180780224774 (--at 42fa03d27): the tree laws and every other COUNT read its snapshot /var/folders/xb/_xhx_v4j7gl2v3y34657ymq00000gn/T/check-go-at-dpa6QC; a COUNT that is a git read runs in /Users/tesfayemackbookpro/ethio-marketplace; the allowlist and the template are read from /Users/tesfayemackbookpro/ethio-marketplace
[check-go] no finding
```

E2E, the owed run on tree 60d2e4de, after file 15 was applied, `mobile-360` and `desktop-1280`, 0 retries:

```
Running 54 tests using 2 workers
  54 passed (6.8m)
```

`[ssr-error]` lines in its log: 0. The command:

```
bun run e2e:local -- e2e/telegram-link.spec.ts e2e/telegram-deny.spec.ts e2e/site-channels.spec.ts e2e/records-hold.spec.ts e2e/help-page.spec.ts e2e/staff-inbox.spec.ts e2e/messages-seller-tools.spec.ts e2e/shops-deny.spec.ts e2e/shops.spec.ts e2e/staff-read-conversations.spec.ts e2e/admin-ai-providers.spec.ts e2e/admin-services.spec.ts e2e/my-listings-screening.spec.ts e2e/screening-judge.spec.ts e2e/screening-pipeline.spec.ts e2e/messages-safety.spec.ts e2e/notice-control.spec.ts e2e/mail-sender.spec.ts e2e/ad-page-doors.spec.ts e2e/admin-listings.spec.ts --grep "(TGL-1|TGL-3|TGD-1|TGD-2|SCB-1|SCB-2|RHB-1|HPB-1|HPB-2|CCB-1|LKB-1|SIB-3|SIB-6|LQN-1|SHN-1|SHP-2|SRC-1|APV-2|SV-1|SSD-3|SJA-9|SCD-7|STL-1|NCT-4|MSD-13|AP-27|AL-31) " --retries=0
```

None of the 27 ids is tagged `@webkit`. Two earlier starts stopped at the preflight before any test (`STAGING BEHIND`).

After stop 2's fix (the two Telegram specs draw a chat number with `randomInt`), on tree b30504da: typecheck and lint
clean, prettier clean on both, the laws 232 files, 1349 passed, 1 skipped; TGL-1, TGL-3, TGD-1 and TGD-2 in both
projects, 0 retries, `8 passed (27.0s)`, `[ssr-error]` 0; the whole `bun run checks` on that tree:

```
checks (fast): 29 PASS · 0 FAIL · 1149s — laws-first, scope, lovable-guard-ran, red-law, build-and-check, component-tests, changed-tests, secrets-scan, migration-lint, i18n-usage-map, string-scan, import-gate, listing-write-seam, browse-path-guard, marketplace-weight, dependency-audit, e2e-preflight, e2e, promote; slow steps follow (build, budget, semgrep)
checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1255s
```

After stop 3's fix (SIB-3 presses the confirm link from its own address), on tree 44e56e71: prettier and eslint clean
on the spec, typecheck clean, the laws 232 files, 1349 passed, 1 skipped; SIB-3 in both projects, 0 retries,
`2 passed (19.2s)`, `[ssr-error]` 0; the whole `bun run checks` on that tree:

```
checks (fast): 27 PASS · 1 FAIL · 1200s
checks: 39 PASS · 1 FAIL · 30 NOT RUN · 1293s
```

The FAIL is one component test of 8580, CF-JOBTIME-1, judging dev's published job time, not this branch (stop 4):

```
"Component tests took 993 s of its 1200 s ceiling (run 52042246643)"
```

After DEC-741 (the component tests job's ceiling, 20 → 30 minutes, and CF-JOBTIME-1 with it), on tree 6feca3d8:
prettier and eslint clean on the two files, typecheck clean, `bunx vitest run scripts --maxWorkers=2` (scripts/ci and
scripts/conformance among them) 232 files, 1349 passed, 1 skipped; CF-JOBTIME-1 and -2 against dev's published times
(run 52042246643, 993 s), 2 passed. By the operator's word the rest of the gate run on tree 44e56e71 above stands; it
was not run again.

J-audit of the new specs: scratch rows with random `e2e` names and pool persons (J1); each removed in `afterEach`, no
real reference row edited (J3); database truth read through the service client (J4); no bare `.first()`, no
`waitForTimeout`, no `test.only` (J5).

## 6. K2 — siblings that bypass the mechanism

- `designation_sweep_core`, `feed_index_check_sweep`, `find_refresh_run`, `fx_apply`: a night job's loop with no block
  for each row. Outside this task; on `scripts/conformance/job-rows-allowlist.txt` under INC-1760 (ruling 4).
- `message_remind_core`, `reply_speed_core`, `reply_speed_due`, `case_contact_open`: the four DEC-727 lines, left by
  contract 10.
- Greps: the four censuses of section 4; `rg -n "from \"@/(lib|server/messages)/links\"" src -g '!*.test.ts'` finds 11
  readers, all of the one rule.

## 7. Allowlists and guards

Counts of rows, base → now:

| list | rows | the new lines |
|---|---|---|
| `scripts/acceptance-doors-allowlist.txt` | 196 → 204 | the new write doors, each with its reason |
| `scripts/public-surface-allowlist.txt` | 394 → 409 | the 15 doors |
| `scripts/doors/check-doors-allowlist.txt` | 201 → 206 | four `filter-off-helper` lines until 2027-05-31; `admin_erasure_queue()` has no caller until its screen, 2027-03-31 |
| `scripts/conformance/job-rows-allowlist.txt` | new, 5 | the five cores of section 6 and `case_close_core`, INC-1760 |
| `scripts/conformance/market-dials-allowlist.txt` | 10 → 4 | the six INC-1728 lines left |
| `scripts/conformance/market-columns.txt` | 60 → 67 | the new country columns |
| `scripts/conformance/door-rows-allowlist.txt` | 23 → 24 | `telegram_unlink`, DEC-471 |
| `scripts/conformance/sql-locale-allowlist.txt` | 9 → 10 | `om`, a top-level name, not a language |
| `scripts/conformance/refusal-classes.txt` | 193 → 194 | `linkNotAllowed` |
| `scripts/conformance/screening-hooks.txt` | 86 → 89 | the new readers |

New guards, each with a planted bypass and wired in `wired.test.ts`: the link rule (CF-LINK), CF-TG-1 to CF-TG-3,
CF-SCH-1, CF-HOLD-1, CF-JOB-ROWS-1, the AI no-tool census.

## 8. Strings

The bot's and the posts' words are `words-x3.tsv`, copied by script; the five job names' Amharic is the supervisor's
patch.

| key | English | Amharic |
|---|---|---|
| `mail.bot.linked` | Linked. When something waits for you on ethio.com, we tell you here. To stop, send /stop | ተገናኝቷል። በ ethio.com ላይ የሚጠብቅዎ ነገር ሲኖር እዚህ እንነግርዎታለን። ለማቆም /stop ብለው ይላኩ |
| `mail.bot.start` | To get your notices here, open your notification settings on ethio.com and link Telegram there. | ማሳወቂያዎችዎን እዚህ ለማግኘት ethio.com ላይ የማሳወቂያ ቅንብሮችዎን ይክፈቱና ቴሌግራምን እዚያ ያገናኙ። |
| `mail.bot.dead_code` | This link no longer works. Open your notification settings on ethio.com and link Telegram again. | ይህ ማገናኛ ከእንግዲህ አይሠራም። ethio.com ላይ የማሳወቂያ ቅንብሮችዎን ይክፈቱና ቴሌግራምን እንደገና ያገናኙ። |
| `mail.bot.stopped` | Stopped. We no longer write to you here. | ቆሟል። ከእንግዲህ እዚህ አንጽፍልዎትም። |
| `mail.bot.other` | Nobody reads messages sent here. Write to us on ethio.com/contact | እዚህ የሚላኩ መልእክቶችን የሚያነብ ሰው የለም። በ ethio.com/contact ይጻፉልን |
| `mail.channel.see` | See the ad | ማስታወቂያውን ይመልከቱ |
| `mail.channel.sold` | Sold | ተሽጧል |
| `mail.channel.gone` | No longer available | ከእንግዲህ የለም |
| `admin.operations.jobs.name.case_close` | Quiet request closing | ምላሽ ያልመጣባቸው ጥያቄዎች መዝጋት |
| `admin.operations.jobs.name.channel_posts` | Channel posts | የቻናል ልጥፎች |
| `admin.operations.jobs.name.conversations_erase` | Old conversation erasure | የቆዩ ውይይቶች ማጥፋት |
| `admin.operations.jobs.name.minor_close` | Under-18 account closing | ከ18 ዓመት በታች የሆኑ ሰዎች አካውንት መዝጋት |
| `admin.operations.jobs.name.telegram_send` | Telegram notice sending | የቴሌግራም ማሳወቂያዎችን መላክ |

## 9. Migrations

Files 1 to 14 are landed on ethio-staging (the ruling's read-back, marks 20261227130000 to 20261227131300); their
sha256, proofs and body md5s are in the stop report. File 15:

- `supabase/migrations/20261227111400_f547b960-5a2e-4bd3-a196-3d0aeb45cfdf.sql`
  sha256 ae4c3bb666f5981df9a5c9f32d2be358e0147991f8c1a8cfa36a825d51344c6f
- apply f547b960 → expect mark 20261227131400
- `db:proof PASS (production-shaped) — applied 773/773, the turn's 15 file(s) applied after the reference rows were planted, acceptance check OK (214 write doors), CLI 2.120.0, cold, 214 s`
  (on the tree of the early push; no migration file changed after it)
- applied on ethio-staging by the operator's word of 26 Dec: mark 20261227131400 read back, the three bodies equal to
  the file.

## 10. Departures

1. TGL-1 cannot start a link and TGL-2 is not written: the channel `telegram` ships off and SEEDED GATES forbids turning
   it on. TGL-1 asserts `notOpen` and plants the code. TGL-2's claim is covered by file 2's proofs (a) and (d), TGN-1
   and CF-TG-1.
2. SIB-3 confirms by POST (contract 12); `statesAge` in `staff-inbox.spec.ts` is split so SIB-6 can use its first half.
3. 14 lines left `scripts/doors/check-doors-allowlist.txt`: the browser tests now call those doors.
4. `scripts/e2e-select.ts` and SEL-9's list take the five new specs (STEP 6 names the selector's table).
5. The linter's whole-table floor is 20261227100000, with MGR-38.
6. `docs/features/staff-desks.md` is updated as well as the four documents the scope names.
7. SPO-10 and SPO-11 are two ids more than the brief's nine.
8. A first post whose call ran out of time is recorded failed `timeout` and never sent again.
9. The E2E webhook secret is a constant of the stand-in, as the mail stand-in's is.
10. Guard-demanded mechanical edits: the refusal family files under `src/features/`, `door-permissions.generated.ts`,
    `routeTree.gen.ts`, `src/test/link-boxes.census.test.ts`.
11. MNC-1 read the desk assistant's column of an answer's markets as a language's countries; the read names it
    `markets`. RT-23: the contact route writes its two refusal codes as literals.
12. The ruling expected the local page-size check to name four staff pages. It passed, with four NEAR notes:
    `/admin/attributes` 349.7 of 350 KiB, `/admin/audit` 324.6 of 325, `/admin/errors` 268.6 of 269,
    `/admin/safety_/policy` 332.6 of 333. CI judges.
13. This chat runs Claude Sonnet 5.6; the ruling names Claude Sonnet 5.5.
14. The departures of the stop report stand as the ruling accepted them.
15. DEC-741, by the operator's answer to stop 4: `.github/workflows/ci.yml`, job `component-tests`, `timeout-minutes`
    30 (was 20), with its comment line; `scripts/ci/job-time.test.ts`, CF-JOBTIME-1 reads 30 and its planted time
    follows. The 80 in 100 share stays.
16. The last push was marked ready after it, not before, by the operator's order of steps.

## 11. CI

The base, `origin/dev` 9c4ad7f92 (ruling 1, point 8):

```
# CI Status (auto-generated — do not edit by hand)

- Commit: `9c4ad7f92b6077a16a61e164c8782dbca5e6a148` (short `9c4ad7f`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T19:53:10Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51998848733
```

This pull request's runs:

- 51989754630 on 59ea2c352 (the stop): the staging preflight alone, the fourteen files then unapplied.
- 52008856373 on ed4929556 (the early push): the staging preflight alone, `STAGING BEHIND: apply
  20261227111400_f547b960-5a2e-4bd3-a196-3d0aeb45cfdf.sql`; 17 jobs passed, 3 skipped. Class: expected (ruling, STOP
  REDS). No code change.
- 52027480390 on ed4929556 (started by marking the pull request ready): cancelled by the next push, no verdict.
- 52027489836 on 71b9622de (the final push): success, 0 flaky; the promote job and the Lovable branch guard skipped by
  design. The first-download job passed, no page over its line; the four staff pages of departure 12 as CI measured
  them: /admin/attributes 350.2/351, /admin/audit 325.2/326, /admin/errors 269.2/270, /admin/safety_/policy
  333.2/334 KiB.
- The check `CodeQL` on 71b9622de: red, 2 high alerts (a modulo on a secure random draw) at
  `e2e/telegram-deny.spec.ts:19` and `e2e/telegram-link.spec.ts:23`. Class: this task's defect, in test code. STOP
  (stop 2), then the operator's order.
- 52030596126 on 11682ff64 (the stop report alone): success.
- 52038849253 on 59da66b07 (stop 2's fix push): cancelled by the next run on the same commit, no verdict.
- 52038853071 on 59da66b07: failure. `CodeQL` passed. The repeat lane: SIB-3 answered 429 twice (3689 passed, 2
  failed). Class: this task's defect, in test code: the lane runs SIB-3 12 times from one address and the
  `contact:confirm` dial takes 10 in a clock hour. STOP (stop 3).
- 52042752933 on 282421fdc (the stop report alone): failure, the same SIB-3 429 in the repeat lane (3897 passed, 2
  failed).
- The last push: 71bdb24, 9c5a3a9 and the reports, stop 4 among them. Its verdicts are not known as this is written;
  the pull request's check list and the comment on it carry them.
- Dev's run 52042246643 on 05e616914: success; its component tests job took 993 s, past 80 in 100 of the 20 minutes
  (stop 4).
- The `screening-start … refused transport` lines of stop 3: by the operator's word, not this task's; dev's runs from
  before it show them too.
- `origin/dev` moved to 05e616914 (#273) during the fix; by the operator's word the branch merges cleanly with it. No
  merge or rebase here.

## 12. Limits

- No screen in this task. The channel, the posts and the AI seats ship off; no call leaves for the provider until the
  operator sets the two secrets; a whole account's erasure is the "Your data" lane's.
- On ethio-staging this agent caused only the browser tests' own scratch rows; the mark's read-back is the operator's.
- Every spec in full is CI's (DEC-374).
- `bun run checks` does not run CodeQL; the alerts of stop 2 could first be seen on the pull request.
- The shell hook refused commands, none tried another way: at the stop, one with `git -C` and a python heredoc; earlier
  in this chat, a `bun -e` import check, a test command that named an env file, a python program on stdin and a test
  for that file's existence.
- Scratch, the operator's to remove: `/tmp/ethio-scratch/cursor-stage3-x3/`, `/tmp/ethio-scratch/stage3-x3/`.

## 13. Findings

- `help_answers` stands by the brief, so an approved answer with no topic, meant for staff alone, is readable there
  while it is on.
- No screen or answer says whether a person's objection to our channels stands.
- An under-18 appeal's own statement stays after an erasure: it is the case's evidence, and holds the person's words.
- The four night-job cores of section 6 (INC-1760).
- The four staff pages of departure 12 are within 0.4 KiB of their ceilings.

## 14. Records

- register row — a person's outside link: `telegram_links`, `telegram_link_take`, `telegram_link_drop`; one link per
  person, one person per chat; read by the service role alone.
- register row — our channels and their posts: `site_channels`, `channel_posts`, `channel_posts_find`, `_look`,
  `_claim`, `channel_post_record`, `src/server/channels/`; the pause switch `channel_posts`; CF-SCH-1.
- register row — the hold: `record_holds`, `record_held`, `record_hold_turn`; every eraser asks it; CF-HOLD-1.
- register row — the erasure queue: `erasure_queue`, `erasure_queue_add`, `erasure_queue_drop`.
- register row — a limit's market row: `dial_in_market`.
- register row — the link rule: `src/lib/links.ts` and `text_has_foreign_link`, held equal by CF-LINK-1 to CF-LINK-3.
- register row — the Telegram adapter: `src/server/telegram/bot.ts`, the one reader of the token and the host;
  CF-TG-1 to CF-TG-3.
- changelog — Stage 3 x3: the Telegram bot and its notices, our own channels, holds and the twelve-month erasure of
  conversations.
- INC — the desk assistant read 40 answers of 58: repaired (ruling 5).
- INC (INC-1763) — a case's three years ended after one, by the prune's own days: kept from file 5 on.
- INC — INC-1723, INC-1728 and INC-1740: their database part is in this set.

## WHAT THE OPERATOR SETS

1. Make the bot at Telegram (BotFather) and keep its token.
2. In the secret store, set `TELEGRAM_BOT_TOKEN` to that token and `TELEGRAM_WEBHOOK_SECRET` to a long random word of
   letters, digits, `_` and `-`.
3. Publish, then run `bun scripts/notices/telegram-webhook.ts <the site's https address>` with both names set in the
   environment. It prints neither.
4. In the admin's mail senders, set the sender name of the stream `telegram` to the bot's name (no address), and switch
   the channel `telegram` on in the control page.
5. For each channel of ours: make it at Telegram, add the bot as its admin with the rights to post, edit and delete,
   fill its row (name, market, category, place, language), check it, and switch it on.

Until then nothing is sent.
