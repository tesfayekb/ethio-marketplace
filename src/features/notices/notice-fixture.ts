import type { MemberNotice, NoticePage, StaffNotice } from "./notices-service";
import { WORDED_EVENTS } from "./notice-words";

/**
 * Stage 2 (LS2H Part 1) — AUTHORED test data in the shape the Stage 2 audience doors answered
 * (Cursor's b10), one item per worded event. The panel doors (Stage 3, a1) answer every key these
 * rows hold, and `group` and `priority` beside them, which no screen draws yet. The types live in
 * the service, which owns the doors' shapes. The events come from notice-words.ts's own list, so no
 * event key is written twice (NWC-1).
 */
export type { MemberNotice, NoticePage, StaffNotice } from "./notices-service";

const LISTING = "6f1c2a52-8d3e-4b7a-9c10-1e2f3a4b5c6d";
/** One set of facts serves every member event: each reads only its own key (decision, state). */
const MEMBER_FACTS = { listing: LISTING, appeal: LISTING, decision: "reduce", state: "overturned" };
const staff = (event: string) => event.startsWith("staff.");
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const memberPage: NoticePage<MemberNotice> = {
  items: WORDED_EVENTS.filter((event) => !staff(event)).map((event, n) => ({
    id: id(n + 1),
    event,
    facts: MEMBER_FACTS,
    created_at: "2026-12-10T09:30:00Z",
    seen: n > 0,
    listing: { id: LISTING, public_id: "AB12CD", title: "Toyota Vitz 2012" },
  })),
  next: id(99),
  unseen: 1,
};

const setting = (event: string) => event.endsWith("setting_changed");

export const staffPage: NoticePage<StaffNotice> = {
  items: [
    ...WORDED_EVENTS.filter(staff).map(
      (event, n): StaffNotice => ({
        id: id(n + 11),
        event,
        facts: setting(event)
          ? { action: "screening.dial_set" }
          : { listing: LISTING, level: "severe" },
        country: "ET",
        created_at: "2026-12-10T09:30:00Z",
        seen: n > 0,
      }),
    ),
    // The last row is a changed setting written for no market: the door answers its `country` as null.
    ...WORDED_EVENTS.filter(setting).map(
      (event, n): StaffNotice => ({
        id: id(n + 30),
        event,
        facts: { action: "screening.stop" },
        country: null,
        created_at: "2026-12-10T09:30:00Z",
        seen: false,
      }),
    ),
  ],
  next: null,
  unseen: 2,
};
