# LX1 part 1 — the message screens (INC-1689) and the account overview's failed read (INC-1692): the plan

CI first: dev `deba126ea`, run 50726679750, SUCCESS (no failed job; e2e and guards files hold no failure). Head is `deba126ea`, tree clean. Nothing is changed in this turn.

## What I read (the doors' answers)

- `my_conversations(p_role, p_archived, p_before, p_before_id, p_limit ≤ 50)` → `{ rows: [{ conversation, listing (public id), title, other_name, last_message_at, unread, archived }], more }`. Codes: badValue, notSignedIn. A further page starts after the last row's pair (time, id).
- `conversation_messages(p_conversation, p_after_seq, p_limit ≤ 100)` → `{ messages, open, blocked_by_me, seen_seq }`. A message is `{ seq, mine: true, body, state, at }`, or `{ seq, mine: false, body, state: delivered, at, warn }`, or the stub `{ seq, state }` (the other person's hidden one). Codes: badValue, conversationNotFound, notSignedIn, unknownDial.
- `conversation_seen(p_conversation, p_seq)` → `{ ok, last_seen_seq }`; `conversation_archive(p_conversation, p_archived)` → `{ ok, archived }` (also nothingChanged).
- `my_unseen()` → `{ panels: { account: { notices }, selling: { notices }, admin: { notices } | null } }`. It holds no message count.
- `POST /api/messages/send`, body `{ listing? | conversation?, client_id, text ≤ 4000 }` (strict, exactly one of the two) → 200 `{ ok, conversation, message, seq, state: pending|delivered|hidden, replay, code? }`; 422 `{ error: <code> }`; 404 conversationNotFound; 429 rateLimited `{ resetsAt? }`.
- Photo: none in `my_conversations`' rows, and no category either, so the row cannot draw a category glyph; it draws the Messages icon.
- The sweep: not owed. `src/server/jobs/message-sweep.ts` does not exist, and `src/server/jobs/message-minute.ts` says the screening run claims message jobs, "so no sweep exists". `scripts/conformance/messages-store.test.ts:324` still names `message_sweep` in a list (reported, untouched).

## Conflicts and questions for the ruling

1. Panel counts: `my_unseen` carries notices only, so a Messages row has no count to read through the one unseen reader. Either the row ships without a count until the door answers `messages`, or the count is the sum of `unread` in the inbox's first page (a second read on every page). I recommend no count now.
2. "Ended" row: `my_conversations` has no ended mark, so the inbox cannot draw it. Left out until the door answers one.
3. The conversation's head: `conversation_messages` answers no title, ad id or name, and no reason for `open: false`. Plan: the head comes from the inbox row of the same id (kept list, then archived); when no loaded row holds it, the head reads "Conversation" with no ad link. `open: false` draws one neutral closed line with a link to the ad (where Show contact is); `blocked_by_me` has its own line. "Ended" and "messaging closed" cannot be told apart by a read; the exact sentence shows only when a send is refused.
4. "Open conversation" on the ad page: no door says whether a conversation about this ad exists. Plan: the button reads "Open conversation" only after a send answered here, or when the buyer inbox's first page (asked when the sheet opens) holds the ad. Otherwise a first send joins the existing conversation, as the store does.
5. No market flag reaches the ad page, so the button shows in every market and a closed market is said only after Send (`messagingClosed`).
6. The safety page: none exists (`footer.safety` is a row without an address). The notice ships without a link unless you name one.
7. Layers: the ad page declares no member layer, so the sheet's words (button, composer, notice, refusals) go in `en-base.ts` and grow every page's catalog. The inbox and conversation words go in `en-member.ts`.
8. Labels: "Message the seller" and "Go to my ads" break the label rule (two or three words, no article). I propose "Message seller" and "My ads".
9. `contactHeld` is `owed` in `CONTACT_REFUSALS` with line 42 of `scripts/conformance/door-words-allowlist.txt`; wording it makes that line stale. I need your leave to remove it.
10. `savedReplyLimit` is answered by `saved_reply_set`, which no screen calls in this part. Wording it now needs a family over a door nobody calls; I recommend its allowlist line stays until phase 3 (eight lines removed now).
11. The six gate codes (blocked, conversationEnded, frozen, messagingClosed, messagingLimited, noPublicName) reach these screens from the route, so the family declares them `also: route`. `messagingLimited` carries its end date and gets `when` words.
12. Paging: I reuse `useNoticePages` by widening its page type to `{ items, next }` (one type line in `src/features/notices/use-notice-pages.ts`); the service packs the pair into `next`.
13. `/my-listings/messages/<id>` is not a panel row, so `src/components/shell/breadcrumbs.tsx` needs the Messages row for addresses under it (with its test).
14. Sign-in return: back to the ad's contact block (`#contact`), as Show contact; the sheet does not reopen by itself.
15. Enter sends when `useIsMobile` is false; on a phone Enter is a new line.
16. The composer imports `SEND_TEXT_HARD_MAX` from `src/lib/schemas/messages.ts`, which brings zod into the on-demand chunk only.

## Files

New, under `src/features/messages/`:
- `messages-service.ts` + `messages-service.test.ts` (MSGS-): the four doors and the send route (`callRoute`), every answer checked for shape, failures as ReaderError; the client id from `crypto.randomUUID()`.
- `message-keys.ts`, `message-words.ts`, `message-refusals.ts` + `message-refusals.test.ts` (MREF-): the family and each code's sentence and next step.
- `conversation-list.tsx`, `conversation-row.tsx` + `conversation-list-states.test.tsx` (MINB-).
- `messages-page.tsx` (role as a prop; list and the conversation's outlet) + `messages-page-states.test.tsx` (both panels).
- `conversation-view.tsx`, `message-bubble.tsx`, `first-message-notice.tsx` + `conversation-view-states.test.tsx` (MCNV-).
- `message-composer.tsx` + `message-composer.test.tsx` (MCMP-); `use-conversation-poll.ts` + test (MPOL-).
- `message-seller-sheet.tsx`, `message-seller-sheet-lazy.ts` + `message-seller-sheet.test.tsx` (MSHT-).

New routes (each `ssr: false`, `requireSignedIn`, `strings: ["member"]`, code-split by the router): `src/routes/account_.messages.tsx`, `account_.messages.$conversation.tsx`, `my-listings_.messages.tsx`, `my-listings_.messages.$conversation.tsx`; the generated route tree follows.

Changed:
- `src/config/panels.ts` + `panels.test.ts`: `ml-messages` gains `/my-listings/messages`; Account gains `ac-messages` at `/account/messages`.
- `src/features/posting/preview/listing-detail.tsx` + `listing-detail.test.tsx`: `contact.message` (label, tap) draws the button beside Show contact; `src/routes/l.$slug.tsx` passes it and mounts the sheet through `resilientLazy` on the first tap.
- `src/features/ad-page/ad-page-refusals.ts`, `contact.ts` + tests: `contactHeld`'s words.
- `src/components/shell/breadcrumbs.tsx` + test; `src/features/notices/use-notice-pages.ts` (point 12).
- `src/features/account/account-overview.tsx` + a states test (AOV-).
- `src/i18n/locales/en-base.ts`, `en-member.ts`; `scripts/conformance/messages-codes-allowlist.txt` (lines removed only); `docs/features/conversations.md`, `docs/features/panels.md`.

Yours to supply: the `uf` rows, the ceiling lines for the four new pages and any page that grows, the crawl rows, the Amharic.

Lazy: the four routes; the sheet (and the composer with it) behind the ad page's button; the service loads with its page. The ad page's first download gains the button and its two labels only.

## English words

Base (the ad page and the shared composer):
- `adPage.message.button` "Message seller" · `adPage.message.open` "Open conversation" · `adPage.message.signIn` "Sign in to message the seller."
- `messages.sheet.title` "Message the seller" · `messages.sheet.sent` "Your message was sent."
- `messages.composer.label` "Your message" · `.placeholder` "Write a message" · `.send` "Send" · `.sending` "Sending…" · `.tooLong` "A message can hold {max} characters." · `.failed` "Your message was not sent." · `.retry` "Try again"
- `messages.notice.checked` "Messages are checked for safety." · `.keep` "Keep the deal on ethio.com until you meet." · `.pay` "Never pay in advance."
- `messages.refused.blocked` "You can't write in this conversation." · `.conversationEnded` "This conversation has ended." · `.conversationNotFound` → `failure.gone` · `.frozen` "Your account is on hold, so you can't send messages." · `.messagingClosed` "Messaging is not open in {country} yet. You can still use the seller's contact." · `.messagingLimited` "You can't send messages for now." · `.messagingLimitedWhen` "You can't send messages until {when}." · `.noPublicName` "Set a public name before you write." · `.setName` "Set public name" · `.generic` "Your message could not be sent."
- `adPage.contact.held` "Contact details are held while your account has a messaging strike."

Member:
- `messages.title` "Messages" (the page reads `nav.messages`) · `messages.filter.archived` "Archived" · `messages.empty.selling` "No buyer has written to you yet." · `messages.empty.sellingStep` "My ads" · `messages.empty.account` "You have not written to a seller yet." · `messages.empty.accountStep` "Browse ads" · `messages.empty.archived` "No archived conversation." · `messages.more` "Show more" · `messages.row.unread.one` "{count} unread message" · `.other` "{count} unread messages"
- `messages.head.fallback` "Conversation" · `messages.head.viewAd` "View ad" · `messages.back` "All messages" · `messages.none` "No message yet." · `messages.state.pending` "Waiting for a safety check" · `messages.state.hidden` "This message was removed." · `messages.state.sent` "Sent" · `messages.state.seen` "Seen" · `messages.closed` "You can't send messages here right now." · `messages.blockedByMe` "You blocked this person." · `messages.pick` "Choose a conversation."

## The account overview (INC-1692)

Your reading is confirmed: `account-overview.tsx:112-117` turns a failed `readSellerReview` into null, and line 122 hands the notice `profile.error ?? null`, so with only that read failed the notice gets no failure. Plan: each read keeps its own failure and the notice gets the first that failed (session, profile, listings, seller line); test AOV-1 fails only the seller line and reads the notice's reason, written red first. `readMyListings` answers a bare null on failure, so its failure cannot be handed over (reported, not changed). The page error: I found no uncaught throw in the page's code; line 115's `console.error` prints the failed read, and a failure handed as null is the nearest cause I can name. The evidence branch holds no failure file for that run now, so I cannot confirm the thrower.

## Browser tests that read what I touch (Cursor's, untouched)

- Contact block: `e2e/ad-page.spec.ts` (listing-contact-show, -sign-in, -phone, -telegram, -bar, listing-detail-contact, -channel), `admin-screening.spec.ts` (listing-detail-contact, -channel, -channel-label), `legal-certify.spec.ts` (listing-contact-show, -phone), `my-listings-ad.spec.ts` (listing-detail-contact), `sage-ad-page.spec.ts` (listing-contact-show), `supabase-door.spec.ts` (listing-contact-sign-in). No id is renamed.
- Panel rows: `shell.spec.ts`, `submenu.spec.ts`, `press.spec.ts`, `account-saved.spec.ts`, `my-listings-page.spec.ts`, `post-wizard-category.spec.ts` read `rail-item-ml-*`, `rail-item-ac-*` and `post-entry`; none reads `ml-messages`. A new Account row shifts the rows below it.

## Checks in the build turn

Each as its own command: `vitest related` on the touched sources, the tree censuses, `scripts/conformance`, test ids, prettier, eslint, `i18n:usage` (nothing committed). The whole `scripts` suite does not finish here (its git-history tests); no browser test and no page measurement is run by me.
