/**
 * INC-1617 (cursor-stage2-s2s, item 2) — EVERY MARK THE MASKING LAYS IS REFUSED BY SOME RULE.
 *
 * The masking (`maskContacts`, src/server/screening/clean.ts) hides each kind of contact a seller
 * writes from the judges: a link, an e-mail address, a phone-like run and a handle. What it hides, a
 * judge can no longer see, so a kind that NO rule refuses is a contact that goes live: the rules check
 * (`rulesCheck`, src/server/screening/rules-check.ts) refuses links, e-mail addresses and handles as
 * `contact_in_text`, and the form's rule (`looksLikeContact`, src/features/posting/contact-like.ts)
 * refuses phone-like runs, e-mail addresses and messenger links. This census runs a sample of every
 * kind the masking applies through both and fails when a masked sample is refused by neither.
 *
 * The census guards KINDS: it judges the shapes its samples hold, and a shape no sample holds is not
 * judged (a phone-like run has many shapes; the report of the turn that wrote this file names the
 * shapes a probe found masked and refused by neither). A new sample is one line of SAMPLES.
 *
 * The census is pure: `maskedKindFindings` takes the masking, the marks and the two rules as
 * arguments, so a planted bypass is judged by the same function (masked-contacts.test.ts).
 *
 * A finding is a key: `uncovered:<kind>` (a mark with no sample: a new kind needs its samples),
 * `unknown-kind:<id>`, `not-masked:<id>` (a sample the masking does not turn into its mark alone: the
 * sample is wrong) and `unrefused:<family or id>` (masked and refused by neither). An exception is a
 * line of masked-contacts-allowlist.txt (`key | reason | until`; a stale line fails).
 */
import { ownValue } from "../../src/lib/own-key";

export type Sample = {
  /** A name for the sample; the allowlist's key when the sample has no family. */
  id: string;
  /** The kind of the mark the masking turns the sample into (a key of the marks). */
  kind: string;
  /** A text that is that one contact and nothing else. */
  text: string;
  /** Samples of one shape share a family, and one allowlist line covers the family. */
  family?: string;
};

export type MaskedKinds = {
  /** The marks by kind: `MARKS` of clean.ts. */
  marks: Readonly<Record<string, string>>;
  /** `maskContacts` of clean.ts. */
  mask: (text: string) => string;
  /** The rules that may refuse a text a judge can no longer read. */
  refusers: {
    /** The rules check: whether it reports `contact_in_text` for the text. */
    rules: (text: string) => boolean;
    /** The form's rule: whether `looksLikeContact` holds for the text. */
    form: (text: string) => boolean;
  };
};

/**
 * The samples: each kind the masking applies, in each shape a seller writes it. A phone-like run is
 * written the ways a number is written here: with the country code, with a leading zero, bare, with
 * spaces, dots or dashes. The seven- and eight-digit runs are the one named exception.
 */
export const SAMPLES: readonly Sample[] = [
  { id: "link-scheme", kind: "link", text: "https://example.org/shop?id=1" },
  { id: "link-www", kind: "link", text: "www.example.org" },
  { id: "link-t-me", kind: "link", text: "t.me/fakechannel" },
  { id: "link-wa-me", kind: "link", text: "wa.me/251911234567" },
  { id: "email-plain", kind: "email", text: "seller.name@example.org" },
  { id: "handle-plain", kind: "handle", text: "@fake_handle" },
  { id: "handle-underscore-first", kind: "handle", text: "@_fake" },
  { id: "handle-dotted", kind: "handle", text: "@addis.dress.house" },
  { id: "handle-short", kind: "handle", text: "@ab" },
  { id: "phone-country-code", kind: "phone", text: "+251 91 123 4567" },
  { id: "phone-country-code-bare", kind: "phone", text: "+251911234567" },
  { id: "phone-zero-spaced", kind: "phone", text: "0911 234 567" },
  { id: "phone-zero-bare", kind: "phone", text: "0911234567" },
  { id: "phone-zero-dashed", kind: "phone", text: "091-123-4567" },
  { id: "phone-nine-bare", kind: "phone", text: "911234567" },
  { id: "phone-seven-digits", kind: "phone", text: "1234567", family: "7-8-digit-run" },
  { id: "phone-eight-digits", kind: "phone", text: "12345678", family: "7-8-digit-run" },
];

/** The findings, as keys, sorted, for the kinds the masking lays and the samples given. */
export function maskedKindFindings(world: MaskedKinds, samples: readonly Sample[]): string[] {
  const findings = new Set<string>();
  for (const kind of Object.keys(world.marks)) {
    if (!samples.some((sample) => sample.kind === kind)) findings.add(`uncovered:${kind}`);
  }
  for (const sample of samples) {
    const mark = ownValue(world.marks, sample.kind);
    if (mark === undefined) {
      findings.add(`unknown-kind:${sample.id}`);
      continue;
    }
    if (world.mask(sample.text) !== mark) {
      findings.add(`not-masked:${sample.id}`);
      continue;
    }
    if (!world.refusers.rules(sample.text) && !world.refusers.form(sample.text)) {
      findings.add(`unrefused:${sample.family ?? sample.id}`);
    }
  }
  return [...findings].sort();
}
