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

`message_gate(sender, ad)` answers NULL or the first refusal, in this order: `accountDeactivated`,
`acceptanceRequired` (the Terms or Privacy the person owes, as `reveal_listing_contact` asks),
`noPublicName`, `listingNotAvailable` (a live ad, or one sold, closed or expired within 30 days),
`messagingClosed` (the ad's place's market), `paused` (`pause_state() ->> 'messages'`). Phase 2's
blocks and limits join after it.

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
and `conversation`, a `client_id`, a `text`; a key the schema does not name, a sender among them, is
refused). A rule's refusal answers 422 with its code before any database call. Then `message_store`
for the session's own id: `ok` → 200 `{ ok, conversation, message, seq, state, replay }`;
`rateLimited` → 429 `{ error, resetsAt }`; `conversationNotFound` → 404; every other code → 422 with
it. A database failure or an answer out of shape is the route mechanism's typed 500.

## Guards and tests

`scripts/conformance/messages-store.ts` (CF-MSG-1 to CF-MSG-4): only `message_store` inserts into
`messages` or `conversations`; no function that writes either is executable by a browser role; a
browser-callable reader of `messages` filters by the caller's own party row; the body limit is one
number in SQL and in the rules module. Unit tests: `src/server/messages/links.test.ts` (MSR-1 to 4),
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
one `messages.received` notice for the other person (`message_notify_received`, service only), and
none while an earlier one of the conversation is unseen; the notice names the conversation and
carries none of the words.

Guards: CF-MSG-5 (`messages-store.ts`: only `message_fallback` and `screening_apply` set a message's
state), CF-MSG-6 (every pipeline function that reads a job's kind names `message` beside `listing`,
and the three ad-only functions never read a message). Tests: `send-judge.test.ts` (MJA-1 to 10),
`message-judge.test.ts` (MJT-1 to 5), `e2e/messages-judge.spec.ts` (MSJ-4 to 6). A message's verdict
is append-only with no ad to cascade from, so no scratch test makes one: the passed, hidden and
fallback-delivered outcomes are held by the migrations' own proofs under a rollback and by MJA-1 to
MJA-10, and the scratch remover takes a market's message jobs (`scratch-market-rows.ts`).

## Not here

A person's strikes, blocks and limits (phase 2), staff reading (phase 5), and every screen.
