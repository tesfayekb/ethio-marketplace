/** The notice events, one per row of scripts/notices/events.txt (CF-NTC-4 holds the two equal). */
export const NOTICE_EVENTS = [
  "appeal.result",
  "listing.held",
  "listing.needs_edits",
  "listing.person_decision",
  "listing.refused",
  "staff.item_failed",
  "staff.setting_changed",
  "staff.severe_hold",
] as const;

export type NoticeEvent = (typeof NOTICE_EVENTS)[number];
