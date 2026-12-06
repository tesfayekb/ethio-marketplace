import { describe, expect, it } from "vitest";
import type { JudgePart } from "./claim-shape";
import { CONTACT_CODE, rulesCheck } from "./rules-check";

/**
 * Cursor stage 2, pull request B, part 2 (Part D) — the rules check (SJC-5 to SJC-7): its code, its
 * mark as evidence, its silence when the code is not on the claim's list, and `forced_second` for a
 * labelled photo.
 */

function judgePart(over: Partial<JudgePart> = {}): JudgePart {
  return {
    category: ["Home", "Sofas"],
    answers: [],
    title: "A red sofa",
    description: "Three seats, good condition.",
    price: { mode: "fixed", amount: "100", currency: "USD", period: "", unit: "", unitText: "" },
    place: { name: "Springfield", country: "XZ" },
    photos: [],
    ...over,
  };
}

const LISTED = [CONTACT_CODE, "child_safety"];

describe("the rules check (SJC-5 to SJC-7)", () => {
  it("SJC-5 an e-mail address or a web link in the title, the description or an answer is contact_in_text, with the box and the mark as evidence, never the detail", () => {
    const email = rulesCheck(
      judgePart({ description: "write to seller.name@example.org" }),
      LISTED,
    );
    expect(email).toEqual({
      codes: [{ code: "contact_in_text", box: "description", evidence: "[email]" }],
      forced_second: false,
    });
    const link = rulesCheck(judgePart({ title: "Sofa at https://example.org/shop" }), LISTED);
    expect(link.codes).toEqual([{ code: "contact_in_text", box: "title", evidence: "[link]" }]);
    const www = rulesCheck(judgePart({ answers: [["note", "see www.example.org"]] }), LISTED);
    expect(www.codes).toEqual([{ code: "contact_in_text", box: "answers", evidence: "[link]" }]);
    const messenger = rulesCheck(judgePart({ description: "chat wa.me/251911234567" }), LISTED);
    expect(messenger.codes).toEqual([
      { code: "contact_in_text", box: "description", evidence: "[link]" },
    ]);
    const both = rulesCheck(
      judgePart({ description: "a@example.org and www.example.org" }),
      LISTED,
    );
    expect(both.codes.map((code) => code.evidence)).toEqual(["[email]", "[link]"]);
    // the evidence is the mark, never any part of the detail
    const text = JSON.stringify([email, link, www, messenger, both]);
    for (const detail of ["example", "seller", "251911"]) expect(text).not.toContain(detail);
    // a full-width at sign is read as an at sign
    expect(
      rulesCheck(judgePart({ title: "sofa name\uFF20example.org" }), LISTED).codes,
    ).toHaveLength(1);
  });

  it("SJC-6 it is silent when contact_in_text is not on the claim's list, and for a text with no e-mail address or link; it repeats no posting door's rule", () => {
    const contact = judgePart({ description: "write to seller.name@example.org" });
    expect(rulesCheck(contact, ["child_safety"]).codes).toEqual([]);
    expect(rulesCheck(contact, []).codes).toEqual([]);
    expect(rulesCheck(judgePart(), LISTED).codes).toEqual([]);
    // a handle, and a phone-like run, are not this check's: the judges report the one, the posting door the other
    expect(rulesCheck(judgePart({ description: "ask @fake_handle" }), LISTED).codes).toEqual([]);
    expect(rulesCheck(judgePart({ description: "call 0911 234 567" }), LISTED).codes).toEqual([]);
    // an empty text is the posting door's; it is passed on unchanged
    expect(rulesCheck(judgePart({ title: "", description: "" }), LISTED)).toEqual({
      codes: [],
      forced_second: false,
    });
  });

  it("SJC-7 forced_second is true when any photo carries a check label of the upload check, and false when none does", () => {
    expect(rulesCheck(judgePart({ photos: [{ check: null }, { check: null }] }), LISTED)).toEqual({
      codes: [],
      forced_second: false,
    });
    expect(
      rulesCheck(judgePart({ photos: [{ check: null }, { check: "unsure" }] }), LISTED)
        .forced_second,
    ).toBe(true);
    // the flag does not depend on the list
    expect(rulesCheck(judgePart({ photos: [{ check: "unsure" }] }), []).forced_second).toBe(true);
    expect(Object.keys(rulesCheck(judgePart(), LISTED)).sort()).toEqual(["codes", "forced_second"]);
  });
});
