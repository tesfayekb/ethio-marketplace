MIGRATION — cursor-stage3-x1 part 2: the five migrations (notices, the ladder, block/end/report, seller tools, the question kind)
DONE: STEP 1 (the census, below), STEP 2 (the five files, the lists of contract 9), STEP 3 (this report)
LEFT: STEPS 4 to 8 (the types patch; `src/server/messages/report-review.ts`; the guards CF-MSG-7, CF-MSG-8, CF-MSG-9 with their planted bypasses; MQS-1 to MQS-3 and MSJ-1 to MSJ-3 as browser tests; the gate, the review, the report)
CI: # CI Status (auto-generated — do not edit by hand)

- Commit: `e0c44b777b0a2701c0666b50201506b57e922f24` (short `e0c44b7`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-19T12:44:49Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/50487577762
FILES:
docs/governance/briefs/cursor-stage3-x1.md
e2e/helpers/notice-panel-paths.ts
e2e/helpers/pool-reset-map.ts
e2e/messages-judge.spec.ts
roadmap.md
scripts/acceptance-doors-allowlist.txt
scripts/conformance/door-rows-allowlist.txt
scripts/conformance/door-words-allowlist.txt
scripts/conformance/market-columns.txt
scripts/conformance/messages-store.test.ts
scripts/conformance/messages-store.ts
scripts/conformance/notice-events-allowlist.txt
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/conformance/refusal-classes.txt
scripts/conformance/screening-hooks.txt
scripts/conformance/shared-value-tables.txt
scripts/doors/check-doors-allowlist.txt
scripts/doors/manifest.txt
scripts/doors/permission-register.txt
scripts/notices/events.txt
scripts/public-surface-allowlist.txt
src/features/ad-page/ad-page-refusals.ts
src/features/notices/notice-words.census.test.ts
src/features/notices/notice-words.test.ts
src/features/notices/notice-words.ts
src/i18n/locales/am-member.ts
src/i18n/locales/en-member.ts
src/lib/door-codes.generated.ts
src/lib/notice-events.ts
supabase/migrations/20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql
supabase/migrations/20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql
supabase/migrations/20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql
supabase/migrations/20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql
supabase/migrations/20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql

Review: READY · 0 BLOCKER · 5 MAJOR · 5 MINOR · on b5ef346 · tree 62abf893543a6aac8b0d00f31c715a0d1132c30e

Base dev e0c44b777; `origin/dev` read at e0c44b777 when this report was written (no movement). The local
backend proof's evidence (ci-evidence `local-backend-proof.md`) names commit 8ede104b9, older than the base;
it is non-gating and was read, not relied on.

## Apply order and pairing lines

The files chain: file 1 checks task b2's mark 20261219020300, each later file the mark before it. Apply in
this order, one at a time, each followed by its mark's read-back:

apply 3c1f7a52 → expect mark 20261219170000
apply a8d24e91 → expect mark 20261219170100
apply 6e0b9c47 → expect mark 20261219170200
apply d47f1a08 → expect mark 20261219170300
apply 1b95e3c6 → expect mark 20261219170400

The pull request's preflight job reports "STAGING BEHIND" until ethio-staging holds 20261219170400 —
expected (STOP REDS).

## The files

### File 1 — notices (contract 8)

- `supabase/migrations/20261219160000_3c1f7a52-8e0b-4d6a-9f21-7b5e0c4d9a13.sql`, 41754 bytes
- sha256 `868b3db74dcfebda393610784daf6b72a0eafc3240b842ccd74e0af6ec671de8`
- mark 20261219170000 (pre-check: 20261219020300)
- objects: events `messages.received_buying`, `messages.received_selling`, `messages.report_closed`,
  `ads.saved_gone`, `questions.to_answer`, `questions.published`, `standing.strike`, `standing.limit`
  (rows, channels); the event `messages.received` removed with its notices, outbox rows and channels;
  dials `message_mail_pace_minutes` 30 (5–240), `message_remind_days` 7 (1–30); table `message_mail_pace`
  (closed, four deny policies); trigger function and trigger `notice_outbox_pace`; `message_mail_returned`;
  `message_notify_received` (redeclared: the split event); `message_remind_core`, `message_remind_run`;
  `saved_gone_notify` with its trigger; index `messages_delivered_at_idx`
- proofs: (a) the catalog; (b) the split, the seller told with the ad's id and the buyer told
  `messages.received_buying` with none; (c) the pace, the first e-mail waits, after the return the next
  waits again; (d) the reminder after 7 days and an hour; (e) a saved ad sold tells the saver

### File 2 — the ladder (contracts 1 and 2)

- `supabase/migrations/20261219160100_a8d24e91-5c37-4b0f-8e6a-2f19d7c3b584.sql`, 88448 bytes
- sha256 `d5506b2a10108f57534d8bb390d3ee6df469fc44078135ddb59956dede1247c9`
- mark 20261219170100 (pre-check: 20261219170000)
- objects: dials `standing_window_days` 90 (30–180), `standing_limit_days_2` 7 (1–14),
  `standing_limit_days_3` 30 (7–30), `standing_clean_days` 180 (90–365); tables `standing_strikes`,
  `standing_limits`, `staff_cases` (each closed, four deny policies, their indexes); `standing_state`,
  `standing_apply`, `my_standing` (door), `standing_appeal_overturned` with its trigger; redeclared:
  `message_gate`, `message_fallback`, `screening_posting_gate`, `reveal_listing_contact`, `screening_apply`
- proofs: (a) the catalog; (b) the ladder, a strike 100 days ago then now (step 1 again); (c) the gate
  under the limit, with its end; (d) Show contact refused while the buyer carries strikes, and the other
  direction; (e) an overturn ends the 30-day limit and the end falls back to the 7-day one; a severe code
  freezes with no limit; (f) a posting limit after two posting strikes

### File 3 — block, end, report (contract 4)

- `supabase/migrations/20261219160200_6e0b9c47-1d28-4a95-b3f7-c85a2e61d0f9.sql`, 65679 bytes
- sha256 `19a3b3ef72ba0f63c781e4cbef82ee98d180f5c68e622ac8b11af0010b96cf03`
- mark 20261219170200 (pre-check: 20261219170100)
- objects: rate dial `message_report` 10 per 86400 s; table `conversation_blocks` (closed, four deny
  policies, its indexes); `conversation_parties.ended_at`; redeclared `message_gate` (DROP and CREATE with
  `p_conversation`), `message_store`, `conversation_messages`; doors `conversation_block`,
  `conversation_end`, `conversation_report`; service `message_report_settle`; staff door
  `conversation_unblock_staff`
- proofs: (a) the catalog; (b) the refused reports first, nothing of them left; (c) settling; (d) the
  seller blocks the buyer, both refused, the blocked one still reads; (e) staff lift the block; (f) the
  buyer ends the conversation

### File 4 — seller tools (contract 6)

- `supabase/migrations/20261219160300_d47f1a08-93e2-4c6b-a05d-1b8e7f24c9d3.sql`, 76334 bytes
- sha256 `37757adeab2e8867920835d0004a2dcfd547a3adfb853b38b43316e9399d552c`
- mark 20261219170300 (pre-check: 20261219170200)
- objects: dials `reply_speed_days` 30 (7–90), `reply_speed_min` 3 (1–20), `saved_replies_max` 20 (1–50),
  `away_max_days` 60 (1–365); rate dial `seller_tools` 30 per 3600 s; tables `seller_tools`,
  `saved_replies` (closed, four deny policies); redeclared `message_store` (DROP of the five-argument
  form, CREATE with `p_kind DEFAULT 'person'`), `conversation_messages` (`seen_seq`); doors
  `seller_away_set`, `saved_reply_set`, `saved_reply_delete`; reader `my_seller_tools`; public reader
  `seller_reply_speed`; service `message_starter_answer`, `seller_texts_to_judge`, `seller_text_verdict`,
  `reply_speed_core`, `reply_speed_run`
- proofs: (a) the catalog; (b) Away set, its text waits for the judge so the first message gets no reply,
  then one reply per conversation; (c) saved replies to the limit; (d) a starter's answer; (e) Seen while
  the seller wrote only automatic messages; (f) reply speed over three buyers answered after 10, 20 and
  30 minutes

### File 5 — the question kind (contracts 7 and 10)

- `supabase/migrations/20261219160400_1b95e3c6-7a04-4f8d-9c12-e3d6a80b5f47.sql`, 146128 bytes
- sha256 `3869596c09ae895622492250041e25396876dd5daa8a606dd62d5b4af9bccfab`
- mark 20261219170400 (pre-check: 20261219170300)
- objects: kind `question` (born not built, built on the line before the mark); table
  `listing_questions` (closed, four deny policies, three indexes); `question_verdict_outcome`;
  `message_gate_refuse`; redeclared kind-switched functions `screening_item_country`,
  `screening_material`, `screening_enqueue`, `screening_gate`, `screening_person_verdict`,
  `screening_claim`, `screening_apply`; redeclared `screening_verdicts_final` (contract 10's branch);
  `screening_verdicts_gone` with the statement triggers `messages_verdicts_gone` and
  `listing_questions_verdicts_gone`; doors `listing_question_ask`, `listing_question_answer`; public
  reader `listing_questions`
- proofs: (a) the catalog; (b) the kind not built, the door's enqueue refuses and the shell takes the
  question back; (c) ask, refused while paused; (d) a waiting question cannot be answered, nor by anyone
  but the seller; (e) the question passes, the seller is told, the answer passes, the pair is public;
  (f) a private answer stays unpublished and the asker gets no published notice; a held question is
  hidden and its seller is not told (the proof's hold carries no code, so no strike is proven here); (g) two pairs of one time
  page in the one order; (h) a delivered message, judged, then reported, is read again by the second
  judge; (i) the remover: a live item's verdict stays final, a deleted message's and question's go

### Guard lines (`bash scripts/check-migrations.sh`, this tree)

```
Born-closed guard OK (floor 20261007143529).
Definer guard OK.
Self-marking guard OK (floor 20260817054246).
Public-surface guard OK (floor 20261003215043).
Real-row proof guard OK (floor 20261007000000).
Spanning-literal guard OK (floor 20261109000000).
Raw-md5 guard OK (floor 20261205090000).
Random-text guard OK (floor 20261115000000).
Mark guard OK (floor 20261219010000).
EXPLAIN-text guard OK (floor 20261219010000).
Migration guard OK.
```

pre-stop scan: 8 of 8, 3c1f7a52 a8d24e91 6e0b9c47 d47f1a08 1b95e3c6

`bun run db:proof --fresh`, last line:

```
db:proof PASS (production-shaped) — applied 701/701, the turn's 5 file(s) applied after the reference rows were planted, acceptance check OK (163 write doors), CLI 2.120.0, cold, 126 s
```

`bunx vitest run scripts --maxWorkers=2` on this tree, last lines:

```
 Test Files  208 passed (208)
      Tests  1249 passed | 1 skipped (1250)
   Start at  11:27:40
   Duration  251.45s (transform 2.93s, setup 40.98s, import 56.47s, tests 324.54s, environment 65.27s)
```

`bun run typecheck` and `bun run lint` green on the last code commit's tree; `bun scripts/doors/check-doors.ts`:
`check-doors static OK: 302 manifest lines reconcile with the migrations' catalogue`.

## The md5 of every new or redeclared body, `md5(replace(prosrc, chr(13), ''))`

Each value is also compared with the live body by its file's post-check, which db:proof ran.

| File | Function | md5 |
|---|---|---|
| 1 | notice_outbox_pace | fd4d83cdf2a941747a94f965a2728a2e |
| 1 | message_mail_returned | 56d9fe72abd94f67faac9437845e1f2b |
| 1 | message_notify_received | 125d8e389ad2c84b08e46efaddaeeff8 |
| 1 | message_remind_core | a3046741c50543a1791444e8ae19b445 |
| 1 | message_remind_run | daf1cdfef2df68de55c8f119f0cd5544 |
| 1 | saved_gone_notify | 58565906522c564c869a04f568e2fa4e |
| 2 | standing_state | 07b74362f2149dc42b699869847ccd11 |
| 2 | standing_apply | 588cb7208559d9a2a2edb642275c8bee |
| 2 | my_standing | 83088cfa17d8643b8e7d03254b62c97e |
| 2 | standing_appeal_overturned | f7b96ed595e28f2a51fd330ac0068aa9 |
| 2 | message_gate | 9e331797c9cce640fb7a88ba8eedf995 |
| 2 | message_fallback | c6b6d001cdd553f2c9b0aa0e7efcfc45 |
| 2 | screening_posting_gate | c441f8b0e218064e1598d5de1e55e372 |
| 2 | reveal_listing_contact | 81a4981ddf3e24b3fe1db83408edb8eb |
| 2 | screening_apply | 68a03fc081460df5b4a6ccd70959e49a |
| 3 | message_gate | 65048e9fce894750070f9509c2260556 |
| 3 | message_store | 4cbe9beff7a0ecb0b72391525d7bb866 |
| 3 | conversation_messages | 77bbd9b6de4d99015deb3093143308cc |
| 3 | conversation_block | c2b2faf0d1df4ff29e7b07520d43c83c |
| 3 | conversation_end | 6c2bf051c6da85aa3c875a6e35539dcf |
| 3 | conversation_report | 62ea4f4af255867bf87f95fb4d27d664 |
| 3 | message_report_settle | 862bb28185218f47ba94b7f50e98bd5d |
| 3 | conversation_unblock_staff | 64c2a71dc1087323afabc64d67d5be92 |
| 4 | message_store | 5fb02e623a94d6becc2c931029f17cf6 |
| 4 | conversation_messages | 7805bacf53f70ee1b6bc2aa99876f2bc |
| 4 | seller_away_set | 54a964b5cd3bc8a3cd861d5add1ee9d4 |
| 4 | saved_reply_set | 6920ffcf69d7c100d620b048b29b813f |
| 4 | saved_reply_delete | 91dc2ce68ef3bf70e6cf24067eab29d3 |
| 4 | my_seller_tools | 3f541e523b00b5676ccffeed1f8ebb6e |
| 4 | seller_reply_speed | c9afc560cee1cbae2f452282fc727650 |
| 4 | message_starter_answer | 31cb8fc7b24cae6d764524aa39b0d37a |
| 4 | seller_texts_to_judge | a0f244da746d3458219b81df450649f7 |
| 4 | seller_text_verdict | 0f52fdef0dfc45a2facdf01b434a66b9 |
| 4 | reply_speed_core | e1a012528ea8859f5a7c5825e50826eb |
| 4 | reply_speed_run | f2b4782cd309369cd09e7325e4dc6b47 |
| 5 | question_verdict_outcome | 619ff7625317ac64bd0bfdf8a5f1cc01 |
| 5 | message_gate_refuse | 51a56f13f5c67803a9df464c62e53234 |
| 5 | screening_item_country | 97e3e5b61d9debaf667dd16c96c3dd97 |
| 5 | screening_material | 978c3be177e8faa41b9b07486d48dd71 |
| 5 | screening_enqueue | 7c89cefe2f861411d4d3086ced152031 |
| 5 | screening_gate | 00360c9ee3248b29abbe6f44cba4b614 |
| 5 | screening_person_verdict | 9d45b9801f699938153ba7182b159b98 |
| 5 | screening_claim | 59ed7d9a52d6fbad44e551a434c942a1 |
| 5 | screening_apply | 64a16a48fa0c74cefc3c1ea3c08d0a51 |
| 5 | screening_verdicts_final | 9bf2c53b7eb8a02cd79851788339eeac |
| 5 | screening_verdicts_gone | 944709ebca720dc21ffef752c8981305 |
| 5 | listing_question_ask | d2df44d5c741b682d8b20a45c47d9874 |
| 5 | listing_question_answer | 877c286b6f05212c3162d35ae6877849 |
| 5 | listing_questions | 7d128d9678499c6f0711c0853753ee4e |

A function redeclared in two files (`message_gate`, `message_store`, `conversation_messages`,
`screening_apply`) is live at the later file's value once every file is applied.

## STEP 1 — the census

- consumers: the readers of `standing_state` on every function's last declaration are `message_gate`
  (a messaging limit answers `messagingLimited` with the end as its detail; a freeze answers `frozen`),
  `message_store` (through the gate), `message_fallback` (a strike puts the person on the HELD list),
  `reveal_listing_contact` (a strike on either side refuses `contactHeld`), `screening_posting_gate` (a
  posting limit refuses `postingHeld`), `my_standing` (the person's own reader). `src/server/messages/rules.ts`
  (contact details hidden while a strike lasts) is a STEP 5 change and is not yet a reader. The
  kind-switched functions with their `question` branch: `screening_item_country`, `screening_material`,
  `screening_enqueue`, `screening_gate`, `screening_person_verdict`, `screening_claim`, `screening_apply`,
  and `screening_verdicts_final` (contract 10); `notice_facts_ok` reads the `question` fact.
- definition: on every function's last declaration, the one function that inserts into, updates or deletes
  from `standing_strikes` or `standing_limits` is `standing_apply` (CF-MSG-7, which judges it, lands at STEP 8).
- tests: `rg -n "screening_kinds|message_gate|messages.received|'question'" src e2e scripts` names
  `scripts/conformance/messages-store.ts` and `.test.ts` (CF-MSG-1 to 6 read the kinds and the gate; CF-MSG-5's
  writer list now reads message_fallback, message_store and screening_apply), `scripts/conformance/pause-switches.ts`
  and `.test.ts` (the messages switch now governs the store and the two question doors; CF-PAUSE-11 judges
  the door form on a planted write and a planted code), `e2e/messages-judge.spec.ts` (MSJ-5 now reads
  `messages.received_selling` for the seller and both split events for the sender),
  `e2e/helpers/notice-panel-paths.ts`, `src/lib/notice-events.ts`, `src/features/notices/notice-words.ts` and
  its census test (the split events), `src/integrations/supabase/types.ts` (platform-generated; the types
  patch is STEP 4), and the allowlists that name the doors.
- lists: `scripts/doors/manifest.txt` (check-doors static; 302 lines reconcile), `scripts/public-surface-allowlist.txt`
  (the public-surface guard and `routes`' census), `scripts/doors/check-doors-allowlist.txt` (grant-without-caller
  until the screens, 2027-01-31), `scripts/acceptance-doors-allowlist.txt` (`check-acceptance-doors.ts`),
  `scripts/conformance/refusal-classes.txt` (CFRR-10), `scripts/doors/permission-register.txt` (the permission
  register census), `scripts/conformance/market-columns.txt` (the market-columns census),
  `scripts/conformance/screening-hooks.txt` (CF-SHK-1), `scripts/conformance/shared-value-tables.txt`
  (CF-LANES-4), `e2e/helpers/pool-reset-map.ts` (the pool-reset census), `scripts/notices/events.txt` and
  `src/lib/notice-events.ts` (CF-NTC-4), `scripts/conformance/notice-events-allowlist.txt`,
  `scripts/conformance/door-rows-allowlist.txt`, `scripts/conformance/door-words-allowlist.txt` (DW-4),
  `src/features/ad-page/ad-page-refusals.ts` (the reveal door's refusal list), `src/lib/door-codes.generated.ts`
  (generated by `scripts/doors/door-types.ts`). Every file's header carries `-- e2e-areas: messages`. The
  residue reaper's map: not applicable — no file under `e2e/` or `scripts/` maps messaging dials.
- old-file-readers: every reader of `messages.received` moved to the split events in this task: the
  functions of file 1 (`message_notify_received`, `message_remind_core`, `message_mail_returned`,
  `notice_outbox_pace`), `scripts/notices/events.txt`, `src/lib/notice-events.ts`,
  `src/features/notices/notice-words.ts` and its census test, `e2e/helpers/notice-panel-paths.ts`, and
  `e2e/messages-judge.spec.ts` MSJ-5. Task b2's files keep their text (append-only).
- second-readers: not applicable — no export moves.
- chunk-graph: not measured at this stop — no build was run. Before the stop, `src/lib/notice-events.ts`
  grows only by the new event names, and the 24 words sit in the member layer (`en-member.ts`,
  `am-member.ts`). The build's chunk record is read at STEP 6's gate on the final tree.
- environments: none new.
- mechanisms: `message_gate` (who may write; the question doors reach it through `message_gate_refuse`), the
  pipeline's kind-switched functions, `screening_apply` (every verdict, with `standing_apply` on a hide),
  `notify_emit` (every notice), `door_context` and `door_refuse` (every new door), task a2's outbox (the pace
  trigger sits before its insert), `rate_gate` through the doors' dials. The worker and the gateway's
  deadline are unchanged until `report-review.ts` (STEP 5).
- first-download: not measured at this stop (no build). Measured at STEP 6's gate, chunk by chunk.
- premises:
  - (1) `screening_policy`'s classes: a `severe` code freezes posting and messaging (no ladder step); a
    `rule` code gives a strike; a `fixable` refusal gives none. `message_verdict_outcome` and the new
    `question_verdict_outcome` give the code the strike carries.
  - (2) `appeal_listing`, `appeal_to_person` and `admin_decide_appeal` take only an ad (CF-MSG-6 names
    `appeal_check`, `ask_check` and `listing_entry` as ad-only). A strike from an ad is ended by an overturned
    appeal through `standing_appeal_overturned`. No door appeals a strike on a message or a question: QUESTION 1.
  - (3) no case table existed (the Stage 2 staff list is the `staff.item_failed` notice). File 2 adds
    `staff_cases` (`strikes` and `report` kinds), the smallest table the ladder's fourth step and the
    report need.
  - (4) `src/server/jobs/screening-run.ts` claims through `screening_claim` with no kind filter, so message
    jobs are claimed and fall to the stale and tries path and the staff alarm like ad jobs. No sweep is
    added (contract 5).
  - (5) `messages.received` held notice rows, their outbox rows and two channels (task b2's first file).
    File 1 deletes them with the event: unsent notices of the old event are dropped at the apply.
  - (6) after file 2, `screening_posting_gate` reads `standing_state(p_seller)`: a freeze refuses
    `postingHeld`, and a posting limit refuses `postingHeld` with the limit's end as its detail.
  - (7) task a2's sender reads `notice_outbox`; a delayed e-mail is an outbox row whose send time the new
    `notice_outbox_pace` trigger moves; the once-per-return rule is `message_mail_pace`'s
    `mailed_at`/`returned_at`, with `message_mail_returned` as its writer.
  - (8) the screening specs drive a judge through `e2e/helpers/screening-judge.ts` (claim and apply as the
    admin client, with a planted verdict); the browser tests of STEP 7 use it.
- callee-codes: `screening_enqueue` refuses `badValue` (kind, item, appeal); the question doors pass it
  through their shell. `screening_claim`, `screening_record` and `screening_apply` are service-only and no
  new door calls them. `notify_emit` is called inside `screening_apply` and file 1's functions; its refusal
  rolls the caller back. `message_gate` answers `badValue`, `accountDeactivated`, `frozen`,
  `acceptanceRequired`, `noPublicName`, `listingNotAvailable`, `conversationEnded`, `blocked`,
  `messagingClosed`, `paused` and `messagingLimited:<end>`: `message_store` returns it, and the question
  doors raise it through `message_gate_refuse` (one literal code each, the end as the detail).
  `reveal_listing_contact` gains `contactHeld`.
- whole-app-calls: affected — check-doors (static here, and live on the smoke lane), the public-surface
  guard, the door-code generator. Not affected — the route censuses (no route added),
  `e2e/helpers/screening-reads.ts` (its service functions keep their closed grants).
- findings: (i) the Away and saved texts are judged through their own service pair rather than as a
  pipeline kind (QUESTION 3); (ii) the answer's material carries the answer without its question, so
  the judge reads the answer out of context (MINOR); (iii) the event split drops unsent
  `messages.received` notices at the apply (premise (5)).
- gate-reach: `message_gate` (the codes above) for the store and the question doors; the posting gate
  (`postingHeld`) for ads; the doors' dials: `message_send` (store, question doors), `message_report`
  (report), `seller_tools` (Away, saved replies), each refusing `rateLimited`.
- seeded-gates: `standing_window_days` 90, `standing_limit_days_2` 7, `standing_limit_days_3` 30,
  `standing_clean_days` 180, `message_mail_pace_minutes` 30, `message_remind_days` 7,
  `reply_speed_days` 30, `reply_speed_min` 3, `saved_replies_max` 20, `away_max_days` 60, rate dials
  `message_report` 10/day and `seller_tools` 30/hour. Each is read by its file's proof; the browser
  tests that read them are STEP 7's.
- user-cases: every refusal in the manifest lines of the new doors (above) and the held states (a
  pending question, a hidden question or answer, a private answer, an Away reply waiting for the judge,
  a messaging limit until its end, a freeze). They map to MQS-1 to MQS-3 and MSJ-1 to MSJ-3 at STEP 7;
  the screens are LX1's.
- permission-owner: no staff screen reads the cases or reports in this task (bundle 2).
  `conversation_unblock_staff` is the door bundle 2's desk calls.
- queued: the Stage 3 plan's phases 2 and 3 (bundle 2's desks and shops; LX1's screens); task b2's
  findings on the message branch are taken up by files 2 and 5 (the ladder's hook in `message_gate` and
  `message_fallback`, and contract 10).

## QUESTIONS

1. No door appeals a strike given for a message or a question (premise (2)). The smallest change is to let
   `appeal_check` and `appeal_listing`'s path accept the `message` and `question` kinds and end the strike
   through `standing_appeal_overturned`, in a later file. May that be STEP 5's file, or bundle 2's?
2. A private answer has no reader: the asker cannot read the seller's private answer (contract 7 names only
   the public reader). Should `listing_questions` gain an asker's reader (`my_questions`), or the private
   answer reach the asker as a message in a conversation?
3. The Away text and the saved texts are judged through `seller_texts_to_judge` and `seller_text_verdict`,
   not as pipeline kinds (K1: a second path to a verdict). Should they become kinds of the one pipeline?
4. CF-MSG-8 asks for a sentence key for every messaging code, but the brief allows only the 24 keys. The new
   gate codes (`blocked`, `conversationEnded`, `frozen`, `messagingClosed`, `messagingLimited`,
   `noPublicName`, `savedReplyLimit`, `contactHeld`) have no sentence. Are their sentences LX1's, with
   CF-MSG-8's allowlist naming them until then?
5. `message_gate` answers `messagingLimited:<end>`. The store returns it as `code`, which
   `src/server/messages/send.ts`'s `CODE_SHAPE` (`^[A-Za-z]{1,40}$`) does not accept until STEP 5 changes it. Once the files are
   applied, a limited person's send fails with a server error instead of the limit, until STEP 5 lands. Is
   that window acceptable, or should the store return `messagingLimited` and the end in its own key?

## Departures

- File sizes 41–146 KB exceed rule 30's ~25 KB split rule (MAJOR, as in task b2): each file is one concern
  with its proofs, and file 5's size is mostly the post-checks of the two largest redeclared bodies
  (`screening_claim`, `screening_apply`).
- The kind is built on the line before the mark, not the last line: the mark convention takes the last
  line (MINOR).
- An automatic message (an Away reply) spends the seller's `message_send` dial, and the question doors
  spend `message_send` too: no new dial (MINOR).
- A question's verdict gives one strike per question item, to the asker for a held question and to the
  seller for a held answer (MINOR).
- A published pair shows only while the ad is active or reduced (MINOR).
- The question doors are classed `own-path` in `scripts/conformance/screening-hooks.txt` with DEC-672: the
  census's `hook` class presumes ad content.
- A report's re-read goes to the second judge at stage `second` (screening_record overwrites
  `forced_second` at the rules pass).
- The browser check (rule 00 step 7) is not run for MSJ-5: the E2E values are set, but ethio-staging does
  not hold these migrations before the apply, so MSJ-5 would read the old event there. CI's temporary
  backend, built from every migration, is its proof.
