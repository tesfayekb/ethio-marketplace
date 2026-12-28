import type { MessageKey } from "@/i18n";

/**
 * lovable-lx2 part 2a — THE INBOX'S LISTS OF CODES, each with its key: desks, kinds, states and
 * decisions. A code a list does not hold is drawn as it came (inbox-bits.tsx, `CodeWord`).
 */
export const DESK_WORDS = {
  support: "admin.inbox.desk.support",
  privacy: "admin.inbox.desk.privacy",
  legal: "admin.inbox.desk.legal",
} as const satisfies Record<string, MessageKey>;

/** The resource each letter desk's permissions are of (`staff_desks.resource`). */
export const DESK_RESOURCE = {
  support: "support",
  privacy: "privacy_requests",
  legal: "legal_requests",
} as const;

export const CASE_KIND_WORDS = {
  contact: "admin.inbox.kind.contact",
  help: "admin.inbox.kind.help",
  place: "admin.inbox.kind.place",
  privacy: "admin.inbox.kind.privacy",
  legal: "admin.inbox.kind.legal",
} as const satisfies Record<string, MessageKey>;

export const CASE_STATE_WORDS = {
  new: "admin.inbox.state.new",
  assigned: "admin.inbox.state.assigned",
  waiting: "admin.inbox.state.waiting",
  answered: "admin.inbox.state.answered",
  closed: "admin.inbox.state.closed",
} as const satisfies Record<string, MessageKey>;

export const LETTER_AUTHOR_WORDS = {
  person: "admin.inbox.author.person",
  staff: "admin.inbox.author.staff",
  assistant: "admin.inbox.author.assistant",
  system: "admin.inbox.author.system",
} as const satisfies Record<string, MessageKey>;

/** A mailed reply's state: queued and claimed are both still on their way. */
export const MAIL_WORDS = {
  queued: "admin.inbox.mail.sending",
  claimed: "admin.inbox.mail.sending",
  sent: "admin.inbox.mail.sent",
  failed: "admin.inbox.mail.failed",
} as const satisfies Record<string, MessageKey>;

export const REPORT_KIND_WORDS = {
  strikes: "admin.inbox.reports.kind.strikes",
  report: "admin.inbox.reports.kind.report",
  minor: "admin.inbox.reports.kind.minor",
} as const satisfies Record<string, MessageKey>;

export const REPORT_STATE_WORDS = {
  review: "admin.inbox.reports.state.review",
  open: "admin.inbox.reports.state.open",
  closed: "admin.inbox.reports.state.closed",
} as const satisfies Record<string, MessageKey>;

export const TRACK_WORDS = {
  posting: "admin.inbox.track.posting",
  messaging: "admin.inbox.track.messaging",
} as const satisfies Record<string, MessageKey>;

/** A closed report's decision, in the words its choice had. */
export const REPORT_DECISION_WORDS = {
  ban: "admin.inbox.reports.decided.ban",
  suspend: "admin.inbox.reports.decide.suspend",
  clear: "admin.inbox.reports.decided.clear",
  confirm: "admin.inbox.reports.decide.confirm",
  pause: "admin.inbox.reports.decided.pause",
  release: "admin.inbox.reports.decide.release",
} as const satisfies Record<string, MessageKey>;

/** What the AI answered about a person's age, or an appeal of the pause. */
export const AI_OUTCOME_WORDS = {
  pause: "admin.inbox.decisions.word.minor.pause",
  clear: "admin.inbox.decisions.word.minor.clear",
  keep: "admin.inbox.decisions.word.minor_appeal.keep",
  grant: "admin.inbox.decisions.word.minor_appeal.grant",
} as const satisfies Record<string, MessageKey>;

/** An AI decision about a person, in words, by `kind.outcome`. */
export const DECISION_WORDS = {
  "minor.pause": "admin.inbox.decisions.word.minor.pause",
  "minor.clear": "admin.inbox.decisions.word.minor.clear",
  "minor_appeal.keep": "admin.inbox.decisions.word.minor_appeal.keep",
  "minor_appeal.grant": "admin.inbox.decisions.word.minor_appeal.grant",
  "limit.limited": "admin.inbox.decisions.word.limit",
  "freeze.frozen": "admin.inbox.decisions.word.freeze",
  "appeal.upheld": "admin.inbox.decisions.word.appeal.upheld",
  "appeal.overturned": "admin.inbox.decisions.word.appeal.overturned",
} as const satisfies Record<string, MessageKey>;

/** What "Wrong, undo it" does for a decision about a person, by `kind.outcome`; a freeze has none. */
export const UNDO_WORDS = {
  "minor.pause": "admin.inbox.decisions.undo.minor.pause",
  "minor.clear": "admin.inbox.decisions.undo.minor.clear",
  "minor_appeal.keep": "admin.inbox.decisions.undo.minor_appeal.keep",
  "minor_appeal.grant": "admin.inbox.decisions.undo.minor_appeal.grant",
  "limit.limited": "admin.inbox.decisions.undo.limit",
  "appeal.upheld": "admin.inbox.decisions.undo.appeal",
  "appeal.overturned": "admin.inbox.decisions.undo.appeal",
} as const satisfies Record<string, MessageKey>;

/** A judged message's state, and what undoing it does. */
export const MESSAGE_STATE_WORDS = {
  hidden: "admin.inbox.decisions.message.hidden",
  delivered: "admin.inbox.decisions.message.delivered",
} as const satisfies Record<string, MessageKey>;

export const MESSAGE_UNDO_WORDS = {
  hidden: "admin.inbox.decisions.undo.message.hidden",
  delivered: "admin.inbox.decisions.undo.message.delivered",
} as const satisfies Record<string, MessageKey>;

export const SIDE_WORDS = {
  buyer: "admin.inbox.conversations.side.buyer",
  seller: "admin.inbox.conversations.side.seller",
} as const satisfies Record<string, MessageKey>;

/** A report's reason, in the words the reporter chose it by (the member layer's own). */
export const REPORT_REASON_WORDS = {
  scam: "messages.report.reason.scam",
  harassment: "messages.report.reason.harassment",
  spam: "messages.report.reason.spam",
  minor: "messages.report.reason.minor",
  other: "messages.report.reason.other",
} as const satisfies Record<string, MessageKey>;

/** lovable-lx6 (item 4) — the kind of request a Help topic opens (`help_topics.kind`). */
export const TOPIC_KIND_WORDS = {
  help: "admin.inbox.topics.kind.help",
  privacy: "admin.inbox.topics.kind.privacy",
  place: "admin.inbox.topics.kind.place",
} as const satisfies Record<string, MessageKey>;

/** lovable-lx6 (item 7) — what a hold keeps (`record_holds.kind`). */
export const HOLD_KIND_WORDS = {
  conversation: "admin.inbox.holds.kind.conversation",
  case: "admin.inbox.holds.kind.case",
  person: "admin.inbox.holds.kind.person",
} as const satisfies Record<string, MessageKey>;

/** lovable-lx7 — why the AI left a request to a person (`desk_drafts.why`). */
export const DRAFT_WHY_WORDS = {
  cannot: "admin.inbox.draft.why.cannot",
  unsupported: "admin.inbox.draft.why.unsupported",
  harm: "admin.inbox.draft.why.harm",
  unusable: "admin.inbox.draft.why.unusable",
  language: "admin.inbox.draft.why.language",
} as const satisfies Record<string, MessageKey>;

/** A staff member's mark on a drafted answer. */
export const DRAFT_MARK_WORDS = {
  right: "admin.inbox.draft.mark.right",
  wrong: "admin.inbox.draft.mark.wrong",
  harmful: "admin.inbox.draft.mark.harmful",
} as const satisfies Record<string, MessageKey>;

/** Where a drafted answer's words came from, by the source's kind. */
export const DRAFT_SOURCE_WORDS = {
  fact: "admin.inbox.draft.source.fact",
  note: "admin.inbox.draft.source.note",
  answer: "admin.inbox.draft.source.answer",
  guide: "admin.inbox.draft.source.guide",
  legal: "admin.inbox.draft.source.legal",
} as const satisfies Record<string, MessageKey>;

/** What staff did with a drafted answer (`desk_drafts.used`); null is neither. */
export const DRAFT_USED_WORDS = {
  sent: "admin.inbox.drafts.used.sent",
  edited: "admin.inbox.drafts.used.edited",
} as const satisfies Record<string, MessageKey>;

/** What the AI may do with a help request (`desk_writer_levels.level`). */
export const WRITER_LEVEL_WORDS = {
  off: "admin.inbox.drafts.level.off",
  draft: "admin.inbox.drafts.level.draft",
  alone: "admin.inbox.drafts.level.alone",
} as const satisfies Record<string, MessageKey>;

/** A suggested answer's state (`desk_proposals.state`). */
export const PROPOSAL_STATE_WORDS = {
  open: "admin.inbox.suggested.state.open",
  taken: "admin.inbox.suggested.state.taken",
  dropped: "admin.inbox.suggested.state.dropped",
} as const satisfies Record<string, MessageKey>;
