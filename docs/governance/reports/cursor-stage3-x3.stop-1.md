MIGRATION — cursor-stage3-x3 STEPS 0 to 3: the fourteen migrations (the bot's link and channel, our own channels and their posts, the hold, the erasure, the end of an under-18 pause, a limit's market row, the AI by market, the Help page's content, a closed request, no link off the site) and the lists they join
DONE: STEP 0, STEP 1 (the census, below), STEP 2 (the fourteen files and their lists), STEP 3 (this report)
LEFT: STEPS 4 to 8 (the types; the webhook, the adapter, the two jobs and the server's other files; the guards CF-TG, CF-SCH and CF-HOLD and the lint rules; the browser tests; the gate, the review, the report)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `6c0919ef4bde529693ff7a12b3a75f6f3339cc23` (short `6c0919e`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-26T16:30:06Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51974295235
FILES:
docs/governance/briefs/cursor-stage3-x3.md
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/link-rule.test.ts
scripts/conformance/link-samples.ts
scripts/conformance/market-columns.txt
scripts/conformance/market-dials-allowlist.txt
scripts/conformance/market-dials.ts
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/conformance/sql-locale-allowlist.txt
scripts/conformance/wired.test.ts
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/public-surface-allowlist.txt
scripts/route-budgets.mjs
src/features/ad-page/ad-page-refusals.ts
src/features/admin-operations/job-names.ts
src/features/contact/contact-refusals.ts
src/features/messages/question-refusals.ts
src/features/messages/safety-refusals.ts
src/features/my-listings/listing-result.ts
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-admin.ts
src/i18n/locales/en-admin.ts
src/lib/door-codes.generated.ts
src/lib/reader-failure.ts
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

Review: READY · 0 BLOCKER · 2 MAJOR · 6 MINOR · on 58f35da · tree 3555a038911801cad9815246bb8156331a6abff1

Base dev 42fa03d27 in the brief; the lane was cut from dev 6c0919ef4, as "THE BASE" of the brief orders. Between them
stand #269 and #270, which touch no function of this task. The FILES list is against 6c0919ef4. This chat ran on
Claude Opus 5.6 where the brief's MODEL line names Opus 5.5.

## Apply order and pairing lines

The files chain: file 1 checks dev's newest mark, 20261227120100, each later file the mark before it, and each file the
live md5 of every body it redeclares. Apply in this order, one at a time, each followed by its mark's read-back:

apply 1d6f3b82 → expect mark 20261227130000
apply 2e7a4c93 → expect mark 20261227130100
apply 3f8b5da4 → expect mark 20261227130200
apply 4a9c6eb5 → expect mark 20261227130300
apply 5bad7fc6 → expect mark 20261227130400
apply 6cbe80d7 → expect mark 20261227130500
apply 7dcf91e8 → expect mark 20261227130600
apply 8ed0a2f9 → expect mark 20261227130700
apply 9fe1b30a → expect mark 20261227130800
apply a0f2c41b → expect mark 20261227130900
apply b103d52c → expect mark 20261227131000
apply c214e63d → expect mark 20261227131100
apply d325f74e → expect mark 20261227131200
apply e436a85f → expect mark 20261227131300

Until ethio-staging holds 20261227131300 the preflight job reports "STAGING BEHIND": the one expected red (STOP REDS).

## The guards and the proofs, on the tree of 58f35da

- `bun run db:proof --fresh`, exit 0, both passes PASS; its last line: `db:proof PASS (production-shaped) — applied 772/772, the turn's 14 file(s) applied after the reference rows were planted, acceptance check OK (214 write doors), CLI 2.120.0, cold, 206 s`
- `bunx vitest run scripts --maxWorkers=2`, its last lines:

```
 Test Files  227 passed (227)
      Tests  1336 passed | 1 skipped (1337)
   Duration  224.16s (transform 2.52s, setup 755ms, import 59.11s, tests 372.37s, environment 458ms)
```

- `bash scripts/check-migrations.sh`: exit 0, last line `Migration guard OK.`
- `bun scripts/doors/check-doors.ts`: `check-doors static OK: 387 manifest lines reconcile with the migrations' catalogue`
- `bun run typecheck`, `bun run lint`: clean. `bunx vitest run census`: 59 files, 190 tests passed.
- `bunx vitest run src/features src/lib src/i18n src/test`: 632 files, 5220 tests passed (on the tree of adb95d7a8; no
  file under `src/` changed after it).
- `bun scripts/brief/check-go.ts docs/governance/briefs/cursor-stage3-x3.md --at 42fa03d27`: `[check-go] no finding`
- `bun run checks`, whole, on adb95d7a8: `checks: 41 PASS · 0 FAIL · 29 NOT RUN · 1214s`. Every NOT RUN is a GitHub-only
  step, a dependency install, or a Linux-only pinned binary (actionlint, gitleaks) on this arm64 Mac. Two small commits
  follow it, each made by the self-review: one line of file 7, and four pages' ceilings. After them ran what they can
  affect (rule 00, step 8): everything above this line but the `src` run, and `node scripts/check-bundle-size.mjs` (exit 0).
- pre-stop scan: 8 of 8, 1d6f3b82 2e7a4c93 3f8b5da4 4a9c6eb5 5bad7fc6 6cbe80d7 7dcf91e8 8ed0a2f9 9fe1b30a a0f2c41b b103d52c c214e63d d325f74e e436a85f
- Not run at this stop: any browser test. The new ones are STEP 6's.

## QUESTION for the ruling

**The Amharic of five job names.** I write no Amharic, so `src/i18n/locales/am-admin.ts` holds the English words until
the supervisor's file comes: `case_close` "Quiet request closing", `channel_posts` "Channel posts",
`conversations_erase` "Old conversation erasure", `minor_close` "Under-18 account closing", `telegram_send`
"Telegram notice sending".

## The files

### File 1: contract 1, A PERSON'S LINK (DEC-673): the channel telegram and its sender row, both unset and off; one link per person and one person per chat, made by a one-time code kept as its hash; the person's three doors and what the webhook asks.

- `supabase/migrations/20261227110000_1d6f3b82-7c40-4e95-a2b8-5f09c3e7d101.sql`, 32075 bytes
- sha256 `39f03e8b91d10407b5c32fd8903094bcf23cb8fd37563134edb26a774ec6f1c8`
- tables: `telegram_links`, `telegram_codes`; jobs: none
- functions made (a changed signature counts as one): `telegram_code_hash`, `telegram_bot_name`, `telegram_language`, `telegram_link_drop`, `my_telegram`, `telegram_link_start`, `telegram_unlink`, `telegram_link_take`, `telegram_chat_end`, `telegram_chat_language`
- functions redeclared: `door_refusal_status`
- proofs, in the file's own words: (a) not open while the bot has no name or the channel is off; (b) a code used once, used twice, by another chat, ended and replaced; (c) the chat moved to a second account; (d) an unlink with its queued row; (e) a late stop; (f) the tables closed to a browser

### File 2: contract 3, THE CHANNEL telegram OF THE OUTBOX (DEC-694): six events carry it, each one the person may switch off; the one notice writer writes its row for a linked person alone; the claim answers the chat under the bot's name; a wait the provider named costs no try; its own minute job. The claim gains a core with a list of ids (contract 9).

- `supabase/migrations/20261227110100_2e7a4c93-8d51-4fa6-b3c9-60ad14f8e202.sql`, 34429 bytes
- sha256 `cfd059dcb975903d8811dc9ae628cae51c19997ec22503053d902c1015f39c30`
- tables: none; jobs: `telegram-send`
- functions made (a changed signature counts as one): `notice_channel_reaches`, `notice_outbox_claim_core`, `notice_outbox_record`
- functions redeclared: `notify_emit`, `notice_outbox_claim`, `my_notice_prefs`
- proofs, in the file's own words: (a) no link, no row; a link, one row at once while the message's e-mail waits; (b) muted at the emit and at the claim; (c) the channel off, the bot nameless, the link gone, a day old; (d) the claimed row's address and sender, and its outcomes: sent, a named wait, a failure

### File 3: contract 4, OUR CHANNELS (ACT-007): the services a channel stands on, the channels, their posts' store and the people who objected; the staff doors under services and privacy_requests; the pause switch channel_posts. Every row ships empty.

- `supabase/migrations/20261227110200_3f8b5da4-9e62-4b17-84da-71be25f90313.sql`, 38582 bytes
- sha256 `2dc5c5a5002009e956424b23e2967e518336d059b9716c289a11f437f4aee663`
- tables: `site_channel_kinds`, `site_channels`, `channel_objections`, `channel_posts`; jobs: none
- functions made (a changed signature counts as one): `site_channel_scope_gone`, `site_channel_target`, `site_channel_checked`, `admin_site_channels`, `admin_site_channel_set`, `admin_site_channel_posts`, `admin_channel_objection_set`
- functions redeclared: `pause_state`
- proofs, in the file's own words: (a) a channel added off, refused on without its check, with a stale one and with another name's; (b) its fields' refusals; (c) a check that fails switches it off; (d) its category deleted switches it off; (e) an objection; (f) who may

### File 4: contract 5, THE POSTS: the ads that went live for a channel, read from the feed's own index; what each open post asks for; the claim inside the channel's minute and day; what the service answered; the job of every minute. No write of an ad waits.

- `supabase/migrations/20261227110300_4a9c6eb5-af73-4c28-95eb-82cf36fa1424.sql`, 33544 bytes
- sha256 `b0b9f33aa7bfdb462bc112a0bccf772c41e2e9d0625f4c0b407bac3de5620e2d`
- tables: none; jobs: `channel-posts`
- functions made (a changed signature counts as one): `channel_post_key`, `channel_posts_find`, `channel_posts_look`, `channel_posts_claim`, `channel_post_record`
- functions redeclared: none
- proofs, in the file's own words: (a) an ad found once for its channel, and not in another market, category or place, nor again; (b) the minute's limit, newest first; (c) posted, edited after an hour, sold, live again, ended; (d) a person who objected; (e) the pause; (f) each answer of the service

### File 5: contract 6, THE HOLD: one row for each conversation, case or person that may not be erased, the staff doors under legal_requests, and record_held, the one question every eraser asks (CF-HOLD-1).

- `supabase/migrations/20261227110400_5bad7fc6-b084-4d39-a6fc-93d047ab2535.sql`, 26979 bytes
- sha256 `8eafb9b7571a7ec9f354a2bb58a1e04fa7c23493de7afafe96461886f57e177d`
- tables: `record_holds`; jobs: none
- functions made (a changed signature counts as one): `record_held`, `record_hold_turn`, `admin_holds`, `admin_hold_set`, `admin_hold_release`
- functions redeclared: none
- proofs, in the file's own words: (a) a hold of each kind set, seen and let go; (b) a case of a conversation, open, closed inside its years and past them; (c) who may

### File 6: contract 7, THE ERASURE OF CONVERSATIONS (DEC-689): once a day, oldest first, never a held one; a block outlives its conversation. Contract 9: cases_prune, case_mail_claim and desk_assist_claim gain a core with a list of ids; cases_prune asks the hold.

- `supabase/migrations/20261227110500_6cbe80d7-c195-4e4a-b70d-a4e158bc3646.sql`, 34885 bytes
- sha256 `3764c95ff2298c2920481842e502e591c3631122b1b9e7e0189c422b3bf74c3c`
- tables: none; jobs: `conversations-erase`
- functions made (a changed signature counts as one): `conversations_erase_core`, `conversations_erase`, `cases_prune_core`, `case_mail_claim_core`, `desk_assist_claim_core`
- functions redeclared: `cases_prune`, `case_mail_claim`, `desk_assist_claim`, `admin_conversation_unblock`, `admin_conversations`
- proofs, in the file's own words: (a) six conversations: one past the months, one a day short, one of each kind of hold; what stays after an erasure and what goes; (b) a closed case past its days, held and let go; (c) a claim with a list touches those rows alone; (d) the block that stayed, lifted

### File 7: contract 8, THE END OF AN UNDER-18 PAUSE (INC-1723): once a day a pause whose last word is older than minor_close_days closes its account; the erasure queue and its one writer, and the count the Operations page shows.

- `supabase/migrations/20261227110600_7dcf91e8-d2a6-4f5b-b81e-b5f269cd4757.sql`, 28132 bytes
- sha256 `a172f972dfcf58b27f9d2d51d3ee9af7eb8d4da331fc0fca64cf5d33f07bdb64`
- tables: `erasure_queue`; jobs: `minor-close`
- functions made (a changed signature counts as one): `erasure_queue_add`, `erasure_queue_drop`, `admin_erasure_queue`, `minor_close_at`, `minor_close_core`, `minor_close`
- functions redeclared: `account_status_set`, `minor_pause_end`, `minor_pause_resume`
- proofs, in the file's own words: (a) no appeal: one day before and one day after; (b) an appeal open, kept a day short, and kept a day past; (c) a pause that was lifted; (d) a person who opened the account again is not closed again and waits in no queue, a pause put back counts anew; (e) the queue's count and who may read it

### File 8: contract 10, A LIMIT'S MARKET ROW IS READ EVERYWHERE (INC-1728): a standing, the pace of a message's e-mail and a seller's tools read each limit with the row's own country.

- `supabase/migrations/20261227110700_8ed0a2f9-e3b7-4a6c-892f-c6a37ade5868.sql`, 30823 bytes
- sha256 `fbb70f85dfb23ca394bba9eea2e76bb7d962db875d6fac8eccf5e0422c08eba9`
- tables: none; jobs: none
- functions made (a changed signature counts as one): `dial_in_market`
- functions redeclared: `screening_dial`, `standing_apply`, `standing_state`, `notice_outbox_pace`, `saved_reply_set`, `seller_away_set`, `seller_reply_speed`
- proofs, in the file's own words: each moved reader answers a scratch market's own row: (a) a standing; (b) the mail pace; (c) a saved reply, Away and the reply speed

### File 9: contract 11, THE AI SEATS ARE READY (INC-1733, INC-1735): the under-18 check can be on for one market; its quote is compared with the text as the model read it. Contract 9: its two claims gain a core with a list of ids.

- `supabase/migrations/20261227110800_9fe1b30a-f4c8-4b7d-9a30-d7b48bef6979.sql`, 32954 bytes
- sha256 `61483fceb08e78328146028d97e07de3850694c91d112ea6f03d34d63cb42896`
- tables: `ai_feature_markets`; jobs: none
- functions made (a changed signature counts as one): `ai_feature_on`, `age_check_on`, `ai_feature_gate`, `minor_check_claim_core`, `minor_check_claim`, `minor_appeal_claim_core`, `minor_appeal_claim`, `words_as_read`
- functions redeclared: `minor_quote_ok`, `minor_check_record`, `minor_appeal_record`
- proofs, in the file's own words: (a) a quote of a text with lines and hidden marks is found, and a part of a longer number is not; (b) the switch of one market; (c) the claims take their list alone, on for the scratch market and off for the site; (d) the budget's stop holds past a market's row

### File 10: contract 13, THREE ANSWERS GAIN A KEY: a published question names its asker (INC-1740); a shop's log says that staff acted and never who; a shop's conversation says whether it is the caller's (INC-1753).

- `supabase/migrations/20261227110900_a0f2c41b-05d9-4c8e-ab41-e8c59cf07a8a.sql`, 19805 bytes
- sha256 `7efa075cafd6546b59514d806db4eb8c58bd49304e5df38b493b351cfb51f045`
- tables: none; jobs: none
- functions made (a changed signature counts as one): none
- functions redeclared: `listing_questions`, `shop_log`, `shop_activity`, `shop_conversations`
- proofs, in the file's own words: (a) the asker's name; (b) an owner's act and a staff act in the shop's log; (c) the caller's own conversation

### File 11: contract 15, THE HELP PAGE'S CONTENT (DEC-735): its topics, each approved answer's place on it, the public reader help_page, the staff doors under support:answers, and the first content, written here by a script from the brief's own file.

- `supabase/migrations/20261227111000_b103d52c-16ea-4d9f-bc52-f9d6ad018b9b.sql`, 70012 bytes
- sha256 `9fe364de0ce45c9847056c0911cdf01ea6162ea81d6ebe29a015c81ed375785f`
- tables: `help_topics`, `desk_answer_places`; jobs: none
- functions made (a changed signature counts as one): `help_step_ok`, `help_page`, `admin_help_topics`, `admin_help_topic_set`, `admin_desk_answer_place`
- functions redeclared: `admin_desk_answers`, `admin_desk_answer_delete`
- proofs, in the file's own words: (a) the content's counts; (b) the page's order, a market's own answer seen there alone, a text missing in a language, a topic off; (c) a step that leaves the site; (d) the doors' own refusals and who may call them

### File 12: contract 15, A LETTER CARRIES ITS TOPIC: a request keeps the topic and the answer it was written from; the two writers take them, the four readers answer them, and the staff list reads by topic.

- `supabase/migrations/20261227111100_c214e63d-27fb-4ea0-8d63-0ae7be129cac.sql`, 33065 bytes
- sha256 `12cd706b772ede0081597f1d22f23134502f62ee9dd375bc5a66638bf6c19aa1`
- tables: none; jobs: none
- functions made (a changed signature counts as one): `help_letter_bad`, `help_letter_topic`, `case_start`, `case_open`, `case_contact_open`, `admin_cases`
- functions redeclared: `my_case`, `my_cases`, `admin_case`
- proofs, in the file's own words: (a) a letter carries its topic and its answer to its person and to the staff list; an answer alone brings its topic; (b) what is not on the page is refused and writes nothing; (c) the route's writer the same

### File 13: contract 16, A CLOSED REQUEST STAYS CLOSED (DEC-737): a letter to it opens a new one; an answered or waiting one whose last letter is older than case_close_days closes once a day, with no person as its closer; the dial case_reopen_days leaves.

- `supabase/migrations/20261227111200_d325f74e-380c-4fb1-9e74-1bf8cf23adbd.sql`, 26070 bytes
- sha256 `d8987e0737d40c1cb7ab1d5276e6bae4ebd5d0763e8b1dcdb9294fae94f10c9f`
- tables: none; jobs: `case-close`
- functions made (a changed signature counts as one): `case_closes_at`, `case_close_core`, `case_close`
- functions redeclared: `case_reply`, `case_move`, `my_case`, `admin_case`
- proofs, in the file's own words: (a) a letter to one closed a minute ago starts a new one and the old one stands, a retry answers it; (b) a letter to an answered one goes on in it; (c) a day short stays, a day past closes, its erasure's clock starts there, and a standing case stays

### File 14: contract 17, NO LINK OFF THE SITE IN A PERSON'S WORDS (DEC-739): text_has_foreign_link, the database's half of the one rule of src/lib/links.ts, and the eleven doors a browser calls itself, which refuse linkNotAllowed before they write.

- `supabase/migrations/20261227111300_e436a85f-491d-4ac2-8f85-2cf9da34bece.sql`, 70513 bytes
- sha256 `0b71263cd59171fffa5f95f76fa4482c6b38830171c2c9bc5d86095856a975c7`
- tables: none; jobs: none
- functions made (a changed signature counts as one): `link_is_ours`, `text_has_foreign_link`
- functions redeclared: `case_open`, `case_reply`, `listing_question_ask`, `listing_question_answer`, `conversation_report`, `report_listing`, `appeal_listing`, `appeal_strike`, `minor_appeal_open`, `saved_reply_set`, `seller_away_set`
- proofs, in the file's own words: (a) the shared samples of scripts/conformance/link-samples.ts, each with the answer the TypeScript rule gives it; (b) every door refuses a link and writes nothing, and takes a page of ours

File sizes: the brief asks for a split at about 25 KB by concern. Several files are larger. The split is by concern, and
the bulk is whole redeclarations, the Help page's content (file 11), and the link rule's letter ranges and samples
(file 14).

## The md5 of every new and redeclared body

`md5(replace(prosrc, chr(13), ''))`, each function's newest body in the set and the number of the file that holds it.
107 functions.

| file | function | md5 |
|---|---|---|
| 1 | `door_refusal_status` | `34fda6f961ec19f580ec5c92065135e1` |
| 1 | `my_telegram` | `713a51aa504cb573bead37d1eeae5803` |
| 1 | `telegram_bot_name` | `4f14e9d75adfed29a669b320519467cf` |
| 1 | `telegram_chat_end` | `b3e8bc0d1adc52ff348a1f286bae15e1` |
| 1 | `telegram_chat_language` | `000e7e7cc1c1ad96d7375140f1386552` |
| 1 | `telegram_code_hash` | `932a624f7984153dc6247ed0a4cf7a9e` |
| 1 | `telegram_language` | `24606cff7adbb9e6f1412df73810ab4c` |
| 1 | `telegram_link_drop` | `02186ca4002699d2a83eac21d58800c7` |
| 1 | `telegram_link_start` | `31a6c186348cc4badba0f14984ccf971` |
| 1 | `telegram_link_take` | `d2ec7abb3f776f0b8911c14d636cb377` |
| 1 | `telegram_unlink` | `dfa442991597c548d856c9db3d6d33b7` |
| 2 | `my_notice_prefs` | `432d0b3ee6fdbe7ff2e647c58bf34f22` |
| 2 | `notice_channel_reaches` | `436390042daf35c5a8015c5f8e57d1a1` |
| 2 | `notice_outbox_claim` | `e621dd2b138ff4953f5e7c501efb114b` |
| 2 | `notice_outbox_claim_core` | `e9c9738450e290c691b6675b48d349eb` |
| 2 | `notice_outbox_record` | `690e9b4dd3c0c294cc3b91b82e5c16d4` |
| 2 | `notify_emit` | `3c1551fd0fcd4980098cfab284376204` |
| 3 | `admin_channel_objection_set` | `debb2c2e6dce53f592dc862e800a17d0` |
| 3 | `admin_site_channel_posts` | `6c5f7c33669173bc2dcf4b91ad60b36b` |
| 3 | `admin_site_channel_set` | `8b4c9542622a8b227f100331a17499b5` |
| 3 | `admin_site_channels` | `74554a295da6eb7c7d33e8d73acf668e` |
| 3 | `pause_state` | `81f12280f2b54d1e22cbd2bd8374b21a` |
| 3 | `site_channel_checked` | `c8c249c360d9ba99a161697bf3107c95` |
| 3 | `site_channel_scope_gone` | `4cbe8108979100aa005c6e7c1422bb4a` |
| 3 | `site_channel_target` | `3956cb1166592275e24d7ecc86a0c69d` |
| 4 | `channel_post_key` | `f63757b70e0fbbcb88ffd054d25e1d8a` |
| 4 | `channel_post_record` | `237b0f8be41f0d659b5881cea5b76d93` |
| 4 | `channel_posts_claim` | `6561db6afe7f0b2752063cf358ee8042` |
| 4 | `channel_posts_find` | `a9091954e08ab6a248ee0363b96586e5` |
| 4 | `channel_posts_look` | `334814f5cd9132ce2f2fc79dceaba5da` |
| 5 | `admin_hold_release` | `5a0062197326f0406c72f992ac9f134c` |
| 5 | `admin_hold_set` | `3cea785b72fd231bf851d5d9c7f3b85e` |
| 5 | `admin_holds` | `8083bc38df5107fc72c5e31dc4ddc8ad` |
| 5 | `record_held` | `a02de3985ac1113fde1ba50cfee719af` |
| 5 | `record_hold_turn` | `8576a44e3488554d4376952319a8b2d5` |
| 6 | `admin_conversation_unblock` | `afffbe256e03111e2640c70d7cda673e` |
| 6 | `admin_conversations` | `f6bfc0b821a48cd1da592f8929ffecd6` |
| 6 | `case_mail_claim` | `642fcff1c85bd7941124a1d2f3ebb5c0` |
| 6 | `case_mail_claim_core` | `b65ef6022ebd192004c55a596f933715` |
| 6 | `cases_prune` | `5474e123b96dfc5ccf167a9a5fe97585` |
| 6 | `cases_prune_core` | `c62ce14836bc80614f675cc7b7b92f00` |
| 6 | `conversations_erase` | `7260a6ab3adae1c1f9e3979fba26d9af` |
| 6 | `conversations_erase_core` | `abe6ab89547c4bfe2ad3673cb7008409` |
| 6 | `desk_assist_claim` | `8a2909b783b194fbd30d4f221dbe22a0` |
| 6 | `desk_assist_claim_core` | `8440b0074568bdfa85654d93cad78f55` |
| 7 | `account_status_set` | `1fde816e84dd21c281a8f8a63563848b` |
| 7 | `admin_erasure_queue` | `cb22d320851e27498b67cab94726a4dc` |
| 7 | `erasure_queue_add` | `0b46bf1791cf3718a4b0927ea6d827bb` |
| 7 | `erasure_queue_drop` | `1831350a1c2d61a2af32c7f2b14c671e` |
| 7 | `minor_close` | `4a3b432dc613eaab2e677126127ffe3f` |
| 7 | `minor_close_at` | `d55a0dedb29f21cd13edb38396491e88` |
| 7 | `minor_close_core` | `71d888767a8fe9408d9464f68c41b94b` |
| 7 | `minor_pause_end` | `9ec891702a7f755d7968e917b475fa4e` |
| 7 | `minor_pause_resume` | `50868bcac921874aa84339ad3bf9ccb1` |
| 8 | `dial_in_market` | `f87f8a435c28ad4eddda2eff645c9c72` |
| 8 | `notice_outbox_pace` | `63d4c37ef3f1eebd04ecf6dafe34fe66` |
| 8 | `screening_dial` | `fb15ab20e840130c09dff84d7ced761c` |
| 8 | `seller_reply_speed` | `cc1c672c0269d83ac4af6c2e89fcffe5` |
| 8 | `standing_apply` | `c3cb92429d90cbefbc30c3500eaaf108` |
| 8 | `standing_state` | `4d659803dd850344aa83aeb0b2901e32` |
| 9 | `age_check_on` | `492a1441cfe3f0b5b72a908438b1efa4` |
| 9 | `ai_feature_gate` | `bca71dbaea15620787a2ed613b8b55b6` |
| 9 | `ai_feature_on` | `93cbe3a6046dd1f5291fd4002f9e8a3c` |
| 9 | `minor_appeal_claim` | `d7325f38c432fd007d2ada78710fc55b` |
| 9 | `minor_appeal_claim_core` | `f8b53ed675763084cb8ef95c802b29b2` |
| 9 | `minor_appeal_record` | `42d5f541e3b5e3575e557160e031dda4` |
| 9 | `minor_check_claim` | `59fb2bf4bfcc5696f14d6ce4d1eb30ab` |
| 9 | `minor_check_claim_core` | `a0498272d9cf7e0fc096130bb27927d5` |
| 9 | `minor_check_record` | `8f4854882e36a64ef014de06f6140f06` |
| 9 | `minor_quote_ok` | `c28318f13de778c9c3f0f9551bb0ecbf` |
| 9 | `words_as_read` | `0c9b0bceeb65102a3e1730e104dadf77` |
| 10 | `listing_questions` | `641784123a84fefb1b52aae7c076e989` |
| 10 | `shop_activity` | `1bf9aa143b43c56d933e1f086324d814` |
| 10 | `shop_conversations` | `fd23ba8c672223301ec8cbe1d1572791` |
| 10 | `shop_log` | `da23d852fd9b20153149ba948c95b0ff` |
| 11 | `admin_desk_answer_delete` | `44712da6fe5ec5e763dd200634b641a5` |
| 11 | `admin_desk_answer_place` | `fdb9b491226918dc86e131f59b595c6e` |
| 11 | `admin_desk_answers` | `76a62717d389bf86b5f345650a225fa0` |
| 11 | `admin_help_topic_set` | `e29b59952551746ac15a6f72c68a22ef` |
| 11 | `admin_help_topics` | `89c6a9fd12d26cae4574736fed8307b6` |
| 11 | `help_page` | `c89424319d1bff37fe18a0a7f70058a4` |
| 11 | `help_step_ok` | `0972964620522a4301a935f2c9bde2f3` |
| 12 | `admin_cases` | `e20b6cec33ef67e443c7b251ff5d62c6` |
| 12 | `case_contact_open` | `804134cbdf2dc2a4381f1c1db01ce126` |
| 12 | `case_start` | `26d055eb6e16847ad39c96871a73e426` |
| 12 | `help_letter_bad` | `a86d684f438ef677814a25b8cccddf3d` |
| 12 | `help_letter_topic` | `9b0befa29601861d90a5564cf413235e` |
| 12 | `my_cases` | `54d12eef316f76e3ecb89599db661ddd` |
| 13 | `admin_case` | `5e8e6a69a7ec74b4290b93881da66c01` |
| 13 | `case_close` | `f33b332c67049b355ac77e42767171e8` |
| 13 | `case_close_core` | `4b69cd1d92bcc013ffbbe4da07c40846` |
| 13 | `case_closes_at` | `b764b4e9255d349993b817d7d5bb3811` |
| 13 | `case_move` | `f4e0162b1f84d9c479f6f05b6b92cc1f` |
| 13 | `my_case` | `0170cc59d8298929971ef5b8e55a4b43` |
| 14 | `appeal_listing` | `a75bc8a2efa38ac1f8abbb1294af5c35` |
| 14 | `appeal_strike` | `bc04392b37ce668488eb393c7af3012b` |
| 14 | `case_open` | `910a8cc0f26fea7599946bc6140b4e8b` |
| 14 | `case_reply` | `f9981a628fa4f7ddc6f84f93f822edff` |
| 14 | `conversation_report` | `de5c72c4aa3d42f0f8025da0c5c9d785` |
| 14 | `link_is_ours` | `fb8bccf65abf76c89047593ffa8d2e53` |
| 14 | `listing_question_answer` | `2921b20a0c9f3790426abe7b36f70060` |
| 14 | `listing_question_ask` | `034c8d2127be1da30e2d21ec9bd5b34e` |
| 14 | `minor_appeal_open` | `634d163d3dcd8315c119024aa2a47b7f` |
| 14 | `report_listing` | `0c1adc0bfe0f274cc3bd042e0fe8952b` |
| 14 | `saved_reply_set` | `c0c7127c135da5288393fa91fe066c9d` |
| 14 | `seller_away_set` | `046a347bf57796e110b60efa6600452e` |
| 14 | `text_has_foreign_link` | `2ce4f7cf5af687d77209aadbb3fc8fee` |

## STEP 1 — THE CENSUS

**consumers.** By each function's newest declaration, all migrations read.
- `notice_channels`: `admin_mail_streams`, `admin_notice_channel_set`, `admin_notice_matrix`, `my_notice_pref_set` read it
  by row and assume nothing of e-mail. Changed here: `my_notice_prefs`, `notice_outbox_claim_core`, `notify_emit`. New
  readers: `my_telegram`, `telegram_bot_name`, `telegram_link_start`.
- `notice_event_channels`: `admin_notice_event_channel_set`, `admin_notice_matrix`, `my_notice_pref_set`,
  `notice_unsubscribe` (its token names an e-mail stream). Changed: `my_notice_prefs`, `notice_outbox_claim_core`,
  `notify_emit`.
- `notice_outbox`: `admin_mail_streams`, `admin_notice_matrix`, `notice_delivery_record` (by the provider's id),
  `message_mail_returned` (e-mail alone, by name). Changed: `notice_outbox_claim_core`, `notice_outbox_record`,
  `notify_emit`; new: `telegram_link_drop`.
- in `src/`, `e2e/` and `scripts/`: `src/features/notices/notices-service.ts`, `src/server/jobs/notice-send.ts` (claims
  the e-mail channel, by the wrapper whose signature stands), `e2e/notice-control.spec.ts`, `e2e/mail-sender.spec.ts`,
  `e2e/helpers/mail-scratch.ts`, `e2e/helpers/notice-panel-paths.ts`, `scripts/conformance/notice-events.ts`.
- deletes a person's words: `cases_prune` (now `cases_prune_core`) alone at the base; `conversations_erase_core` is the
  second. `age_words_done` deletes a queue's row, which holds no word.
- `screening_dials` outside `screening_dial`: the dials' own console and guards (`admin_open_screening_market`,
  `admin_screening_dials`, `admin_screening_overview`, `admin_seal_screening_dial`, `admin_set_screening_dial`,
  `admin_stop_screening`, `screening_dials_limits`, `screening_test_marks_sealed`), which list or write rows, and
  `dial_in_market`, the one lookup from file 8 on.

**definition.** As the brief words it. Names `email` as the only channel: `message_mail_returned`, `notice_outbox_pace`.

**tests.** Each changed function's proof stands in its file. The browser specs that name one:
`messages-seller-tools` (`listing_question_ask`, `listing_question_answer`, `listing_questions`, `saved_reply_set`,
`seller_away_set`), `staff-inbox` (`case_open`, `case_contact_open`, `my_case`, `minor_appeal_open`), `messages-safety`
(`conversation_report`, `appeal_strike`, `standing_apply`), `notice-control` (`my_notice_prefs`), `mail-sender`
(`notice_outbox_claim`, `notice_outbox_record`), `shops` and `shops-deny` (`shop_conversations`, `admin_cases`,
`admin_conversations`), `staff-read-conversations` (`admin_conversations`), `ad-page-doors` and `admin-listings`
(`report_listing`), `my-listings-screening`, `screening-judge` and `screening-pipeline` (`appeal_listing`),
`admin-services` and `admin-ai-providers` (`ai_feature_gate`). None asserts a whole key list that grew, and none sends a
link through a door of contract 17. `ai-response-schema.test.ts` and `executor-hooks.test.ts` are read and green.

**lists.** Contract 14's, each with what reads it: see "The lists" below.

**old-file-readers.** A key is only added. `my_notice_prefs`: `src/features/notices/notices-service.ts`,
`e2e/notice-control.spec.ts`. `listing_questions`: `src/features/ad-page/public-questions.ts`,
`e2e/messages-seller-tools.spec.ts`. `shop_activity`, `shop_conversations`: `src/features/shops/shops-service.ts`,
`src/features/messages/messages-service.ts`, `e2e/shops.spec.ts`. `admin_desk_answers`, `admin_cases`, `admin_case`,
`admin_conversations`: `src/features/admin-inbox/inbox-service.ts`. `my_cases`, `my_case`, `case_open`, `case_reply`,
`help_answers`: `src/features/contact/contact-service.ts`. `pause_state`:
`src/features/admin-operations/pauses-service.ts`.

CENSUS-ITEM second-readers: not applicable — no export moves between modules.

**chunk-graph.** No file of `src/lib/schemas/` changes at this stop; the two routes' bodies are STEP 5's.

**environments.** `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` are read by nothing yet. In the database a bot with
no name answers `noSender` at the claim and `notOpen` at `telegram_link_start`.

**mechanisms.** The outbox: `notify_emit`, `notice_outbox_claim`, `notice_outbox_record`. The job core:
`src/server/jobs/job-core.ts:46` (`runLeasedJob`) and `job_run`. The outside caller: `src/server/upstream.ts:36`. The
route's raw part: `src/server/route.ts:110` and `:202`. The door shell: `door_context`, `door_refuse`, `door_refused`.
The pause switches: `pause_state` and `scripts/conformance/pause-switches.ts`. The money formatter:
`src/lib/format.ts:202` (`moneyText`). The public ad's document: `public_listing`, read at `src/server/ad-page.ts:40`.

**callee-codes.** New codes: `channelNotFound` and `holdNotFound` (404), `channelNotChecked` and `notOpen` (409). Their
callers are screens that do not exist yet. `linkNotAllowed` (from the base) now reaches eleven more doors: each door's
refusal family in `src/features/` names it `unreachable`, since #268's box says the link's own sentence before it sends,
by the same rule (CF-LINK-2 holds the two rules equal). `case_contact_open` answers `{"bad": "topic"}` or
`{"bad": "question"}` and writes nothing; STEP 5's route turns that into a 400. The erasure, the holds and the claims
answer no refusal code: a wrong call raises.

**cell-meaning.** Dials: `telegram_link` rations a person's new codes; `notice_pref` an unlink; `staff_config` the
channels', topics' and places' writes; `staff_moderation` a hold and an objection. Countries: a hold's row carries its
item's country and the door asks for that one; an objection the person's; the channels, the topics, the answers' places
and the queue's count are configuration or counts of every market, so only a global grant passes; `admin_holds` and
`admin_cases` answer the caller's countries alone.

**first-download.** Premise corrected: the brief says no page's download changes but by the jobs' names. Every page grows a
little, measured on two builds (this tree and dev 6c0919ef4), 81 pages: the largest is `/admin/operations`, +200 B.
Causes: `use-may-call.js` +102 B on every staff page (`door-permissions.generated.ts` gains the eleven staff doors),
`reader-failure.js` +22 B (the four codes), `admin.operations.js` +71 B (the five job names), the rest under 20 B a
chunk. Four staff pages came inside, or within 100 B of, DEC-296's band and their ceilings move by one KiB with the
cause on their lines: `/admin/attributes`, `/admin/audit`, `/admin/errors`, `/admin/safety_/policy`. What a person sees
does not change, so the build went on.

**premises.**
- (1) Confirmed, with one correction: a notice to a person names no country, so the pace of a message's e-mail
  (`notice_outbox_pace`) reads the person's own market.
- (2) Confirmed on the provider's own pages, read on 26 Dec 2026: https://core.telegram.org/bots/api,
  https://core.telegram.org/bots/faq, https://core.telegram.org/bots/features. The secret header takes 1 to 256
  characters of `A-Z a-z 0-9 _ -`; the start code at most 64 of the same set; about one message a second in a chat, 20 a
  minute in a group, about 30 a second in all, else 429 with `retry_after`; a caption holds 1024 characters, a text 4096.
  Refined: the 48-hour limit is on a message's deletion in general; a bot that is a channel's admin with the right to
  post may delete its own posts there. `my_chat_member` comes in a private chat only when the bot is blocked or unblocked.
- (3) `public_listing` answers the document (`src/server/ad-page.ts:40`, `src/server/ad-photo.ts:28`,
  `src/server/messages/starter.ts:75`); the sitemap is `src/server/sitemap.ts`. Whether an ad is shown in a market, a
  category and a place is read from `feed_index`, the feed's own index; sold or ended from `listings.status`.
- (4) As the supervisor read it, and more: to `conversations`, `staff_cases`, `conversation_blocks`,
  `conversation_parties` and `messages` CASCADE, `shop_activity_rows` SET NULL; to `messages`, `staff_cases.message_id`
  SET NULL; to `staff_cases`, its letters and mails CASCADE, `age_checks.case_id` and `conversation_openings.case_id` SET
  NULL. File 6 turns `conversation_blocks` to SET NULL.
- (5) `account_status_set` is the one writer; the states are `active` and `deactivated`. No closed state stands beside
  them, so an under-18 closing is `deactivated` with the reason `minor`.
- (6) Confirmed: no erasure of a whole account (`docs/governance/launch-gate.md:84`, retention NOT DONE).
- (7) `ai_features` through `ai_feature_gate`, called at `src/server/ai/meter.ts:72`. The smallest way is a row in a table
  of its own, `ai_feature_markets`, and one more argument with a default.

**whole-app-calls.** Two calls a minute (`telegram-send`, `channel-posts`) and three once a day (`case-close` 02:53,
`minor-close` 03:11, `conversations-erase` 03:37 UTC). The emit reads a person's link once, by its key, and only for an
event that carries the channel.

**findings.** See "Findings".

**gate-reach.** The proofs open each gate by their own scratch rows, inside blocks that roll back. The browser tests are
STEP 6's.

**seeded-gates.** The channel `telegram` is off and its bot has no name; `site_channels` is empty; `channel_posts` is not
paused, and stops nothing while there is no channel. The six events' `telegram` rows are on, which sends nothing while
the channel is off.

CENSUS-ITEM user-cases: not applicable — no screen changes.

**permission-owner.** No permission is added. `services:view`: `admin_site_channels`, `admin_site_channel_posts`.
`services:manage`: `admin_site_channel_set`. `privacy_requests:work`: `admin_channel_objection_set`.
`legal_requests:view`: `admin_holds`. `legal_requests:work`: `admin_hold_set`, `admin_hold_release`. `operations:view`:
`admin_erasure_queue`. `support:answers`: `admin_help_topics`, `admin_help_topic_set`, `admin_desk_answer_place`. Every
one of these permissions has its help line. Each new table has its line in the register.

**queued.** INC-1701 to INC-1703, INC-1725 and INC-1726 are not touched.

## The lists

| list | what changed | read by |
|---|---|---|
| `scripts/doors/manifest.txt` | 15 new doors; the changed signatures and refusals | `check-doors.ts` |
| `scripts/public-surface-allowlist.txt` | the 15 doors; `case_reply` and `pause_state` reworded | `check-migrations.sh` |
| `scripts/doors/permission-register.txt` | the new tables' owners; the effects of the changed doors | `permission-register.test.ts` |
| `scripts/doors/check-doors-allowlist.txt` | the lines whose caller comes with a screen, until 2027-03-31 | `check-doors.ts` |
| `scripts/acceptance-doors-allowlist.txt` | the new write doors | `check-acceptance-doors.ts` |
| `door-rows-allowlist.txt` | `telegram_unlink` | `door-rows.test.ts` |
| `market-columns.txt` | the new country columns | `market-columns.test.ts` |
| `market-dials-allowlist.txt` | the six lines of INC-1728 leave: 10 → 4 | `market-dials.ts` |
| `messages-callers-allowlist.txt` | the functions STEP 5 and the screens will call, until 2027-02-28 | `messages-callers.ts` |
| `refusal-classes.txt` | `linkNotAllowed` | `refusal-readers.test.ts` |
| `screening-hooks.txt`, `sql-locale-allowlist.txt` | the new readers; `om`, a top-level name, not a language | their tests |
| `scheduled-jobs.test.ts`, `job-names.ts`, `en-admin.ts`, `am-admin.ts` | five jobs: 28, 20 of them by `job_run` | CF-JOB tests, the names' census |
| `pause-switches.ts` | `channel_posts` and its claim | CF-PAUSE-12 |
| `messages-store.ts` | the one eraser, by name | CF-MSG-17 |
| `e2e/helpers/pool-reset-map.ts` | five tables a pool person never fills | `src/test/pool-reset-map.test.ts` |
| `door-codes.generated.ts`, `door-permissions.generated.ts` | written by `door-types.ts` | the compiler, `check-doors.ts` |

`scripts/notices/` stands: no event is added, only a channel of six events.

## Departures and decisions (DECIDE-AND-NAME)

1. **Channels and posts.** A channel that is off posts nothing new, and its standing posts are still marked and deleted; the
   pause switch stops every call. A failed check switches a channel off, and a new name ends its check. A change of
   market, category or place starts the channel anew from that moment. A first post whose run ended without a word is
   `failed:lost` and never sent again. An edited ad's post stands until the verdict. A deletion the service refuses is
   asked again each day, up to 14 tries, then `failed`. An ad closed and opened again within a day is not posted again.
2. **The hold.** One standing hold for each thing. A case is kept as long as it keeps its conversation, past
   `case_retention_days` (365): without that the prune would end the three years of DEC-130 after one. A case with no
   conversation prunes as before.
3. **The erasure.** It also blanks the words an under-18 check and pause quoted (`ai_quote`, `ai_remark`, and
   `minor_pauses.quote` becomes `[erased]`). `admin_conversations` gains the key `blocks` for a named person, so a block
   whose conversation is gone can still be lifted.
4. **The end of a pause.** The queue's count is a door of its own, `admin_erasure_queue`. Held, refused and draft ads
   stand. A super admin is never closed. One pause closes an account once; a pause put back counts its days anew. An
   account given back, or a pause that ended, leaves the queue; a pause ended after the closing does not open the account
   by itself, staff do.
5. **Limits.** `dial_in_market` is the one lookup; `screening_dial` and the moved readers call it.
6. **The AI.** A market's row never opens a feature its budget stopped this month. No staff door sets that row.
7. **Staff in a shop's log.** A staff act is one by a person who is not the owner.
8. **The Help page.** Each answer's place is a table of its own, `desk_answer_places`; the button's words stand beside each
   language's answer. A letter may name a topic that is on in any market.
9. **Requests.** The dials' own guard refuses the deletion of a site's row, so its trigger stands aside for the one
   DELETE of `case_reopen_days`, inside file 13's transaction. A `waiting` request whose last letter is already over 14
   days old closes in the first night, as the contract words it.
10. **Links.** The conformance test of contract 17 and its samples (79) came with the stop, because file 14's proof plays
    them; CF-PAUSE-12 and CF-MSG-17 came with the lists they judge. The guards of STEP 5 are not here.
11. **Dials not fixed by the brief:** the channel's day budget 5000 (`mail_streams`, the sender's row).
12. **Two refused commands.** The shell hook refused a compound command that held `git -C` and a python heredoc. Neither
    was tried another way. I also once listed the file names in the local proof's log folder; no log was opened.

## Tests that existed at the base and were edited

Each edit is a list contract 14 orders; no assertion is loosened, no wait raised.
- `scripts/conformance/scheduled-jobs.test.ts`: five jobs join the exact list, 17 → 20 by `job_run`.
- `scripts/conformance/pause-switches.test.ts`: `channel_posts_claim` joins the governed list; CF-PAUSE-12 is new.
- `scripts/conformance/messages-store.test.ts`: CF-MSG-17 is new.
- `scripts/conformance/wired.test.ts`: the link rule's guard joins.

## Findings

- `src/server/desk/assistant.ts:20` and `:38`–`:43`: the desk assistant reads the first 40 answers by key; from file 11 on
  58 are on, and neither it nor `desk_assist_record` reads an answer's market or place. The feature is off. STEP 5.
- `help_answers` stands by the brief, so an approved answer with no topic, meant for staff alone, is readable there while it
  is on.
- No screen or answer says whether a person's objection to our channels stands.
- An under-18 appeal's own statement stays after an erasure: it is the case's evidence, and holds the person's words.
- `minor-close` closes its accounts in one transaction: one account that fails fails the run, which staff see on the
  Operations page.

## For the second half (STEP 5), found while the files were written

- `telegram-send` and `channel-posts` have no handler until STEP 5: each minute's call is refused as an unknown job and
  logged, and the Operations page shows both as late. No call leaves the site.
- A sent notice's `provider_id` is `tg:<outbox row id>:<message id>`, never the chat's id.
- The gateway passes the claim's `country` to `ai_feature_gate`; the minute run stops claiming near its lease's end.
- `case_contact_open` answers `{"bad": …}` for a topic or a question that is not on the page.
- CF-HOLD-1 reads `record_held` in `cases_prune_core` and `conversations_erase_core`.
- `minor_pause_end` and `account_status_set` take a person out of the erasure queue by `erasure_queue_drop`.

## The self-review (rule 80), what stands

Two independent readings of the fourteen files were made before this one; one BLOCKER and every other finding they made was
fixed or is named above, and the proofs that would have caught them stand in the files.
- MAJOR: the guard CF-HOLD-1 does not stand yet: until STEP 5 only the two erasers' own proofs hold the rule.
- MAJOR: the desk assistant's 40 answers of 58 (Findings).
- MINOR: the two jobs without a handler; five Amharic job names in English; files over 25 KB; at most 500 conversations are
  erased a day; one failing account fails its run; the ceilings of four staff pages.

## Limits

- No browser test ran. ethio-staging was not read or written; the foreign keys were read from the migrations.
- The link rule reads `a.b@mail.example.org` as a link, in both languages alike.
- The database's link rule carries its letter ranges and its 124 names as they stand today; CF-LINK-1 fails when the
  TypeScript list moves.
- Scratch, the operator's to remove: `/tmp/ethio-scratch/stage3-x3/` (the generator, and `base/`, a build of 6c0919ef4).

## Records (unnumbered; the final report repeats them)

- register row — a person's outside link: `telegram_links`, `telegram_link_take`, `telegram_link_drop`; one link per person,
  one person per chat; read by the service role alone.
- register row — our channels and their posts: `site_channels`, `channel_posts`, `channel_posts_find`, `_look`, `_claim`,
  `channel_post_record`; the pause switch `channel_posts`.
- register row — the hold: `record_holds`, `record_held`, `record_hold_turn`; every eraser asks it.
- register row — the erasure queue: `erasure_queue`, `erasure_queue_add`, `erasure_queue_drop`.
- register row — a limit's market row: `dial_in_market`.
- register row — the link rule: `src/lib/links.ts` and `text_has_foreign_link`, held equal by CF-LINK-1 to CF-LINK-3.
- changelog — Stage 3 x3: the Telegram bot and its notices, our own channels, holds and the twelve-month erasure of
  conversations.
- INC — the desk assistant reads 40 answers of 58.
- INC — a case's three years ended after one, by the prune's own days: kept from file 5 on.
- INC — INC-1723, INC-1728 and INC-1740: their database part is in this set.
