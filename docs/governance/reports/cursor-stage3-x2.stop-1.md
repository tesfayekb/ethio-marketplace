MIGRATION — cursor-stage3-x2 STEPS 1 to 3: the twelve migrations (a market's features, the preferred contact, cases and desks, the assistant's store, shops, the reading door, the standing cases) and the lists they join
DONE: STEP 0, STEP 1 (the census, below), STEP 2 (the twelve files and their lists), STEP 3 (this report)
LEFT: STEPS 4 to 8 (the types; the readers of the two dropped columns; the server files, the AI tasks and the mail; the guards and the browser tests; the sitemap patch, the CI reporter and the checks' wording; contract 16; the gate, the review, the report)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `a346ae6dcf27a8b2fed213816af17fe47a46511f` (short `a346ae6`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-23T21:36:09Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/51439372211
FILES:
docs/governance/briefs/cursor-stage3-x2.md
e2e/admin-services.spec.ts
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/ai-features-shipped-off.ts
scripts/conformance/door-permissions.ts
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/e2e-ai-keys.test.ts
scripts/conformance/market-columns.txt
scripts/conformance/markets.ts
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/messages-codes-allowlist.txt
scripts/conformance/messages-doors.ts
scripts/conformance/messages-ladder.ts
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/perm-vocabulary-allowlist.txt
scripts/conformance/provider-errors-allowlist.txt
scripts/conformance/refusal-classes.txt
scripts/conformance/scheduled-jobs.test.ts
scripts/conformance/screening-hooks.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/check-doors.test.ts
scripts/doors/door-types.ts
scripts/doors/judge.ts
scripts/doors/manifest.ts
scripts/doors/manifest.txt
scripts/doors/permission-register.ts
scripts/doors/permission-register.txt
scripts/notices/audit-actions.txt
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
src/features/messages/safety-refusals.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/features/notices/staff-notice-list-states.test.tsx
src/features/permissions/door-permissions.generated.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-member.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
src/lib/reader-failure.ts
src/server/ai/meter.test.ts
src/server/ai/meter.ts
supabase/migrations/20261223230000_5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01.sql
supabase/migrations/20261223230100_8e41b7d2-60c9-4f1e-a3d5-7c92e0b4f602.sql
supabase/migrations/20261223230200_c27a95e8-1f43-4b06-9d7e-3a8b5c61d903.sql
supabase/migrations/20261223230300_3b9e60d4-72f5-4a18-8c0b-5de1f7a42604.sql
supabase/migrations/20261223230400_e6047fb1-95ac-4d32-b7e8-0c4d2a81f705.sql
supabase/migrations/20261223230500_9a2c5f37-08d1-4be6-a94f-6b73e0d5c806.sql
supabase/migrations/20261223230600_7d41c0b6-2e85-4f39-8a17-c5b90e3f6d07.sql
supabase/migrations/20261223230700_1fb8a3e7-90d4-4c62-b5e1-84a7d20c9e08.sql
supabase/migrations/20261223230800_4e8d12fa-6b07-4c95-9ad3-20f7b5c81e09.sql
supabase/migrations/20261223230900_b8c36d05-41fe-4a7b-8e92-d06a3f9c7110.sql
supabase/migrations/20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql
supabase/migrations/20261223231100_e5190b7c-3da8-4f16-9c40-b1d27f86ea12.sql

Review: READY · 0 BLOCKER · 4 MAJOR · 6 MINOR · on a83b870 · tree c54e3adf6a6a3d87ff7ccf587226841b90961f84

Base dev de4b60884 in the brief; the lane was cut from dev a346ae6dc. Between them stand #252 (s5-a) and #256
(Lovable). Rule 00 makes that move a STOP; it was put to the operator in the chat before anything was written, and
the operator chose "Continue: build from the current dev, a346ae6dc". The checks of this stop ran with no
`TURN_BASE` set, so a check that reads a base read the brief's own, de4b60884; the FILES list is against a346ae6dc. This chat ran on Claude Opus 5.6 where the brief's MODEL line names Opus 5.5.

## Apply order and pairing lines

The files chain: file 1 checks the mark 20261223160000, each later file the mark before it, and each file the live
md5 of every body it redeclares. Apply in this order, one at a time, each followed by its mark's read-back:

apply 5d0f6c1e → expect mark 20261224030000
apply 8e41b7d2 → expect mark 20261224030100
apply c27a95e8 → expect mark 20261224030200
apply 3b9e60d4 → expect mark 20261224030300
apply e6047fb1 → expect mark 20261224030400
apply 9a2c5f37 → expect mark 20261224030500
apply 7d41c0b6 → expect mark 20261224030600
apply 1fb8a3e7 → expect mark 20261224030700
apply 4e8d12fa → expect mark 20261224030800
apply b8c36d05 → expect mark 20261224030900
apply 2fd7a841 → expect mark 20261224031000
apply e5190b7c → expect mark 20261224031100

Files 1 and 11 drop or add columns that code reads: file 1 drops `markets.messaging_open` and
`market_settings.paid_levels`. No code under `src/` reads either column (census, old-file-readers): what the
monetisation page reads by the name `paid_levels` is a key of its door's answer, which the door keeps. The pull request's preflight job reports "STAGING BEHIND" until ethio-staging holds 20261224031100: expected (STOP REDS).

## The guards and the proofs, on the tree of a83b870

- `bun run db:proof --fresh`, its last line: `db:proof PASS (production-shaped) — applied 742/742, the turn's 12 file(s) applied after the reference rows were planted, acceptance check OK (196 write doors), CLI 2.120.0, cold, 168 s`
- `bash scripts/check-migrations.sh`: exit 0; its lines: `Born-closed guard OK (floor 20261007143529).`; `Definer guard OK.`; `Self-marking guard OK (floor 20260817054246).`; `Public-surface guard OK (floor 20261003215043).`; `Real-row proof guard OK (floor 20261007000000).`; `Spanning-literal guard OK (floor 20261109000000).`; `Raw-md5 guard OK (floor 20261205090000).`; `CF-SQLC-1 guard OK (floor 20261221061500).`; `CF-SQLC-2 guard OK (floor 20261221061500).`; `CF-SQLC-3 guard OK (floor 20261222150000).`; `Random-text guard OK (floor 20261115000000).`; `Mark guard OK (floor 20261219010000).`; `EXPLAIN-text guard OK (floor 20261219010000).`; `Migration guard OK.`
- `bun scripts/doors/check-doors.ts`: `check-doors static OK: 357 manifest lines reconcile with the migrations' catalogue`
- `bunx vitest run scripts --maxWorkers=2`, its last lines:

```
 Test Files  214 passed (214)
      Tests  1296 passed | 1 skipped (1297)
   Duration  199.08s
```

- the `src` tests that read these lists (`src/features/notices`, `messages`, `ad-page`, `admin-ai`, `admin-safety`,
  `account`, `src/server/ai`, `src/server/door.test.ts`, `src/lib`, `src/test/pool-reset-map.test.ts`):
  `Test Files 170 passed (170); Tests 1789 passed (1789)`.
- `bun run typecheck` and `bun run lint`: clean.
- pre-stop scan: 8 of 8, 5d0f6c1e 8e41b7d2 c27a95e8 3b9e60d4 e6047fb1 9a2c5f37 7d41c0b6 1fb8a3e7 4e8d12fa b8c36d05 2fd7a841 e5190b7c (point 8 is the whole `scripts` run above, which holds every test that reads
  `supabase/migrations`).
- Not run at this stop: `bun run checks` and any browser test. No code of STEPS 5 to 7 exists yet; both belong to
  the second half.

## QUESTIONS for the ruling

1. **Contract 16 (the nightly's parity smoke). The hypothesis is wrong, and its fix is forbidden here.** Runs read:
   50651390332 (20 Dec, red), 50847768146 (21 Dec, red), 51111354825 (22 Dec, green), 51383378604 (23 Dec: the parity
   job green, the red job was the Nightly E2E job). The server was ready before the test in both red runs: on 21 Dec
   `Ready on http://127.0.0.1:4173` at 16:37:23, `Running 1 test` at 16:37:32, wrangler's empty `[ERROR]` at
   16:37:38, the serve script's exit at 16:37:39, then ERR_CONNECTION_REFUSED; on 20 Dec ready 16:38:43, test
   16:38:50, exit 16:38:56. "Each day's second run" is because the 15:30 run is the hour check alone: 16:30 is the
   only run that serves. The first error line in both is `supabase server env missing`, which stands 17 times on the
   green nights too, so it is not the cause. The cause is the one INC-1459 names: wrangler 4.125.0's proxy worker
   crashes ("Error inside ProxyWorker", "Network connection lost."), read in
   `docs/governance/reports/cursor-stage2-b12.stop-1.md` line 81. The recorded fix raises the wrangler pin in
   `package.json`, which this task's no-package-change flag forbids. A readiness wait would guard a cause that is not
   there. I ask for one of two: contract 16 leaves this task for a package turn (my proposal), or the flag is lifted
   for that one pin.
2. **The desks' permissions have no words.** The package holds the notices' words alone. The twelve permissions have no
   `admin.roles.perm.*` keys, the AI features `desk_assistant` and `age_check` no `admin.ai.feature.*` /
   `admin.ai.about.*` keys, and the refusals `reasonUnavailable`, `reportingPaused` and `caseTaken` no sentence of their
   own. I write no Amharic. Until words are handed over: nine lines of `perm-vocabulary-allowlist.txt` end 2027-02-28,
   and the refusals say the general sentence. Do the words come with the ruling, or with LX2?

## The files

### File 1: contract 1, A MARKET'S FEATURES (DEC-720): one table of features, one row per market and feature, one reader; the two old switches (markets.messaging_open, market_settings.paid_levels) move into it and are dropped. No real market's feature is turned on or marked ready here.

- `supabase/migrations/20261223230000_5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01.sql`, 76223 bytes
- sha256 `801583f1ace59e54cafdaf3737b90d6265e843318f93ed94ae4693946c6c97e5`
- mark 20261224030000 (pre-check: 20261223160000, and the live md5 of every body it redeclares)
- tables: `market_feature_kinds`, `market_features`
- columns added or dropped: `DROP market_settings.paid_levels`, `DROP markets.messaging_open`
- triggers: `market_row_check`, `market_features_stamp`, `market_features_fill`
- functions made: `market_features_stamp`, `market_features_fill`, `market_feature_on`, `market_feature_row`, `market_features_of`, `market_feature_write`, `market_features_open`, `admin_market_feature_ready`, `admin_market_feature_set`
- functions dropped: none
- functions redeclared: `message_gate`, `listing_messaging`, `promote_options`, `set_listing_level`, `set_listing_reach`, `admin_save_market_settings`, `admin_list_monetisation`, `admin_set_market`, `admin_markets`
- proofs: (a) the catalog; (b) a new market has every feature; (c) each staff move and each refused one; (d) a market opened with one feature of each kind; (e) every moved reader for on and off; (f) the row for every other market

### File 2: contracts 2 and 3, THE PREFERRED CONTACT AND THE AD PAGE'S DOORS (DEC-722, INC-1714, INC-1715): contact_pref takes preferred; the ad's document, the two reveals and the ad's public read answer it; the two question doors take the ad's public id; listing_messaging answers the seller's away end; a Posting strike names the ad's internal id.

- `supabase/migrations/20261223230100_8e41b7d2-60c9-4f1e-a3d5-7c92e0b4f602.sql`, 42137 bytes
- sha256 `b40ae63b4ced841656cbf37c46b33cbaab23bc8419917b29cf819168bc4bcb49`
- mark 20261224030100 (pre-check: 20261224030000, and the live md5 of every body it redeclares)
- tables: none
- columns added or dropped: none
- triggers: none
- functions made: `listing_preferred_contact`, `listing_question_ask`, `listing_questions`
- functions dropped: `listing_question_ask(uuid, text)`, `listing_questions(uuid, timestamptz, uuid, integer)`
- functions redeclared: `listing_contact_refusals`, `reveal_listing_contact`, `admin_reveal_listing_contact`, `public_listing`, `standing_state`, `listing_messaging`
- proofs: (a) the catalog; (b) preferred absent, good and refused; (c) the ad's document, the reveal's order and the staff's reveal; (d) the question doors by public id; (e) the away end; (f) a Posting strike's ad

### File 3: contract 12, AN AUTOMATIC MESSAGE IS NOT THE PERSON'S ACT (INC-1710): message_store leaves the seen and archive marks of the person an automatic message speaks for as they are.

- `supabase/migrations/20261223230200_c27a95e8-1f43-4b06-9d7e-3a8b5c61d903.sql`, 20655 bytes
- sha256 `0dfa921413ea6cf922c3099b0ffc61c977a309fd4c9367a9fa96b6fff935b050`
- mark 20261224030200 (pre-check: 20261224030100, and the live md5 of every body it redeclares)
- tables: none
- columns added or dropped: none
- triggers: none
- functions made: none
- functions dropped: none
- functions redeclared: `message_store`
- proofs: (a) a starter's answer, (b) an Away reply: the seller's unread count, seen mark, archive mark and queued e-mail stand; (c) the seller's own message moves both marks as before

### File 4: contract 6, THE PERMISSIONS (DEC-684, DEC-690): support, privacy_requests, legal_requests, standing and conversations with their twelve actions, live with this set's doors; conversations:read asks the fresh second sign-in. No role is given one.

- `supabase/migrations/20261223230300_3b9e60d4-72f5-4a18-8c0b-5de1f7a42604.sql`, 4916 bytes
- sha256 `94c32d8594d70fd1c1af37645b2932332981b226e59fcff4d28709501369bf4b`
- mark 20261224030300 (pre-check: 20261224030200, and the live md5 of every body it redeclares)
- tables: none
- columns added or dropped: none
- triggers: none
- functions made: none
- functions dropped: none
- functions redeclared: none
- proofs: the 12 rows stand live, assignable and with their step-up, each once, and no role holds one

### File 5: contracts 4 and 5, CASES AND THEIR LETTERS (DEC-683, DEC-463): the desks and the kinds as rows, staff_cases widened, its letters by one writer and its moves by one mover, the member's and the staff's doors, the typed address with its one confirmation, the replies on their way by mail, and the prune.

- `supabase/migrations/20261223230400_e6047fb1-95ac-4d32-b7e8-0c4d2a81f705.sql`, 99362 bytes
- sha256 `c46cc16c8d97594594aec1117829180ebe343e134f66f9f287cd6909a30d8e1a`
- mark 20261224030400 (pre-check: 20261224030300, and the live md5 of every body it redeclares)
- tables: `staff_desks`, `staff_case_kinds`, `staff_case_letters`, `staff_case_addresses`, `staff_case_mails`
- columns added or dropped: `ADD desk`, `ADD subject`, `ADD owner_id`, `ADD due_at`, `ADD language`, `ADD urgency`, `ADD summary`, `ADD facts`, `ADD client_id`, `ADD last_seq`, `ADD last_letter_at`, `ADD person_seen_seq`, `ADD closed_by`, `ADD closed_note`
- triggers: `staff_cases_owner_gone`, `staff_cases_born`, `staff_cases_alert`, `staff_cases_alert_again`
- functions made: `staff_case_owner_gone`, `staff_desk_resource`, `case_text`, `case_due`, `staff_case_born`, `staff_case_alert`, `case_letter_write`, `case_move`, `case_start`, `staff_holders`, `case_open`, `case_reply`, `case_seen`, `my_cases`, `my_case`, `admin_cases`, `admin_case`, `admin_case_counts`, `admin_desk_staff`, `admin_case_take`, `admin_case_assign`, `admin_case_reply`, `admin_case_note`, `admin_case_state`, `admin_case_confirm_address`, `case_contact_open`, `case_contact_mailed`, `case_address_confirm`, `case_mail_claim`, `case_mail_record`, `cases_prune`
- functions dropped: none
- functions redeclared: `door_refusal_status`
- proofs: (a) a case through every state and each refused move; (b) the note and the owner absent from the member's readers, another person's case refused; (c) a reopening inside and outside the window; (d) staff of another desk and of none refused; (e) the typed address: unconfirmed refused, its one mail, its link once, a vouched one answered; (f) the retry; (g) the prune

### File 6: contract 7, THE DESK ASSISTANT'S STORE (DEC-497): the approved answers with their doors and their public reader, a case's turn with the assistant, and the two new AI features desk_assistant and age_check, both off.

- `supabase/migrations/20261223230500_9a2c5f37-08d1-4be6-a94f-6b73e0d5c806.sql`, 33735 bytes
- sha256 `9a98b54f88f6d7b4c735c9443db89710fffc9630efe8d08ac5b3709ca8e1444f`
- mark 20261224030500 (pre-check: 20261224030400, and the live md5 of every body it redeclares)
- tables: `desk_answers`
- columns added or dropped: `ADD assist_state`, `ADD assist_tries`, `ADD assist_lease`, `ADD assist_claim`, `ADD assist_seq`
- triggers: none
- functions made: `desk_assist_claim`, `desk_assist_record`, `desk_assist_failed`, `help_answers`, `admin_desk_answers`, `admin_desk_answer_set`, `admin_desk_answer_delete`
- functions dropped: none
- functions redeclared: none
- proofs: (a) the answers' doors, their refusals and the public reader; (b) nothing claimed while the feature is off; (c) a help case answered once in the person's language, one with no answer in it left for a person; (d) a contact case sorted, never answered; an unconfirmed address never claimed; (e) three failed tries leave a case unsorted

### File 7: contract 8, SHOPS AND THEIR MEMBERS (DEC-660, DEC-497): the shop, its people, each role's rights as rows and the one function that answers a right, the join codes kept as hashes, a conversation's assignee, the activity log, and the doors. The feature shops stays off in every market.

- `supabase/migrations/20261223230600_7d41c0b6-2e85-4f39-8a17-c5b90e3f6d07.sql`, 60994 bytes
- sha256 `8c814f6d112947f89e1a05673a0fc277db70a106786fc1442493b7a493c8270c`
- mark 20261224030600 (pre-check: 20261224030500, and the live md5 of every body it redeclares)
- tables: `shops`, `shop_role_rights`, `shop_people`, `join_codes`, `shop_activity_rows`
- columns added or dropped: `ADD conversations.assignee_id`, `ADD conversation_parties.marks_from`
- triggers: none
- functions made: `second_factor_ready`, `shop_right`, `shop_gate`, `notice_people`, `shop_log`, `shop_assign`, `shop_part`, `join_code_hash`, `join_code_holder`, `shop_open`, `shop_state_set`, `join_code_make`, `shop_member_preview`, `shop_member_add`, `shop_member_role_set`, `shop_member_remove`, `shop_leave`, `my_shops`, `shop_members`, `shop_activity`
- functions dropped: none
- functions redeclared: none
- proofs: (a) shop_open: refused featureOff while the market has shops off, then opened once with its owner; (b) a join code is kept as its hash, a new one ends the old, an ended one and a guess answer codeUnknown; (c) an owner with no two-step sign-in adds nobody, nor a manager without it; (d) the added member's rights by their role, their marks read up to now, their count of what comes after; (e) an agent changes nothing and a stranger finds no shop; (f) the shop full at its dial; (g) a removed member loses every right at once and their conversation is nobody's; (h) the owner stays, a closed shop leaves a member no messages, a suspended one is not reopened by its owner; (i) every change is an activity row, and the owner is told of the members' ones.

### File 8: contracts 9 and 10, WHO IS BEHIND A PARTY (DEC-497 (7)): one function answers who may act for a conversation's seller side, and every conversation door asks it; a shop's message records its writer, its first answerer takes the conversation, a strike is its writer's and carries the shop; one function answers who is told. A seller with no shop is one person, as before.

- `supabase/migrations/20261223230700_1fb8a3e7-90d4-4c62-b5e1-84a7d20c9e08.sql`, 149769 bytes
- sha256 `43091488711ee2cb10f6207081b52179459b865dc32bc1962ad2357af9fc8895`
- mark 20261224030700 (pre-check: 20261224030600, and the live md5 of every body it redeclares)
- tables: none
- columns added or dropped: `ADD messages.shop_id`, `ADD listing_questions.answered_by`, `ADD shop_id`
- triggers: none
- functions made: `acts_for`, `conversation_side`, `seller_shop`, `shop_member_name`, `shop_conversations`, `conversation_assign`
- functions dropped: none
- functions redeclared: `message_gate`, `message_gate_refuse`, `message_store`, `message_notify_received`, `message_mail_returned`, `notice_outbox_pace`, `message_remind_core`, `message_fallback`, `reply_speed_core`, `standing_apply`, `screening_apply`, `conversation_messages`, `conversation_seen`, `conversation_archive`, `conversation_end`, `conversation_block`, `conversation_report`, `my_unseen`, `my_conversations`, `listing_question_ask`, `listing_question_answer`, `my_listing_questions`, `listing_messaging`
- proofs: (a) a buyer writes to a shop: every member hears by messages.received_shop, once each, the seller's own event not at all; (b) an agent answers: the message is theirs, for the shop, and the conversation theirs; the buyer reads the shop's name and no member, the owner reads the member's first name; the next message tells that member alone; each has their own marks and count; (c) the buyer's Seen follows a member who read, never one who only joined; (d) hand-over, to nobody, to a stranger; the three filters; (e) a member's block is the seller's; a member cannot report the shop's own words nor open a conversation on its ad; (f) a strike on the member's words is the member's, carries the shop, and tells the owner; (g) a member answers a question, publicly; (h) a removed member reads and writes nothing; a closed shop refuses both sides and reads closed; (i) a seller with no shop hears by the seller's own event as before.

### File 9: contract 6, THE READING DOOR AND THE DECISIONS ON MESSAGES (DEC-684, DEC-690): conversations listed with no word, opened by one door after a reason, with its log; ended and unblocked by staff; the AI's decisions on messages listed, and a wrong hide undone by the writer that made it, through one core for a person's decision.

- `supabase/migrations/20261223230800_4e8d12fa-6b07-4c95-9ad3-20f7b5c81e09.sql`, 97632 bytes
- sha256 `4fef4a5912b18b656d054e8ed952b1e55e5e41cb57eb79f452d80194eeeca743`
- mark 20261224030800 (pre-check: 20261224030700, and the live md5 of every body it redeclares)
- tables: `conversation_openings`, `ai_decision_reviews`, `report_reasons`
- columns added or dropped: `ADD screening_appeals.due_at`
- triggers: none
- functions made: `screening_item_refused`, `appeal_judged_kept`, `message_person_decide`, `screening_severe_stop`, `standing_restore`, `message_decision_undo`, `staff_reason`, `admin_conversations`, `admin_conversation_open`, `admin_conversation_openings`, `admin_conversation_end`, `admin_conversation_unblock`, `admin_message_decisions`, `admin_message_decision_reverse`
- functions dropped: `screening_person_verdict(text, uuid, text, uuid)`
- functions redeclared: `screening_person_verdict`, `screening_gate`, `screening_apply`
- proofs: (a) the list names who and how many, and no word; (b) the text is refused without a reason, a case of someone else's, or a fresh second sign-in, and leaves no log row; opened, it is whole, hidden marked, nothing seen, with one log row and one audit row; a member who may view alone is refused it; (c) the log is read by its own permission; (d) end and unblock, once each, with a reason; (e) the decisions list carries no word; a wrongly hidden message is delivered, its strike and limit ended, its sender told, the review recorded; a second reverse, a severe one refused; (f) a person's refusal through message_person_decide hides a delivered message and gives the strike.

### File 10: contract 11, A KEPT APPEAL REACHES A PERSON (INC-1724): the appeal of a strike that limits its person now, kept by the AI, opens the second level by itself, for an ad, a message and a question alike; a person decides all three.

- `supabase/migrations/20261223230900_b8c36d05-41fe-4a7b-8e92-d06a3f9c7110.sql`, 32574 bytes
- sha256 `1cf8c7f97ef8fc24f24bb10549c8272765016a410d15e9a44264b2ae15057684`
- mark 20261224030900 (pre-check: 20261224030800, and the live md5 of every body it redeclares)
- tables: none
- columns added or dropped: none
- triggers: none
- functions made: `appeal_person_apply`
- functions dropped: none
- functions redeclared: `notify_appeal_result`, `screening_ask_check`, `admin_decide_appeal`, `admin_screening_exceptions`
- proofs: (a) a kept appeal of a live limit from an ad, a message and a question, each applied from its own claimed job, opens the second level by itself, due and alerted, and says so; one that ends in a doubt opens none; a kept appeal of a strike with no live limit opens none, and its one ask works for a message; (b) the staff's list names each kind, a message with no word; (c) a person overturns the message's (delivered, strike and limit ended, told), upholds the question's (final: asking again is refused), overturns nothing twice, and never decides their own.

### File 11: contract 11, THE UNDER-18 RULE (DEC-715, DEC-725, DEC-726): the word check's phrases as rows, one check per person and text, a pause that stands only on the person's own quoted words, its appeal, and the limits of one whose reports prove unfounded. The adult age is a dial, the market's switch ships at 0, the AI feature age_check ships off.

- `supabase/migrations/20261223231000_2fd7a841-c95b-4036-b1ea-7e48c0d63511.sql`, 120887 bytes
- sha256 `08e741a22a107043d62d2f5e62ceb9d2bb7b206cedcb047e57b69b36f7050647`
- mark 20261224031000 (pre-check: 20261224030900, and the live md5 of every body it redeclares)
- tables: `age_phrases`, `age_word_queue`, `age_checks`, `minor_pauses`, `minor_appeals`
- columns added or dropped: `ADD decision`, `ADD standing_limits.for_good`
- triggers: `messages_age_words_new`, `messages_age_words`, `listings_age_words_new`, `listings_age_words`
- functions made: `age_word_wait`, `age_item`, `minor_quote_ok`, `minor_paused`, `minor_state`, `standing_case_close`, `minor_case_check`, `minor_case_close`, `minor_to_person`, `minor_case_open`, `minor_pause_write`, `minor_pause_end`, `age_check_on`, `age_words_next`, `age_words_done`, `minor_check_claim`, `minor_check_failed`, `minor_check_record`, `minor_appeal_to_person`, `minor_appeal_claim`, `minor_appeal_failed`, `minor_appeal_record`, `minor_appeal_open`, `reporter_limit`
- functions dropped: none
- functions redeclared: `message_frozen`, `standing_state`, `standing_apply`, `screening_posting_gate`, `message_gate`, `listing_messaging`, `conversation_report`, `message_report_settle`
- proofs: (a) a delivered message and a live ad wait for the word check with the adult age of their market and the phrases of their language and country, one marked for another country not among them, none when off; words found open one case and pause nobody; (b) the feature off, every check is a person's; on, the job reads the person's words and the message before them; a quote not theirs, a part of a longer number, a reason that does not fit: a failed try, and after three a person's case; (c) the market's switch at 0 keeps every answer a shadow; (d) at 1 a pause freezes posting and messaging, is told and read by its person alone, and refuses both sides neutrally; (e) unsure is a person's, clear leaves no mark and counts for the reporter; (f) the appeal: too short, a stranger's, twice; a grant with the wrong reason fails; a grant ends the pause with no strike; a second pause's appeal goes to a person at once; a keep does, alerted and due; (g) the reporter's two limits by the time argument; (h) a track closed for good, which a judge's overturn leaves and a person's ends; (i) the same words again, a late answer, the feature off meanwhile, the quote's edges, one closed code.

### File 12: contract 11, A PERSON'S DECISION ABOUT A PERSON (DEC-715, DEC-725): the standing cases listed and decided, each through the writer that already does it; the word check's phrases managed as rows; the AI's decisions about people listed and reviewed, and undone where a person disagrees.

- `supabase/migrations/20261223231100_e5190b7c-3da8-4f16-9c40-b1d27f86ea12.sql`, 92145 bytes
- sha256 `3566ccde88f844d7663669b524b967a605500b9ec2ac8a4c6ca604d6ce44f69c`
- mark 20261224031100 (pre-check: 20261224031000, and the live md5 of every body it redeclares)
- tables: none
- columns added or dropped: none
- triggers: none
- functions made: `account_status_set`, `standing_track_close`, `question_person_hide`, `appeal_decision_undo`, `minor_pause_resume`, `report_confirm_code`, `admin_standing_cases`, `admin_standing_case`, `admin_standing_decide`, `admin_age_phrases`, `admin_age_phrase_set`, `admin_account_decisions`, `ai_review_resource`, `admin_ai_decision_review`
- functions dropped: none
- functions redeclared: `admin_set_account_status`
- proofs: (a) the phrases: refused without the permission, for an unknown language or country, with no number or two, twice the same; added, changed, listed; (b) a report confirmed by a person hides the message, strikes its writer, tells the reporter; cleared leaves the message; (c) a child's report: pause refused with no quote and with one not theirs, taken with theirs; the case closed; released on its appeal with no strike; clear on another; (d) a strikes case: ban closes the track for good; suspend deactivates the account and its shop; a decided case refused; (e) one's own refused, a viewer refused, a short reason refused; (f) the AI's decisions listed; agreeing changes the mark alone, twice refused; disagreeing ends the pause, puts back a wrongly granted one, overturns a limit, sends a wrong clear to a person; a freeze stays; (g) the answer to an appeal undone for a message, a question and an ad: a kept one granted at the second level, a granted one refused again with its strike; what a person settled stays; (h) every report of words wrongly cleared waits again; a shadow answer is no decision; a kept appeal of a pause undone ends it; a message agreed with keeps its state, one disagreed with moves; (i) an answer of pause that made none.


File sizes: the brief asks for a split at about 25 KB by concern. Ten of the twelve are larger (33 to 150 KB). The
split is by concern, and a concern's bulk is whole redeclarations (rule 30: never patched by a text anchor) and
proofs. File 8 alone redeclares 23 functions.

## The md5 of every new and redeclared body

`md5(replace(prosrc, chr(13), ''))`, each function's newest body in the set and the number of the file that holds it.
174 functions.

| file | function | md5 |
|---|---|---|
| 1 | `admin_list_monetisation` | `d68e611605f14e07c014576edd79b5a5` |
| 1 | `admin_market_feature_ready` | `6dba2b1c26c32a75b0b9d4ca7e34b274` |
| 1 | `admin_market_feature_set` | `324a87023f441464ffd4d4ec48af1722` |
| 1 | `admin_markets` | `91f2944bcb9020143b936563d61dd547` |
| 1 | `admin_save_market_settings` | `1e635991a16b3f951f45cce1eb73befa` |
| 1 | `admin_set_market` | `9a2b6928ee28e182731257f24a1cfcd3` |
| 1 | `market_feature_on` | `abbc14c5dfdba5cac6f1fde73ed33375` |
| 1 | `market_feature_row` | `4ed1be2cf8f7a98395a51a6fdc598866` |
| 1 | `market_feature_write` | `c1d24a868e7d8b65cf1726fdbf23afcb` |
| 1 | `market_features_fill` | `cd6ea73029073e6e2f5b8b973742bd96` |
| 1 | `market_features_of` | `79813af2d8cc0d82ddf17fe38a646654` |
| 1 | `market_features_open` | `f2469d72c3682dece50e643f047fa4d6` |
| 1 | `market_features_stamp` | `bd39af881d6a7572eb2a89225fbb0f3b` |
| 1 | `promote_options` | `f7ec0960f87ec180b1ba92f66bad9514` |
| 1 | `set_listing_level` | `84dd20f63e2a4882bfd3631efd15c9a6` |
| 1 | `set_listing_reach` | `145c7b2bbff03ddf4d496510e74a0bbb` |
| 2 | `admin_reveal_listing_contact` | `3596d66ae30200aeca9e621b2191f422` |
| 2 | `listing_contact_refusals` | `d546e50f9460db20d64e2943833e17f3` |
| 2 | `listing_preferred_contact` | `adea34cbb24ea0e06a1a056332786e52` |
| 2 | `listing_questions` | `8ab613851cf94fe15e7e6ccbafa021ea` |
| 2 | `public_listing` | `cf57246073fa025c891e9bcf6db008cd` |
| 2 | `reveal_listing_contact` | `72e663a677296cb8244ca5b999447dc4` |
| 5 | `admin_case` | `ac30bd0c79a2bb8e5b0211f2cb0eb756` |
| 5 | `admin_case_assign` | `64d98fe73016ca670cd9e4a54a194424` |
| 5 | `admin_case_confirm_address` | `3c1111069f3c12a61e3b38269eb02fa9` |
| 5 | `admin_case_counts` | `4d39271fc60e7cc0d26706c53e192941` |
| 5 | `admin_case_note` | `b7a50085841cc9bb041cabc929cb2c94` |
| 5 | `admin_case_reply` | `73f18422422a573f4c9692e23523a0c7` |
| 5 | `admin_case_state` | `ef7c2054787bdecb1979a7624dae331d` |
| 5 | `admin_case_take` | `7bfd0b39a130cbb253aaede77b39c963` |
| 5 | `admin_cases` | `359d9b308101c3b292be2f34e557aa2d` |
| 5 | `admin_desk_staff` | `95e00f3a00de6bac1148dc6adc07bad6` |
| 5 | `case_address_confirm` | `8ed8d5b37e784bd48cba089a7d53abc2` |
| 5 | `case_contact_mailed` | `8e369d43b5675cf2811b6c8364c51d3f` |
| 5 | `case_contact_open` | `80c877f972acfed960c4024071f7999c` |
| 5 | `case_due` | `123064665be4f61b93e82f120dc66e06` |
| 5 | `case_letter_write` | `5f2b5f76e9dc8131b0e8152c1b0d517b` |
| 5 | `case_mail_claim` | `2c5a753501795603c44307d92bdd908d` |
| 5 | `case_mail_record` | `bfeeca32956d37d71340280bc1402935` |
| 5 | `case_move` | `15536d860ee738036ea5ad6cc42ac4b2` |
| 5 | `case_open` | `b045f1b3a6d514b5ced20d039453935c` |
| 5 | `case_reply` | `bd63699a1c64797fd685fb81aa2107cf` |
| 5 | `case_seen` | `b8350cc483066f239dac44af6082fedc` |
| 5 | `case_start` | `ebe639184e7172fb7be0e88bb8bd6b3a` |
| 5 | `case_text` | `6fbcfb78f15407c314670400edbfa035` |
| 5 | `cases_prune` | `9a27ddc883f31612560abd8b340e4864` |
| 5 | `door_refusal_status` | `f4faaa8157b490d32608dd2880f5c271` |
| 5 | `my_case` | `db695b936c8ffbc49f4161b40755cace` |
| 5 | `my_cases` | `8f5b6fe9045a169e197829d70552ff6c` |
| 5 | `staff_case_alert` | `06ce578a51cb1c462656174243c0885f` |
| 5 | `staff_case_born` | `e25fe3ef442cc024233715aa78f394e6` |
| 5 | `staff_case_owner_gone` | `349c7be81f70d3378fb612de045eb20a` |
| 5 | `staff_desk_resource` | `8f08a7feee6af66806acaeed2d3f6687` |
| 5 | `staff_holders` | `49b57594a4821f8e78714af681821209` |
| 6 | `admin_desk_answer_delete` | `cef015775d5e9ac8ea43145453fc8626` |
| 6 | `admin_desk_answer_set` | `f788b3bd1688d5ca05e44ef3eec8c308` |
| 6 | `admin_desk_answers` | `7c10793ac3867e2fc50a614d217c30aa` |
| 6 | `desk_assist_claim` | `fca0d64f292563da9ec8c99c2f175726` |
| 6 | `desk_assist_failed` | `6f6b69bea0540beb2c280b8141df5f0c` |
| 6 | `desk_assist_record` | `2bb6d00ac8155ad7092188e6d18c86dc` |
| 6 | `help_answers` | `9ca8417f10935dddc02fa079e90e5af1` |
| 7 | `join_code_hash` | `ed2f32e919d089a824ddfb745c8c9923` |
| 7 | `join_code_holder` | `80695d591840e50e0eabeb6eb0af9aa9` |
| 7 | `join_code_make` | `0cc1d24637bca097f9cb11ba32dee3a9` |
| 7 | `my_shops` | `e7a226392bdc0cb43a3d9db831e88a7b` |
| 7 | `notice_people` | `00c72342d5b40b310288d3ef15936466` |
| 7 | `second_factor_ready` | `11d56d6fb76b4902efb8fee0be5739f9` |
| 7 | `shop_activity` | `56d97e6539929371639a1d1102f32f58` |
| 7 | `shop_assign` | `d1e3b46c4e74e131c1f70e0937ea5eca` |
| 7 | `shop_gate` | `2b31502d91169597c3b41facf46d0188` |
| 7 | `shop_leave` | `887b06a558217e84e6c9bbbd90f5eb0e` |
| 7 | `shop_log` | `a5340208d3f3c731c1fee64fe1da6412` |
| 7 | `shop_member_add` | `c10702347859c2d73e074c7c649f7416` |
| 7 | `shop_member_preview` | `35ffe00a2cfca7f739c35451f4d169b8` |
| 7 | `shop_member_remove` | `c6368a279092d6965e1043ece458aa4b` |
| 7 | `shop_member_role_set` | `f09680c099426a1d78fb124fe6eb78ef` |
| 7 | `shop_members` | `98e6ee61fd5f793a6c1ac72d5b927c10` |
| 7 | `shop_open` | `e3d0efe93a06076ae2bec32ae2f94e01` |
| 7 | `shop_part` | `9bd64fc7ed3b5cc582e9cd10e9a84af7` |
| 7 | `shop_right` | `1214d77bd3ba86352f2f0acf8b89fea8` |
| 7 | `shop_state_set` | `4d2433393c8e5ce090ba8089b808ffda` |
| 8 | `acts_for` | `3cd4ebcf53403c9440b9b692aafbce99` |
| 8 | `conversation_archive` | `ab302f367908732dc19570fd0ad77150` |
| 8 | `conversation_assign` | `f6ad3c2c30a49cbe61435bcd303f001f` |
| 8 | `conversation_block` | `f01544d39e9cc34fa52c2550ac678812` |
| 8 | `conversation_end` | `99e5bb1712589073935babf4f2ded1bd` |
| 8 | `conversation_messages` | `019a99108dc470e32860f23861b2d163` |
| 8 | `conversation_seen` | `47f42ce0951e2b92d611821372c7c8e7` |
| 8 | `conversation_side` | `3ad8df5c136effb0fd9b2e79f5396a61` |
| 8 | `listing_question_answer` | `be6c9711dcfc9f04deaa9acd92c10d03` |
| 8 | `listing_question_ask` | `4d46d576fb42f29f7290a3948beab142` |
| 8 | `message_fallback` | `0f67f9c936edc449a275ff353e3089b2` |
| 8 | `message_gate_refuse` | `2652a6cb59d2e4233a0ff36ec439ab81` |
| 8 | `message_mail_returned` | `67bc31ae73f923f0b20afa1b07bd354b` |
| 8 | `message_notify_received` | `626158b81b1f7e62ac90f81e650d4868` |
| 8 | `message_remind_core` | `3f50a37d135be99af197d125931b4793` |
| 8 | `message_store` | `887c5e645fa30bcc3aeaefab1f6ba14f` |
| 8 | `my_conversations` | `fee214b46708bb5a8f51f0a261959997` |
| 8 | `my_listing_questions` | `8764532ddebff25ceae83f7eae5bf900` |
| 8 | `my_unseen` | `436f235f966d6dc368623ebed24f9911` |
| 8 | `notice_outbox_pace` | `b32e43b0bd8ae62b4aea6dca1381ebc1` |
| 8 | `reply_speed_core` | `d251e66730f772be6c34930c3e44b6b1` |
| 8 | `seller_shop` | `2bae2eadba6249e674187d24ba87e5ed` |
| 8 | `shop_conversations` | `b40885853d49a0d2c115e7d66c496170` |
| 8 | `shop_member_name` | `d948d427c8f16ce1d78904fc60943d5b` |
| 9 | `admin_conversation_end` | `2ff23812e9a17ffccc2e1e9e52e5d68c` |
| 9 | `admin_conversation_open` | `a1491e7b4504a3a21700cd55518f770d` |
| 9 | `admin_conversation_openings` | `458c9f57e7ff73d1450ff36b2790bb37` |
| 9 | `admin_conversation_unblock` | `2a1570b538e967c644aabe19524bd0c1` |
| 9 | `admin_conversations` | `e509e231267e8e5615f256c924a5fa29` |
| 9 | `admin_message_decision_reverse` | `8344322c8d3463cf6e18c8b05acb98f1` |
| 9 | `admin_message_decisions` | `cdb453dc6ed14dd931ef3d9cec169909` |
| 9 | `appeal_judged_kept` | `7ff7ca962488423e8c637a9582fc9da8` |
| 9 | `message_decision_undo` | `765092c0612f19e9f2d2e10ade49a86f` |
| 9 | `message_person_decide` | `afdd1072e5114e0cdb93838191456a9a` |
| 9 | `screening_apply` | `1f7c0441ac0dce25a7424da66e1ce9eb` |
| 9 | `screening_gate` | `7e302d8911a2c93d2a58430b4b9200ea` |
| 9 | `screening_item_refused` | `37b4ac413d7c1933223edf463f0ffa60` |
| 9 | `screening_person_verdict` | `b3f4f8eb9f9f161ba47c4348d94e6723` |
| 9 | `screening_severe_stop` | `3462252ca053568668660856a4244898` |
| 9 | `staff_reason` | `48559ef6d2d3cbd43b050ea4b58a7ceb` |
| 9 | `standing_restore` | `da281d5db971117a8dd1dcc5af154f97` |
| 10 | `admin_decide_appeal` | `2917f366bb5be0e967db320226644a58` |
| 10 | `admin_screening_exceptions` | `973b306065e3bb6cabcd49a76ce28f90` |
| 10 | `appeal_person_apply` | `f072fe68cb634183a1b07c01102923e7` |
| 10 | `notify_appeal_result` | `6be2ea67fe7adc88352d401ec489b365` |
| 10 | `screening_ask_check` | `05c58994560bcc8909d43c11b35b7d0a` |
| 11 | `age_check_on` | `af7987967239175967739455f4180e58` |
| 11 | `age_item` | `ecb4a17d43c90ad7ad1ce10187b039ce` |
| 11 | `age_word_wait` | `88ede45f4527db2a0d1830aed7420dca` |
| 11 | `age_words_done` | `6a7df7121ec5ac9457386be78577b18c` |
| 11 | `age_words_next` | `3c2bc6798db2dc8062697bde7019f2b9` |
| 11 | `conversation_report` | `bc9c08534df7a18cc6f4916f4b0a4298` |
| 11 | `listing_messaging` | `5202690ecf361800a16a38e3b86210ca` |
| 11 | `message_frozen` | `139edbdf4899d7c745ce4676b22a6f4a` |
| 11 | `message_gate` | `26bc4e5d1b19c1c33efa385b30937bb5` |
| 11 | `message_report_settle` | `417870288088d314ff42801edad45b8f` |
| 11 | `minor_appeal_claim` | `6b883b69ef16914e3f8f88865270ba14` |
| 11 | `minor_appeal_failed` | `0592fa32425d40ed00205d22d64225c7` |
| 11 | `minor_appeal_open` | `16bbde57efc8645e875bbca328f49bdd` |
| 11 | `minor_appeal_record` | `abcc31c78d1a652fa6795b4b3a9af11f` |
| 11 | `minor_appeal_to_person` | `6d6940fa77da38fd9a7abbb9a728f4d1` |
| 11 | `minor_case_check` | `30f80eca89ed100efd0a9bf5acb68db5` |
| 11 | `minor_case_close` | `ccf87e5de7fbfff798cdc26ea861f7c6` |
| 11 | `minor_case_open` | `84b66297b433e1fbf2ad6427049828eb` |
| 11 | `minor_check_claim` | `abe512cadd8dd65a62972c9305b49918` |
| 11 | `minor_check_failed` | `cc9494b8e963291f8712ac55e1161a12` |
| 11 | `minor_check_record` | `65ecca21adc53fe6a7fd4532cdd32660` |
| 11 | `minor_pause_end` | `fd664b42ebe21e112ad06419956c6463` |
| 11 | `minor_pause_write` | `1ebfa5f72d15e08d09d857147bf1035b` |
| 11 | `minor_paused` | `1f7d6a76ff1feb7f8ca0f6a7ee47a708` |
| 11 | `minor_quote_ok` | `6709442c21605f09b2121a32b7c7bfed` |
| 11 | `minor_state` | `624566c520f53d6e7005070d41556459` |
| 11 | `minor_to_person` | `e7505d607fc0d164567dc546f530534b` |
| 11 | `reporter_limit` | `34d436d40d935d2d7ea3de85024c0fd5` |
| 11 | `screening_posting_gate` | `2a90ca43cbcbe63fe15dac30003c8e95` |
| 11 | `standing_apply` | `facda17dd12138efd64023335b74e7b5` |
| 11 | `standing_case_close` | `30625852e5f9b035e3eb812b955cc6de` |
| 11 | `standing_state` | `0854d346b19853600a1ba9595344854f` |
| 12 | `account_status_set` | `7f7033bcc4e751ddaf4427a74ea531c6` |
| 12 | `admin_account_decisions` | `2f0dc332835cde9dc7557f7c8c9531a9` |
| 12 | `admin_age_phrase_set` | `644b8497171d2278fc8f87936011b16b` |
| 12 | `admin_age_phrases` | `5fb42ad944f333d00c4d3ab13395a450` |
| 12 | `admin_ai_decision_review` | `5cc57c5129870378d5a56fd7694d8ec3` |
| 12 | `admin_set_account_status` | `41e250a25f5eba93706bb47d3150cfb5` |
| 12 | `admin_standing_case` | `4d60bcdfbddfa5bb901b14e98c9c6fb6` |
| 12 | `admin_standing_cases` | `497c43659a788644ef1a8edbfd4e9ef6` |
| 12 | `admin_standing_decide` | `df571617f6047ae72f4dad916b34cab5` |
| 12 | `ai_review_resource` | `808489c5542e09b8b7f99303f7384a31` |
| 12 | `appeal_decision_undo` | `07616c846327bc41d841f39c43f8586e` |
| 12 | `minor_pause_resume` | `6653ed892693e54a9762ec2b29810603` |
| 12 | `question_person_hide` | `f9764a3565dec81f63f628131d641cea` |
| 12 | `report_confirm_code` | `9dba94ada66d0e6a94511053a5a472a2` |
| 12 | `standing_track_close` | `92f59da0fcf6baa03ba5081eee23c6ee` |

## STEP 1 — THE CENSUS

**consumers.** By the newest declaration at the base (comments blanked):
- `messaging_open`: `message_gate`, `listing_messaging`.
- `paid_levels`: `admin_save_market_settings`, `promote_options`, `set_listing_level`, `set_listing_reach` by name, and
  `admin_list_monetisation` by its whole-row read (`to_jsonb(m)` over `market_settings`), which a search by name misses:
  redeclared with the two keys kept.
- `contact_pref`: `admin_edit_listing_core`, `admin_listing_detail`, `admin_reveal_listing_contact`,
  `admin_screening_facts`, `copy_my_listing`, `edit_my_listing`, `listing_contact_refusals`, `my_last_listing_private`,
  `my_listing_private`, `public_listing_json`, `publish_listing`, `reveal_listing_contact`, `submit_listing`.
- `last_seen_seq`: `conversation_messages`, `conversation_seen`, `message_mail_returned`, `message_remind_core`,
  `message_store`, `my_conversations`, `my_unseen`.
- `staff_cases`: `conversation_report`, `message_report_settle`, `screening_apply`, `screening_claim`, `standing_apply`.
- a caller or a person compared with a conversation's seller: the 23 functions file 8 redeclares.

The callers of each changed door, each by the command its line shows:

- `rg -n "\blisting_question_ask\b" src e2e scripts`: 16 lines; the code files (lists, generated files and types left out): e2e/messages-seller-tools.spec.ts scripts/conformance/messages-store.test.ts scripts/conformance/pause-switches.test.ts scripts/conformance/pause-switches.ts 
- `rg -n "\blisting_questions\b" src e2e scripts`: 21 lines; the code files (lists, generated files and types left out): e2e/helpers/pool-reset-map.ts e2e/helpers/scratch-market-rows.ts e2e/messages-seller-tools.spec.ts scripts/conformance/pause-switches.test.ts 
- `rg -n "\bstanding_state\b" src e2e scripts`: 60 lines; the code files (lists, generated files and types left out): e2e/helpers/messages-scene.ts scripts/conformance/messages-ladder.ts scripts/conformance/messages-store.test.ts src/features/messages/message-fixture.ts src/features/messages/messages-service.ts src/routes/api/messages/send.test.ts src/server/messages/contact-hold.test.ts src/server/messages/contact-hold.ts 
- `rg -n "\blisting_messaging\b" src e2e scripts`: 21 lines; the code files (lists, generated files and types left out): e2e/messages-deny.spec.ts scripts/conformance/messages-codes.ts src/features/ad-page/ad-page-contact.test.tsx src/features/ad-page/contact-channels.test.tsx src/features/ad-page/listing-messaging.ts src/routes/l.$slug.tsx 
- `rg -n "\bmessage_gate\b" src e2e scripts`: 26 lines; the code files (lists, generated files and types left out): scripts/conformance/pause-switches.test.ts scripts/conformance/pause-switches.ts 
- `rg -n "\bmessage_store\b" src e2e scripts`: 58 lines; the code files (lists, generated files and types left out): scripts/conformance/messages-store.test.ts scripts/conformance/messages-store.ts scripts/conformance/pause-switches.test.ts scripts/conformance/pause-switches.ts scripts/conformance/wired.test.ts src/routes/api/messages/send-judge.test.ts src/routes/api/messages/send.test.ts src/routes/api/messages/send.ts src/server/jobs/screening-run.ts src/server/messages/auto-answer.ts src/server/messages/contact-hold.ts src/server/messages/judge.ts src/server/messages/rules.ts src/server/messages/send.ts 
- `rg -n "\bconversation_messages\b" src e2e scripts`: 23 lines; the code files (lists, generated files and types left out): e2e/messages-deny.spec.ts e2e/messages-judge.spec.ts e2e/messages-safety.spec.ts e2e/messages-seller-tools.spec.ts scripts/conformance/messages-doors.ts scripts/conformance/messages-store.test.ts src/features/messages/message-fixture.ts src/features/messages/message-refusals.ts src/features/messages/messages-service.test.ts src/features/messages/messages-service.ts 
- `rg -n "\bconversation_seen\b" src e2e scripts`: 26 lines; the code files (lists, generated files and types left out): e2e/messages-deny.spec.ts e2e/messages-seller-tools.spec.ts scripts/conformance/messages-store.test.ts src/features/messages/message-refusals.ts src/features/messages/messages-service.test.ts src/features/messages/messages-service.ts src/features/messages/use-conversation-poll.test.tsx src/features/messages/use-conversation-poll.ts 
- `rg -n "\bconversation_archive\b" src e2e scripts`: 19 lines; the code files (lists, generated files and types left out): e2e/messages-deny.spec.ts src/features/messages/messages-service.test.ts src/features/messages/messages-service.ts src/features/messages/safety-refusals.ts 
- `rg -n "\bconversation_end\b" src e2e scripts`: 13 lines; the code files (lists, generated files and types left out): e2e/messages-safety.spec.ts src/features/messages/messages-service.test.ts src/features/messages/messages-service.ts src/features/messages/safety-refusals.ts 
- `rg -n "\bconversation_block\b" src e2e scripts`: 18 lines; the code files (lists, generated files and types left out): e2e/messages-safety.spec.ts scripts/conformance/messages-store.test.ts src/features/messages/messages-service.test.ts src/features/messages/messages-service.ts src/features/messages/safety-refusals.ts 
- `rg -n "\bconversation_report\b" src e2e scripts`: 26 lines; the code files (lists, generated files and types left out): e2e/messages-safety.spec.ts scripts/conformance/messages-doors.ts scripts/conformance/messages-store.test.ts scripts/conformance/wired.test.ts src/features/messages/messages-service.test.ts src/features/messages/messages-service.ts src/features/messages/safety-refusals.ts src/lib/message-limits.ts src/server/messages/report-review.ts 
- `rg -n "\bmy_unseen\b" src e2e scripts`: 26 lines; the code files (lists, generated files and types left out): e2e/helpers/notice-panel-paths.ts e2e/messages-deny.spec.ts e2e/notice-control.spec.ts scripts/conformance/messages-store.test.ts src/features/notices/notice-refusals.ts src/features/notices/notices-service.test.ts src/features/notices/notices-service.ts 
- `rg -n "\bmy_conversations\b" src e2e scripts`: 19 lines; the code files (lists, generated files and types left out): e2e/messages-deny.spec.ts e2e/messages-judge.spec.ts scripts/conformance/messages-codes.ts scripts/conformance/messages-store.test.ts src/features/messages/message-fixture.ts src/features/messages/message-refusals.ts src/features/messages/messages-service.test.ts src/features/messages/messages-service.ts 
- `rg -n "\blisting_question_answer\b" src e2e scripts`: 13 lines; the code files (lists, generated files and types left out): e2e/messages-seller-tools.spec.ts scripts/conformance/pause-switches.test.ts scripts/conformance/pause-switches.ts 
- `rg -n "\bmy_listing_questions\b" src e2e scripts`: 12 lines; the code files (lists, generated files and types left out): e2e/messages-seller-tools.spec.ts scripts/conformance/messages-codes.ts scripts/conformance/messages-doors.ts scripts/conformance/messages-store.test.ts 
- `rg -n "\bpromote_options\b" src e2e scripts`: 34 lines; the code files (lists, generated files and types left out): e2e/my-listings-levels.spec.ts e2e/my-listings-promote.spec.ts src/features/my-listings/promote-service.test.ts src/features/my-listings/promote-service.ts src/features/my-listings/promote-sheet.test.tsx src/features/my-listings/promote-sheet.tsx 
- `rg -n "\bset_listing_level\b" src e2e scripts`: 39 lines; the code files (lists, generated files and types left out): e2e/legal-certify.spec.ts e2e/my-listings-levels.spec.ts scripts/conformance/listing-designation.ts src/features/my-listings/my-listing.ts src/features/my-listings/promote-service.test.ts src/features/my-listings/promote-service.ts src/features/my-listings/promote-sheet.test.tsx src/features/my-listings/promote-sheet.tsx 
- `rg -n "\bset_listing_reach\b" src e2e scripts`: 29 lines; the code files (lists, generated files and types left out): e2e/legal-certify.spec.ts e2e/my-listings-levels.spec.ts scripts/conformance/listing-designation.test.ts scripts/conformance/listing-designation.ts src/features/my-listings/promote-service.test.ts src/features/my-listings/promote-service.ts src/features/my-listings/promote-sheet.test.tsx src/features/my-listings/promote-sheet.tsx src/lib/door-codes.ts 
- `rg -n "\badmin_save_market_settings\b" src e2e scripts`: 17 lines; the code files (lists, generated files and types left out): e2e/admin-monetisation.spec.ts src/features/admin-monetisation/monetisation-page.tsx src/features/admin-monetisation/monetisation-refusals.ts src/features/admin-monetisation/monetisation-service.test.ts src/features/admin-monetisation/monetisation-service.ts 
- `rg -n "\badmin_set_market\b" src e2e scripts`: 21 lines; the code files (lists, generated files and types left out): scripts/conformance/markets.test.ts scripts/conformance/markets.ts scripts/conformance/wired.test.ts scripts/route-budgets.mjs src/features/admin-countries/countries-page.tsx src/features/admin-countries/countries-service.ts src/features/admin-countries/country-market-part.tsx src/features/admin-countries/country-refusals.ts 
- `rg -n "\badmin_markets\b" src e2e scripts`: 22 lines; the code files (lists, generated files and types left out): scripts/conformance/markets.test.ts scripts/conformance/markets.ts scripts/conformance/wired.test.ts scripts/route-budgets.mjs src/features/admin-countries/countries-page.tsx src/features/admin-countries/countries-service.ts src/features/admin-countries/country-editor.tsx src/features/admin-countries/market-readiness.ts src/features/admin-countries/use-countries.ts src/features/admin-overview/locations-overview.tsx 
- `rg -n "\badmin_list_monetisation\b" src e2e scripts`: 35 lines; the code files (lists, generated files and types left out): e2e/admin-monetisation.spec.ts scripts/conformance/listing-levels.test.ts scripts/conformance/listing-levels.ts scripts/conformance/package-price.test.ts scripts/conformance/package-price.ts src/features/admin-monetisation/monetisation-order.ts src/features/admin-monetisation/monetisation-page-states.test.tsx src/features/admin-monetisation/monetisation-page.test.tsx src/features/admin-monetisation/monetisation-page.tsx src/features/admin-monetisation/monetisation-rows.ts src/features/admin-monetisation/monetisation-service.test.ts src/features/admin-monetisation/monetisation-service.ts src/features/admin/section-gate.test.tsx src/features/admin/sections.ts 
- `rg -n "\breveal_listing_contact\b" src e2e scripts`: 41 lines; the code files (lists, generated files and types left out): e2e/ad-page-doors.spec.ts e2e/legal-certify.spec.ts e2e/messages-safety.spec.ts e2e/my-listings-doors.spec.ts scripts/conformance/door-answers.test.ts scripts/conformance/messages-codes.ts scripts/conformance/messages-store.test.ts scripts/conformance/pause-switches.test.ts scripts/conformance/pause-switches.ts src/features/ad-page/ad-page-refusals.ts src/features/ad-page/contact.ts src/server/messages/contact-hold.ts src/server/supabase/user-client.ts 
- `rg -n "\badmin_reveal_listing_contact\b" src e2e scripts`: 16 lines; the code files (lists, generated files and types left out): e2e/admin-screening.spec.ts src/features/admin-screening/screening-page.tsx src/features/admin-screening/use-screening.test.ts src/features/admin-screening/use-screening.ts 
- `rg -n "\bpublic_listing\b" src e2e scripts`: 35 lines; the code files (lists, generated files and types left out): e2e/ad-page-doors.spec.ts e2e/ad-translation-counts.spec.ts e2e/legal-certify.spec.ts src/features/ad-page/public-listing.ts src/server/ad-page.test.ts src/server/ad-page.ts src/server/ad-photo.ts src/server/media/links.ts src/server/messages/starter.test.ts src/server/messages/starter.ts 
- `rg -n "\bappeal_to_person\b" src e2e scripts`: 31 lines; the code files (lists, generated files and types left out): e2e/helpers/screening-paths.ts e2e/screening-pipeline.spec.ts src/features/my-listings/appeal-box.test.tsx src/features/my-listings/appeal-box.tsx src/features/my-listings/listing-result.ts 
- `rg -n "\bscreening_ask_check\b" src e2e scripts`: 4 lines; the code files (lists, generated files and types left out): scripts/conformance/messages-store.ts src/features/my-listings/listing-result.ts 
- `rg -n "\badmin_decide_appeal\b" src e2e scripts`: 50 lines; the code files (lists, generated files and types left out): e2e/admin-services.spec.ts e2e/notifications-core.spec.ts e2e/screening-judge.spec.ts e2e/screening-pipeline.spec.ts scripts/conformance/messages-store.test.ts src/features/admin-notices/matrix-answer.fixture.ts src/features/admin-safety/exceptions-decisions.test.tsx src/features/admin-safety/exceptions-page-states.test.tsx src/features/admin-safety/exceptions-page.tsx src/features/admin-safety/exceptions-table.test.tsx src/features/admin-safety/safety-service.test.ts src/features/admin-safety/safety-service.ts 
- `rg -n "\badmin_set_account_status\b" src e2e scripts`: 21 lines; the code files (lists, generated files and types left out): e2e/admin-users.spec.ts e2e/mfa-stepup.spec.ts src/features/admin/users/access-refusals.ts src/features/admin/users/admin-users-service.ts src/features/admin/users/user-detail.tsx src/features/auth/deactivated.ts 
- `rg -n "\bscreening_apply\b" src e2e scripts`: 78 lines; the code files (lists, generated files and types left out): e2e/helpers/ad-translation.ts e2e/helpers/screening-judge.ts e2e/helpers/screening-moves.ts e2e/helpers/screening-reads.ts scripts/conformance/messages-store.test.ts scripts/conformance/messages-store.ts scripts/conformance/screening-worker.test.ts src/server/jobs/screening-run.test.ts src/server/jobs/screening-run.ts src/server/messages/judge.ts src/server/messages/report-review.ts src/server/messages/send.ts src/server/screening/doors.ts src/server/screening/worker-types.ts src/test/pool-reset-map.test.ts 
- `rg -n "\bscreening_claim\b" src e2e scripts`: 29 lines; the code files (lists, generated files and types left out): e2e/helpers/screening-judge.ts e2e/helpers/screening-moves.ts e2e/helpers/screening-reads.ts scripts/conformance/messages-store.test.ts scripts/conformance/messages-store.ts scripts/conformance/screening-worker.test.ts src/server/jobs/screening-run.test.ts src/server/jobs/screening-run.ts src/server/messages/report-review.ts src/server/screening/doors.ts src/server/screening/worker-types.ts

**definition.** Applied as the brief words it; `scripts/doors/manifest.txt` holds 357 lines (308 at the base).

**tests.** The changed doors' deny specs: `e2e/messages-deny.spec.ts`, `e2e/messages-safety.spec.ts`,
`e2e/messages-seller-tools.spec.ts`, `e2e/messages-judge.spec.ts`, `e2e/ad-page-doors.spec.ts`,
`e2e/my-listings-doors.spec.ts`. After this task they read the same answers for a seller with no shop, except: the two
question doors take the ad's public id, and `listing_messaging` answers `closed: 'blocked'` for every closed cause.

**lists.** The table under "The lists" below, each with its test in the laws' run.

**old-file-readers.** Of the two dropped columns, all under `e2e/` and `scripts/`, none under `src/`. They move in the
second half, after the types patch, and are LEFT:
- `scripts/feed-bench-market.ts` 141 and 149–153; `scripts/feed-bench.test.ts` 340–344
- `e2e/helpers/messages-scene.ts` 104–105; `e2e/messages-judge.spec.ts` 106–107; `e2e/messages-deny.spec.ts` 108–109
- `e2e/admin-monetisation.spec.ts` 212–235, 1247–1299, 1382–1451
- `e2e/my-listings-levels.spec.ts` 226–231 and 432–433; `e2e/my-listings-promote.spec.ts` 204–209

So once staging holds file 1, those browser tests are red on staging until STEP 4's push. Read and not affected:
`src/server/messages/starter.ts:100`, `e2e/helpers/countries.ts:111`, `e2e/feed-bench-path.spec.ts:59,79`,
`e2e/helpers/reach-rows.ts:66`, `e2e/post-wizard-place.spec.ts:1163`, `e2e/legal-certify.spec.ts:318` (each reads or
writes another column).
Answers that grow only gain keys. For the two doors whose argument type changes, the one caller outside lists and
guards is `e2e/messages-seller-tools.spec.ts`.

**second-readers.** CENSUS-ITEM second-readers: not applicable — no export moves between modules.

**chunk-graph.** The contact body's schema is STEP 5's; nothing under `src/lib/schemas/` changes at this stop.

**environments.** No new secret.

**mechanisms.** The door shell, `message_gate` and `message_store`, `standing_apply`, `notify_emit`, `screening_apply`
and `transition_listing_core` in the migrations; `aiCall` (`src/server/ai/gateway.ts`), `defineRoute`
(`src/server/route.ts`), the mail sender (`src/server/mail/resend.ts`), the minute job
(`src/server/jobs/message-minute.ts`).

**callee-codes.** `scripts/doors/check-doors.ts` walks every callee's refusals to its door's manifest line; it passes.
New codes: 404 `caseNotFound`, `codeUnknown`, `memberNotFound`, `messageNotFound`, `phraseNotFound`, `shopNotFound`;
409 `addressUnconfirmed`, `caseClosed`, `caseTaken`, `notReady`, `ownerStays`, `severeStays`, `shopExists`; 400
`evidenceRequired`, `membersFull`, `reasonRequired`, `reasonUnavailable`, `reportingPaused`, `shopClosed`,
`shopSuspended`, `twoStepRequired`. The refusals a chain names and a door cannot reach stand in
`check-doors-allowlist.txt`, each with its reason.

**cell-meaning.** `staff_moderation` rations a staff member's acts about one person's words, case or standing;
`staff_config` a staff member's changes to a market, an approved answer or a phrase; `case_open`, `case_reply`,
`message_report`, `appeal` and `conversation_mark` a member's own acts; `shop_change` an owner's or manager's changes to a
shop; `shop_member_try` the tries of a join code, so a guess is rationed apart from a change. A country cell names the
country of the row acted on: the case's person, the conversation's ad, the message's ad, or the market itself.

**first-download.** CENSUS-ITEM first-download: not applicable as the brief says it, with one correction: the notice
words and `reader-failure.ts` are files a page downloads, and they grow by this stop's keys and codes. No build was
measured at this stop; the second half's gate measures every page.

**premises.**
1. True, with `admin_list_monetisation` added (above). `market_settings` has a row with no country, the default every
   market falls back to; `paid_ads` is filled per market from the resolved row, never from the raw column.
2. `admin_set_market` writes a market's status in one place; `admin_markets` asks `countries:view`, global.
3. The writers and copiers are named above. The ad's public document is held in no cache: `public_listing`'s callers are
   `src/server/ad-page.ts:40`, `src/server/ad-photo.ts:28`, `src/server/messages/starter.ts:75`.
4. The class `staff-reader` never asks the second sign-in, so `admin_conversation_open` is of the class `staff`, which
   also lets it write its log row.
5. A definer function reads another person's verified factor with no new grant (`second_factor_ready`, service only).
6. The severe freeze's readers are `message_frozen` and `screening_posting_gate`. The account's status had one writer,
   `admin_set_account_status`, which knows `active` and `deactivated` alone, so `suspend` is `deactivated`; a core under it
   (`account_status_set`) is now what both doors call.
7. Confirmed: `screening_ask_check`, `appeal_to_person` and `admin_decide_appeal` read the ad only; all three now read a
   message's and a question's appeal.
8. `src/server/mail/resend.ts` takes any address; no change of the sender is needed.
9. No file records a CI job's measured time; the reporter gains one in STEP 6.
10. `scripts/audit-gate.sh`'s own "did NOT run" lines are true. The checks' reason is not true on a machine that reaches
    the service: `scripts/ci/turn-checks-allowlist.txt:10` says the advisory service "is not reachable from the
    sandbox". STEP 6 repairs that line.
11. Wrong: question 1 above.
12. True: no task in `src/server/ai/tasks.ts` gives an under-18 verdict.

**whole-app-calls.** The send route: unchanged at this stop. The minute job gains its claims in STEP 5; until then no
code calls them, and they stand in `messages-callers-allowlist.txt` until 2027-03-31. The failure crawl: affected by
`help_answers` once a page reads it (LX2), not before.

**findings.** Under "Findings" below.

**gate-reach.** No spec moves at this stop: no role holds a new permission and no real feature is switched.

**seeded-gates.** As the brief: `messages` and `shops` are `not_ready` in every market, `paid_ads` as its old column
said, `desk_assistant` and `age_check` off, `auto_decide.minor` 0.

**user-cases.** CENSUS-ITEM user-cases: not applicable — no screen changes.

**permission-owner.** Each door's resource and action as contract 6 names them (manifest); each new table has its line
in `scripts/doors/permission-register.txt`.

**queued.** Nothing of INC-1701, 1702, 1703, 1687 or 1722 was touched.

## The lists

| list | lines at a346ae6dc → now |
|---|---|
| `scripts/doors/manifest.txt` | 308 → 357 |
| `scripts/public-surface-allowlist.txt` | 330 → 379 |
| `scripts/doors/permission-register.txt` | 278 → 359 |
| `scripts/doors/check-doors-allowlist.txt` | 155 → 250 |
| `scripts/acceptance-doors-allowlist.txt` | 159 → 186 |
| `scripts/conformance/door-rows-allowlist.txt` | 12 → 23 |
| `scripts/conformance/market-columns.txt` | 45 → 58 |
| `scripts/conformance/screening-hooks.txt` | 70 → 83 |
| `scripts/conformance/refusal-classes.txt` | 179 → 187 |
| `scripts/conformance/messages-callers-allowlist.txt` | 1 → 11 (one closed: `conversation_unblock_staff` has its caller; eleven until 2027-03-31) |
| `scripts/conformance/messages-codes-allowlist.txt` | 0 → 4 (until 2027-02-28) |
| `scripts/conformance/perm-vocabulary-allowlist.txt` | 0 → 9 (until 2027-02-28) |
| `scripts/conformance/provider-errors-allowlist.txt` | 52 → 51 (`notReady` is a code of the door shell now) |
| `scripts/notices/events.txt`, `audit-actions.txt` | 16 → 25, 13 → 14 |

The brief says "No allowlist". That is kept for the new guards of its CONFORMANCE GUARD block. The lines above are of
older guards, which refuse a door or a function with no caller until its caller lands; most of them end with STEP 5 or
with LX2.

## Strings: the notices' words

The 27 keys of `notice-words-x2.tsv` (sha256 a33315f170d0b62686beb3be1d5f288800b0866219f12fdeb9ac94eec63e2c11, equal
before the copy) were copied by script into `en-member.ts` and `am-member.ts`. None is my own wording.

## The seeded phrases (contract 11), each Amharic row with its English

These are data rows I wrote from the forms the brief describes, not copied words. **Each Amharic row needs a reader's
yes before the market's switch goes to 1.** They act on nobody by themselves: a phrase only opens a check, and the
feature ships off.

| kind | phrase | English |
|---|---|---|
| age | `{n} ዓመቴ ነው` · `{n} አመቴ ነው` | I am {n} years old |
| age | `ዕድሜዬ {n} ነው` · `እድሜዬ {n} ነው` | my age is {n} |
| age | `{n} ዓመት ልጅ ነኝ` · `{n} አመት ልጅ ነኝ` | I am a {n}-year-old child |
| age | `{n} ዓመት ሆነኝ` · `{n} አመት ሆነኝ` | I have turned {n} |
| school | `{n}ኛ ክፍል ነኝ` | I am in grade {n} |
| school | `{n}ኛ ክፍል ተማሪ ነኝ` | I am a grade {n} student |
| school | `{n}ኛ ክፍል እማራለሁ` | I study in grade {n} |

English rows, age: i am {n}; i'm {n}; im {n}; i am only {n}; i'm only {n}; my age is {n}; i just turned {n}. School: i am
/ i'm / im in grade {n}; i am / i'm in {n}th grade; i am / i'm a grade {n} student; i am / i'm in high school.

## Departures and decisions (DECIDE-AND-NAME)

**The whole set**
- Contract 11 is three files (10, 11, 12), by concern.
- A door whose resource is its row's (a case's desk, a decision's kind) needed a form in the manifest:
  `legal_requests+privacy_requests+support:work`. `scripts/doors/manifest.ts`, `judge.ts`, `door-types.ts`,
  `permission-register.ts` and `scripts/conformance/door-permissions.ts` read it, and DOORS-28 holds the two functions a
  door may take its resource from to the migrations' own rows.
- CF-MSG-14 landed now, because CF-MSG-3 refused the staff doors with no class of their own. The other new guards are
  STEP 5's.
- A person's decision has two named writers of the ladder beside `standing_apply` (`standing_restore`,
  `standing_track_close`), service only; the guard names both.
- Rule 30 asks for an EXPLAIN in a list's proof; the EXPLAIN-text guard (floor 20261219010000) refuses one. Each list has
  its index, named in its file; no plan was measured.
- Dials not fixed by the brief and their starting values: `shop_members_max` 10, `join_code_minutes` 15, `case_due_days`
  2 for contact and help, 7 for place and legal, 14 for privacy, `standing_person_days` 2, `case_reopen_days` 14,
  `case_retention_days` 365, `contact_confirm_hours` 48, `standing_min_age` 18 (13 to 25), `minor_unfounded_reason` 3,
  `minor_unfounded_report` 5, `minor_unfounded_window_days` 90, `minor_report_pause_days` 30. Where the brief fixes a
  value, that value stands.

**Cases (files 5, 6)**
- `case_seen` was added: the brief's `unread` needs a mark to count from.
- One confirmation mail per address while its link lives; the link confirms all of that address's cases.
- The first to reply takes an unowned case. Another person's case is handed over by assign, never taken (`caseTaken`).
- A signed-out case has no country, so it stands with staff who hold the desk in every country.
- `admin_case` answers the typed address. The assistant never reads a case whose address is unconfirmed, never moves a
  case to `place`, and never answers a case that gained a letter while it read.
- Case letters are outside the `messages` pause: they are written to staff, not to another member.
- Nothing in the contract opens a `legal` case; the desk, its permissions and its doors exist.
- The staff events' e-mail is switched by the one staff switch.

**Shops and who is behind a party (files 7, 8)**
- The table names are `shop_people` and `shop_activity_rows`; `my_shops` also answers `can_open`.
- A member may not act while the owner is deactivated, frozen, or closed for good. A closed or suspended shop refuses
  both sides. Turning `shops` off in a market does not close its open shops.
- A block or an answer made for a shop is the seller's; an answer's strike is its writer's. A member the buyer blocked as
  a person cannot write for the shop, another member can.
- A hidden public answer is its writer's to write again, and another member's once its writer may answer no more.
- An assignee who may answer no more counts as nobody. New questions are told to the shop's people. The writer of a struck
  reply gets only their own notice. `shop_conversations` shows archived rows under `all` alone.

**The reading door, the appeals and the reviews (files 9, 10, 12)**
- A person's decision goes through `screening_apply`, as a judge's does.
- `admin_conversation_end` ends both sides. The opening's log row keeps the conversation's number after the conversation
  is gone.
- No staff member decides about themselves: not their own message, a block they stand in, their own case, or a decision
  about them.
- "A severe one stays" means a severe strike, a person's hold, or a hold that names a severe code (`message_frozen`'s own
  test). A judge's doubt that names no rule can be reversed.
- A kept appeal that reaches a person by itself is due after `standing_person_days` and tells the staff by
  `staff.standing_case`. A doubt on appeal opens no second level by itself.
- Disagreeing with the AI's answer to an appeal undoes it whole: a kept one is granted at the second level (the item
  shows, the strike ends), a granted one is refused again and its strike put back. For an ad it goes by the state law, so
  the reviewer also needs `listings:review` (to refuse) or `screening:decide` (to show), else `permissionDenied`.
- A question already answered cannot be hidden again by this road (`nothingChanged`): an answer never stands on a hidden
  question.
- What a person has settled since is refused with `personDecided`, for a message, a limit, a pause and an appeal. One
  review for each decision.
- An appeal's answer is undone only while the ad or the question still has the words the appeal was about
  (`nothingChanged` after an edit or an answer), as `admin_decide_appeal` already asks. The ad permission above is asked in
  the appeal's own country.
- A report of a message that a person of the staff has already delivered goes to a person at once; no judge reads it again
  (DEC-601 before DEC-682). `conversation_report` decides it, `screening_claim` is untouched.
- A strike that an appeal had ended stands again when a person refuses the same words later, by a review or a report
  (`standing_restore`).

**The under-18 rule (files 11, 12)**
- One check per person and text, wherever they wrote it; other reports of the same words close with it, and open again
  when a person finds a clear wrong.
- `listing_messaging` answers `closed: 'blocked'` for every closed cause (paused, a closed shop, messages off), so no cause
  can be told from another.
- An answer that comes after its lease, or with the feature switched off meanwhile, decides nothing: a person does.
- A quote's edge may not cut a word, in any script; a number may follow a joined letter.
- A ban is a limit on a strike that never ends (`for_good`), lifted only by a person's overturn of that strike, never by
  an AI's.
- Suspend writes the account's status through one writer, with the shop; given back, the shop is closed and its owner opens
  it.
- The AI's answer of pause about someone already paused makes no pause of its own; disagreed with, its case goes to a
  person and the pause that stands is not touched.
- Every road that writes a check, a pause, its appeal or its case holds the person's row first. The minute job skips a
  person someone is deciding about, and reads them again the next minute.
- A pause put back asks the quote check again (`minor_pause_resume`): the third function CF-AGE-1 must name.
- The reporter hears once. `admin_screening_exceptions` shows no word of a message.

## Tests that existed at the base and were edited

Each for a list or a count this task grows; no assertion was loosened, no wait or retry added:
- `scripts/conformance/scheduled-jobs.test.ts`: the job `cases-prune` (20 → 21 jobs, 14 → 15 through `job_run`).
- `scripts/conformance/messages-store.test.ts`: the new readers' names, CF-MSG-14 with its planted bypasses, the two named
  writers with theirs.
- `scripts/conformance/e2e-ai-keys.test.ts`, `src/server/ai/meter.test.ts`, `e2e/admin-services.spec.ts`: twelve AI features
  → fourteen.
- `src/features/notices/notice-words.test.ts`, `notice-words.census.test.ts`, `staff-notice-list-states.test.tsx`: the nine
  events; a waiting case's sentence has no link until the desks have pages.
- `scripts/doors/check-doors.test.ts`: DOORS-28 added; nothing older changed.

## Findings

- `notices.event.appeal.overturned` says "Your appeal was accepted. Your ad is live." It is now also told for a message, a
  question and a pause, where it is wrong. Words are needed.
- The appeal notice's new states `person`, `granted` and `kept`, and a strike put back, show the general words.
- `src/features/posting/validate.ts`: `checkContactPref` refuses the key `preferred`. It is a screen's file, for LX2, before
  the preferred-contact step.
- `src/server/messages/contact-hold.ts:71` reads the other side by "not me". Shop members now have party rows, so STEP 5
  reads it by role before any shop opens.
- K2, siblings left: none of the doors file 8 names compares a caller with a conversation's seller on its own any more;
  CF-MSG-15 will hold it in STEP 5.

## For the second half (STEP 5), found while the files were written

- The contact route tells `case_contact_mailed(case, sent)` how its one mail went, with false when it failed.
- The word check is one pure function: a number never touches another digit, a Latin edge never touches a Latin letter, and
  an Ethiopic prefix may stand before a word.
- `src/server/messages/report-review.ts` may leave a report about a child out: `message_report_settle` answers `pending` for it.
- CF-AGE-1 names three writers of a live pause: `minor_pause_write`, `minor_pause_end`, `minor_pause_resume`.
- `age_checks` stands EXEMPT in the pool map; a browser test that opens a check asks whether it should be RESET.

## The self-review (rule 80), what stands

- MAJOR 1: the words of `notices.event.appeal.overturned` are wrong for a message, a question and a pause (Findings).
- MAJOR 2: `src/server/messages/contact-hold.ts` reads the other side by "not me"; it must read by role before a shop opens
  (STEP 5; no market has shops on).
- MAJOR 3: the feature guides under `docs/features/` are not written yet; they come with the second half.
- MAJOR 4: contract 16 is not done (question 1).
- MINOR: the permissions, the AI features and three refusals have no words of their own (question 2); files above 25 KB;
  `checkContactPref` refuses `preferred`; allowance lines that wait for STEP 5 or LX2; no plan measured for the new lists;
  the lock orders not run with two sessions at once.

## Limits

- Nothing was applied anywhere but the throwaway local stack of `db:proof`.
- The twelve files were written by a generator in `/tmp/ethio-scratch/cursor-stage3-x2/build/`, which reads each redeclared
  body from its newest migration and inserts the named change; the folder is the operator's to remove.
- The SQL was read by separate read-only reviews before the repairs, and the repaired parts once more; the last reading's
  ten findings are repaired, and that last repair was read by me alone. The lock orders are held by reading and by MGR-17,
  not by a run of two sessions at once.
- What the AI's prompts will answer is not proven here: STEP 5.

## Records (unnumbered; the final report repeats them)

- changelog — Stage 3 x2: the staff desks and cases, the staff reading door, the desk assistant, shops with members, a
  market's features, the preferred contact (the database's half; the server and the guards follow the stop).
- INC — the nightly's parity smoke is red by wrangler's crash (INC-1459), not by a missing readiness wait.
- INC — an appeal's "Your ad is live." is told for messages, questions and pauses.
