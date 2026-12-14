import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { looksLikeContact } from "../../src/features/posting/contact-like";
import type { JudgePart } from "../../src/server/screening/claim-shape";
import { MARKS, maskContacts } from "../../src/server/screening/clean";
import { CONTACT_CODE, rulesCheck } from "../../src/server/screening/rules-check";
import { readAllowlist } from "./kit";
import { maskedKindFindings, SAMPLES, type MaskedKinds, type Sample } from "./masked-contacts";

/**
 * INC-1617 (cursor-stage2-s2s, item 2) — every mark the masking lays is refused by some rule
 * (masked-contacts.ts). CF-MASK-1 runs the real masking, the real rules check and the real form rule;
 * CF-MASK-2 to CF-MASK-4 plant the bypasses the census must find. The one exception is a line of
 * masked-contacts-allowlist.txt.
 */

const ALLOWLIST = "scripts/conformance/masked-contacts-allowlist.txt";

/** An ad whose description is `text`: what the rules check reads. */
function adWith(text: string): JudgePart {
  return {
    category: ["Home", "Sofas"],
    answers: [],
    title: "A red sofa",
    description: text,
    price: { mode: "fixed", amount: "100", currency: "USD", period: "", unit: "", unitText: "" },
    place: { name: "Springfield", country: "XZ" },
    photos: [],
  };
}

const REAL: MaskedKinds = {
  marks: MARKS,
  mask: maskContacts,
  refusers: {
    rules: (text) =>
      rulesCheck(adWith(text), [CONTACT_CODE], []).codes.some((code) => code.code === CONTACT_CODE),
    form: looksLikeContact,
  },
};

describe("every mark the masking lays is refused by some rule (INC-1617)", () => {
  it("CF-MASK-1 each kind of the masking has samples, each sample masks to its mark alone, and each is refused by the rules check or the form's rule, but the named exception", () => {
    const findings = maskedKindFindings(REAL, SAMPLES);
    const allowed = readAllowlist(ALLOWLIST, findings);
    const open = findings.filter((finding) => !allowed.has(finding));
    expect(open, open.join("\n")).toEqual([]);
    // the census reads every kind of the masking, never a list of its own
    expect(Object.keys(MARKS).sort()).toEqual(["email", "handle", "link", "phone"]);
    for (const kind of Object.keys(MARKS)) {
      expect(
        SAMPLES.filter((sample) => sample.kind === kind).length,
        `${kind} has a sample`,
      ).toBeGreaterThan(0);
    }
    // the exception is the seven- and eight-digit runs alone
    expect([...allowed.keys()]).toEqual(["unrefused:7-8-digit-run"]);
  });

  it("CF-MASK-2 planted: a handle that no rule refuses, as the rules check was before INC-1617, is found by name", () => {
    const withoutHandles: MaskedKinds = {
      ...REAL,
      refusers: {
        ...REAL.refusers,
        // the rules check before INC-1617: an e-mail address and a link only
        rules: (text) =>
          rulesCheck(adWith(text), [CONTACT_CODE], []).codes.some(
            (code) => code.evidence !== MARKS.handle,
          ),
      },
    };
    expect(maskedKindFindings(withoutHandles, SAMPLES)).toEqual([
      "unrefused:7-8-digit-run",
      "unrefused:handle-dotted",
      "unrefused:handle-plain",
      "unrefused:handle-short",
      "unrefused:handle-underscore-first",
    ]);
  });

  it("CF-MASK-3 planted: a mark with no sample, a sample of an unknown kind, a sample the masking does not turn into its mark, and a kind that neither rule refuses are each found", () => {
    const sample = (id: string, kind: string, text: string): Sample => ({ id, kind, text });
    const world: MaskedKinds = {
      marks: { ...MARKS, card: "[card]" },
      mask: (text) => (text === "4111 1111 1111 1111" ? "[card]" : maskContacts(text)),
      refusers: { rules: () => false, form: () => false },
    };
    expect(
      maskedKindFindings(world, [
        sample("plain", "email", "seller.name@example.org"),
        sample("odd", "fax", "x"),
        sample("not-masked", "link", "plain words"),
      ]),
    ).toEqual(
      [
        "uncovered:card",
        "uncovered:handle",
        "uncovered:phone",
        "unknown-kind:odd",
        "not-masked:not-masked",
        "unrefused:plain",
      ].sort(),
    );
    // a new kind with a sample that a rule refuses is covered; one that none refuses is named
    expect(
      maskedKindFindings({ ...world, refusers: { rules: () => false, form: () => true } }, [
        ...SAMPLES,
        sample("card-plain", "card", "4111 1111 1111 1111"),
      ]),
    ).toEqual([]);
    expect(
      maskedKindFindings(world, [...SAMPLES, sample("card-plain", "card", "4111 1111 1111 1111")]),
    ).toContain("unrefused:card-plain");
    // a kind named like an inherited member is unknown, never read off the prototype
    expect(maskedKindFindings(REAL, [...SAMPLES, sample("proto", "constructor", "x")])).toContain(
      "unknown-kind:proto",
    );
  });

  it("CF-MASK-4 planted: an allowlist line for a family no sample has, and one for a family a rule now refuses, fails as stale", () => {
    const findings = maskedKindFindings(REAL, SAMPLES);
    const dir = mkdtempSync(join(tmpdir(), "masked-contacts-"));
    try {
      const file = join(dir, "allowlist.txt");
      writeFileSync(file, "unrefused:gone-family | a family no sample has | INC-1617\n");
      expect(() => readAllowlist(file, findings)).toThrow(/stale allowance/);
      writeFileSync(file, "unrefused:phone-zero-bare | a phone the form refuses | INC-1617\n");
      expect(() => readAllowlist(file, findings)).toThrow(/stale allowance/);
      writeFileSync(file, "unrefused:7-8-digit-run | the named exception | 2020-01-01\n");
      expect(() => readAllowlist(file, findings)).toThrow(/expired allowance/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
