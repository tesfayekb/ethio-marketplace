import type { NoticePanel } from "@/config/panels.types";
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

/** Where a row leads: a member's own ad, or a staff page of AI and safety. */
export type NoticeLink =
  | { to: "/my-listings/$listingId"; params: { listingId: string } }
  | { to: StaffPage };
type StaffPage =
  | "/admin/safety/exceptions"
  | "/admin/safety/dials"
  | "/admin/safety/policy"
  | "/admin/safety/languages"
  | "/admin/safety"
  | "/admin/safety-stop";

export type NoticeLine = { key: MessageKey; second?: MessageKey; link?: NoticeLink };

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

/** Stage 3 (LS3A, DEC-664) — the settings section's own labels. */
export const NOTICE_SETTINGS = {
  title: "notices.settings.title",
  loading: "notices.settings.loading",
  none: "notices.settings.none",
  required: "notices.settings.required",
  staff: "notices.settings.staff",
} as const satisfies Record<string, MessageKey>;

/** The words of a switch the door refuses because the notice is required (NOTICE_REFUSALS). */
export const NOTICE_NOT_EDITABLE = "notices.refusal.notEditable" satisfies MessageKey;

/** Stage 3 (LS3A, DEC-664) — an event's short name, as the settings list names it. */
const KIND = {
  "appeal.result": "notices.kind.appealResult",
  "listing.held": "notices.kind.held",
  "listing.needs_edits": "notices.kind.needsEdits",
  "listing.person_decision": "notices.kind.personDecision",
  "listing.refused": "notices.kind.refused",
  "staff.item_failed": "notices.kind.itemFailed",
  "staff.setting_changed": "notices.kind.settingChanged",
  "staff.severe_hold": "notices.kind.severeHold",
} as const satisfies Record<NoticeEvent, MessageKey>;
/** The word for an event or a channel this build has no name for: never its raw key. */
export const OTHER_NOTICE_NAME: MessageKey = "notices.settings.other";

/** An event's short name; an event with no name here is `notices.settings.other`. */
export function noticeKindLabel(event: string): MessageKey {
  return ownValue(KIND, event) ?? OTHER_NOTICE_NAME;
}

const CHANNEL = { email: "notices.channel.email" } as const satisfies Record<string, MessageKey>;

/** A channel's name; a channel with no name here is `notices.settings.other`. */
export function noticeChannelLabel(channel: string): MessageKey {
  return ownValue(CHANNEL, channel) ?? OTHER_NOTICE_NAME;
}

const PLAIN = {
  "listing.needs_edits": "notices.event.needsEdits",
  "listing.refused": "notices.event.refused",
  "listing.held": "notices.event.held",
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
} as const satisfies Record<string, MessageKey>;

const STAFF_ITEM = {
  "staff.severe_hold": "admin.safety.notices.event.severeHold",
  "staff.item_failed": "admin.safety.notices.event.itemFailed",
} as const satisfies Partial<Record<NoticeEvent, MessageKey>>;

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

function withLink(key: MessageKey, link: NoticeLink | undefined): NoticeLine {
  return link === undefined ? { key } : { key, link };
}

/** A notice's sentence, its second line and its place; the general line for anything unknown. */
export function noticeLine(notice: NoticeInput): NoticeLine {
  const { event, facts } = notice;
  const plain = ownValue(PLAIN, event);
  if (plain !== undefined) return withLink(plain, adLink(facts));
  if (event === "listing.person_decision") {
    const key = ownValue(BY_DECISION, facts["decision"] ?? "");
    return withLink(key ?? GENERAL_NOTICE, adLink(facts));
  }
  if (event === "appeal.result") {
    const key = ownValue(BY_APPEAL_STATE, facts["state"] ?? "");
    return withLink(key ?? GENERAL_NOTICE, adLink(facts));
  }
  const staffItem = ownValue(STAFF_ITEM, event);
  if (staffItem !== undefined) return { key: staffItem, link: { to: "/admin/safety/exceptions" } };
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
