import { describe, expect, it } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";

import { GENERAL_NOTICE, NOTICE_LABELS, noticeLine, WORDED_EVENTS } from "./notice-words";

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
    for (const state of ["overturned", "upheld", "left"])
      expect(noticeLine({ event: "appeal.result", facts: { listing: AD, state } })).toEqual({
        key: `notices.event.appeal.${state}`,
        link: adLink,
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
    expect(noticeLine({ event: "appeal.result", facts: {} })).toEqual({ key: GENERAL_NOTICE });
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

  it("NW-8 every key the reader can answer stands in the English and the Amharic catalogue", () => {
    const keys = new Set<string>([GENERAL_NOTICE, ...Object.values(NOTICE_LABELS)]);
    const facts = [
      {},
      ...["pass", "reduce", "refuse", "hold"].map((decision) => ({ decision })),
      ...["overturned", "upheld", "left"].map((state) => ({ state })),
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
    expect(keys.size).toBe(25);
    for (const key of keys) {
      expect(Object.prototype.hasOwnProperty.call(en, key), `en lacks ${key}`).toBe(true);
      expect(Object.prototype.hasOwnProperty.call(am, key), `am lacks ${key}`).toBe(true);
    }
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
