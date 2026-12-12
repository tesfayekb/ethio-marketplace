import { WORDED_EVENTS } from "./notice-words";

/**
 * Stage 2 (LS2H Part 1) — AUTHORED test data in the shape of `my_notices` and
 * `admin_screening_notices` (Cursor's b10), one item per worded event; replaced by a captured
 * answer in Part 2 (I1). The events come from notice-words.ts's own list, so no event key is
 * written twice (NWC-1).
 */
export type MemberNotice = {
  id: string;
  event: string;
  facts: Readonly<Record<string, string>>;
  created_at: string;
  seen: boolean;
  listing: { id: string; public_id: string; title: string } | null;
};
export type StaffNotice = {
  id: string;
  event: string;
  facts: Readonly<Record<string, string>>;
  country: string;
  created_at: string;
  seen: boolean;
};
export type NoticePage<T> = { items: T[]; next: string | null; unseen: number };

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

export const staffPage: NoticePage<StaffNotice> = {
  items: WORDED_EVENTS.filter(staff).map(
    (event, n): StaffNotice => ({
      id: id(n + 11),
      event,
      facts: event.endsWith("setting_changed")
        ? { action: "screening.dial_set" }
        : { listing: LISTING, level: "severe" },
      country: "ET",
      created_at: "2026-12-10T09:30:00Z",
      seen: n > 0,
    }),
  ),
  next: null,
  unseen: 1,
};
