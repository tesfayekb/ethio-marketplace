import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import { NOTICE_EVENTS, type NoticeEvent } from "@/lib/notice-events";
import { ownValue } from "@/lib/own-key";

import { STAFF_NOTICE_KINDS, noticeLine, type NoticePlace } from "./notice-words";

/**
 * lovable-lx2 part 2b (INC-1746) — WHERE A MEMBER'S NOTICE LEADS. One row for every member event
 * of src/lib/notice-events.ts: the place its row leads to by the place's own words, the ad's own
 * link where the notice is about the person's ad, or one line that says why it has none. An event
 * missing from the table fails, and so does a row that no longer says what the module does.
 */
const AD = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e0a";
const CASE = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01";
const CONVERSATION = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e02";
const PUBLIC_ID = "ab23cd45ef";

/** A place without its label, each address with its own search or params. */
type PlaceOf<P> = P extends unknown ? Omit<P, "label"> : never;

type Row =
  | { facts: Record<string, string>; place: PlaceOf<NoticePlace>; label: string; ad?: true }
  /** The row leads to the person's own ad by the ad's title. */
  | { facts: Record<string, string>; ad: true }
  | { none: string };

const ACCOUNT = { to: "/account" } as const;
const TABLE: Readonly<Record<string, Row>> = {
  "ads.saved_gone": { none: "the saved ad was sold or removed: no page of it is left to open" },
  "ads.saved_news": {
    facts: { count: "3", ads: "2", drops: "1" },
    place: { to: "/account/saved-searches" },
    label: "See what is new",
  },
  "appeal.result": { facts: { listing: AD, state: "upheld" }, ad: true },
  "cases.answered": {
    facts: { case: CASE },
    place: { to: "/account/requests", search: { r: CASE } },
    label: "Open request",
  },
  "listing.held": { facts: { listing: AD }, ad: true },
  "listing.needs_edits": { facts: { listing: AD }, ad: true },
  "listing.person_decision": { facts: { listing: AD, decision: "pass" }, ad: true },
  "listing.refused": { facts: { listing: AD }, ad: true },
  "messages.received_buying": {
    facts: { conversation: CONVERSATION, listing: AD },
    place: { to: "/account/messages", search: { c: CONVERSATION } },
    label: "Open conversation",
  },
  "messages.received_selling": {
    facts: { conversation: CONVERSATION, listing: AD },
    place: { to: "/my-listings/messages", search: { c: CONVERSATION } },
    label: "Open conversation",
  },
  "messages.received_shop": {
    facts: { shop: CASE, conversation: CONVERSATION },
    place: { to: "/my-listings/messages", search: { shop: CASE, c: CONVERSATION } },
    label: "Open conversation",
  },
  "messages.report_closed": {
    none: "a closed report has no page of its own: the sentence is the whole answer",
  },
  "questions.published": {
    facts: { listing: PUBLIC_ID },
    place: { to: "/l/$slug", params: { slug: PUBLIC_ID } },
    label: "View ad",
  },
  "questions.to_answer": {
    facts: { listing: PUBLIC_ID },
    place: { to: "/my-listings/messages", search: { view: "questions" } },
    label: "See questions",
  },
  "shop.member_changed": { facts: {}, place: { to: "/my-listings/shop" }, label: "Open shop page" },
  "shop.strike": { facts: {}, place: { to: "/my-listings/shop" }, label: "Open shop page" },
  "standing.limit": { facts: { listing: AD }, place: ACCOUNT, label: "Open account", ad: true },
  "standing.paused": { facts: {}, place: ACCOUNT, label: "Open account" },
  "standing.strike": { facts: { listing: AD }, place: ACCOUNT, label: "Open account", ad: true },
};

const MEMBER_EVENTS: readonly NoticeEvent[] = NOTICE_EVENTS.filter(
  (event) => !STAFF_NOTICE_KINDS.includes(event),
);

describe("where a member's notice leads (lovable-lx2 part 2b, INC-1746)", () => {
  it("NPL-1 every member event has its row in the table, and the table names no other event uf:S28.6", () => {
    expect(Object.keys(TABLE).sort()).toEqual([...MEMBER_EVENTS].sort());
  });

  it.each(Object.entries(TABLE))(
    "NPL-2 %s leads where its row says, or has none for a reason that is written uf:S28.6",
    (event, row) => {
      if ("none" in row) {
        expect(row.none.trim().length).toBeGreaterThan(20);
        const line = noticeLine({ event, facts: { listing: AD, case: CASE } });
        expect(line.place).toBeUndefined();
        return;
      }
      const line = noticeLine({ event, facts: row.facts });
      if ("place" in row) {
        const { label, ...place } = line.place ?? { label: undefined };
        expect(place).toEqual(row.place);
        expect(label === undefined ? undefined : ownValue(en, label)).toBe(row.label);
      } else expect(line.place).toBeUndefined();
      expect(line.link).toEqual(
        row.ad === true ? { to: "/my-listings/$listingId", params: { listingId: AD } } : undefined,
      );
    },
  );

  it("NPL-3 a fact that is missing or of another shape leads to the place's list, never to an address built from it uf:S28.6", () => {
    for (const bad of [undefined, "", "../admin", `${CASE}x`, "1"]) {
      const facts: Record<string, string> =
        bad === undefined ? {} : { case: bad, conversation: bad };
      expect(noticeLine({ event: "cases.answered", facts }).place).toEqual({
        to: "/account/requests",
        search: {},
        label: "notices.link.request",
      });
      expect(noticeLine({ event: "messages.received_buying", facts }).place).toEqual({
        to: "/account/messages",
        search: {},
        label: "messages.sheet.open",
      });
      expect(noticeLine({ event: "messages.received_selling", facts }).place).toEqual({
        to: "/my-listings/messages",
        search: {},
        label: "messages.sheet.open",
      });
    }
  });
});

it("NPL-4 a day of lower prices alone leads to Saved, and so does a count that cannot be read uf:S28.6", () => {
  for (const facts of [{ count: "1", ads: "0", drops: "1" }, { ads: "../x" }, {}])
    expect(noticeLine({ event: "ads.saved_news", facts }).place).toEqual({
      to: "/account/saved",
      label: "notices.link.saved",
    });
});

it("SHP-N1 shop notices lead to their conversation or shop page uf:S22.9", () => {
  expect(
    noticeLine({
      event: "messages.received_shop",
      facts: { shop: CASE, conversation: CONVERSATION },
    }).place,
  ).toEqual({
    to: "/my-listings/messages",
    search: { shop: CASE, c: CONVERSATION },
    label: "messages.sheet.open",
  });
  for (const event of ["shop.member_changed", "shop.strike"])
    expect(noticeLine({ event, facts: {} }).place).toEqual({
      to: "/my-listings/shop",
      label: "shop.page.open",
    });
});
