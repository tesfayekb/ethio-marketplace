/**
 * lovable-lx2 part 2b (decision D) — THE MAIL LAYER: the words of every mail the site sends, read
 * by the server alone (src/server/mail/mail-words.ts, through `shippedCatalogues`): a subject and
 * a body for every notice event of src/lib/notice-events.ts and for the two letters of the Contact
 * road (`case.confirm`, `case.reply`), and the three frame words; then the words the server sends
 * outside the site in other forms: the Telegram bot's answers (`mail.bot.…`) and a channel post's
 * words (`mail.channel.…`). NO page shows a key of this file and no route or gate declares the
 * layer, so no page downloads it (scripts/conformance/strings-layers.ts;
 * src/i18n/mail-words.census.test.ts).
 *
 * A subject holds at most 60 characters. A body is one or two sentences that say what happened and
 * never quote a person's words, an amount, a phone number or a rule's inner name. A word names no
 * fact as a slot unless the census lists it for its event.
 */
export const enMail = {
  "mail.open": "Open on ethio.com",
  "mail.footer.why": "You get this e-mail because of your account or your message on ethio.com.",
  "mail.footer.off": "Stop these e-mails",
  "mail.case.confirm.subject": "Confirm your e-mail address",
  "mail.case.confirm.body":
    "You wrote to ethio.com. Confirm your e-mail address with the link below, so that we can answer you.",
  "mail.case.reply.subject": "ethio.com Support answered you",
  "mail.case.reply.body": "This is our answer to your message.",
  "mail.ads.saved_gone.subject": "An ad you saved is gone",
  "mail.ads.saved_gone.body": "An ad you saved was sold or removed. Open your saved ads to see it.",
  "mail.ads.saved_news.subject": "New in your saved searches and ads: {count}",
  "mail.ads.saved_news.body":
    "New ads for your saved searches: {ads}. Saved ads with a lower price: {drops}.",
  "mail.appeal.result.subject": "Your appeal has an answer",
  "mail.appeal.result.body": "We read your appeal and decided. Open ethio.com to read the answer.",
  "mail.cases.answered.subject": "ethio.com Support answered you",
  "mail.cases.answered.body":
    "We answered your request. Open it to read the answer and to write back.",
  "mail.listing.held.subject": "Your ad is waiting for a review",
  "mail.listing.held.body": "A person is reviewing your ad. We tell you when it is decided.",
  "mail.listing.needs_edits.subject": "Your ad needs a few changes",
  "mail.listing.needs_edits.body":
    "Your ad needs a few changes before it can go live. Open it to see what to change.",
  "mail.listing.person_decision.subject": "A person reviewed your ad",
  "mail.listing.person_decision.body":
    "A person reviewed your ad and decided. Open it to see the decision.",
  "mail.listing.refused.subject": "Your ad was not accepted",
  "mail.listing.refused.body": "Your ad was not accepted. Open it to see why, and what you can do.",
  "mail.messages.received_buying.subject": "A seller sent you a message",
  "mail.messages.received_buying.body":
    "A seller sent you a message. Open it to read it and to answer.",
  "mail.messages.received_selling.subject": "A buyer sent you a message",
  "mail.messages.received_selling.body":
    "A buyer sent you a message about your ad. Open it to read it and to answer.",
  "mail.messages.received_shop.subject": "A buyer sent your shop a message",
  "mail.messages.received_shop.body":
    "A buyer sent your shop a message. Open it to read it and to answer.",
  "mail.messages.report_closed.subject": "We finished looking at your report",
  "mail.messages.report_closed.body":
    "We finished looking at your report. Thank you for telling us.",
  "mail.questions.published.subject": "The seller answered your question",
  "mail.questions.published.body":
    "The seller answered your question, and the answer stands under the ad. Open the ad to read it.",
  "mail.questions.to_answer.subject": "Someone asked a question under your ad",
  "mail.questions.to_answer.body":
    "Someone asked a question under your ad. Open your questions to answer it.",
  "mail.shop.member_changed.subject": "Your shop's members changed",
  "mail.shop.member_changed.body":
    "A member of your shop was added, removed or given a new role. Open your shop to see its members.",
  "mail.shop.strike.subject": "A reply from your shop broke the rules",
  "mail.shop.strike.body": "A reply from your shop broke our rules. Open it to see what happened.",
  "mail.staff.ai_credit_low.subject": "An AI provider's credit is low",
  "mail.staff.ai_credit_low.body":
    "An AI provider's credit is running out. Open the AI features page to add to it.",
  "mail.staff.ai_provider_back.subject": "An AI provider is back",
  "mail.staff.ai_provider_back.body": "An AI provider that had stopped is working again.",
  "mail.staff.ai_provider_stopped.subject": "An AI provider has stopped",
  "mail.staff.ai_provider_stopped.body":
    "An AI provider refuses our calls until credit is added. Open the AI features page to see it.",
  "mail.staff.item_failed.subject": "An item could not be checked",
  "mail.staff.item_failed.body":
    "An item could not be checked after three tries. Open the staff panel to look at it.",
  "mail.staff.legal_case.subject": "A new legal request is waiting",
  "mail.staff.legal_case.body":
    "A new legal request is waiting in the staff Inbox. Open it to take it.",
  "mail.staff.privacy_case.subject": "A new privacy request is waiting",
  "mail.staff.privacy_case.body":
    "A new privacy request is waiting in the staff Inbox. Open it to take it.",
  "mail.staff.setting_changed.subject": "A screening setting was changed",
  "mail.staff.setting_changed.body":
    "A screening setting was changed. Open the staff panel to see which one.",
  "mail.staff.severe_hold.subject": "An ad is held for a person's decision",
  "mail.staff.severe_hold.body":
    "An ad is held and waits for a person's decision. Open the staff panel to decide.",
  "mail.staff.standing_case.subject": "A case waits for a decision",
  "mail.staff.standing_case.body":
    "A case about a person waits for a decision in the staff Inbox. Open it to decide.",
  "mail.staff.support_case.subject": "A new Support request is waiting",
  "mail.staff.support_case.body":
    "A new Support request is waiting in the staff Inbox. Open it to take it.",
  "mail.standing.limit.subject": "Your account is limited for a while",
  "mail.standing.limit.body":
    "Your account is limited for a while because of our rules. Open your account to see what is limited, and until when.",
  "mail.standing.paused.subject": "Your account is paused",
  "mail.standing.paused.body":
    "Your account is paused. Open your account to see why, and to appeal.",
  "mail.standing.strike.subject": "Something you posted broke the rules",
  "mail.standing.strike.body":
    "Something you posted broke our rules. Open your account to see what happened.",
  "mail.bot.linked":
    "Linked. When something waits for you on ethio.com, we tell you here. To stop, send /stop",
  "mail.bot.start":
    "To get your notices here, open your notification settings on ethio.com and link Telegram there.",
  "mail.bot.dead_code":
    "This link no longer works. Open your notification settings on ethio.com and link Telegram again.",
  "mail.bot.stopped": "Stopped. We no longer write to you here.",
  "mail.bot.other": "Nobody reads messages sent here. Write to us on ethio.com/contact",
  "mail.channel.see": "See the ad",
  "mail.channel.sold": "Sold",
  "mail.channel.gone": "No longer available",
} as const;
