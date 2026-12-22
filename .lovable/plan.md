# LX1 part 2 — plan (changes nothing)

Branch lovable/next, head 4c9cb1231. CI: the last completed run in the evidence is dev a4c35be, run 51059155787, SUCCESS (code tree proven by run 51054233024); no completed run names 4c9cb1231 yet.

## What I read in the doors

- `listing_messaging(p_listing)`: signed out `{open}`; signed in `{open, own, conversation}` (conversation null when none). No refusal.
- Send route: 200 `{conversation, message, seq, state, replay, code?}` (`code` only when hidden); 429 `rateLimited` (+`resetsAt`); 404 `conversationNotFound`; 422 any of: rules `badValue, linkNotAllowed, cardNumber, bankAccount, secretCode` (five, the task says four); gate `accountDeactivated, frozen, acceptanceRequired, noPublicName, listingNotAvailable, conversationEnded, blocked, messagingClosed, paused, messagingLimited`; store `ownListing`.
- `conversation_messages`: adds `head {listing, title, other_name}` and, while not open, `closed` (a gate code; a limit's end is cut off).
- `my_conversations` rows: `ended`. `my_unseen`: `messages` beside `notices` for account and selling (capped at 100), none for admin.
- `conversation_report(…, p_note)`: reasons scam, harassment, spam, minor, other; `badValue:note` when a note comes with another reason, is blank, over 280 or has a control character.
- `standing_state` list rows: `kind`, `listing` (the ad's PUBLIC id, Posting only), `appeal` (state of the newest appeal: I found open, upheld, overturned).
- `seller_away_set(p_until, p_text, p_hide)`: on `{ok, away:true, until, hide}`; off `{ok, away:false}`; refuses notSignedIn, acceptanceRequired, nothingChanged (off when not away), badValue (text 1–1000, until after now and at most 60 days ahead, hide null). `my_seller_tools.away`: `{on, until, text, hide}`.
- Saved ads: `my_saved_listings` was not changed by Away, so an away seller's hidden ad stays in the saved list as it is and its page opens. No change planned.

## Send refusals with no words today

`listingNotAvailable, acceptanceRequired, paused, accountDeactivated, badValue, linkNotAllowed, cardNumber, bankAccount, secretCode` (all draw "Your message could not be sent."). `ownListing` stays unreachable (own ad draws no sheet). I add them to MESSAGE_REFUSALS, so a conversation and its closed line gain them too.

## Files

New, each with its test file beside it:
- `src/features/ad-page/contact-channels.tsx` — the one channel list, lifted out of `BuyerContact`; the block keeps its ids, the sheet passes its own id prefix.
- `src/features/ad-page/listing-messaging.ts` — the read of `listing_messaging` (ReaderError on failure).
- `src/features/messages/message-sheet.tsx` (Sheet on a phone, Dialog from 768 px), `message-sheet-lazy.ts`, `starters.ts` (three codes, keys, "unchanged" test).
- `src/features/messages/away-section.tsx`, `away-form.tsx`, `away-form-lazy.ts`, `away-refusals.ts` (or a family in safety-refusals.ts).
- `src/features/messages/closed-words.ts` — a `closed` code to its sentence through MESSAGE_REFUSALS.

Changed:
- `messages-service.ts`: `sendFirstMessage(listing, clientId, words, starter?)`, `code` on SentMessage, `head` and `closed` on ConversationRead, `ended` on rows, `REPORT_REASONS` + minor, `reportMessage(…, note?)`, strike `kind/listing/appeal`, `away` in SellerTools, `setAway`, `endAway`. MSGS-10 reads five reasons and the note with `other` alone.
- `message-refusals.ts`, `message-composer.tsx` (one optional prop: a draft holder, so the sheet keeps typed words while closed and can read them for the starter test), `use-conversation-poll.ts`, `conversation-view.tsx`, `conversation-row.tsx`, `message-fixture.ts`, `report-message-dialog.tsx`.
- `src/features/account/standing-card.tsx`.
- `src/features/notices/notices-service.ts` (`readUnseen` parses messages), `use-unseen-notices.ts`, `seller-settings-page.tsx`.
- `src/config/panels.ts`, `panels.types.ts`, `src/components/shell/use-panel-dots.ts`, `app-rail.tsx` (the Messages row's count).
- `src/features/ad-page/ad-page-refusals.ts`, `contact.ts`; `src/features/posting/preview/listing-detail.tsx` (block through the one refusal reader, `contactHeld` link); `src/routes/l.$slug.tsx` (the tap asks `listing_messaging`, mounts the sheet on demand and `useReplySpeed`).
- `src/lib/message-limits.ts`: the Away text's 1000 and the report note's 280.
- en-base.ts, en-member.ts, en-guide.ts; the manifest rows you send.
- Existing tests extended: messages-service, conversation-view, conversation-row, report-message-dialog, standing-card, use-unseen-notices, seller-settings, listing-detail contact tests, panel dot tests.

## Loaded on demand

The sheet with its composer, starters and service (on the first tap that finds `open`); the Away form with the date control; unchanged: report dialog, appeal dialog, saved replies. The ad page's first download gains only the small `listing_messaging` read, the lazy wrapper and `useReplySpeed`.

## One channel list

`BuyerContact` and the sheet both draw `ContactChannels` with the same state from `revealContact` held by the route; the sheet's button calls the route's existing `onReveal`.

## New English (key — text)

Member layer (see conflict 1):
- messages.sheet.title — Message the seller
- messages.sheet.description — Write to the seller about this ad. (mine, the dialog needs one)
- messages.starter.still_available / is_negotiable / where_is_it — Is it still available? / Is the price negotiable? / Where can I see it?
- messages.starter.hint — You may get an instant answer from the ad's details.
- messages.sheet.others — Other ways to reach the seller
- messages.sheet.showContacts — Show phone and other contacts
- messages.sheet.already — You already wrote to this seller about this ad.
- messages.sheet.open — Open conversation
- messages.sent.delivered / pending / hidden — as the task writes them
- messages.refused.listingNotAvailable — This ad is no longer available.
- Mine, for approval: paused "Messaging is closed for now. Try again a little later."; accountDeactivated "Your account is deactivated, so you can't send messages."; badValue "Write a message of 1 to 1,000 characters."; linkNotAllowed "Links to other sites can't be sent."; cardNumber "Card numbers can't be sent."; bankAccount "Bank account numbers can't be sent."; secretCode "Never send a code or a password."; acceptanceRequired goes to the acceptance screen as the block does.
- messages.row.ended — Ended
- messages.report.reason.minor — Seems under 18; messages.report.note — Tell us in a few words; messages.report.minorLine — Our team reads this report. Nothing happens to their account before that.; messages.report.refused.badNote — Write 1 to 280 characters, or leave it empty.
- standing.seeAd — See the ad; standing.appeal.upheld — "Your appeal was answered. The strike stands." (mine)
- away.title "Away mode" (mine); away.off; away.set "Set time away"; away.backOn "Back on"; away.hide; away.keep; away.daysRun; away.answer "Answer to buyers"; away.default "I'm away until {date}. I'll answer when I'm back."; away.turnOn; away.onHidden; away.onVisible; away.change; away.back "I'm back"; away.welcome; mine: away.refused.badDate "Choose a day from tomorrow to {date}.", away.refused.badText "Write 1 to 1,000 characters.", away.failed "Your time away could not be saved."

Base: adPage.contact.heldStep "See your account standing" (mine); shell.panelUnreadMessages "{panel}: {count} unread messages" and shell.panelUnseenBoth "{panel}: {notices} unread notifications, {messages} unread messages" (mine).
Guide: sellerSettings.guide.part.away "Hide your ads, or leave an answer, while you are away." (mine).

## Conflicts and questions for your ruling

1. Word layer. The layer check (strings-layers.ts) walks `import()` too, and the ad page declares no layer: every key the sheet, the composer, the note and MESSAGE_REFUSALS name (about 35 existing member keys plus the new ones) would be judged base and ride in every page's first download. I propose the sheet draws inside `StringsLayerGate layers={["member"]}` (as the Guide sheet names its own layer); the check then needs a rule for that, which is your file. Which way?
2. The dot. The task puts it on the switcher and the phone's menu button; INC-1659 took the mark off both (top tabs, bottom bar and rail rows carry it). I plan the existing three places.
3. Does the tab title's count include messages? I plan no change.
4. "See the ad": `listing` is the public id; a refused ad has no public page and My listings takes the internal id. Link to `/l/<id>` only, or keep "Appeal from the ad, in My listings" beside it?
5. Appeal results: which words for upheld, and can any other state reach the card?
6. Away's last day: the end of day 60 can pass the door's 60 days. I plan the calendar to end on day 59.
7. Away turned off keeps its text in the door; the task fills the default sentence. I follow the task.
8. `hidden` after a send: the route's `code` is a policy code; I plan its short name through `policyName`.
9. "Show phone and other contacts" is five words against the label rule; send the shorter text if you want one.
10. docs/** is closed, while H1 asks for docs/features/conversations.md in the same change. I leave it to you.
11. The ad page's ceiling (263, at its edge) will move by the read, the hook and the wrapper: your line.

## e2e readers (listed only, none touched)

`e2e/ad-page.spec.ts` (listing-contact-show, -sign-in, -phone, -telegram, -bar, listing-detail-channel, listing-detail-seller), `e2e/legal-certify.spec.ts` (listing-contact-show, -phone), `e2e/sage-ad-page.spec.ts` (listing-contact-show, listing-detail-seller), `e2e/supabase-door.spec.ts` (listing-contact-sign-in), `e2e/admin-screening.spec.ts` (listing-detail-channel). No spec reads the panels' counts, Seller settings' sections, the conversation or the standing card by id. With messaging off, the tap adds one `listing_messaging` call and then reveals as today.

## Checks in the build turn

`bunx vitest related --run` on the touched sources; the touched tests alone; the tree censuses; `scripts/conformance` (CF-MSG-8, CF-MSG-13, strings-layers, user-facing); `scripts/doors/check-doors` and its allowlist; `scripts/test-ids.test.ts`; `bun run i18n:usage`; prettier; `bunx eslint --max-warnings 0`. Red until your Amharic: typecheck on the am files, CF-SL-2, CLL-3. Build, budgets and browser tests are yours.
