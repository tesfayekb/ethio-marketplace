import { describe, expect, it } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";

import {
  GENERAL_NOTICE,
  NOTICE_LABELS,
  STAFF_NOTICE_KINDS,
  noticeKindLabel,
  noticeKindTells,
  noticeLine,
  staffSwitchLabel,
  WORDED_EVENTS,
} from "./notice-words";

const AD = "3f0c1a52-7b1e-4a0e-9d56-0c2f4f5b9a11";
const adLink = { to: "/my-listings/$listingId", params: { listingId: AD } };
const text = (key: string) => (en as Record<string, string>)[key];

describe("a notice's fixed words (Stage 2, DEC-490)", () => {
  it("NW-1 an ad that needs edits, a refused ad and a held ad each say their sentence and lead to the ad", () => {
    expect(noticeLine({ event: "listing.needs_edits", facts: { listing: AD } })).toEqual({
      key: "notices.event.needsEdits",
      link: adLink,
    });
    expect(noticeLine({ event: "listing.refused", facts: { listing: AD } })).toEqual({
      key: "notices.event.refused",
      link: adLink,
    });
    expect(noticeLine({ event: "listing.held", facts: { listing: AD } })).toEqual({
      key: "notices.event.held",
      link: adLink,
    });
    expect(text("notices.event.needsEdits")).toBe(
      "Your ad needs a few changes before it can go live.",
    );
  });

  it("NW-2 a person's decision is said by what was decided", () => {
    for (const decision of ["pass", "reduce", "refuse", "hold"])
      expect(
        noticeLine({ event: "listing.person_decision", facts: { listing: AD, decision } }),
      ).toEqual({ key: `notices.event.decision.${decision}`, link: adLink });
    expect(text("notices.event.decision.reduce")).toBe(
      "A person reviewed your ad. It is live with reduced reach.",
    );
  });

  it("NW-3 an appeal's result is said by its state", () => {
    for (const state of ["overturned", "upheld", "left", "person"])
      expect(noticeLine({ event: "appeal.result", facts: { listing: AD, state } })).toEqual({
        key: `notices.event.appeal.${state}`,
        link: adLink,
      });
  });

  it("NW-12 an appeal of words that are no ad's, of a pause and of a limit each say their own sentence, and never name an ad (INC-1730)", () => {
    const said = (facts: Record<string, string>) => {
      const { place, ...line } = noticeLine({ event: "appeal.result", facts });
      // None is about an ad of the person's: each leads to Account, where the standing is.
      expect(place).toEqual({ to: "/account", label: "notices.link.account" });
      return line;
    };
    expect(said({ state: "overturned" })).toEqual({ key: "notices.event.appeal.accepted" });
    expect(said({ state: "left" })).toEqual({ key: "notices.event.appeal.leftWords" });
    expect(said({ state: "upheld" })).toEqual({ key: "notices.event.appeal.upheld" });
    expect(said({ state: "person" })).toEqual({ key: "notices.event.appeal.person" });
    expect(said({ kind: "minor", state: "person" })).toEqual({
      key: "notices.event.appeal.person",
    });
    expect(said({ kind: "minor", state: "granted" })).toEqual({
      key: "notices.event.appeal.released",
    });
    expect(said({ kind: "minor", state: "kept" })).toEqual({
      key: "notices.event.appeal.pauseKept",
    });
    expect(said({ kind: "limit", state: "granted" })).toEqual({
      key: "notices.event.appeal.limitEnded",
    });
    for (const key of ["accepted", "leftWords", "person", "released", "pauseKept", "limitEnded"])
      expect(text(`notices.event.appeal.${key}`), key).not.toMatch(/\bad (?:is|changed)\b/);
  });

  it("NW-13 a track closed for good says which one; a pause, and a kind this module does not know, say the pause", () => {
    const said = (facts: Record<string, string>) => noticeLine({ event: "standing.paused", facts });
    // lovable-lx2 part 2b (INC-1746) — each leads to Account, where the person's standing is.
    const place = { to: "/account", label: "notices.link.account" };
    expect(said({ kind: "posting", state: "closed" })).toEqual({
      key: "notices.event.closedPosting",
      place,
    });
    expect(said({ kind: "messaging", state: "closed" })).toEqual({
      key: "notices.event.closedMessaging",
      place,
    });
    expect(said({ state: "paused" })).toEqual({ key: "notices.event.paused", place });
    expect(said({ kind: "toString", state: "closed" })).toEqual({
      key: "notices.event.paused",
      place,
    });
  });

  it("NW-4 a severe hold and a failed item lead staff to Exceptions", () => {
    expect(noticeLine({ event: "staff.severe_hold", facts: { listing: AD } })).toEqual({
      key: "admin.safety.notices.event.severeHold",
      link: { to: "/admin/safety/exceptions" },
    });
    expect(noticeLine({ event: "staff.item_failed", facts: { job: AD, kind: "listing" } })).toEqual(
      { key: "admin.safety.notices.event.itemFailed", link: { to: "/admin/safety/exceptions" } },
    );
  });

  it("NW-5 a changed setting names its own word and leads to its page", () => {
    expect(
      noticeLine({ event: "staff.setting_changed", facts: { action: "screening.dial_set" } }),
    ).toEqual({
      key: "admin.safety.notices.event.settingChanged",
      second: "admin.safety.notices.action.dialSet",
      link: { to: "/admin/safety/dials" },
    });
    expect(
      noticeLine({ event: "staff.setting_changed", facts: { action: "screening.stop" } }),
    ).toEqual({
      key: "admin.safety.notices.event.settingChanged",
      second: "admin.safety.notices.action.stop",
      link: { to: "/admin/safety-stop" },
    });
  });

  it("NW-6 an unknown event, an unknown fact value and an inherited name draw the general line, never a raw key", () => {
    expect(noticeLine({ event: "message.new", facts: {} })).toEqual({ key: GENERAL_NOTICE });
    expect(noticeLine({ event: "constructor", facts: {} })).toEqual({ key: GENERAL_NOTICE });
    expect(
      noticeLine({
        event: "listing.person_decision",
        facts: { listing: AD, decision: "toString" },
      }),
    ).toEqual({ key: GENERAL_NOTICE, link: adLink });
    expect(noticeLine({ event: "appeal.result", facts: {} }).key).toBe(GENERAL_NOTICE);
    expect(
      noticeLine({ event: "staff.setting_changed", facts: { action: "screening.other" } }),
    ).toEqual({ key: "admin.safety.notices.event.settingChanged" });
  });

  it("NW-7 a fact that is not an ad's id gives no link", () => {
    expect(noticeLine({ event: "listing.refused", facts: { listing: "../admin" } })).toEqual({
      key: "notices.event.refused",
    });
    expect(noticeLine({ event: "listing.refused", facts: {} })).toEqual({
      key: "notices.event.refused",
    });
  });

  it("NW-14 a question to answer leads to the Seller Centre's Questions view by its own words, and a published answer to the ad by its public id; a fact that is no public id gives no place uf:S22.8", () => {
    expect(
      noticeLine({ event: "questions.to_answer", facts: { question: AD, listing: "ab23cd45ef" } }),
    ).toEqual({
      key: "notices.event.questionToAnswer",
      place: {
        to: "/my-listings/messages",
        search: { view: "questions" },
        label: "notices.link.questions",
      },
    });
    expect(noticeLine({ event: "questions.to_answer", facts: {} }).place?.to).toBe(
      "/my-listings/messages",
    );
    expect(
      noticeLine({ event: "questions.published", facts: { question: AD, listing: "ab23cd45ef" } }),
    ).toEqual({
      key: "notices.event.questionPublished",
      place: { to: "/l/$slug", params: { slug: "ab23cd45ef" }, label: "messages.head.viewAd" },
    });
    for (const listing of ["../admin", "AB23CD45EF", "ab23cd45e", "ab23cd45ef/x", ""])
      expect(noticeLine({ event: "questions.published", facts: { listing } })).toEqual({
        key: "notices.event.questionPublished",
      });
    // An ad's own id (a row whose ad the door names) keeps the owner's link, as before, and no place.
    expect(noticeLine({ event: "questions.published", facts: { listing: AD } })).toEqual({
      key: "notices.event.questionPublished",
      link: adLink,
    });
    expect(noticeLine({ event: "questions.published", facts: {} })).toEqual({
      key: "notices.event.questionPublished",
    });
    for (const key of ["notices.link.questions", "messages.head.viewAd"])
      expect(text(key), key).toBeTruthy();
    // The events whose row has a place are these, and no other (notice-places.test.ts, INC-1746).
    expect(
      WORDED_EVENTS.filter(
        (event) => noticeLine({ event, facts: { listing: "ab23cd45ef" } }).place !== undefined,
      ),
    ).toEqual([
      "ads.saved_news",
      "appeal.result",
      "cases.answered",
      "messages.received_buying",
      "messages.received_selling",
      "messages.received_shop",
      "questions.published",
      "questions.to_answer",
      "shop.member_changed",
      "shop.strike",
      "standing.limit",
      "standing.paused",
      "standing.strike",
    ]);
  });

  it("NW-8 every key the reader can answer stands in the English and the Amharic catalogue", () => {
    const keys = new Set<string>([GENERAL_NOTICE, ...Object.values(NOTICE_LABELS)]);
    const facts = [
      {},
      ...["pass", "reduce", "refuse", "hold"].map((decision) => ({ decision })),
      ...["overturned", "upheld", "left", "person"].flatMap((state) => [
        { state },
        { state, listing: AD },
      ]),
      ...["granted", "kept"].map((state) => ({ kind: "minor", state })),
      { kind: "limit", state: "granted" },
      ...["posting", "messaging"].map((kind) => ({ kind, state: "closed" })),
      ...[
        "dial_set",
        "dial_seal",
        "policy_set",
        "policy_meaning",
        "word_set",
        "market_open",
        "stop",
        "test_set_seal",
      ].map((name) => ({ action: `screening.${name}` })),
    ];
    for (const event of WORDED_EVENTS)
      for (const fact of facts) {
        const line = noticeLine({ event, facts: fact });
        keys.add(line.key);
        if (line.second !== undefined) keys.add(line.second);
      }
    expect(keys.size).toBe(54);
    for (const key of keys) {
      expect(Object.prototype.hasOwnProperty.call(en, key), `en lacks ${key}`).toBe(true);
      expect(Object.prototype.hasOwnProperty.call(am, key), `am lacks ${key}`).toBe(true);
    }
  });
  it("NW-10 every listed event has its own name and its own line of what it tells, in English; an unknown event has the name Other and no line", () => {
    const names = new Set<string>();
    const lines = new Set<string>();
    for (const event of WORDED_EVENTS) {
      const name = noticeKindLabel(event);
      const tells = noticeKindTells(event);
      expect(name, event).not.toBe("notices.settings.other");
      expect(tells, event).not.toBeNull();
      expect(text(name), name).toBeTruthy();
      expect(text(tells ?? ""), event).toBeTruthy();
      names.add(name);
      lines.add(tells ?? "");
    }
    expect(names.size).toBe(WORDED_EVENTS.length);
    expect(lines.size).toBe(WORDED_EVENTS.length);
    expect(noticeKindLabel("later.event")).toBe("notices.settings.other");
    expect(noticeKindTells("later.event")).toBeNull();
    expect(noticeKindTells("toString")).toBeNull();
  });
  it("NW-11 the staff kinds are the listed events for staff, in the list's order, and the member kinds are the rest; the staff switch is named for its channel", () => {
    expect(STAFF_NOTICE_KINDS.length).toBe(10);
    expect(WORDED_EVENTS.filter((event) => STAFF_NOTICE_KINDS.includes(event))).toEqual([
      ...STAFF_NOTICE_KINDS,
    ]);
    // Each staff kind's own sentence is a staff page's (noticeLine leads it to an admin page or none).
    for (const event of STAFF_NOTICE_KINDS) {
      const link = noticeLine({ event, facts: { action: "screening.dial_set" } }).link;
      expect(link?.to.startsWith("/admin/"), event).toBe(true);
    }
  });
  it("NW-15 a waiting case leads to its desk in the staff Inbox uf:A40.6", () => {
    // lovable-lx2 part 2a (decision H) — a waiting case leads to its desk in the staff Inbox, a
    // standing case to the reports; their sentences stay.
    const lineOf = (event: string) => noticeLine({ event, facts: {} });
    expect(lineOf("staff.support_case")).toEqual({
      key: "admin.safety.notices.event.supportCase",
      link: { to: "/admin/inbox", search: { desk: "support" } },
    });
    expect(lineOf("staff.privacy_case")).toEqual({
      key: "admin.safety.notices.event.privacyCase",
      link: { to: "/admin/inbox", search: { desk: "privacy" } },
    });
    expect(lineOf("staff.legal_case")).toEqual({
      key: "admin.safety.notices.event.legalCase",
      link: { to: "/admin/inbox", search: { desk: "legal" } },
    });
    expect(lineOf("staff.standing_case")).toEqual({
      key: "admin.safety.notices.event.standingCase",
      link: { to: "/admin/inbox/reports" },
    });
    // A message's notice leads to its conversation, never to the ad it is about (INC-1746).
    const toConversation = ["messages.received_buying", "messages.received_selling"];
    for (const event of WORDED_EVENTS.filter((name) => !STAFF_NOTICE_KINDS.includes(name)))
      expect(
        noticeLine({ event, facts: { listing: AD, decision: "pass", state: "upheld" } }).link?.to,
        event,
      ).toBe(toConversation.includes(event) ? undefined : "/my-listings/$listingId");
    expect(text(staffSwitchLabel("email"))).toBe("Email for staff notices");
    expect(staffSwitchLabel("later")).toBe("notices.settings.other");
  });
  it("NW-9 every listed event has its own words, none falls to the general notice", () => {
    for (const event of WORDED_EVENTS)
      expect(
        noticeLine({
          event,
          facts: { listing: AD, decision: "pass", state: "upheld", action: "screening.dial_set" },
        }).key,
        event,
      ).not.toBe(GENERAL_NOTICE);
  });
});
