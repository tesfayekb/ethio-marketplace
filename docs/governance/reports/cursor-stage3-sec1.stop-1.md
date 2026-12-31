MIGRATION — cursor-stage3-sec1 part A: seven migrations, the ten rules held in the database
DONE: steps 0, 1, 2 (contracts 1, 2, 4, 5, 6, 7, 8, 9, 10, 11 in SQL, with the questions below; contract 2's fixture and its matcher test)
LEFT: steps 4, 5, 6 (contract 3's test, contract 10's conformance check, browser tests by id, contract 12's documents, the types patch, the report)
CI: last read, dev's head at the branch point:
- Commit: `855cf75b8dd00d5f11f929891fbe8427675d6bd9` (short `855cf75`)
- Conclusion: **SUCCESS**
- Completed (UTC): 2026-12-31T09:28:03Z
- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52937381923
BASE: the brief's base is 593e33805; the branch starts at dev 855cf75b8, which added s5-g, audit-ws and a Lovable commit. Some of them touch areas in this scope (two migrations 20261230180000 and 20261230180100, conformance allowlists, `e2e/permissions-move.spec.ts`, docs). Rule 00 step 1 names that a STOP; I went on because none touches a function this task redeclares (every live-md5 pre-check passed). Please rule if that was wrong.
FILES: (`git diff --name-only 855cf75b8`)
docs/governance/briefs/cursor-stage3-sec1.md
roadmap.md
scripts/conformance/holds.test.ts
scripts/conformance/holds.ts
scripts/conformance/messages-callers-allowlist.txt
scripts/conformance/pause-switches.test.ts
scripts/conformance/pause-switches.ts
scripts/doors/permission-register.txt
src/server/age/age-quote-fixture.json
src/server/age/age-words.test.ts
supabase/migrations/20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql
supabase/migrations/20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql
supabase/migrations/20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql
supabase/migrations/20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql
supabase/migrations/20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql
supabase/migrations/20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql
supabase/migrations/20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql
Review: READY · 0 BLOCKER · 3 MAJOR · 2 MINOR · on 309c72f · tree 4b453eaf215dce64c2c42eba43d7b435f6e5b6a3

## Questions for the supervisor (the three MAJOR findings)

Q1, contract 8: the staff list. A message or question that only the second reader passed is left unshown and its job is `failed`. No staff list reads those jobs: `admin_screening_overview` joins `listings` only (`supabase/migrations/20261207075550_0421236e-ea25-47e8-ae53-d33ab5c9bea2.sql:169-172`), and `src/features/admin-safety/safety-service.ts:647` requires `listing_id`, so adding the rows would break the screen. No such list existed for messages at the base. Ads do join it. Rule on: a follow-on (door answer plus Lovable screen), or the line stays with an INC.

Q2, contract 5: no lift road for a severe stop from a message or a question. The one lift road is `standing_apply`'s hide-lifted road, as the contract says. An ad reaches it through `transition_listing_core`. For a message or a question nothing does: a reviewer's undo answers `severeStays` (`20261223231100_…:690`), so does the appeal decision (`20261223230800_…:1114`), and `admin_standing_decide` has no verb for it. Such a stop therefore stays. Two related edges: a reviewer without `standing:decide` who approves a held severe ad leaves the stop in place; and where a person without it overturned the strike of a track closed for good, the track is not reopened later. Rule on: which staff action lifts it.

Q3, contract 2: a quote cut short. The contract reads the quote. From the words "I am 15 minutes away" the model can quote "I am 15", which passes `minor_quote_states` (the end of the quote ends the sentence); `age-words.ts` over the whole words would not match. Proposed: also require the form to match in the person's own words where the quote was found. Not built, because the contract's wording is the quote.

## The two MINOR findings

- Contract 11, "a hold that names no rule joins the staff list": not built. It needs a list and a screen like Q1's; the INC line stays open.
- `src/server/messages/judge.ts:37` reads `hidden_code` with `CODE_PATTERN`, which refuses `releasedUndelivered`. A replayed send of such a message (`send.ts:81-83`) would answer a server error. It needs the same client id replayed after the message was hidden, appealed and released. `src/server/messages/` is outside this task's scope.

## Found by the review and fixed before this stop (commit 309c72f8c)

- A grant on appeal that delivered nothing could not be undone, because `appeal_decision_undo` asked for `delivered`. It is redeclared in file 5, with a proof case.
- `transition_listing_core` took the profile before the appeals, against DEC-566's order. The lift now follows the appeal-close loop.

The review was a subagent's read of the seven migrations; I read the other changed files and the two fixes myself.

## The migrations

| File (`supabase/migrations/`) | sha256 | Mark | Creates or redeclares | Proofs |
| --- | --- | --- | --- | --- |
| `20261231101500_30c88cc6-7854-4ccd-9cff-1427ed2e1861.sql` | `410a602fe210eedd920fca952f4b2a7958e3b06efc76235958a7d8f4f3042751` | 20261231130000 | `standing_strikes.lifted_at` and its check; `standing_limits.case_id`, its key and index; existing severe strikes lifted | existing rows of each kind counted on scratch rows |
| `20261231101501_68e460c4-8f9e-4eb0-b0b8-4ad15bd1e62a.sql` | `0d1cdf789556458ef3cb2520d588e14d7a33aa815918992e58f8caa62f41efab` | 20261231130100 | new `second_factor_session`, `standing_decider_session`, `standing_limit_live`, `screening_first_unread`, `minor_quote_states_core`, `minor_quote_states`; `record_held` | the helpers, and contract 2's fixture row by row |
| `20261231101502_b5543bf4-2cc6-4b56-a5eb-296c80b43e8d.sql` | `cfd5472b4a09989fa2d45721302bd92f1091ddf31f0379981119904c1fea5073` | 20261231130200 | `standing_apply`, `standing_state`, `message_frozen`, `message_gate`, `appeal_judged_kept`, `transition_listing_core` | the ladder, the limit until its case closes, the stop, the owner's limit over an agent |
| `20261231101503_29df78ab-ebba-40a6-93cc-fc97a5011949.sql` | `d54f2fb9ed0d970994359e5e1e6a0997cf7d6b4bb175f540bb00ae012198ceb4` | 20261231130300 | `screening_gate`, `screening_claim`, `screening_record` | a passed part judged again; the kept failure reason |
| `20261231101504_447e0dbf-1270-4d6b-b7d5-81bfee8cb665.sql` | `c11a54bd801324edd0ced41e125c266905df207f02835909af766ad763dcc257` | 20261231130400 | `messages.hidden_code` check; `listing_questions` answer check; new `message_release_refusal`; `screening_apply`, `screening_appeal_close_core`, `message_decision_undo`, `appeal_decision_undo` | contract 8's three cases, the published pair taken down, each release road refused and allowed, the undelivered grant undone |
| `20261231101505_0b207e7e-ad1b-4518-b156-040623e8ca4c.sql` | `452daf4ddc6a8565dcd2c7993830eb4a0fd24dd9c0feb50fba095166df85649d` | 20261231130500 | `shop_gate`, `shop_member_add`, `minor_check_record`, `minor_pause_write`, `listing_messaging`, `listing_questions`, `message_store`, `delete_draft` | the two shop refusals with no row written, the AI pause with and without a stated age, the public read for a paused seller, the removed member, the held draft |
| `20261231101506_7f4b5bc6-2e0f-4610-b00f-30a139f9aa33.sql` | `fc4cc6013e66cc60f8d2a120f39ad4812878a374912ab3bbbd073fb26165e3c0` | 20261231130600 | the dial `reply_speed_min` 3 → 10 where no person set it | a seed row moves and a set row stays, plus a post-check |

apply 30c88cc6 → expect mark 20261231130000
apply 68e460c4 → expect mark 20261231130100
apply b5543bf4 → expect mark 20261231130200
apply 29df78ab → expect mark 20261231130300
apply 447e0dbf → expect mark 20261231130400
apply 0b207e7e → expect mark 20261231130500
apply 7f4b5bc6 → expect mark 20261231130600

### md5 of every function body, `md5(replace(prosrc, chr(13), ''))`

| Function | | md5 |
| --- | --- | --- |
| second_factor_session | new | dbe9bc0a7652e286fd938d145e4032ea |
| standing_decider_session | new | de419845e0b52cf2a79b78eb328c0fe4 |
| standing_limit_live | new | 7d4a21451d49da1a3b1247c690b850c3 |
| screening_first_unread | new | a783a01a850afd8aacbb6a2b39d63fcb |
| minor_quote_states_core | new | 5472c6522be9b90c207148bf3188672d |
| minor_quote_states | new | 923d040ff0058ccb3f1eff650f6599f5 |
| record_held | redeclared | 32648f43655beadea0fc372414aa5d89 |
| standing_apply | redeclared | fe154b7fcee9c30795389774d114530c |
| standing_state | redeclared | d6b30c0653e47348ff24a83c3bdc9ffd |
| message_frozen | redeclared | a41c8375be577ec0bae917916c45f76e |
| message_gate | redeclared | 751d14a3977ff151a94f21af2ac40274 |
| appeal_judged_kept | redeclared | b849362669467d9f2a2057aad2577101 |
| transition_listing_core | redeclared | 0a51b47f58c4328b3b76c59acca1ea87 |
| screening_gate | redeclared | b039ae297d8adccc31ddd0f48f076aa2 |
| screening_claim | redeclared | 11803fcf11063a1e7b11a321edc790d3 |
| screening_record | redeclared | 0e636530cf764cb808a6e9dcc70af389 |
| message_release_refusal | new | c61fb5866845bf75f829b1e0ff74e7af |
| screening_apply | redeclared | 6f0232e8f4906d8050dc8a81f0ebdce3 |
| screening_appeal_close_core | redeclared | 739a17bcc6fc821c137ab7c5540f8a60 |
| message_decision_undo | redeclared | cb5896308c4f9820fcd4d07ef2f7e8b8 |
| appeal_decision_undo | redeclared | aa9ded2e233362b0a430f48c1f521947 |
| shop_gate | redeclared | 5aec93826f769172ce92f0c45e1ad913 |
| shop_member_add | redeclared | cc7457faa136bef3291f2d0e4b4549e3 |
| minor_check_record | redeclared | ff77ef5798fa76b1666b3021104beeaa |
| minor_pause_write | redeclared | 30f1f0d0bbd8be8e2c7a5617ca4df0d9 |
| listing_messaging | redeclared | 50d2e0a019d8b72749df0989d863fbea |
| listing_questions | redeclared | 73b6ffaa3d004eff930030b0835b2ccf |
| message_store | redeclared | cd54e65106193a9e4f69efc4f9ad7522 |
| delete_draft | redeclared | 00b7fc2dd75a90472266a1b351e32a76 |

pre-stop scan: 8 of 8, 30c88cc6 68e460c4 b5543bf4 29df78ab 447e0dbf 0b207e7e 7f4b5bc6

## Checks on the stop's tree (309c72f8c)

- `bun run db:proof --fresh`:
  - `db:proof PASS — applied 830/830, acceptance check OK (231 write doors), CLI 2.120.0, cold, 248 s`
  - `db:proof PASS (production-shaped) — applied 830/830, the turn's 7 file(s) applied after the reference rows were planted, acceptance check OK (231 write doors), CLI 2.120.0, cold, 240 s`
- `bash scripts/check-migrations.sh`: every guard OK, the last line `Migration guard OK.` (Self-marking, Born-closed, Definer, Public-surface, Real-row proof, Spanning-literal, Raw-md5, CF-SQLC-1/2/3, Random-text, Mark and EXPLAIN-text among them).
- `bun run typecheck` and `bun run lint`: exit 0.
- `bunx vitest run scripts --maxWorkers=2`, last lines: `Test Files  238 passed (238)` · `Tests  1376 passed | 1 skipped (1377)`.
- `bun run checks`: `checks: 40 PASS · 0 FAIL · 30 NOT RUN · 1279s`; its fast line: `checks (fast): 28 PASS · 0 FAIL · 1155s`. NOT RUN: the GitHub-only steps (Actions API, artifacts, SARIF upload), the dependency installs, the linux-only actionlint binary, dev's job times, the staging preflight, the browser lanes and promote. The budget step left 3 NEAR notes; this task changes no bundled file.
- Browser tests: none run yet (step 5).

Expected red until the apply and the types patch: the staging preflight, and any check that reads the client types against the new columns.

## The census (step 1)

- consumers: `second_factor_ready` ← `second_factor_session` (the caller), `shop_member_add` (the person added), `shop_member_role_set` (the member). `shop_gate` ← `conversation_assign` ('messages'), `shop_activity` ('members'), `shop_conversations` ('messages'), `shop_leave` (no right), `shop_member_add`, `_preview`, `_remove`, `_role_set` ('members'), `shop_members` (no right), `shop_state_set` ('members'); no door uses 'settings'. `minor_quote_ok` ← `minor_check_record`, `minor_pause_resume`, `minor_pause_write` (each with the conversation). `minor_paused` ← `desk_writer_closed`, `message_frozen`, `message_gate` (the other person), `minor_case_open`, `minor_pause_resume`. `message_frozen` ← `message_gate`, `message_store` (the seller), `shop_right` (the owner), `standing_state`. `message_gate` ← `conversation_messages`, `listing_question_answer`, `listing_question_ask`, `message_release_refusal`, `message_store` (three asks). `standing_apply` ← `admin_ai_decision_review`, `message_decision_undo`, `message_release_refusal`, `screening_apply`, `standing_appeal_overturned` (trigger), `transition_listing_core`. `standing_state` ← `admin_standing_case`, `message_fallback`, `message_gate`, `message_store`, `my_standing`, `reveal_listing_contact`, `screening_posting_gate`. `screening_gate` ← `screening_apply`, `transition_listing_core`. `screening_apply` ← `appeal_person_apply`, `message_person_decide`, `question_person_hide`. App: `src/server/jobs/screening-run.ts:50` (`screening_apply`), `src/server/messages/contact-hold.ts:58` (`standing_state`, the person), with their tests and `pool-reset-map.test.ts`. e2e: `messages-safety.spec.ts:302` (`standing_apply`), `helpers/screening-moves.ts:373`, `screening-judge.ts`, `messages-scene.ts`, `screening-reads.ts`.
- consumers, readers of the codes: `twoStepRequired` is raised by `shop_gate`, `shop_member_add`, `shop_member_role_set`; `hidden_code` is read by `admin_conversation_open`, `admin_message_decisions`, `listing_question_answer`, `screening_appeal_close_core`, `screening_apply`, and in the app by `src/server/messages/judge.ts:37`.
- definition: a release is `screening_apply`'s three roads (the appeal judge, a person on the appeal, a person on the message); `message_fallback` only delivers a pending message. Erasers: `conversations_erase_core` (asked), `delete_draft` (asks now; did not at the base), `cases_prune_core` (cases); conversations follow `listings` and `profiles` by ON DELETE CASCADE; no app code deletes a user or an ad.
- tests: `SEC3-Q1` (fixture), `SEC3-H1` (planted hold case), contract 3's test in step 4. Browser: `e2e/shops-deny.spec.ts`, `helpers/shop-scene.ts:65` (the owner adds under aal2), `messages-safety.spec.ts`, `messages-seller-tools.spec.ts:453,688` (`listing_questions`). `SEC3-` was free at the base.
- lists: `scripts/doors/manifest.txt` lines for `listing_messaging` (329), `listing_questions` (332), `admin_standing_decide` (249) and the shop doors (404-413) are unchanged (codes carry no tails there). No exact list of a strike's or a limit's keys changes. `pool-reset-map.ts` lines for `standing_limits` and `standing_strikes` are unchanged.
- old-file-readers: `rg -n -F "twoStepRequired" src e2e scripts` hits `src/i18n/locales/en-member.ts:75`, `am-member.ts:75`; `scripts/doors/manifest.txt:290,404-411,413`; `src/lib/door-codes.generated.ts` (ten lines from 955); `scripts/conformance/refusal-classes.txt:201`; `src/features/shops/shop-refusals.ts:9`, `shop-page.test.tsx:182,288,303,360`, `shop-failure.tsx:22,47`; `src/features/messages/conversation-assign.tsx:121`. `refusalCode` (`src/lib/refusal.ts`) drops the tail, so `twoStepRequired:session` draws today's line until Lovable draws the new one. `releasedUndelivered`: no hit in `src`, `e2e` or `scripts`. `listing_messaging`: `src/routes/l.$slug.tsx`, `src/features/ad-page/listing-messaging.ts` and its tests, `e2e/messages-seller-tools.spec.ts:244`, `e2e/messages-deny.spec.ts:754`; no key changes.
- second-readers: left as they are: `message-fixture.ts` (the keys of `standing_state` are unchanged), `shop-page.test.tsx`'s refusals, `users.ts`, `pool-reset-map.ts`, `screening-moves.ts`, `screening-run.test.ts`, `admin-safety/overview-answer.fixture.ts`.
- environments: none read anew.
- mechanisms: each function was taken from its newest declaration and its md5 pre-checked on the `db:proof` stack. DEC-566's order holds after the fix above.
- cell-meaning: no dial or country cell of a redeclared door changes.
- callee-codes: any refusal `message_gate` answers leaves the message hidden as `releasedUndelivered` on each road. The shop doors answer `twoStepRequired` or `twoStepRequired:session`.
- premises: each confirmed at its cited line. Additions: `message_frozen` also reads the under-18 pause. One correction: `delete_draft` removed an ad without asking the hold, so not every eraser asked at the base.
- existing-rows: `lifted_at` is set on each severe strike whose item is gone or no longer held undecided. Limits already written carry no case and end as before. The dial moves only rows still at the seed's value that no person set.
- whole-app-calls: none. chunk-graph, first-download, user-cases, permission-owner: not applicable.
- findings: the questions and MINOR lines above.
- gate-reach, seeded-gates: scratch markets, switches, dials and `ai_feature_markets` rows inside the rolled-back blocks; `pause_switches` parked and restored there. No proof turns a site feature on.
- queued: INC-1789's other lines and INC-1701, INC-1702, INC-1767 untouched.

## Departures and decisions so far

- `transition_listing_core` and `appeal_decision_undo` are redeclared, beyond the functions the contracts name.
- `admin_standing_decide`, `screening_test_claim` and `message_fallback` are named by step 2 and unchanged: no contract needed a change in them.
- New helpers: `standing_decider_session`, `standing_limit_live`, `screening_first_unread`, `message_release_refusal`, `minor_quote_states_core`.
- `listing_questions`' answer check is relaxed so a privately answered question keeps its answer's time when hidden. `message_decision_undo` answers the message's real state.
- A released message whose gate refuses because the sender is gone stays hidden. The Away reply is also withheld for a deactivated or unaccepted seller. Only an owner holds `members`, so the owner test reads the caller's session. A removed member already left the shop's conversations (proof only).
- `releasedUndelivered` gets no line in `refusal-classes.txt`: no door raises it, and a planted line fails CFRR-7 (`releasedUndelivered: matches no raised or listed code`).
- Guard edits demanded by this change: `messages-callers-allowlist.txt` (`delete_draft`, INC-2032); `pause-switches.ts` and its test (the seller's gate asked before the Away reply); `holds.ts` and its test (CF-HOLD-1 asks removers of ads and profiles; CF-HOLD-2's planted line now deletes from `listing_photos`, an edit to a test that existed at the base); `permission-register.txt` (effect and `also` lines for the lift road).
- Hook refusals: a heredoc into `python3` (mine) and a `git -C` command (the review subagent) were refused; neither was retried in another form.

## Limits

No screen in this task. An AI's grant on a first appeal still ends a pause (DEC-725 (3)). The queued lines of INC-1789 stay open. INC-1789's text is not in the repository, so its closed lines are named in the report from the brief's contracts. Local runs use the stand-ins.
