import type { DoorFamily } from "@/lib/door-family";

import { NOTICE_NOT_EDITABLE } from "./notice-words";

/**
 * INC-1280 — the notices' doors as one typed family. A required notice's switch answers
 * notEditable, which has its own words. badValue no screen can send: every read asks for
 * NOTICE_PAGE or 3 rows of one of the three panels, a next page names an id the same door
 * answered, the seen mark names one of the three panels, and a switch names an event and a channel
 * the settings door answered. Gate codes (notSignedIn, rateLimited) are read by the shared refusal
 * reader. They live here, apart from the service, so the page shell that loads the service for the
 * count never reaches the notice words (CF-SL-1).
 */
export const NOTICE_REFUSALS = {
  words: { notEditable: NOTICE_NOT_EDITABLE },
} as const satisfies DoorFamily<{
  doors:
    | "my_unseen"
    | "my_panel_notices"
    | "my_panel_seen"
    | "my_notice_prefs"
    | "my_notice_pref_set"
    | "admin_screening_notices";
  unreachable: {
    badValue: "the service sends a fixed limit, one of the three panels, a next id the door answered, and an event and channel the settings door answered; admin_screening_notices is named only as the staff section's permission door (PL1, src/features/admin/sections.ts) and no screen calls it";
  };
}>;
