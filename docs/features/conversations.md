# Conversations — the store (Stage 3 b1)

The database and server half of one person writing to another about an ad: three tables, one gate,
one write door, four read and mark doors, the rules a text passes, and the one send route. Nothing
here delivers a message by itself: a stored message waits in state `pending` for the judge (below), and no
screen calls the route yet. Every market's `markets.messaging_open` ships false, so no real market
takes a message until a person opens it.

## The tables

`conversations` (one per buyer and ad, unique on `(listing_id, buyer_id)`: `next_seq`,
`last_message_at`), `conversation_parties` (two rows a conversation: `role`, `last_seen_seq`,
`archived_at`) and `messages` (`seq` from the conversation's `next_seq`, `sender_id`, `body`,
`client_id`, `state` `pending` / `delivered` / `hidden`, `author_kind`). Each carries a
`country_code`: the country of the ad's primary place, where the data lives (DEC-661; `residency` in
`scripts/conformance/market-columns.txt`). They are born closed to every browser role; a person
reaches them only through the four doors. Accounts and ads cascade into them
(`e2e/helpers/pool-reset-map.ts` names why no pooled account is ever a party).

## The gate and the store (service role only)

`message_gate(sender, ad, conversation, other)` answers NULL or the first refusal, in this order:
`accountDeactivated`, `frozen` (a severe stop or the under-18 pause, `message_frozen`),
`acceptanceRequired` (the Terms or Privacy the person owes, as `reveal_listing_contact` asks),
`noPublicName`, `listingNotAvailable` (a live ad, or one sold, closed or expired within 30 days),
`conversationEnded`, `blocked` (a block between the two, or the other person is paused), `shopClosed`,
`messagingClosed` (the ad's place's market), `paused` (`pause_state() ->> 'messages'`), then the
sender's ladder: `frozen` for a track a person closed for good, and `messagingLimited`. A member who
writes for an owner is stopped by the owner's closed track or messaging limit too
(cursor-stage3-sec1).

`message_store(sender, listing public id, conversation, client id, body)` is the one writer. Exactly
one of the ad and the conversation is given; the body is trimmed and counted against
`message_body_limit()` (1000 characters, twinned by `MESSAGE_BODY_LIMIT` in
`src/server/messages/rules.ts`). A conversation of another pair answers `conversationNotFound`; the
sender's own ad answers `ownListing`; a NEW conversation needs a live ad and spends `conversation_open`;
every call that gets past the gate spends `message_send` (a retry is a send). The same
`(conversation, client_id)` answers the first message with `replay: true` and writes nothing more.
Every refusal is a returned `{ ok: false, code }`, never a raise: the dials a refused call spent
before the refusal stay spent. `rate_gate_for(user, action)` counts a named person on the same
counter row `rate_gate` uses; `listing_place_country(ad)` reads the ad's place's country.

## The four doors (authenticated)

`my_conversations(role, archived, before, limit)` (the caller's conversations in a role, newest
first, with `unread` = the other party's delivered messages above the caller's `last_seen_seq`, no
address and no id of the other party), `conversation_messages(conversation, after_seq, limit)` (the
caller's own messages in every state, the other party's only when `delivered`, a `hidden` one as its
number and state alone, and `open`: whether the gate would let the caller write now),
`conversation_seen(conversation, seq)` (the caller's `last_seen_seq` rises, never falls, capped at
the conversation's last number; dial `conversation_mark`) and `conversation_archive(conversation,
archived)` (the caller's `archived_at`; the same value answers `nothingChanged`). A conversation that
does not exist and one the caller is not a party of answer `conversationNotFound` alike. All four are
on `scripts/doors/manifest.txt`.

What a screen of messages needs beside them (cursor-stage3-x1b, INC-1693): each row of `my_conversations`
says `ended` (either party ended it); `conversation_messages` answers `head` (the ad's public id and
title, the other person's public name) and, only while `open` is false, `closed`: the bare code
`message_gate` answers the caller (`message_gate_answer` cuts a limit's end off), the one a send would be
refused with; `my_unseen` counts, beside `notices`, the unread `messages` of the caller's conversations as
buyer (`account`) and as seller (`selling`), archived ones aside, at most 100. `listing_messaging(ad)` is
the ad page's reader, signed in or not: `open` (the ad is live and its market has messaging on), and for a
signed-in caller `own` and `conversation` (the caller's as buyer, or null). An ad that is not there
answers `open` false. The messages pause is not in `open`: a send answers `paused`. Nor is anything
about the seller's person: a visitor and a signed-in stranger read the same answer for a paused and
an unpaused seller, and the send is refused by `message_gate` (cursor-stage3-sec1).

## The rules and the route

`src/server/messages/rules.ts` and `links.ts` are plain modules. `checkMessage(text)` normalises line
ends, trims, and answers `badValue` (empty, over the limit, a control character or a lone surrogate)
or, in this order, `linkNotAllowed` (any URL or bare name that is not an ethio.com page: `findLinks`,
`isOurPage`), `cardNumber` (13 to 19 digits that pass Luhn), `bankAccount` (an IBAN by its country's
length and check digits) and `secretCode` (a word of the closed English or Amharic list within three
words of a run of 4 to 8 digits or a token of six or more mixed letters and digits). A phone number
is not refused.

`POST /api/messages/send` (`src/routes/api/messages/send.ts`, core `src/server/messages/send.ts`):
signed in, 16 KiB ceiling, strict schema (`src/lib/schemas/messages.ts`: exactly one of `listing`
and `conversation`, a `client_id`, a `text`, and with `listing` alone an optional `starter`; a key
the schema does not name, a sender among them, is refused). A rule's refusal answers 422 with its code before any database call. Then `message_store`
for the session's own id: `ok` → 200 `{ ok, conversation, message, seq, state, replay }`;
`rateLimited` → 429 `{ error, resetsAt }`; `conversationNotFound` → 404; every other code → 422 with
it. A database failure or an answer out of shape is the route mechanism's typed 500.

**Starters** (cursor-stage3-x1b, INC-1698). A first message may carry `starter`: `still_available`,
`is_negotiable` or `where_is_it`. Once the store has taken it (fresh, the conversation's first, not
hidden), `src/server/messages/starter.ts` reads the ad as a visitor does (`public_listing`) and
`auto-answer.ts` composes the answer: the live status with its reserved mark, the negotiable switch,
or the area and city by name. Never a pin, street or directions; a place the public read does not
show is not named, and then nothing is answered. The words are existing catalog keys in the market's
default language (the base language when it has none), the place names that language's from
`get_entity_bundle`. `message_starter_answer`
stores it once per starter. An answer that cannot be made or stored is logged and the send stands.

## Guards and tests

`scripts/conformance/messages-store.ts` (CF-MSG-1 to CF-MSG-4): only `message_store` inserts into
`messages` or `conversations`; no function that writes either is executable by a browser role; a
browser-callable reader of `messages` filters by the caller's own party row; the body limit is one
number in SQL and in the rules module. `messages-callers.ts`, tested in the same file: CF-MSG-11
(every function of a `messages` migration that service_role alone may execute has a caller: its
quoted name under `src/server` or `src/routes`, another function's body, a trigger or a registered
job; the one dated exception, `conversation_unblock_staff`, is in
`messages-callers-allowlist.txt`). `messages-doors.ts`, tested in the same file: CF-MSG-12 (every
notice event that names a row to act on has a reading door its person may call, classed in
`EVENT_READS`) and CF-MSG-13 (every reason of `REPORT_REASONS` is one `conversation_report`
accepts). Unit tests: `src/server/messages/links.test.ts` (MSR-1 to 4),
`rules.test.ts` (MSR-5 to 12), `src/routes/api/messages/send.test.ts` (MSS-1 to 10). Browser tests
`e2e/messages-deny.spec.ts` (MSD-1 to 8), area `messages` in `scripts/e2e-select.ts` (SEL-9), on
scratch markets, places, people and ads only: the real `messages` pause switch and every real
market's switch are never changed (the paused branch is held by the migration's own proofs under a
rollback). A scratch market's conversations go first in `e2e/helpers/scratch-market-rows.ts`.

## Delivery and the judge (cursor-stage3-b2)

A message is judged before the other person reads it, by the one screening pipeline that judges an ad
(`screening-pipeline.md`, "A message in the pipeline"). `message_store` enqueues the message's job in
its own transaction, and a fresh answer carries its `job`; a replay answers no job. The send route then
judges at once (`src/server/messages/judge.ts`, `judgeAtOnce`): the worker runs on that one job inside
an eight-second race (`AT_ONCE_ROUTE_MS`), the message's `state, hidden_code` are read back through
the service client, and a message still `pending` goes to `message_fallback(uuid)` (service only). The
fallback delivers a pending message only when both people already have a delivered message before it
and its sender is not held (an account younger than `message_trust_days`, fewer than
`message_trust_count` delivered messages, or a language the judge has not proven); it answers
`pending` or `delivered`, never hides, and answers NULL for a message that is gone. A judge that fails
is the route's typed 500, never a delivered message.

The route's answer is `{ ok, conversation, message, seq, state, replay }` plus `code` when the state is
`hidden` and the verdict named one; a replay of a hidden message answers `state` and `code` again (the
sender reads why through this answer alone: `conversation_messages` stays as it was). A sender a
severe code stopped answers 422 `frozen` before the store (`message_gate` step `frozen`,
`message_frozen`). The other person reads a hidden message only as a stub (`seq`, `state`) and only
when it was delivered before it was hidden (INC-1670). `my_conversations` takes a page start as a
time and an id together (`p_before`, `p_before_id`; one without the other is `badValue`), so two
conversations of the same time page without a gap or a repeat (INC-1669). A delivered message writes
one notice for the other person (`message_notify_received`, service only): `messages.received_selling`
to the seller (the ad's id in its facts) or `messages.received_buying` to the buyer, and none while an
earlier one of the conversation is unseen; the notice names the conversation and carries none of the
words. Its e-mail is paced, one per person per `message_mail_pace_minutes` (30; 5 to 240), and dropped
when the person was told and has not come back since (`message_mail_pace`, the trigger
`notice_outbox_pace`; `message_mail_returned` marks a return when the person's read mark rises); one
reminder per conversation a delivered message has left unopened for `message_remind_days` (7; 1 to 30)
comes from `message_remind_run`, outside the pace (DEC-675, DEC-676). No e-mail carries a message's
text (DEC-656).

**A release passes the gate again** (cursor-stage3-sec1). On each road that would deliver a hidden
message (the appeal judge, a person's decision on the appeal, a person's decision on the message),
the message's strike ends first and `message_gate` is then read for the sender and the conversation
as they stand. When it refuses, the strike and its limit end as the decision says and the sender is
told, but the message stays hidden under the code `releasedUndelivered` and the receiver gets no
message and no notice. `judge.ts` reads that one word beside a policy code.

**A first reader who gave no usable answer** never leaves the second alone to pass: a message or a
question so judged that would be delivered or passed stays as it waits, its job `failed`. A refusal
or a hold is applied, and a timeout or a silent provider keeps the ordinary road.

## The ladder, and what it closes (cursor-stage3-x1)

One gate and one ladder serve posting and messaging alike (DEC-650, DEC-651). `standing_apply`
(service only; CF-MSG-7: it alone writes `standing_strikes` and `standing_limits`) takes the hide of a
person's item by a code of the strike-giving class and counts the person's strikes on that track
(`posting` or `messaging`) inside `standing_window_days` (90): step 1 warns, step 2 limits the track
for `standing_limit_days_2` (7), step 3 for `standing_limit_days_3` (30), step 4 opens a case for staff
(`staff_cases`). A severe code freezes both tracks, through the held item and through the strike
itself (below), and takes no limit; a strike ends after `standing_clean_days` (180) with no newer one
on its track, and a hide lifted on appeal ends its strike and its limit
(`standing_appeal_overturned`; a severe strike never ends, DEC-447). From step 4, and at every later
strike while the case is open, the track is limited until the case closes: the limit names its case
(`standing_limits.case_id`) and is in force while that case is open, unless a person's decision keeps
or replaces it. A code is severe only while its policy row is active for the person's market, and a
track a person closed for good opens again only under a staff session that holds the standing
permission. The person is told `standing.strike` and `standing.limit` (required: their e-mail cannot
be muted, DEC-664). `standing_state` (service only) is the one reader (strikes in total and per track,
each track's limit end, the freeze, the live strikes newest first, each with its `kind`, a posting
strike's ad (`listing`, its public id) and the state of the person's newest appeal of that item
(`appeal`, or null)), `my_standing` its own-caller door.

**The severe stop** (DEC-454). A severe strike stops its person, whatever became of its item, until a
person decides the item; for an ad, only while the switch of the ad's market is on (DEC-550; an ad
that is gone reads the switch of the strike's own market). The stop ends when a person decides the
item, and the strike keeps that record (`standing_strikes.lifted_at`) after the item is gone. A judge's answer never ends it. A stop
whose item is gone undecided has no road in the app, by design: every eraser asks the hold first
(CF-HOLD-1), so an item leaves only with its person or by a database step. A person decides a severe
hidden message or question through `admin_decide_waiting` (below).

What a live strike closes, each at its own reader: `message_gate` answers `messagingLimited:<end>`
(the send route's 422 `messagingLimited` with `resets_at`), `message_fallback` holds the pending
messages of a person who carries a live strike on the messaging track for the judge (a posting strike
alone holds nothing, DEC-711), `screening_posting_gate` answers `postingHeld`, and
`reveal_listing_contact` answers `contactHeld` to the VIEWER who carries a live strike on the messaging
track (DEC-663, DEC-710): a posting strike does not close Show contact, and a seller's strike never
closes it on that seller's ads (the door does not read the seller's standing). Show contact, the
fallback and the Away reply read `standing_state`'s `messaging.strikes`, never the total. A phone number or an e-mail
address in a message to or from a person who carries a live strike is stored as its mark
(`contact-hold.ts`, asked by the send core after `checkMessage`; it hides at the moment of sending,
and a detail stored before a strike is shown as it was stored). A limited person still reads the
conversation.

## What waits for a person, and how it is decided (cursor-stage3-set1, DEC-754)

Messages and questions join the held ad's mechanism: one list, one decision.

**The list.** `admin_screening_exceptions('waiting', limit, offset)` (`screening:view`) answers
`{ total, rows }`, oldest first, in the markets the caller's role reaches. The one rule of what waits
is `screening_waiting_item` (service only), read by the list and by the decision. Each row says why:

| `why`     | The item                                                                                                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stopped` | stops its writer and no release or refusal of a person has followed: hidden by a hold that a person placed or that names a severe code, or it has a severe strike neither overturned nor lifted |
| `failed`  | is not shown and its newest screening job failed (where an item only the second reader passed is left)                                                                                          |
| `doubt`   | is hidden by a judge's hold that names no rule, which stops nobody, and no release or refusal of a person has followed                                                                          |

A row carries `kind` (`message`, `question`), `id`, `country`, `since` and the codes without the
words they were found in. A message row adds `conversation` and `seq` and no word of the message (the
reading door gives those); a question row adds `listing_id`, `title` and the part that waits as
`text`. The `held` and `appeal` kinds answer as before.

**The decision.** `admin_decide_waiting(kind, item, 'release' | 'refuse', reason)`: staff with
`screening:decide` and a fresh second step, the dial `staff_moderation`, the item's own market, a
reason of at most 500 characters, audited `screening.waiting_decide`. It answers
`{ ok: true, state }`, or refuses `noteRequired`, `noteTooLong`, `badValue:decision`,
`badValue:kind`, `notWaiting` (not in the list, or gone) and `permissionDenied:own` (nobody decides
their own words). The decision is a person's verdict:

- A hidden item with an open appeal is decided as that appeal: a release closes it `overturned`, a
  refusal `upheld`.
- Otherwise a message goes through `message_person_decide` and a question through
  `screening_question_decide`. A released message passes the release gate, so one its sender may not
  deliver stays hidden as `releasedUndelivered`. A refusal hides the item under the code the judges
  named, or the report reason `other`'s where they named none.

The writer's stop ends by that verdict: `standing_apply` alone writes the strike's record (CF-MSG-7),
and a severe strike is lifted, never overturned. `admin_message_decision_reverse` and
`admin_ai_decision_review` still answer `severeStays`: they undo an AI's decision.

**A held ad** leaves its hold only with a person's verdict (INC-1795). A staff removal of a held ad
writes a person's refusal, which ends its seller's stop; the ad stays kept. The ladder line of the
state machine runs only in a call that itself wrote a person's verdict, so an owner's close and
reopen, a staff edit and a staff hold lift no stop.

## The Seen setting (cursor-stage3-set1, DEC-677)

`messaging_prefs` holds one row per person (`seen_marks`, true unless the person switched it off; no
row means the default), closed to every browser role. `my_messaging_prefs()` answers the caller's own
`{ seen_marks }`; `my_messaging_pref_set('seen_marks', on)` sets it (dial `notice_pref`; any other key
is `badValue:key`). It works both ways or not at all: `conversation_messages` answers `seen_seq` as
null when either person's switch is off, and for a shop's conversation the shop side's switch is the
owner's. `conversation_seen` records as before and unread counts do not change. The switch in Account
settings is the screens' lane's.

## Block, end, report

`conversation_block` (a party blocks the other person; live until staff lift it,
`conversation_unblock_staff`), `conversation_end` (a party ends the conversation for both, no penalty)
and `conversation_report` (a party reports the other person's delivered message by its number with a
reason from the list: `scam`, `harassment`, `spam`, `minor`, `other`; `message_report`, 10 a day) are owner
doors on the shell. With `other` alone goes a note of 1 to 280 characters (`badValue:note` otherwise),
kept in `staff_cases.note` for staff and given to no judge. A `minor` report (DEC-715) is a case for staff
at once (state `open`): no job, no settling, and nothing changes for either person. A stored case of the
former reason `offensive` stays as it is. A block answers the
next message of either person `blocked`, an end answers `conversationEnded`; the blocked or ended
conversation stays readable, with `open` false and `blocked_by_me` the blocker's own mark. A report
writes a case for the second judge (`staff_cases`, kind `report`) and the message's screening job
together; the pipeline's own run reads the message again at the second stage, and the minute work
(`src/server/jobs/message-minute.ts`, after the pipeline's queue, under the same lease) settles it:
`reviewReports` (`report-review.ts`) calls `message_report_settle`, so the case closes `confirmed`
(the message hidden, the ladder strikes its sender) or `cleared`, the reporter is told
(`messages.report_closed`), and a report whose job ended any other way, or that waits while a judge is
off or spent, becomes a case for staff. The same run settles the reports of ads in review by the same
reading of their jobs, through `listing_report_settle` (`screening-pipeline.md`). The same minute work refreshes the reply speed of the sellers
whose figure may have moved (`reply_speed_run`, through `reply_speed_core`; `reply_speed_due` names
them: the sellers of conversations holding a message delivered after the newest stored figure's time
less five minutes, never before the `reply_speed_days` window, read through `messages_delivered_at_idx`,
plus the 500 sellers whose figure is a day old or more, oldest first, through
`seller_tools_reply_at_idx`; no seller due is no work) and sends the reminders (`message_remind_run`).

## The seller's tools

`seller_away_set` (Away on with an end no later than `away_max_days` (60), a text and whether the
seller's ads are hidden meanwhile, true unless said; or off),
`saved_reply_set` / `saved_reply_delete` (up to `saved_replies_max` (20)) and `my_seller_tools` (the
caller's own) keep a person's tools in `seller_tools` and `saved_replies`, rate-gated by `seller_tools`.
A text is not judged when it is saved: a saved reply is sent as an ordinary message, and the Away text
as the Away reply, each judged then. While the seller is Away, a buyer's message gets the Away text as
one automatic reply per conversation (`message_store`, kind `auto`, pending with its own job), unless the
seller carries a live strike on the messaging track or a freeze (a posting strike alone sends it,
DEC-711), or `message_gate` would refuse the seller (cursor-stage3-sec1). A starter's answer (`message_starter_answer`, built from the
ad's own fields, kind `auto`) is delivered at once and skips the judge. `conversation_messages` answers
`seen_seq` (the other person's last-seen number) only to a reader who has written in it, and only
while both people have the Seen marks on (below); the sender's own mark is set at the send. `seller_reply_speed` (public read) answers an ad's seller's typical reply
minutes once `reply_speed_min` (10, DEC-678) conversations are answered, and `conversation_seen`
records the reader's mark.

**Away hides the ads** (cursor-stage3-x1b, INC-1694, DEC-713). `seller_tools.away_hides` is the one fact:
the seller's ads are hidden now. `seller_away_set` writes it and queues the seller's shown ads for the feed
index when it changes; `feed_index_refresh` writes no row for them, so the feed and the seller's page lose
them with the queue's next drain (about a minute) and neither reader changed; the sitemap's two readers
leave them out at once. `seller_away_return_run` (the job `seller-away-return`, every minute) ends the
hiding of a seller whose Away has ended and queues the ads back; switching Away off does the same at once.
The ad's own page, its days, the seller's own lists and the automatic reply are as before. A person already
away when this landed keeps the ads shown until Away is set again.

## Questions under an ad

A question is a screened item of kind `question` (`listing_questions`; the screening pipeline's
third kind, built the way `message` is, `screening-pipeline.md`). `listing_question_ask` and
`listing_question_answer` (owner doors, rate-gated like a message, behind the messages pause and
`message_gate`) write a question and the seller's public answer, each waiting for the judge
(`state`, `answer_state`: pending, passed, hidden); a pair is published once both have passed and the
answer is public, and `listing_questions` (read by anyone) lists only published pairs of a live ad,
by keyset (a half page start is `badValue`). `my_listing_questions` (signed in; INC-1699) lists the caller's
own waiting questions the same way, newest first: passed, on an ad that is live or paused, and not answered
yet or with a public answer hidden and no appeal of it open (what `listing_question_answer` takes an answer
to); it reads `listing_questions_waiting_idx`. A hidden question or answer strikes its author by the
message's own rule (`question_verdict_outcome`). A private answer is a message into the ad's
conversation with the asker (`message_store`'s second named case), and the row keeps no text of it.
A passed part judged again and refused is hidden by the verdict on exactly its content, with a
hide's strike and notices, and `listing_questions` shows a pair only while both parts are passed, not
by its publish time alone (cursor-stage3-sec1).
A question's verdict goes with its item (`screening_verdicts_gone`, INC-1674); the question is the
ad's content and follows the ad. `questions.to_answer` and `questions.published` tell the seller and
the asker.

Guards: CF-MSG-5 (`messages-store.ts`: only `message_fallback` and `screening_apply` set a message's
state), CF-MSG-6 (every pipeline function that reads a job's kind names `message` beside `listing`,
and the three ad-only functions never read a message), CF-MSG-7 (only `standing_apply` writes the
strike and limit tables), CF-MSG-8 (every refusal code a messaging door answers is in the client's code
list and has a sentence key in the messages words), CF-MSG-9 (`messages-store.test.ts`). Tests:
`send-judge.test.ts` (MJA-1 to 10), `message-judge.test.ts` (MJT-1 to 5), `contact-hold.test.ts`,
`report-review.test.ts`, `e2e/messages-judge.spec.ts` (MSJ-1 to 6), `e2e/messages-safety.spec.ts`
(STL-1 to 4, BER-1 to 4) and `e2e/messages-seller-tools.spec.ts` (SLT-1 to 3, MQS-1 to 3). A judge's
pass needs the lane seed's open second pass mark (ethio-staging's band is closed), so MSJ-1 runs on
CI's temporary backend only and the other specs make a passed item by a person's verdict
(`msgDecide`, `e2e/helpers/messages-scene.ts`); the scratch remover takes a market's message and
question jobs and verdicts (`scratch-market-rows.ts`).

## The screens, phase 1 (LX1 part 1, INC-1689)

`src/features/messages/` draws reading and writing. `messages-service.ts` is the one place that
calls the conversation doors this part draws (`my_conversations`, `conversation_messages`,
`conversation_seen`) and the send route (`callRoute`, `routeFailure`); a failure is a typed
ReaderError and an answer out of shape is one too. `message-refusals.ts` is the conversations'
family for the one refusal reader (CF-MSG-8): `conversationNotFound` from the doors, and the gate's
words the send route answers (`blocked`, `conversationEnded`, `frozen`, `messagingClosed`,
`messagingLimited` with its end date, `noPublicName`), each with one next step; the dial draws the
shared rate words. `savedReplyLimit` keeps its allowlist line until phase 3.

One page per panel: `/account/messages` reads as the buyer and `/my-listings/messages` as the
seller (`messages-page.tsx`, with `account-messages-page.tsx` and `seller-messages-page.tsx` for
each panel's Guide). The conversation is the search parameter `c`, a uuid's shape or nothing. On a
phone the conversation takes the list's place, with "All messages" back; from 768 px the two sit
side by side. The list pages through `useNoticePages` (the next page starts after the last row's
time and id), reads again on focus and keeps Archived as a filter. Each row draws its own `unread`;
no count sits beside the panels' Messages rows, and no row says "Ended", until the doors answer
those (INC-1693).

`conversation-view.tsx` draws the head from the inbox's loaded row of the same id (the fallback
with no link otherwise), the note above the first message, the messages oldest first with a day
line between days, and the composer. `open: false` draws no composer and one closed line with
"View ad"; `blocked_by_me` its own line; the exact reason shows only on a refused send. A failed
send keeps its words, and the same words sent again carry the same client id.
`use-conversation-poll.ts` reads while the page is visible (from the caller's oldest message
still pending, so its state follows) at the pace `pollPace` gives (`poll-pace.ts`, INC-1790):
every 5 seconds while messages come; after six reads in a row that brought nothing every 15
seconds, after six more every 60 seconds. Any message, a key press, a tap or the page shown again
brings the 5 seconds back, and a slowed conversation is read at once. Nothing is read while
hidden; a refusal stops it until Retry. The census `poll-pace.census.test.ts` refuses a timer in
the feature that sets its own wait. The panels' unseen counts (`use-unseen-notices.ts`) are read
once more when the page comes back into view with counts older than a minute. The conversation is marked seen once per newest delivered
message of the other person drawn while visible; a refused mark is logged and changes nothing.

Not drawn yet: the ad page's "Message seller" button and sheet (part 2, once a door says whether
messaging is open in the ad's market and whether a conversation about the ad exists) and the
safety page's link. The reveal door's `contactHeld` has its words (`adPage.contact.held`,
`CONTACT_REFUSALS`).

## The screens, phase 2 (LX1 part 3)

`messages-service.ts` gains the calls of this part: `conversation_archive`, `conversation_block`,
`conversation_end`, `conversation_report`, `my_standing`, `appeal_strike`, `my_seller_tools`,
`saved_reply_set`, `saved_reply_delete`. The ad page's reply time is read by `reply-speed.ts`
(`seller_reply_speed`), apart from the service, so the ad page never carries it. The refusal words
are typed families in `safety-refusals.ts`, one per door where `nothingChanged` says a different
thing (already archived, reported, blocked, ended). A failed action draws through
`action-failure.tsx`: a refusal its family words draws that sentence with one next step; every
other failure (the dial, a session that ended, a call that did not arrive) draws the one failure
notice under the family's "could not" sentence.

- **A talk opens at its end** (INC-1825, `use-talk-end.ts`): the newest message and the box are
  brought into view once, by the least move; a message that arrives later brings the end along only
  for a reader who stands there, and what the person sends always does. On its own page the head stays
  under the page's bands while the talk scrolls (`components/shell/use-band-edge.ts`, the one hook
  the ad page's section bar and the comparison's heads share).
- **The menu** (`conversation-menu.tsx`, "Conversation options", at the end of the head; a sheet on
  a phone, a menu from 768 px): Archive or Move to inbox (when the inbox's loaded row says which),
  Report (when the other person has a delivered message), Block (unless `blocked_by_me`), End
  conversation (while `open`). The door answers no "ended", so a closed conversation keeps Archive,
  Report and Block, and after an end the screen draws the closed line.
- **Report** (`report-message-dialog.tsx`, on demand): the other person's delivered messages newest
  first, the newest chosen, and one of four reasons (`scam`, `harassment`, `spam`, `other`; the
  door also admits `offensive`). It sends the message's number and the reason's code, then the
  block (DEC-682), unless the reporter takes the tick "Block this person too" away (on at first;
  DEC-761) or the conversation already reads as blocked by the caller; the block's
  `nothingChanged` is no error. A block that fails after a sent report says so and offers the block
  alone again.
- **Block and End** (`conversation-confirm.tsx`, on demand): a confirm each; done, the conversation
  reads again.
- **The warning**: `messages.warn` under the other person's message whose `warn` is true.
- **The standing card** (`account/standing-card.tsx`, on Account under the profile): each strike's
  track, its policy's short name (`policyName`, `screening.policy.<code>`; `standing.reason.general`
  for a code with no name, never the raw code), its date; each track's limit end; the freeze. A
  Messages strike that is not severe offers Appeal (`strike-appeal-dialog.tsx`, on demand, one
  sentence of at most 500 characters); a Posting strike links to My listings. The door's rows carry
  no item kind, no ad and no appeal state (INC-1704): "Appeal sent" lasts for the visit and a second
  appeal is the door's to refuse.
- **Saved replies**: Seller settings' section (`saved-replies-section.tsx`: the list, Add, Edit,
  Delete with its confirm; the box is bound by `SEND_TEXT_HARD_MAX`; the site's allowed number
  comes back as `savedReplyLimit`), and the picker beside the seller's composer
  (`saved-replies-picker.tsx`, on demand, Seller Centre only): a tap puts the text into the box,
  never sent by itself.
- **The reply time** (`reply-speed.ts`, `use-reply-speed.ts`, `posting/seller-line.tsx`): on the ad
  page's seller block under "Member since", in the bands 60, 360 and 1440 minutes; no line for a
  null figure, one longer than a day, a failed read, or the seller's own previews.

## The screens, bundle 1's last (LX1 part 2)

Every market's messaging switch ships off, so most of this is reached only once a market is
switched on; each state is proven by a component test with fixtures.

- **Show contact opens the message box** (DEC-658; `routes/l.$slug.tsx`,
  `ad-page/listing-messaging.ts`): a signed-in tap asks `listing_messaging` by the ad's public id.
  Not open, the caller's own ad, or a failed ask (logged): the contacts are revealed in the block,
  as before. Open: the sheet, and nothing is revealed; the block keeps Show contact, which opens
  the sheet again without asking. The sheet has its own reveal state.
- **The sheet** "Message the seller" (`messages/message-sheet.tsx`, on demand through
  `message-sheet-lazy.ts`; a sheet on a phone, a dialog from 768 px): the piece draws its title and
  description at once (base keys `adPage.message.title`, `.description`) and asks for the `member`
  strings layer around its body (`message-sheet-body.tsx`, by `import()`; DEC-718). The body: the
  first-message notice, three starters (`starters.ts`, DEC-680: a tap fills the box and sends
  nothing; the send carries `starter` only while the box holds that sentence unchanged), the shared
  composer with the words held by the sheet (`draft`), so they survive closing it, until the page
  is left. Sent: `delivered`, `pending` or `hidden` (with the policy's short name), and under that
  line the talk itself. A conversation that exists already (INC-1824): the talk stands in the sheet,
  earlier messages and box, so pressing Contact seller again goes on where it was left
  (`message-sheet-talk.tsx`, fetched only then: the page's own `conversation-view.tsx` with `onAd`,
  which leaves out the ad's title and link). It opens whatever the ad's state: a closed talk says so
  itself. A refused send keeps the words and offers one step (`sendRefusal`; an owed acceptance goes
  to its screen).
- **The contact list and a refused reveal** (`ad-page/contact-channels.tsx`): one list of channels
  for the block and the sheet's "Other ways to reach the seller", and one refusal line through the
  one reader in the contact family's words (INC-1695); `contactHeld` adds the way to Account.
- **The reply time** is asked on the public ad page for a live ad (`useReplySpeed`), after its first
  paint.
- **The counts** (`notices/notices-service.ts`, `use-unseen-notices.ts`, `config/panels.ts`):
  `my_unseen` answers each panel's notices and unread messages. A panel's number (top tabs, bottom
  bar, a rail group's dot, the tab's title) is the two together, capped at 99+; the Notifications
  row carries notices alone and the Messages row messages alone, each with the failed mark when the
  read fails. The counts are read again after `conversation_seen` and after an inbox read.
- **The inbox row**: `ended` draws the row muted with "Ended".
- **The conversation**: its head from the door's own `head` once a read gave it, so a conversation
  opened by its link has its title and View ad; while closed, the sentence of `closed` in the
  composer's place, in the words a refused send draws (`closedWords`), else the closed line.
- **The report**: five reasons (`minor`, "Seems under 18", with its line; DEC-715); a note with
  "Something else" alone, optional, at most 280 characters.
- **The standing card**: a strike whose `appeal` is set says its state (open, upheld) and offers no
  Appeal; a Posting strike's link then reads "See the ad in My listings".
- **Away mode** (DEC-713; `messages/away-section.tsx`, and `away-form.tsx` on demand), Seller
  settings' section between Notifications and Saved replies, out of `my_seller_tools`: off, on
  (hidden or visible), Change, I'm back at one tap. The form: a day from tomorrow to day 59
  (`AWAY_MAX_DAYS` 60, the dial `away_max_days`), sent as the end of that day in the reader's own
  time zone; hide or keep the ads; the answer (the default sentence follows the day until edited).
- **One message length** (INC-1717): `MESSAGE_TEXT_MAX` (1000, equal to the server's
  `MESSAGE_BODY_LIMIT`; `lib/message-limits.ts`), counted as `[...text.trim()].length`, for the
  composer, saved replies and Away's answer; `SEND_TEXT_HARD_MAX` stays the route schema's ceiling.

## Keeping, holding and links (cursor-stage3-x3)

**Erasure** (DEC-689). The job `conversations-erase` (daily) erases a conversation whose last
message is older than `legal_settings.message_keep_months` and that is not held: the conversation,
its messages, its people's marks and its reports' notes, oldest first, at most 500 a run, each batch
its own transaction, with a run row (looked at, erased, held). A block between two people, a strike,
the log of a staff member's reading and an opened case's own letters stay, and name no word of the
conversation. A published question and its answer is ad content and follows its ad. One row that
fails keeps nothing, is counted, and the next is still done (CF-JOB-ROWS-1).

**The hold.** `record_holds` holds a conversation, a case or a person; `admin_holds`,
`admin_hold_set` and `admin_hold_release` under `legal_requests`. `record_held` answers whether a
conversation is held: a standing hold on it or on either of its people, a case of it that is open
or closed less than `case_keep_years` ago, an open or recently answered appeal about one of its
messages, or a message of it hidden by a hold no person has decided. Every eraser asks it (CF-HOLD-1,
CF-HOLD-2): a function that removes an ad or a profile is an eraser too, because their conversations
follow them, and `delete_draft` keeps a draft whose conversation is held (cursor-stage3-sec1).

**The end of an under-18 pause** (INC-1723). The job `minor-close` closes the account
`minor_close_days` after the last word on a `minor` pause; a `person` row of the erasure queue waits
for the "Your data" lane.

**A link off the site** (DEC-739). `foreignLinks` of `src/lib/links.ts` and SQL
`text_has_foreign_link` give the same answer on one shared table of samples; the send route, the
contact route and the doors a browser calls itself refuse `linkNotAllowed` before they write. The
text a model reads has each link replaced by `[link]`, and no AI task gives a model a tool or an
address to read (CF-AIT-1).

A published question names its asker (`asker_name`, INC-1740); a shop's log says that staff acted,
never who, and a shop's conversation says whether it is the caller's (INC-1753).

## Not here

The staff desks that work cases and reports and lift blocks, and shops, are in
`staff-desks.md`. Not here: an appeal judge for a
hidden message or question (the appeal is opened and read back, and an overturn ends the strike, but
the message judges answer a call of the appeal pass as a failed try, `messageJudgesWith`), and every
screen but the ones above (the questions under an ad are in `ad-page.md`, the sheet's away line
and the public questions below); the Seen switch's screen, the e-mail contact
channel and saved replies filled in from the seller's ads come later.

## The sheet's away line and preferred channel, and the report's line (lovable-lx2 part 1)

Built: the message sheet says "This seller is away until {date}. They'll answer when they're back." above the box when `listing_messaging` answers `away_until` (INC-1715; the box still sends, and the page asks nothing new before the tap); the sheet's list of contacts puts the seller's preferred channel first with the mark (DEC-722), and marks nothing when the seller prefers Messages; the report dialog's line with Seems under 18 is `messages.report.minorNote` (DEC-724; `minorLine` is retired). Tests: `message-sheet.test.tsx` MSHT-15, MSHT-16; `report-message-dialog.test.tsx` MRPT-7. Rows S2.40, S2.37, S24.16.

## Public questions: asked in the sheet, answered in the Seller Centre (lovable-lx2 part 1, DEC-672)

- **The sheet's choice** (`message-sheet-body.tsx`, `audience-choice.tsx`, `ask-preview.tsx`): under the one composer box, "Who sees this?" with Private message (chosen at first) and Public question. In public the starters only fill the box (no `starter` goes, the instant-answer line is not drawn), the card "How it will look" shows the person's public name, the words as text and the answer's place, with the line on phone numbers, and the button "Ask in public" calls `listing_question_ask` by the ad's public id (`askQuestion`, `messages-service.ts`). The box is named "Your question" above it. Sent: its line with Close, held by the sheet until the page opens it again. A conversation already there keeps its line and link, and "Public question" under them opens the public form alone. The sheet holds the choice; the page says how it was opened last (`opening`), so Ask seller opens it with Public question chosen (after a message already sent, the public form alone) and Show contact on a private message.
- **The person's public name** is `readPublicName()` (`src/features/seller/seller-review.ts`, `my_seller_line`'s `alias`), asked once, when Public question is first chosen. None, or a failed read (logged): the card shows the words with no name, and the send's own `noPublicName` leads to Set public name.
- **Two refusal families** (`question-refusals.ts`), built from MESSAGE_REFUSALS' words and read by `sendRefusal` with their own steps: `ASK_REFUSALS` (`listing_question_ask`, `listing_questions`) and `ANSWER_REFUSALS` (`listing_question_answer`, `my_listing_questions`). Their own sentences: asking, `blocked` (the contact block's "You can't message this seller right now."), `badValue`, `ownListing` and the generic; answering, `badValue`, `nothingChanged`, `notYourListing` and the generic. `acceptanceRequired` goes to the acceptance screen as a message does; the dial draws the shared rate words. `shopClosed` has its words in MESSAGE_REFUSALS (CF-MSG-8; its allowlist line left).
- **The Seller Centre's Messages page** has two views under its title (`messages-views.tsx`), each a link: Messages, and Questions (`?view=questions`; a conversation's `?c=` opens Messages). Questions (`seller-questions.tsx`, `question-row.tsx`) reads `my_listing_questions` 20 at a time through `useNoticePages`: the ad's title as the link to the ad, the asker's public name, the question as text, how long ago. Answer opens the one composer box (label "Your answer") with "Who sees the answer?": Public (chosen at first) or Private, and Send answer (`listing_question_answer`). The row leaves the list, which says what became of the answer: in public, that it shows after a short safety check; in private, that it went to the buyer, with Open conversation (the private line follows the answer's `conversation`, never its `state`). `nothingChanged` and `notYourListing`: the row leaves, the list reads itself again and says the sentence. The Guide has a fourth part (`sellerMessages.guide.part.questions`).
- **One composer**: `message-composer.tsx` takes `under` (drawn between the box and the button), `label` (drawn above the box) and `sendLabel`; the sheet, a conversation and an answer all write in it.

Tests: `message-sheet-ask.test.tsx` MASK-1 to MASK-11; `question-refusals.test.ts` QREF-1 to QREF-5; `messages-service.test.ts` MSGS-20 to MSGS-22; `seller-questions.test.tsx` SQA-1 to SQA-10; `messages-route.test.ts` MRT-4; `seller-review.test.ts` SPN-1, SPN-2. Rows S2.41 to S2.44, S25.5 to S25.8.

Not here: an answer edited after it is published; the asker's name on a public pair until the database carries it (INC-1740; the section draws it when the row has it).

## One next step of a refused send, and a refusal that is the box's own (lovable-lx2 part 2b, INC-1743, INC-1744)

**The step.** A refusal's reader names its one next step (`SendStep`, `message-refusals.ts`), and `src/features/messages/send-step.tsx` alone turns a step into its link or button: Open account (a limit or a pause, said there), Set public name, All messages (the inbox of the side the person is on), View ad (Close on the ad's own page, nothing where no ad is known), My requests, and "leave" (Close where there is a box to close, the way back to the list where there is none). The message sheet, a conversation, a question's row, the Contact form, a request's box and the paused account's appeal draw it; `send-step.census.test.ts` (OSS-1) names every drawer and fails on a file that compares a step itself.

**The box.** The composer takes a box's own length (`limit`: the least, the most and their sentence) and the form's other answers above the box (`above`), so a request, a letter written again and an appeal are written in the one box. `sendRefusal` takes the same limits, so a door's refusal that names them says the box's numbers.

**The refusal.** Six boxes said their refusal inside their hint, which left the box unmarked. Each now goes through the Field's `refusal` with the same words and test id: `standing-appeal-too-long`, `away-day-refused`, `away-text-refused`, `message-too-long`, `message-report-note-refused`, `saved-reply-too-long`. `src/components/forms/hint-refusal.census.test.ts` (HRF-1) refuses `role="alert"` inside a Field's `hint` anywhere under `src/`. The channel boxes' hint in posting stays: it says a part of the page did not load, with Refresh, and refuses nothing typed.

## The pause's appeal and Account next steps (lovable-lx2 part 3, items 17, 15, 16)

The paused section keeps its sentences, quote, last day and Appeal button on Account. Its composer,
contact service and refusal reader arrive only after Appeal is pressed, through
`minor-appeal-dialog-lazy.ts`. The dialog closes after a sent appeal or a refusal requiring a fresh
standing read; other failures keep the words with their existing reason and next step. The sending
state and the S11.13–S11.17 test ids remain; the send-step census names the dialog, not the section.

The router remounts a page when its path parameters change (INC-1749), but not for search changes.
The category feed opts out, retaining its list and address-driven filters.

A seller's held posting (INC-1751), after Publish, renewal, Resume or Reopen, says why in the draft
or seller family's own words, or when the hold ends. Its one next step is Open account; it offers
no Try again. Both a shell tail and a returned refusal's detail retain the end time. The staff's
families are unchanged. The two new keys live in the base layer; their Amharic comes in ruling 2.

### Shops share the one inbox

Seller Messages reads `my_shops` once, offers its shops in the returned order and My own ads to
non-owners, and uses the same inbox, row, conversation and composer. The shop list asks
`shop_conversations` for all, unassigned or mine; the address carries `shop` and `who`. Archived
is only a personal-inbox filter; archived shop rows in All are muted and named. The hand-over
control reads members and calls `conversation_assign`, holding its returned name and refreshing
the list. A departed reader is told and returned to an available inbox. Shop notices lead to this
conversation or the Shop page. Our-side replies (`ours`) carry the member name, or Automatic
answer; they cannot be reported or counted as incoming buyer messages. Buyers see no member names.

The supplied search shape cannot encode a separate own-ads sentinel and also use absence for the
first shop. Absence therefore selects own ads for non-owners, and the first shop for owners; an
explicit shop id always selects that shop. The name-only assignee answer cannot prove identity:
With you is used for the door's mine filter or an explicit Take it answer, never a name comparison.

The shared page holder now surfaces a failed further read separately from the first-page failure.
All its consumers (notices, questions, shop activity and conversations) retain drawn rows and retry
the same cursor. Hand-over retries repeat the failed assignment, and a later list answer replaces
the held assignment label. A repeated failed conversation read checks membership once per failure,
not on every render. The original posting edit problem remains outside this repair, as ruled.
