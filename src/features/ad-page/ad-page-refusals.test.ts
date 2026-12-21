import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { rateUntilOf, readRefusal } from "@/lib/refusal";
import {
  CONTACT_REFUSALS,
  REPORT_REFUSALS,
  SAVE_REFUSALS,
  contactRefusal,
  reportRefusal,
  saveRefusal,
  rateText,
} from "./ad-page-refusals";
import type { ContactState, RevealAnswer } from "./contact";
import type { ReportAnswer } from "./report";
import type { SaveAnswer } from "./save";

/**
 * F1-5b — the buyer's doors' words and the reason each screen branches on, read from what
 * the shell answers: an error whose message is `code[:detail]`, or a returned answer.
 */

// The shell's gate codes and the codes of the other families no buyer door answers.
const GATES = ["notSignedIn", "accountDeactivated"];
const STRANGERS = ["boom", "badReason:spam", "noProfile", "", "constructor"];

describe("ARF-2 every family's words are keys the catalogue holds", () => {
  it.each([
    ["save", SAVE_REFUSALS],
    ["report", REPORT_REFUSALS],
    ["contact", CONTACT_REFUSALS],
  ] as const)("%s", (_name, family) => {
    for (const key of [...Object.values(family.words), family.generic]) {
      expect(Object.keys(en)).toContain(key);
    }
  });
});

describe("ARF-3 save and unsave", () => {
  it.each([
    ["ownListing", "ownListing"],
    ["listingNotAvailable", "listingNotAvailable"],
    ["rateLimited", "rateLimited"],
  ])("%s reads %s", (code, reason) => {
    expect(saveRefusal({ message: code })).toBe(reason);
  });
  it.each([...GATES, ...STRANGERS])("%s reads the generic line", (code) => {
    expect(saveRefusal({ message: code })).toBe("failed");
    expect(readRefusal({ message: code }, SAVE_REFUSALS).key).toBe("adPage.save.failed");
  });
});

it("ADRF-1 a Save refused as listingNotAvailable reads the gone words (INC-1339)", () => {
  expect(readRefusal({ message: "listingNotAvailable" }, SAVE_REFUSALS).key).toBe("failure.gone");
});

describe("ARF-4 report", () => {
  it.each([
    ["noteTooLong", "noteTooLong"],
    ["listingNotAvailable", "gone"],
    ["ownListing", "ownListing"],
    ["alreadyReported", "alreadyReported"],
    ["rateLimited", "rateLimited"],
  ])("%s reads %s", (code, reason) => {
    expect(reportRefusal({ message: code })).toBe(reason);
  });
  it.each([...GATES, ...STRANGERS, "badReason", "noSuchCode"])(
    "%s reads the generic line",
    (code) => {
      expect(reportRefusal({ message: code })).toBe("failed");
      expect(readRefusal({ message: code }, REPORT_REFUSALS).key).toBe("adPage.report.failed");
    },
  );
});

it("ADRF-2 a reveal refused while staff paused reveals reads the paused words, detail and all (Cursor bundle C2a)", () => {
  for (const message of ["paused", "paused:reveals"]) {
    expect(readRefusal({ message }, CONTACT_REFUSALS).key).toBe("adPage.contact.paused");
  }
});

describe("ARF-5 contact reveal", () => {
  it.each([
    [{ message: "listingNotAvailable" }, "listingNotAvailable"],
    [{ message: "acceptanceRequired" }, "acceptanceRequired"],
    [{ message: "rateLimited" }, "rateLimited"],
    [
      { ok: false, reason: "sellersCapReached", resets_at: "2026-11-18T00:00:00Z" },
      "sellersCapReached",
    ],
    [{ ok: false, reason: "rateLimited", resets_at: "2026-11-18T00:00:00Z" }, "rateLimited"],
  ])("%j reads %s", (failure, reason) => {
    expect(contactRefusal(failure)).toBe(reason);
  });
  it.each([...GATES, ...STRANGERS])("%s reads the generic line", (code) => {
    expect(contactRefusal({ message: code })).toBe("failed");
    expect(readRefusal({ message: code }, CONTACT_REFUSALS).key).toBe("adPage.contact.failed");
  });
  it("a returned answer with no reason reads the generic line", () => {
    expect(contactRefusal({ ok: false })).toBe("failed");
  });
});

describe("L22c — the ad page's rate sentences say when", () => {
  const words = (key: string) => (key.endsWith("When") ? "{when}" : "plain");
  const timed = (door: "save" | "report" | "contact") => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-21T04:00:00Z"));
    try {
      const until = rateUntilOf({ message: "rateLimited:2026-11-21T05:00:00Z" });
      expect(until).toBe("2026-11-21T05:00:00Z");
      expect(rateText(door, until, words, "en")).toBe("in 1 hour");
      expect(rateText(door, undefined, words, "en")).toBe("plain");
      expect(rateText(door, "2026-11-21T03:00:00Z", words, "en")).toBe("plain");
      expect(rateUntilOf({ message: "rateLimited" })).toBeUndefined();
      expect(rateUntilOf({ reason: "ownListing" })).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  };
  it("RTW-15 save: a reset still to come says when; no instant keeps the plain words", () => {
    timed("save");
    expect(saveRefusal({ message: "rateLimited:2026-11-21T05:00:00Z" })).toBe("rateLimited");
    expectTypeOf<Extract<SaveAnswer, { ok: false }>["until"]>().toEqualTypeOf<string | undefined>();
  });
  it("RTW-16 report: a reset still to come says when; no instant keeps the plain words", () => {
    timed("report");
    expect(reportRefusal({ message: "rateLimited:2026-11-21T05:00:00Z" })).toBe("rateLimited");
    expectTypeOf<Extract<ReportAnswer, { ok: false }>["until"]>().toEqualTypeOf<
      string | undefined
    >();
  });
  it("RTW-17 contact: a reset still to come says when; no instant keeps the plain words", () => {
    timed("contact");
    expect(contactRefusal({ reason: "rateLimited" })).toBe("rateLimited");
    expectTypeOf<Extract<RevealAnswer, { ok: false }>["until"]>().toEqualTypeOf<
      string | undefined
    >();
    expectTypeOf<Extract<ContactState, { kind: "refused" }>["until"]>().toEqualTypeOf<
      string | undefined
    >();
  });
});

it("ADRF-3 a reveal refused while staff paused reveals is its own answer, never the general failure (INC-1390)", () => {
  for (const message of ["paused", "paused:reveals"]) {
    expect(contactRefusal({ message })).toBe("paused");
  }
});

it("ADRF-4 a reveal held by the viewer's own warning about messages reads its own words, never the generic line (LX1 part 1, DEC-710)", () => {
  for (const message of ["contactHeld", "contactHeld:messaging"]) {
    expect(readRefusal({ message }, CONTACT_REFUSALS).key).toBe("adPage.contact.held");
    expect(contactRefusal({ message })).toBe("contactHeld");
  }
  expect(en["adPage.contact.held"]).toBe(
    "You can't see contact details while your account has a warning about messages.",
  );
});
