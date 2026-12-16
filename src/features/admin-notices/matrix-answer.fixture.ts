import { WORDED_EVENTS } from "@/features/notices/notice-words";

/**
 * Stage 3 (LS3A turn 2) — `admin_notice_matrix`'s answer, in the door's own key names. AUTHORED to
 * the door's documented contract (docs/features/notifications-core.md, "The control doors" and the
 * table of the eight events), not captured: the supervisor's staging capture replaces it. The
 * events come from notice-words.ts's own list, so no event key is written twice (NWC-1): the five
 * member events are locked, in the group `ads` and the panel `selling`; the three staff events are
 * not locked, in the group `staff` and the panel `admin`.
 */
const staff = (event: string) => event.startsWith("staff.");
const STAFF_PRIORITY: Readonly<Partial<Record<string, string>>> = {
  setting_changed: "routine",
  severe_hold: "urgent",
};

export const MATRIX_ANSWER = {
  channels: [{ channel: "email", enabled: false, queued: 4, failed_24h: 1 }],
  events: WORDED_EVENTS.map((event) => ({
    event,
    audience: staff(event) ? "staff" : "member",
    group: staff(event) ? "staff" : "ads",
    priority: staff(event)
      ? (STAFF_PRIORITY[event.slice("staff.".length)] ?? "important")
      : "important",
    panel: staff(event) ? "admin" : "selling",
    enabled: true,
    locked: !staff(event),
    hourly_cap: null,
    permission: staff(event) ? "screening:view" : null,
    channels: [{ channel: "email", enabled: true, may_mute: staff(event) }],
  })),
};
