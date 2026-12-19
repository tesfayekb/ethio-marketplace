/** The notice events, one per row of scripts/notices/events.txt (CF-NTC-4 holds the two equal). */
export const NOTICE_EVENTS = [
  "ads.saved_gone",
  "appeal.result",
  "listing.held",
  "listing.needs_edits",
  "listing.person_decision",
  "listing.refused",
  "messages.received_buying",
  "messages.received_selling",
  "messages.report_closed",
  "questions.published",
  "questions.to_answer",
  "staff.item_failed",
  "staff.setting_changed",
  "staff.severe_hold",
  "standing.limit",
  "standing.strike",
] as const;

export type NoticeEvent = (typeof NOTICE_EVENTS)[number];
