# LX1 part 3 — plan: the conversation menu, Report, Block, End, the warning, the standing card, saved replies, the reply-speed line

CI first: dev `6c1ced0` SUCCESS, run 50777875608 (lanes skipped; the tree proven by run 50773503155 on `caa9c7e`). Head `6c1ced003`, tree clean. Nothing is changed in this turn.

## Mechanism
`src/features/messages/messages-service.ts` gains every call; refusals through `readRefusal`/`refusalText` over new typed families (door-family.ts); a strike's reason through `sellerWords`. No new mechanism, no new package.

## The doors, as read (generated types; migrations 20261219160100/160200/160300/160400; no later migration redefines them)
- `conversation_block(p_conversation)` → `{ok, blocked}`; refuses badValue, conversationNotFound, nothingChanged (same conversation, same blocker), gate codes; dial `conversation_mark`.
- `conversation_end(p_conversation)` → `{ok, ended}`; same codes; nothingChanged when either party ended it.
- `conversation_report(p_conversation, p_seq, p_reason)` → `{ok, case}`; reasons the door admits: spam, scam, harassment, offensive, other (five; the task draws four). badValue also for a `seq` that is not the other person's delivered message (detail `seq`); nothingChanged = already reported by me; dial `message_report`.
- `conversation_messages` → `open` (the gate's answer for the caller), `blocked_by_me` (any unlifted block of this person by me, in any conversation), `warn` only on the other person's delivered message. No key says "ended".
- `my_standing()` → `{posting:{strikes, limit_ends}, messaging:{strikes, limit_ends}, strikes, frozen, list:[{id, track, code, step, severe, at}]}`. A list row has no item kind, no ad id and no appeal state.
- `appeal_strike(p_strike, p_sentence)` → `{ok, level:1}`; refuses badValue (detail `strike`, `kind`, `sentence`), severeNoAppeal, notRefused, personDecided, appealWindowClosed, alreadyAppealed, unknownDial, gate codes; dial `appeal`.
- `my_seller_tools()` → `{away:{on, until, text}, replies:[{reply, text}], reply_speed:{minutes, answered}}`. It does not answer the allowed number of replies.
- `saved_reply_set(p_reply, p_text)` (null id adds) → `{ok, reply}`; badValue (empty or over `message_body_limit()`; detail `reply` for an id not mine), savedReplyLimit, unknownDial; dial `seller_tools`. `saved_reply_delete(p_reply)` → `{ok}`; badValue, nothingChanged.
- `seller_reply_speed(p_listing text)` → null (id not a public id's shape, or ad not live) or `{minutes: number|null}`; not wrapped, so a refusal is a thrown error.

## Files
New, under `src/features/messages/` (each with its test file beside it):
- `safety-refusals.ts` — families REPORT_REFUSALS, BLOCK_REFUSALS, END_REFUSALS (one per door: `nothingChanged` says a different thing in each), each with its next step.
- `conversation-menu.tsx` — the "⋯" trigger (static, in the head) and its three items; DropdownMenu from 768 px, Sheet on a phone (`useIsMobile`).
- `report-message-dialog.tsx` + `-lazy.ts`, `conversation-confirm.tsx` + `-lazy.ts` (Block and End, AlertDialog), `saved-replies-picker.tsx` + `-lazy.ts` — each through `resilientLazy`, failure through `reportOnDemandFailure`.
- `message-warning.tsx` — the banner joined to a warned message.
- `saved-replies-section.tsx`, `saved-reply-refusals.ts` — Seller settings' section (list, Add, Edit, Delete) through Field.
- `reply-speed.ts` — the bands (60, 360, 1440) and `replySpeedKey(minutes)`; pure, no service import.
New, under `src/features/account/`: `standing-card.tsx`, `standing-refusals.ts`, `strike-appeal-dialog.tsx` + `-lazy.ts`.

Changed:
- `messages-service.ts` (+ test): `blockConversation`, `endConversation`, `reportMessage`, `readStanding`, `appealStrike`, `readSellerTools`, `saveReply`, `deleteReply`, `readReplySpeed`; `ConversationMessage.warn`.
- `conversation-view.tsx` (+ states test), `message-bubble.tsx`, `message-composer.tsx` (+ test: a picked reply enters the box), `messages-page.tsx` (passes `role`), `message-fixture.ts`, `message-keys.ts`.
- `account-overview.tsx` (+ AOV test): the card as the second Section, its own query, like the notices card.
- `notices/seller-settings-page.tsx` (+ test): the section and its Guide part.
- `posting/seller-line.tsx` (+ test): optional `replyMinutes`; `posting/preview/listing-detail.tsx`: `ListingDetailView.sellerReplyMinutes`; `src/routes/l.$slug.tsx`: the read after first paint, buyer's page only.
- `en-member.ts`, `en-base.ts`, `en-guide.ts`; `scripts/conformance/messages-codes-allowlist.txt` (the savedReplyLimit line removed); `scripts/doors/check-doors-allowlist.txt` line 162 (seller_reply_speed, removed: I now call it); user-facing manifest rows and allowlist lines as you give them.

## Lazy
On demand: the report dialog, the Block/End confirm, the appeal dialog, the saved-replies picker (and its `my_seller_tools` read). Static: the menu trigger, the warning banner, the standing card with `sellerWords`, Seller settings' section, the reply-speed line. The route entries import nothing new.

## English strings
en-member.ts:
- `messages.menu.open` Conversation options · `messages.menu.report` Report · `messages.menu.block` Block · `messages.menu.end` End conversation
- `messages.report.title` Report a message · `.pick` Which message? · `.why` What is wrong with it? · `.reason.scam` Scam or fraud · `.reason.harassment` Abusive or threatening · `.reason.spam` Spam · `.reason.other` Something else · `.alsoBlocks` We'll also block this person, so they can't message you. · `.send` Send report · `.sending` Sending… · `.thanks` Thanks, we'll look at it. · `.blockFailed` Your report was sent, but we couldn't block this person. · `.blockRetry` Block again
- `messages.report.refused.already` You've already reported this message. · `.gone` This message is no longer there. Choose another. · `.failed` Your report could not be sent.
- `messages.block.title` Block {name}? · `.titleNoName` Block this person? · `.body` They can't message you about any ad. You can still read this conversation. Only ethio.com support can undo a block. · `.yes` Block · `.refused.already` You've already blocked this person. · `.failed` This person could not be blocked.
- `messages.end.title` End this conversation? · `.body` Neither of you can send more messages here. No one is penalised. · `.yes` End conversation · `.refused.already` This conversation has already ended. · `.failed` The conversation could not be ended.
- `messages.warn` Be careful: never send money before you see the item.
- `messages.saved.open` Saved replies · `.none` No saved replies yet. · `.add` Add one in Seller settings
- `savedReplies.title` Saved replies · `.intro` Short answers you can drop into a message. · `.empty` No saved replies yet. · `.add` Add saved reply · `.label` Reply text · `.save` Save reply · `.saving` Saving… · `.edit` Edit · `.delete` Delete · `.deleteTitle` Delete this saved reply? · `.refused.limit` You have the most saved replies allowed. Delete one to add another. · `.refused.badText` Write a reply of up to {max} characters. · `.refused.gone` This saved reply is no longer there. · `.failed` Your saved reply could not be saved.
- `standing.title` Your account standing · `.clear` No restrictions on your account. · `.track.posting` Posting · `.track.messaging` Messages · `.limit.posting` You can't post ads until {date}. · `.limit.messaging` You can't send messages until {date}. · `.frozen` Posting and messaging are paused until our team reviews your account. · `.reason.general` This broke our rules. · `.adAppeal` Appeal from the ad's page · `.appeal.open` Appeal · `.appeal.title` Appeal this strike · `.appeal.label` Why is this wrong? · `.appeal.send` Send appeal · `.appeal.sent` Appeal sent · `.loadError` your account standing
- `standing.appeal.refused.alreadyAppealed` You have already appealed this strike. · `.appealWindowClosed` The time to appeal this strike has passed. · `.severeNoAppeal` This kind of strike cannot be appealed. · `.notRefused` This strike no longer stands. Read your standing again. · `.personDecided` A member of our team decided this. It cannot be appealed. · `.badSentence` Write one sentence of up to 500 characters. · `.failed` Your appeal could not be sent.
en-base.ts (the ad page loads the base layer only): `adPage.seller.reply.hour` Usually replies within an hour · `.hours` Usually replies within a few hours · `.day` Usually replies within a day
en-guide.ts: `sellerSettings.guide.part.savedReplies` Short answers you keep for buyers' common questions. · `account.guide.part.standing` Any limit on your account, and how to appeal.
Reused: `common.cancel`, `messages.composer.retry`, `messages.blockedByMe`, `failure.gone`, the shared rate words with their time.

## sellerWords and a Messages strike
No. A strike's code is any policy code. `SELLER_WORDS` words the 27 seeded `rule`/`fixable` codes; the five `severe` codes (child_safety, trafficking, violence_terror, intimate_no_consent, provider_block) and any code staff add later answer null, which today's readers say as `screening.reason.general`: "This ad does not meet our posting rules." Every worded sentence also speaks of an ad ("The ad insults…", "…cannot be sold"). My plan: null draws the new `standing.reason.general`, never the ad's general line; a worded code draws its sentence as it is, on both tracks.

## Conflicts and decisions for your ruling
1. Ended: the door says only `open`. I offer End while `open`; a closed conversation keeps Report and Block; `blocked_by_me` keeps Report. After End the screen shows part 1's closed line, since no key tells "ended" from limited, frozen or a closed market.
2. Report then Block: Block is skipped when the conversation already reads `blocked_by_me`. If the report lands and the block fails, the dialog thanks, says the block failed and offers "Block again" (the block only; a second report would be `nothingChanged`).
3. Report with no delivered message of the other person: the Report item is not drawn.
4. Standing rows carry no ad id: a Posting strike links to /my-listings, not to its ad.
5. Standing rows carry no appeal state: Appeal shows on every Messages strike not severe, "Appeal sent" lasts for the visit, and after a reload a second press reads `alreadyAppealed`. A door change (Cursor's) would mend 4 and 5.
6. `my_seller_tools` gives no maximum: Add is always offered and the limit's sentence comes from the refusal. The box bounds text at `SEND_TEXT_HARD_MAX` (4,000); a lower site limit answers badValue.
7. The three reply-speed sentences are base words, so `shared-shell.js` grows on every page (about 100 B); `readReplySpeed` in messages-service is imported by the ad page's route. Yours to measure; say if the read should live elsewhere.
8. The two Guide parts are my addition; drop them if not wanted.
9. `unknownDial` and `badValue` on ids the screen made are declared `unreachable`/`generic` in the families, as part 1 did.

## e2e readers (listed only; none touched)
- Conversation and messages (doors, no screen ids): `e2e/messages-deny.spec.ts`, `messages-judge.spec.ts`, `messages-safety.spec.ts`, `messages-seller-tools.spec.ts`, `helpers/messages-scene.ts`.
- Account page: `e2e/layout.spec.ts` (`account-page-shell`, `account-profile-card`), `press.spec.ts` (`account-page-shell`), `legal-history.spec.ts` (`account-legal-card`, `account-open-legal`), `my-listings-page.spec.ts` (`account-listings-counts`, `account-open-listings`), `post-wizard-bundle2.spec.ts` (`account-profile-name`, `account-profile-channels`).
- Seller block: `e2e/ad-page.spec.ts`, `sage-ad-page.spec.ts`, `post-wizard-place.spec.ts` (`listing-detail-seller`), `admin-screening.spec.ts` (`-name`, `-alias`), `name-check-queue.spec.ts`, `seller-name-hidden.spec.ts` (`-name`).
- Seller settings page: no spec reads `seller-settings-page`.
No existing test id is renamed or removed.

## Already built
The share step (step-review.tsx) and the removed-message state: nothing to do.

## Not run
No check, build or browser test in this turn.
