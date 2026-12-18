# Conversations — the store (Stage 3 b1)

The database and server half of one person writing to another about an ad: three tables, one gate,
one write door, four read and mark doors, the rules a text passes, and the one send route. Nothing
here delivers a message: a stored message waits in state `pending` for the judge (task b2), and no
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

## Not here

Delivery and the judge (b2), a person's strikes, blocks and limits (phase 2), staff reading
(phase 5), and every screen.
