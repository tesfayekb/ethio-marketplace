import { WORDED_EVENTS } from "@/features/notices/notice-words";
import { doorPermission } from "@/features/permissions/use-may-call";

/**
 * Stage 3 (LS3A ruling 3) — `admin_notice_matrix`'s answer, CAPTURED on ethio-staging on
 * 2026-12-16 (the door's own statement, read by SQL), key for key. The events come from
 * notice-words.ts's own list, in the door's own order, so no event key is written twice (NWC-1): the five member kinds are locked, in the group `ads`
 * and the panel `selling`, capped at 20 an hour; the three staff kinds are not locked, in the group
 * `staff` and the panel `admin`, capped at 200 an hour, each with its own permission. Every
 * `may_mute` is false and every count is zero in the capture: a test that needs a waiting or failed
 * count above zero sets it on a copy and says so.
 */
const staff = (event: string) => event.startsWith("staff.");
/**
 * A staff kind's own permission, as captured: the screening area's read, its switch and its
 * decision. No permission is typed here (DPM-1, DPM-7): each is read from a door of the manifest
 * that asks the same one.
 */
const STAFF_KIND: Readonly<
  Partial<Record<string, { priority: string; permission: string; locked?: true }>>
> = {
  item_failed: { priority: "important", permission: doorPermission("admin_screening_notices") },
  setting_changed: {
    priority: "routine",
    permission: doorPermission("admin_open_screening_market"),
  },
  severe_hold: { priority: "urgent", permission: doorPermission("admin_decide_appeal") },
  // cursor-stage2-scr's three, as its migration 20261225023800 registers them.
  ai_credit_low: { priority: "important", permission: doorPermission("admin_ai_features") },
  ai_provider_back: { priority: "routine", permission: doorPermission("admin_ai_features") },
  ai_provider_stopped: {
    priority: "urgent",
    permission: doorPermission("admin_ai_features"),
    locked: true,
  },
};
const channels = [{ channel: "email", enabled: true, may_mute: false }];

export const MATRIX_ANSWER = {
  channels: [{ channel: "email", enabled: false, queued: 0, failed_24h: 0 }],
  events: WORDED_EVENTS.map((event) => {
    const kind = STAFF_KIND[event.slice("staff.".length)];
    return staff(event) && kind !== undefined
      ? {
          event,
          audience: "staff",
          group: "staff",
          priority: kind.priority,
          panel: "admin",
          enabled: true,
          locked: kind.locked === true,
          hourly_cap: 200,
          permission: kind.permission,
          channels,
        }
      : {
          event,
          audience: "member",
          group: "ads",
          priority: "important",
          panel: "selling",
          enabled: true,
          locked: true,
          hourly_cap: 20,
          permission: null,
          channels,
        };
  }),
};
