# lovable-lx2 part 1 — plan (changes nothing)

CI: dev `fedff24` SUCCESS (run 51680363413, tree proven by 51676942720); lovable/next `ec93529` SUCCESS. No red. Branch lovable/next, head fedff2491, tree clean.

## 1. The doors as read

Read in `src/lib/door-codes.generated.ts`, `scripts/doors/manifest.txt` and the three migrations named.

| Door | Answer | Refusals |
| --- | --- | --- |
| `listing_messaging(p_listing)` | `open`, `away_until`, `closed` (null or `blocked`); signed in also `own`, `conversation` | none |
| `listing_questions(p_listing, p_before, p_before_id, p_limit)` | null (ad not live), or `rows[{question, text, answer, published_at}]`, `more`; no `asker_name` today | `badValue` |
| `listing_question_ask(p_listing, p_text)` | `ok, question, state: pending` | acceptanceRequired, accountDeactivated, badValue, blocked, conversationEnded, frozen, listingNotAvailable, messagingClosed, messagingLimited, noPublicName, notSignedIn, ownListing, paused, shopClosed, unknownDial |
| `my_listing_questions(p_before, p_before_id, p_limit)` | `rows[{question, listing, title, text, asker_name, asked_at}]`, `more` | badValue, notSignedIn |
| `listing_question_answer(p_question, p_text, p_public)` | public `ok, question, state: pending`; private `ok, question, conversation, message, state` | the ask's list without ownListing/unknownDial, plus notYourListing, nothingChanged, rateLimited; `badValue:question` |
| `admin_markets()` | each market gains `features[{feature, state, charges}]` | none |
| `admin_market_feature_ready(p_country, p_feature, p_note)` | `ok, country, feature, state: off` | badValue(:note), nothingChanged, unknownCountry, unknownFeature |
| `admin_market_feature_set(p_country, p_feature, p_on, p_note)` | `ok, country, feature, state` | badValue(:note, :on), launchRequired, notReady, nothingChanged, unknownCountry, unknownFeature |

`listing_contact_refusals` takes `preferred`: `badShape` or `preferredNotShown` on `contact_pref.preferred`. Opening a market turns on every feature that is `off` and does not charge (`market_features_open`); the Open confirm is drawn from that rule.

Codes with no words yet: MESSAGE_REFUSALS lacks `ownListing`, `shopClosed`, `notYourListing`, `nothingChanged`; COUNTRY_REFUSALS lacks `launchRequired`, `notReady`, `nothingChanged`, `unknownFeature` and the `note` tail of `badValue`; the posting family lacks `preferredNotShown`. `unknownDial` is declared unreachable, as today.

## 2. Files and tests

Turn 1 — the seller's choice, the ad page, the sheet, the report line (items 1 to 6, 9)
- `src/features/posting/same-channels.ts` (+`preferredOf`, compare it) — same-channels.test.ts
- `src/features/posting/validate.ts` (`checkContactPref`) — validate.test.ts
- `src/features/posting/step-who.tsx`, new `step-who-preferred.tsx` (the Field; step-who is 1,299 lines) — step-who-preferred.test.tsx
- `src/features/posting/step-review.tsx`, `field-refusals.ts` (`contact_pref.preferred` in both maps), `refusal-text.ts` — their tests
- `src/features/posting/edit-step-changes.ts`, `use-edit-draft.ts`, `src/features/admin-listings/edit-listing.ts`: read only, they already compare by `sameChannels`; tests added in edit-step-changes.test.ts and edit-listing.test.ts for a preference changed alone
- `src/features/ad-page/public-listing.ts` (`preferred`, `messaging`) — public-listing.test.ts
- `src/features/ad-page/listing-messaging.ts` (`away_until`, `closed`) — new listing-messaging.test.ts
- `src/features/ad-page/contact-channels.tsx` (order, the mark, the Messages row) — contact-channels.test.tsx
- `src/features/posting/preview/listing-detail.tsx` (`BuyerContact`, the section's slot), `src/routes/l.$slug.tsx` (`onReveal`) — ad-page-contact.test.tsx
- the four previews (listing-preview.tsx, my-listing-page.tsx, admin-listings/listing-page.tsx, admin-screening/screening-page.tsx): pass the ad's own `preferred` — their tests
- `src/features/messages/messages-service.ts` (+`askQuestion`, `readPublicQuestions`), `message-refusals.ts` — their tests
- `src/features/messages/message-sheet.tsx`, `message-sheet-body.tsx`, new `ask-choice.tsx`, `ask-preview.tsx` — message-sheet.test.tsx
- new `src/features/ad-page/listing-questions.tsx` (shell on the page, rows on demand by `useNearViewport` + `resilientLazy`) — listing-questions.test.tsx
- `src/features/messages/report-message-dialog.tsx` — its test
- locales en-base.ts, en-member.ts; `scripts/conformance/user-facing-manifest.txt` and allowlist rows as you give them; `docs/features` is closed, so the doc lines go in my report.

Turn 2 — the seller's Questions, the notices, the market's features (items 7, 8)
- `src/routes/my-listings_.messages.tsx` (`view`), `seller-messages-page.tsx`, new `seller-questions.tsx`, `question-row.tsx`, `use-seller-questions.ts`; messages-service.ts (+`readMyQuestions`, `answerQuestion`) — messages-route.test.ts, seller-questions.test.tsx
- `src/features/notices/notice-words.ts` (`NoticeLink` gains the two places), `notice-row.tsx` — notice-words.test.ts
- `src/features/admin-countries/market-readiness.ts` (`features`), `countries-service.ts` (+two calls), `use-countries.ts`, `country-refusals.ts`, `country-market-part.tsx`, new `market-features.tsx`, `market-feature-confirm.tsx` — market-readiness.test.ts, market-features.test.tsx, country-market-part.test.tsx, country-refusals.test.tsx
- en-admin.ts, en-member.ts; remove lines 237 and 238 of `scripts/doors/check-doors-allowlist.txt` (grant-without-caller of the two feature doors). No other grant line exists for this part's doors.

## 3. New English strings (key, layer)

Base, downloaded by every visitor of the ad page (8 keys, about 0.5 KB raw, about 0.3 KiB gzip a language in shared-shell.js): `adPage.contact.preferred` "Preferred"; `adPage.contact.messagesRow` "Messages on ethio.com"; `adPage.contact.messagesNotOn` "Messaging on ethio.com is not switched on yet. It is coming soon." (new key, D5; `messagesSoon` retired, one reader: listing-detail.tsx:1618, manifest S2.32); `adPage.contact.sellerClosed` "You can't message this seller right now."; `adPage.questions.title` "Questions and answers"; `.answer` "Seller's answer"; `.more` "Show more questions"; `.ask` "Ask a question". Also base: `post.refusal.preferredNotShown` "Choose a contact that buyers can see." The section's failure line and Retry reuse the failure notice's words.

Member (arrive with the sheet, the posting step or the Seller Centre): `post.who.preferred.label` "Best way to reach you"; `.help` "Buyers see this one first."; `.reset` "Set back to Messages, because buyers don't see that contact."; `messages.sheet.away` "This seller is away until {date}. They'll answer when they're back."; `messages.ask.private` "Private message"; `.privateHelp` "Only the seller sees it."; `.public` "Public question"; `.publicHelp` "Everyone sees it under the ad once the seller answers."; `.preview` "How it will look"; `.previewAnswer` "The seller's answer comes here."; `.noContacts` "Don't write a phone number or an address."; `.send` "Ask in public"; `.sent` "Your question was sent. It shows under the ad once the seller answers it."; `.another` "Ask a public question"; `messages.refused.ownListing` "This is your own ad."; `messages.report.minorNote` "We check what they wrote. A report alone changes nothing on their account." (new key; `minorLine` retired, one reader: report-message-dialog.tsx:267, manifest S24.16); `messages.view.questions` "Questions" (Messages reuses `nav.messages`); `questions.answer` "Answer"; `.public` "Public"; `.publicHelp` "Shows under your ad with the question."; `.private` "Private"; `.privateHelp` "Goes to the buyer as a message."; `.send` "Send answer"; `.sentPublic` "Your answer was sent. It shows under your ad after a short safety check."; `.sentPrivate` "Your answer was sent to the buyer."; `.empty` "No questions to answer."; `.emptyHelp` "When a buyer asks in public, the question waits here for your answer."; `.already` "This question was already answered."

Admin: `admin.countries.features.title` "Features"; `.name.messages` "Messages", `.name.shops` "Shops", `.name.paid_ads` "Paid ads"; `.state.not_ready` "Checks not passed"; `.markReady` "Mark the checks as passed"; `.readyConfirm` "This doesn't switch it on. It only lets it be switched on."; `.confirmOn` "{feature} starts now in {country}."; `.confirmOff` "{feature} stops now in {country}. Nothing is deleted."; `.charges` "It charges people."; `.startWith` "These start with the market: {list}."; `.stayOff` "These stay off: {list}."; `.reason.notReady` "checks not passed"; `.reason.charges` "it charges people"; `admin.countries.error.launchRequired` "Set the launch credits and days first."

Words the task does not give, needed from you (I write none): the choice's group label in the sheet and in the answer box; the answer box's label; each feature's one line of what it does; the reader's words for the states on and off; the note field's label; the words of `notReady`, `unknownFeature`, `nothingChanged` (features), `badValue:note`, `shopClosed`, `notYourListing`; the monetisation link's label if it is not the menu's own word.

## 4. Three facts asked

- The person's own public name is read today by `readSellerIdentity()` (posting-service.ts:1090, `profiles.seller_alias`), by the Account overview's own read and by `my_seller_line`. The preview card needs it in the sheet: I propose `readSellerIdentity`, fetched on demand when Public is chosen; a ruling is asked, since it brings a posting read into the sheet.
- A notice's place is made by `noticeLine` (notice-words.ts): `adLink` builds `/my-listings/$listingId` only when the `listing` fact is a UUID. Both question events carry the ad's public id, so today they draw their sentence with no link at all. Turn 2 gives `questions.to_answer` the Seller Centre's Messages page with `view=questions`, and `questions.published` the ad by its public id (`/l/<id>`).
- The ad page declares no strings layer, so everything it draws before the sheet is base.

## 5. Browser tests that read these screens (Cursor's, untouched)

e2e/ad-page.spec.ts AP-13, AP-23, AP-38, AP-40 (also AP-19 to AP-26 by the manifest); sage-ad-page.spec.ts SAP-2; legal-certify.spec.ts LGC-7; supabase-door.spec.ts SBE-1; my-listings-ad.spec.ts MLA-15; admin-screening.spec.ts SC-13, SC-15; post-wizard-bundle2.spec.ts PW-114, 118, 119, 122, 124, 125, 126, 128, 133, 144, 149, 185; post-wizard-place.spec.ts PW-12, PW-112; MKP-1 to MKP-7 are component tests. No spec reads the Messages pages beyond the crawl's addresses. Every existing test id stays; the block's list keeps `listing-detail-channel` rows, and the Messages row gets an id of its own so counts of channel rows do not change.

## 6. Conflicts and open points

1. Action labels of two or three words with no article: "Mark the checks as passed", "Ask a public question", "Ask a question" break the rule. Shorter texts are asked.
2. `messaging` absent, no channel, the tap answers `open` false: the task gives "coming soon" to `messaging` false alone. I draw "You can't message this seller right now." there; confirm.
3. Reader's markets without the right to write need words for on and off (none given).
4. `docs/**` is closed here, but H1 asks for the feature docs in the same change: the lines go in the report.
5. listing-detail.tsx (1,671 lines) and step-who.tsx grow only by calls; the new parts are files of their own.
6. The ad page's first download grows by the section's shell, the mark and the Messages row in listing-detail.js and l._slug.js, and the base words; I name it chunk by chunk and change no ceiling.
7. Gotchas met: the review's own step map and the edit mappings move together with `contact_pref.preferred` (both in turn 1).

## 7. Checks each build turn runs

`bunx vitest related --run <the touched source files>`; the tree censuses' command; `bunx vitest run scripts/test-ids.test.ts`; `bunx vitest run scripts/conformance/user-facing.test.ts scripts/conformance/strings-layers.test.ts scripts/conformance/door-words.test.ts`; `bunx vitest run src/features/messages src/features/ad-page src/features/posting src/features/admin-countries src/features/notices`; `bunx prettier --check` and `bunx eslint --max-warnings 0` on the touched files; the build entry; then the write-back of every non-task path. The sandbox's Git-dependent conformance reds are named as before; CF-SL-2 stays red until the Amharic arrives.
