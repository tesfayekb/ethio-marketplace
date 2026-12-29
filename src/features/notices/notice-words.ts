import type { NoticePanel } from "@/config/panels.types";
import { PUBLIC_ID_RE } from "@/features/ad-page/address";
import type { SellerMessagesSearch } from "@/lib/shop-search";
import type { MessageKey } from "@/i18n";
import { NOTICE_EVENTS, type NoticeEvent } from "@/lib/notice-events";
import { ownValue } from "@/lib/own-key";
import { UUID_RE } from "@/lib/uuid";

/**
 * Stage 2 (DEC-490) — THE FIXED WORDS OF A NOTICE. A notice arrives as an event key and a small
 * object of code-shaped facts (never anyone's words); this module is the one place that turns the
 * pair into our own sentence, an optional second line and the place the row leads to. An event or
 * a fact value with no line here is said by `notices.general`, never by its raw key. Read by the
 * member's list, the staff's list, the account card and the header's count.
 * Guard: notice-words.census.test.ts (an event's key drawn anywhere else is refused).
 */
export type NoticeFacts = Readonly<Partial<Record<string, string>>>;
export type NoticeInput = { event: string; facts: NoticeFacts };

/** Where a row leads: a member's own ad, or a staff page (AI and safety, AI features). */
export type NoticeLink =
  | { to: "/my-listings/$listingId"; params: { listingId: string } }
  | { to: "/admin/inbox"; search: { desk: "support" | "privacy" | "legal" } }
  | { to: StaffPage };
type StaffPage =
  // lovable-lx2 part 2a: the staff Inbox's reports
  | "/admin/inbox/reports"
  | "/admin/safety/exceptions"
  | "/admin/safety/dials"
  | "/admin/safety/policy"
  | "/admin/safety/languages"
  | "/admin/safety"
  | "/admin/safety-stop"
  | "/admin/ai";

/**
 * lovable-lx2 part 1 — a place a member's row leads to by the place's own words, where no ad's
 * title can carry the link: the panel doors answer `listing` null for the two question events (their
 * fact is the ad's public id, and an answer's reader does not own the ad). The questions that wait
 * for an answer, and the ad a published answer stands under.
 *
 * lovable-lx2 part 2b (INC-1746) — and every other place a member's notice leads to that is no ad
 * of their own: an answered request (its fact `case`), a message's conversation (its fact
 * `conversation`, in the inbox of the side the person is on), and the person's own standing on
 * Account. A fact that is missing or of another shape leads to the place's list, never nowhere.
 * notice-places.test.ts lists every member event with its place, or why it has none.
 */
export type NoticePlace =
  | {
      to: "/my-listings/messages";
      search: SellerMessagesSearch;
      label: MessageKey;
    }
  | { to: "/account/messages"; search: { c?: string }; label: MessageKey }
  | { to: "/account/requests"; search: { r?: string }; label: MessageKey }
  | { to: "/account"; label: MessageKey }
  | { to: "/account/saved" | "/account/saved-searches"; label: MessageKey }
  | { to: "/my-listings/shop"; label: MessageKey }
  | { to: "/l/$slug"; params: { slug: string }; label: MessageKey };

export type NoticeLine = {
  key: MessageKey;
  second?: MessageKey;
  link?: NoticeLink;
  place?: NoticePlace;
};

export const GENERAL_NOTICE: MessageKey = "notices.general";
/** The list's own labels: the unseen mark, the next page, the empty line. */
export const NOTICE_LABELS = {
  unseen: "notices.unseen",
  more: "notices.more",
  empty: "account.overview.noNotifications",
} as const satisfies Record<string, MessageKey>;

/** Stage 3 (LS3A, DEC-659) — each panel's own empty line; the Account panel's says where the ad notices are. */
export const NOTICE_EMPTY = {
  account: "notices.empty.account",
  selling: "notices.empty.selling",
  admin: "notices.empty.admin",
} as const satisfies Record<NoticePanel, MessageKey>;

/**
 * Stage 3 (LS3A, DEC-664; LS3B, INC-1658) — the settings section's own labels. `link` names the
 * link a Notifications page draws to its panel's section; `inApp` the way every notice goes out and
 * no one may switch off.
 */
export const NOTICE_SETTINGS = {
  link: "notices.settings.title",
  loading: "notices.settings.loading",
  required: "notices.settings.required",
  inApp: "notices.channel.inApp",
  staffWork: "notices.settings.staffWork",
} as const satisfies Record<string, MessageKey>;

/** The section's id on a panel's Settings page: the anchor a Notifications page's link leads to. */
export const NOTICE_SETTINGS_ANCHOR = "notifications";

/** The words of a switch the door refuses because the notice is required (NOTICE_REFUSALS). */
export const NOTICE_NOT_EDITABLE = "notices.refusal.notEditable" satisfies MessageKey;

/**
 * Stage 3 (LS3A, DEC-664; LS3B) — a kind of notice, as the settings list draws it: its short name,
 * one line of what it tells, and who it is for. The audience sits beside the name because the
 * settings door answers the member kinds alone: the Admin page lists the staff kinds from here.
 */
type NoticeKind = { name: MessageKey; tells: MessageKey; audience: "member" | "staff" };
const KIND = {
  "ads.saved_gone": {
    name: "notices.kind.savedGone",
    tells: "notices.tells.savedGone",
    audience: "member",
  },
  "ads.saved_news": {
    name: "notices.kind.savedNews",
    tells: "notices.tells.savedNews",
    audience: "member",
  },
  "appeal.result": {
    name: "notices.kind.appealResult",
    tells: "notices.tells.appealResult",
    audience: "member",
  },
  "cases.answered": {
    name: "notices.kind.caseAnswered",
    tells: "notices.tells.caseAnswered",
    audience: "member",
  },
  "listing.held": {
    name: "notices.kind.held",
    tells: "notices.tells.held",
    audience: "member",
  },
  "listing.needs_edits": {
    name: "notices.kind.needsEdits",
    tells: "notices.tells.needsEdits",
    audience: "member",
  },
  "listing.person_decision": {
    name: "notices.kind.personDecision",
    tells: "notices.tells.personDecision",
    audience: "member",
  },
  "listing.refused": {
    name: "notices.kind.refused",
    tells: "notices.tells.refused",
    audience: "member",
  },
  "messages.received_buying": {
    name: "notices.kind.receivedBuying",
    tells: "notices.tells.receivedBuying",
    audience: "member",
  },
  "messages.received_selling": {
    name: "notices.kind.receivedSelling",
    tells: "notices.tells.receivedSelling",
    audience: "member",
  },
  "messages.received_shop": {
    name: "notices.kind.receivedShop",
    tells: "notices.tells.receivedShop",
    audience: "member",
  },
  "messages.report_closed": {
    name: "notices.kind.reportClosed",
    tells: "notices.tells.reportClosed",
    audience: "member",
  },
  "questions.published": {
    name: "notices.kind.questionPublished",
    tells: "notices.tells.questionPublished",
    audience: "member",
  },
  "questions.to_answer": {
    name: "notices.kind.questionToAnswer",
    tells: "notices.tells.questionToAnswer",
    audience: "member",
  },
  "shop.member_changed": {
    name: "notices.kind.shopMembers",
    tells: "notices.tells.shopMembers",
    audience: "member",
  },
  "shop.strike": {
    name: "notices.kind.shopStrike",
    tells: "notices.tells.shopStrike",
    audience: "member",
  },
  "staff.ai_credit_low": {
    name: "notices.kind.aiCreditLow",
    tells: "notices.tells.aiCreditLow",
    audience: "staff",
  },
  "staff.ai_provider_back": {
    name: "notices.kind.aiProviderBack",
    tells: "notices.tells.aiProviderBack",
    audience: "staff",
  },
  "staff.ai_provider_stopped": {
    name: "notices.kind.aiProviderStopped",
    tells: "notices.tells.aiProviderStopped",
    audience: "staff",
  },
  "staff.item_failed": {
    name: "notices.kind.itemFailed",
    tells: "notices.tells.itemFailed",
    audience: "staff",
  },
  "staff.legal_case": {
    name: "notices.kind.legalCase",
    tells: "notices.tells.legalCase",
    audience: "staff",
  },
  "staff.privacy_case": {
    name: "notices.kind.privacyCase",
    tells: "notices.tells.privacyCase",
    audience: "staff",
  },
  "staff.setting_changed": {
    name: "notices.kind.settingChanged",
    tells: "notices.tells.settingChanged",
    audience: "staff",
  },
  "staff.severe_hold": {
    name: "notices.kind.severeHold",
    tells: "notices.tells.severeHold",
    audience: "staff",
  },
  "staff.standing_case": {
    name: "notices.kind.standingCase",
    tells: "notices.tells.standingCase",
    audience: "staff",
  },
  "staff.support_case": {
    name: "notices.kind.supportCase",
    tells: "notices.tells.supportCase",
    audience: "staff",
  },
  "standing.limit": {
    name: "notices.kind.limit",
    tells: "notices.tells.limit",
    audience: "member",
  },
  "standing.paused": {
    name: "notices.kind.paused",
    tells: "notices.tells.paused",
    audience: "member",
  },
  "standing.strike": {
    name: "notices.kind.strike",
    tells: "notices.tells.strike",
    audience: "member",
  },
} as const satisfies Record<NoticeEvent, NoticeKind>;
/** The word for an event or a channel this build has no name for: never its raw key. */
export const OTHER_NOTICE_NAME: MessageKey = "notices.settings.other";

/** An event's short name; an event with no name here is `notices.settings.other`. */
export function noticeKindLabel(event: string): MessageKey {
  return ownValue(KIND, event)?.name ?? OTHER_NOTICE_NAME;
}

/** The one line of what a kind tells; null for an event this build has no line for. */
export function noticeKindTells(event: string): MessageKey | null {
  return ownValue(KIND, event)?.tells ?? null;
}

/** The staff kinds, in the events list's order: the rows of the Admin panel's settings. */
export const STAFF_NOTICE_KINDS: readonly NoticeEvent[] = NOTICE_EVENTS.filter(
  (event) => KIND[event].audience === "staff",
);

const CHANNEL = {
  email: "notices.channel.email",
  // lovable-lx6 (item 5): the channel's own name, as the ad's contact channels say it.
  telegram: "post.who.channel.telegram",
} as const satisfies Record<string, MessageKey>;

/** A channel's name; a channel with no name here is `notices.settings.other`. */
export function noticeChannelLabel(channel: string): MessageKey {
  return ownValue(CHANNEL, channel) ?? OTHER_NOTICE_NAME;
}

const STAFF_CHANNEL = {
  email: "notices.settings.staffEmail",
} as const satisfies Record<string, MessageKey>;

/** The name of the one staff switch for a channel; the channel's own name when it has none here. */
export function staffSwitchLabel(channel: string): MessageKey {
  return ownValue(STAFF_CHANNEL, channel) ?? noticeChannelLabel(channel);
}

const PLAIN = {
  "listing.needs_edits": "notices.event.needsEdits",
  "listing.refused": "notices.event.refused",
  "listing.held": "notices.event.held",
  "messages.received_buying": "notices.event.receivedBuying",
  "messages.received_selling": "notices.event.receivedSelling",
  "messages.report_closed": "notices.event.reportClosed",
  "questions.published": "notices.event.questionPublished",
  "questions.to_answer": "notices.event.questionToAnswer",
  "standing.limit": "notices.event.limit",
  "standing.strike": "notices.event.strike",
  "ads.saved_gone": "notices.event.savedGone",
  "ads.saved_news": "notices.event.savedNews",
  "cases.answered": "notices.event.caseAnswered",
  "messages.received_shop": "notices.event.receivedShop",
  "shop.member_changed": "notices.event.shopMembers",
  "shop.strike": "notices.event.shopStrike",
  "standing.paused": "notices.event.paused",
} as const satisfies Partial<Record<NoticeEvent, MessageKey>>;

const BY_DECISION = {
  pass: "notices.event.decision.pass",
  reduce: "notices.event.decision.reduce",
  refuse: "notices.event.decision.refuse",
  hold: "notices.event.decision.hold",
} as const satisfies Record<string, MessageKey>;

const BY_APPEAL_STATE = {
  overturned: "notices.event.appeal.overturned",
  upheld: "notices.event.appeal.upheld",
  left: "notices.event.appeal.left",
  person: "notices.event.appeal.person",
} as const satisfies Record<string, MessageKey>;
/** The states whose sentence names the ad, said for words that are no ad's (INC-1730): a message, a question. */
const APPEAL_OF_WORDS = {
  overturned: "notices.event.appeal.accepted",
  left: "notices.event.appeal.leftWords",
} as const satisfies Record<string, MessageKey>;
/** What stood on the account itself, by the notice's kind and state: the under-18 rule's pause, a limit. */
const APPEAL_OF_ACCOUNT = {
  "minor:granted": "notices.event.appeal.released",
  "minor:kept": "notices.event.appeal.pauseKept",
  "limit:granted": "notices.event.appeal.limitEnded",
} as const satisfies Record<string, MessageKey>;

function appealKey(facts: NoticeFacts): MessageKey | undefined {
  const state = facts["state"] ?? "";
  const ofAccount = ownValue(APPEAL_OF_ACCOUNT, `${facts["kind"] ?? ""}:${state}`);
  if (ofAccount !== undefined) return ofAccount;
  const ofWords = facts["listing"] === undefined ? ownValue(APPEAL_OF_WORDS, state) : undefined;
  return ofWords ?? ownValue(BY_APPEAL_STATE, state);
}

/** A track a person closed for good, by which one it is; every other pause says the event's own sentence. */
const CLOSED_TRACK = {
  posting: "notices.event.closedPosting",
  messaging: "notices.event.closedMessaging",
} as const satisfies Record<string, MessageKey>;

const STAFF_ITEM = {
  "staff.severe_hold": "admin.safety.notices.event.severeHold",
  "staff.item_failed": "admin.safety.notices.event.itemFailed",
} as const satisfies Partial<Record<NoticeEvent, MessageKey>>;

/** An AI provider's credit (cursor-stage2-scr): each opens the AI features page. */
const STAFF_AI = {
  "staff.ai_credit_low": "admin.safety.notices.event.aiCreditLow",
  "staff.ai_provider_back": "admin.safety.notices.event.aiProviderBack",
  "staff.ai_provider_stopped": "admin.safety.notices.event.aiProviderStopped",
} as const satisfies Partial<Record<NoticeEvent, MessageKey>>;

/** A waiting case, by its desk (cursor-stage3-x2): the sentence alone until the desks have their pages. */
const STAFF_CASE = {
  // lovable-lx2 part 2a, decision H: each has its place in the staff Inbox now, the desk's
  // requests or the reports
  "staff.legal_case": {
    key: "admin.safety.notices.event.legalCase",
    link: { to: "/admin/inbox", search: { desk: "legal" } },
  },
  "staff.privacy_case": {
    key: "admin.safety.notices.event.privacyCase",
    link: { to: "/admin/inbox", search: { desk: "privacy" } },
  },
  "staff.standing_case": {
    key: "admin.safety.notices.event.standingCase",
    link: { to: "/admin/inbox/reports" },
  },
  "staff.support_case": {
    key: "admin.safety.notices.event.supportCase",
    link: { to: "/admin/inbox", search: { desk: "support" } },
  },
} as const satisfies Partial<Record<NoticeEvent, { key: MessageKey; link: NoticeLink }>>;

const SETTING_CHANGED: MessageKey = "admin.safety.notices.event.settingChanged";
/** A changed setting's own word and its page, by the audit action that told it. */
const BY_ACTION = {
  "screening.dial_set": {
    second: "admin.safety.notices.action.dialSet",
    to: "/admin/safety/dials",
  },
  "screening.dial_seal": {
    second: "admin.safety.notices.action.dialSeal",
    to: "/admin/safety/dials",
  },
  "screening.policy_set": {
    second: "admin.safety.notices.action.policySet",
    to: "/admin/safety/policy",
  },
  "screening.policy_meaning": {
    second: "admin.safety.notices.action.policyMeaning",
    to: "/admin/safety/policy",
  },
  "screening.word_set": {
    second: "admin.safety.notices.action.wordSet",
    to: "/admin/safety/dials",
  },
  "screening.market_open": {
    second: "admin.safety.notices.action.marketOpen",
    to: "/admin/safety",
  },
  "screening.stop": { second: "admin.safety.notices.action.stop", to: "/admin/safety-stop" },
  "screening.test_set_seal": {
    second: "admin.safety.notices.action.testSetSeal",
    to: "/admin/safety/languages",
  },
} as const satisfies Record<string, { second: MessageKey; to: StaffPage }>;

/** The member's own ad the notice is about, when its fact names one. */
function adLink(facts: NoticeFacts): NoticeLink | undefined {
  const listingId = facts["listing"];
  return listingId !== undefined && UUID_RE.test(listingId)
    ? { to: "/my-listings/$listingId", params: { listingId } }
    : undefined;
}

/** A fact that is a uuid, or nothing: a place never carries a value of another shape. */
function idFact(facts: NoticeFacts, name: string): string | undefined {
  const value = facts[name];
  return value !== undefined && UUID_RE.test(value) ? value : undefined;
}

/** The inbox a message's notice leads to, by the side the person is on. */
const MESSAGE_INBOX = {
  "messages.received_buying": "/account/messages",
  "messages.received_selling": "/my-listings/messages",
} as const satisfies Partial<Record<NoticeEvent, string>>;

/** The standing events: their place is Account, where the person's standing is. */
const STANDING_EVENTS: readonly string[] = ["standing.paused", "standing.limit", "standing.strike"];
const ACCOUNT_PLACE: NoticePlace = { to: "/account", label: "notices.link.account" };

/**
 * The place a member's notice leads to by the place's own words; none for an event with no place
 * (notice-places.test.ts says why, event by event).
 */
function memberPlace(event: string, facts: NoticeFacts): NoticePlace | undefined {
  if (event === "shop.member_changed" || event === "shop.strike")
    return { to: "/my-listings/shop", label: "shop.page.open" };
  if (event === "messages.received_shop") {
    const shop = idFact(facts, "shop"),
      c = idFact(facts, "conversation");
    return {
      to: "/my-listings/messages",
      search: { ...(shop === undefined ? {} : { shop }), ...(c === undefined ? {} : { c }) },
      label: "messages.sheet.open",
    };
  }
  if (event === "cases.answered") {
    const r = idFact(facts, "case");
    return {
      to: "/account/requests",
      search: r === undefined ? {} : { r },
      label: "notices.link.request",
    };
  }
  const inbox = ownValue(MESSAGE_INBOX, event);
  if (inbox !== undefined) {
    const c = idFact(facts, "conversation");
    return { to: inbox, search: c === undefined ? {} : { c }, label: "messages.sheet.open" };
  }
  if (STANDING_EVENTS.includes(event)) return ACCOUNT_PLACE;
  // L5C — new ads of a saved search open Saved searches; a day of lower prices alone opens Saved.
  if (event === "ads.saved_news")
    return {
      to: Number(facts["ads"]) > 0 ? "/account/saved-searches" : "/account/saved",
      label: "notices.link.saved",
    };
  if (event === "questions.to_answer")
    return {
      to: "/my-listings/messages",
      search: { view: "questions" },
      label: "notices.link.questions",
    };
  const publicId = facts["listing"];
  return event === "questions.published" && publicId !== undefined && PUBLIC_ID_RE.test(publicId)
    ? { to: "/l/$slug", params: { slug: publicId }, label: "messages.head.viewAd" }
    : undefined;
}

function withLink(key: MessageKey, link: NoticeLink | undefined): NoticeLine {
  return link === undefined ? { key } : { key, link };
}

/** A notice's sentence, its second line and its place; the general line for anything unknown. */
export function noticeLine(notice: NoticeInput): NoticeLine {
  const { event, facts } = notice;
  if (event === "standing.paused" && facts["state"] === "closed") {
    const closed = ownValue(CLOSED_TRACK, facts["kind"] ?? "");
    if (closed !== undefined) return { key: closed, place: ACCOUNT_PLACE };
  }
  const plain = ownValue(PLAIN, event);
  if (plain !== undefined) {
    const place = memberPlace(event, facts);
    // A message's notice leads to its conversation, never to the ad it is about (INC-1746).
    const line = withLink(
      plain,
      ownValue(MESSAGE_INBOX, event) === undefined ? adLink(facts) : undefined,
    );
    return place === undefined ? line : { ...line, place };
  }
  if (event === "listing.person_decision") {
    const key = ownValue(BY_DECISION, facts["decision"] ?? "");
    return withLink(key ?? GENERAL_NOTICE, adLink(facts));
  }
  if (event === "appeal.result") {
    // An answer about no ad (a pause, a limit, a message, a question) is read on Account (INC-1746).
    const ad = adLink(facts);
    const line = withLink(appealKey(facts) ?? GENERAL_NOTICE, ad);
    return ad === undefined ? { ...line, place: ACCOUNT_PLACE } : line;
  }
  const staffItem = ownValue(STAFF_ITEM, event);
  if (staffItem !== undefined) return { key: staffItem, link: { to: "/admin/safety/exceptions" } };
  const staffAi = ownValue(STAFF_AI, event);
  if (staffAi !== undefined) return { key: staffAi, link: { to: "/admin/ai" } };
  const staffCase = ownValue(STAFF_CASE, event);
  if (staffCase !== undefined) return staffCase;
  if (event === "staff.setting_changed") {
    const action = ownValue(BY_ACTION, facts["action"] ?? "");
    return action === undefined
      ? { key: SETTING_CHANGED }
      : { key: SETTING_CHANGED, second: action.second, link: { to: action.to } };
  }
  return { key: GENERAL_NOTICE };
}

/** Every event this module has words for: the events list itself (the census and the tests read it). */
export const WORDED_EVENTS: readonly NoticeEvent[] = [...NOTICE_EVENTS];
