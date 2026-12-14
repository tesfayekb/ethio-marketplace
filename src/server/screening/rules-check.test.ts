import { describe, expect, it } from "vitest";
import { parseClaim, type JudgePart, type JudgePhoto } from "./claim-shape";
import { CONTACT_CODE, rulesCheck } from "./rules-check";

/**
 * Cursor stage 2, pull request B, part 2 (Part D) — the rules check (SJC-5 to SJC-7): its code, its
 * mark as evidence, its silence when the code is not on the claim's list, and `forced_second` for a
 * labelled photo. The forcing word list (cursor-stage2-b5, SJC-10 to SJC-13 and SJC-15): a listed word,
 * whole, forces the second judge in any script; the cleaning applies, to the ad's text and to the listed
 * word alike (INC-1536); a longer word does not; the claim's list is the only source. Every word here is a scratch word of this file's own, never a word of any
 * real list.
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

/** A photo with the given upload-check label (the rules check reads that label alone; B6 gave a photo more keys). */
const labelled = (check: string | null): JudgePhoto => ({
  check,
  order: null,
  doubted: false,
  card: null,
});

const LISTED = [CONTACT_CODE, "child_safety"];
/** No word list: the claim's list for the job is empty. */
const NO_WORDS: readonly string[] = [];
/** A scratch word of Latin letters, and one of Ethiopic syllables built from code points (no real word). */
const LATIN_WORD = "quillfrost";
const ETHIOPIC_WORD = String.fromCodePoint(0x1200, 0x1208, 0x1210, 0x1218);

describe("the rules check (SJC-5 to SJC-7)", () => {
  it("SJC-5 an e-mail address or a web link in the title, the description or an answer is contact_in_text, with the box and the mark as evidence, never the detail", () => {
    const email = rulesCheck(
      judgePart({ description: "write to seller.name@example.org" }),
      LISTED,
      NO_WORDS,
    );
    expect(email).toEqual({
      codes: [{ code: "contact_in_text", box: "description", evidence: "[email]" }],
      forced_second: false,
    });
    const link = rulesCheck(
      judgePart({ title: "Sofa at https://example.org/shop" }),
      LISTED,
      NO_WORDS,
    );
    expect(link.codes).toEqual([{ code: "contact_in_text", box: "title", evidence: "[link]" }]);
    const www = rulesCheck(
      judgePart({ answers: [["note", "see www.example.org"]] }),
      LISTED,
      NO_WORDS,
    );
    expect(www.codes).toEqual([{ code: "contact_in_text", box: "answers", evidence: "[link]" }]);
    const messenger = rulesCheck(
      judgePart({ description: "chat wa.me/251911234567" }),
      LISTED,
      NO_WORDS,
    );
    expect(messenger.codes).toEqual([
      { code: "contact_in_text", box: "description", evidence: "[link]" },
    ]);
    const both = rulesCheck(
      judgePart({ description: "a@example.org and www.example.org" }),
      LISTED,
      NO_WORDS,
    );
    expect(both.codes.map((code) => code.evidence)).toEqual(["[email]", "[link]"]);
    // the evidence is the mark, never any part of the detail
    const text = JSON.stringify([email, link, www, messenger, both]);
    for (const detail of ["example", "seller", "251911"]) expect(text).not.toContain(detail);
    // a full-width at sign is read as an at sign
    expect(
      rulesCheck(judgePart({ title: "sofa name\uFF20example.org" }), LISTED, NO_WORDS).codes,
    ).toHaveLength(1);
  });

  it("SJC-6 it is silent when contact_in_text is not on the claim's list, and for a text with no e-mail address, link or handle; it repeats no posting door's rule", () => {
    const contact = judgePart({ description: "write to seller.name@example.org" });
    expect(rulesCheck(contact, ["child_safety"], NO_WORDS).codes).toEqual([]);
    expect(rulesCheck(contact, [], NO_WORDS).codes).toEqual([]);
    expect(rulesCheck(judgePart(), LISTED, NO_WORDS).codes).toEqual([]);
    // a phone-like run is not this check's but the posting door's (a handle is this check's: SJC-16)
    expect(
      rulesCheck(judgePart({ description: "call 0911 234 567" }), LISTED, NO_WORDS).codes,
    ).toEqual([]);
    // an empty text is the posting door's; it is passed on unchanged
    expect(rulesCheck(judgePart({ title: "", description: "" }), LISTED, NO_WORDS)).toEqual({
      codes: [],
      forced_second: false,
    });
  });

  it("SJC-16 a handle the masking hides is contact_in_text, with the box and the mark [handle] as evidence; a number after an at sign, a lone at sign and an address are no handle", () => {
    const only = (over: Partial<JudgePart>, listed: readonly string[] = LISTED) =>
      rulesCheck(judgePart(over), listed, NO_WORDS).codes;
    const handle = (box: "title" | "description" | "answers") => ({
      code: "contact_in_text",
      box,
      evidence: "[handle]",
    });
    expect(only({ description: "ask @fake_handle" })).toEqual([handle("description")]);
    expect(only({ title: "Sofa @fake_handle" })).toEqual([handle("title")]);
    expect(only({ answers: [["note", "ask @_fake"]] })).toEqual([handle("answers")]);
    // a dotted handle is one handle; two handles in one box are one report of the box
    expect(only({ description: "ask @addis.dress.house" })).toEqual([handle("description")]);
    // a full-width at sign is read as an at sign, as the masking reads it
    expect(only({ description: "ask \uFF20fake_handle" })).toEqual([handle("description")]);
    // the code is the claim's: off the list, a handle is not reported
    expect(only({ description: "ask @fake_handle" }, ["child_safety"])).toEqual([]);
    // what the masking does not hide as a handle is no handle
    for (const text of [
      "costs @5000 birr",
      "price @ 5000",
      "meet @ noon",
      "a @ b",
      "@5000",
      "@.",
    ]) {
      expect(only({ description: text }), text).toEqual([]);
    }
    // an e-mail address and a link that hold an at sign are the one report of their own kind
    expect(only({ description: "write to seller.name@example.org" })).toEqual([
      { code: "contact_in_text", box: "description", evidence: "[email]" },
    ]);
    expect(only({ description: "see https://example.org/@name" })).toEqual([
      { code: "contact_in_text", box: "description", evidence: "[link]" },
    ]);
    // each kind in one box is its own report, in the order e-mail, link, handle
    expect(
      only({ description: "a@example.org www.example.org @fake_handle" }).map(
        (code) => code.evidence,
      ),
    ).toEqual(["[email]", "[link]", "[handle]"]);
    // the evidence is the mark, never any part of the handle
    expect(JSON.stringify(only({ description: "ask @fake_handle" }))).not.toContain("fake_handle");
  });

  it("SJC-7 forced_second is true when any photo carries a check label of the upload check, and false when none does", () => {
    expect(
      rulesCheck(judgePart({ photos: [labelled(null), labelled(null)] }), LISTED, NO_WORDS),
    ).toEqual({
      codes: [],
      forced_second: false,
    });
    expect(
      rulesCheck(judgePart({ photos: [labelled(null), labelled("unsure")] }), LISTED, NO_WORDS)
        .forced_second,
    ).toBe(true);
    // the flag does not depend on the list
    expect(
      rulesCheck(judgePart({ photos: [labelled("unsure")] }), [], NO_WORDS).forced_second,
    ).toBe(true);
    expect(Object.keys(rulesCheck(judgePart(), LISTED, NO_WORDS)).sort()).toEqual([
      "codes",
      "forced_second",
    ]);
  });
});

describe("the forcing word list (SJC-10 to SJC-13, SJC-15)", () => {
  it("SJC-10 a listed word held whole by the title, the description or an answer forces the second judge, in Latin and in Ethiopic script, and adds no code", () => {
    for (const word of [LATIN_WORD, ETHIOPIC_WORD]) {
      for (const over of [
        { title: `Sofa ${word} sale` },
        { description: `Three seats. ${word.toUpperCase()}, good condition.` },
        { answers: [["note", `(${word})`]] as const },
        { title: word },
      ]) {
        const answer = rulesCheck(judgePart(over), LISTED, [word]);
        expect(answer, `${word} in ${JSON.stringify(over)}`).toEqual({
          codes: [],
          forced_second: true,
        });
      }
    }
    // the first word of a list of several forces it as the last one does, and the text's case is folded
    expect(
      rulesCheck(judgePart({ title: `A ${LATIN_WORD.toUpperCase()}` }), LISTED, [
        "other",
        LATIN_WORD,
      ]).forced_second,
    ).toBe(true);
    // a word with a space inside is held whole across its own words
    expect(
      rulesCheck(judgePart({ title: "a quill frost b" }), LISTED, ["quill frost"]).forced_second,
    ).toBe(true);
    // the answer holds no word and no evidence of one
    const text = JSON.stringify(
      rulesCheck(judgePart({ title: `x ${LATIN_WORD}` }), LISTED, [LATIN_WORD]),
    );
    expect(text).not.toContain(LATIN_WORD);
  });

  it("SJC-11 letters spaced apart and look-alike letters of another script still match, as the cleaning joins and folds them", () => {
    const spaced = LATIN_WORD.split("").join(" ");
    expect(
      rulesCheck(judgePart({ description: `buy ${spaced} now` }), LISTED, [LATIN_WORD]),
    ).toEqual({ codes: [], forced_second: true });
    expect(
      rulesCheck(judgePart({ title: LATIN_WORD.split("").join(".") }), LISTED, [LATIN_WORD])
        .forced_second,
    ).toBe(true);
    // a Cyrillic "о" (U+043E) and "а" (U+0430) in a Latin word are folded to the Latin letters
    const lookalike = LATIN_WORD.replace("o", "\u043E");
    expect(lookalike).not.toBe(LATIN_WORD);
    expect(
      rulesCheck(judgePart({ title: `sale ${lookalike}` }), LISTED, [LATIN_WORD]).forced_second,
    ).toBe(true);
    // a full-width spelling reads as its plain form (NFKC)
    const fullWidth = LATIN_WORD.replace(/[a-z]/g, (letter) =>
      String.fromCodePoint(0xff41 + letter.charCodeAt(0) - 97),
    );
    expect(rulesCheck(judgePart({ title: fullWidth }), LISTED, [LATIN_WORD]).forced_second).toBe(
      true,
    );
  });

  it("SJC-12 a word inside a longer word does not match, nor one with a letter, mark or digit just before or after it; punctuation and spaces are not letters", () => {
    const forced = (title: string, word = LATIN_WORD): boolean =>
      rulesCheck(judgePart({ title }), LISTED, [word]).forced_second;
    for (const longer of [
      `${LATIN_WORD}s`,
      `re${LATIN_WORD}`,
      `un${LATIN_WORD}ed`,
      `${LATIN_WORD}7`,
      `7${LATIN_WORD}`,
      `${LATIN_WORD}\u0301`,
      `\u00E9${LATIN_WORD}`,
    ]) {
      expect(forced(longer), longer).toBe(false);
    }
    // Ethiopic: a syllable before or after is a longer word; the same word alone, or in punctuation, is not
    expect(forced(`${ETHIOPIC_WORD}${String.fromCodePoint(0x1220)}`, ETHIOPIC_WORD)).toBe(false);
    expect(forced(`${String.fromCodePoint(0x1220)}${ETHIOPIC_WORD}`, ETHIOPIC_WORD)).toBe(false);
    expect(forced(`${ETHIOPIC_WORD}\u1362 x`, ETHIOPIC_WORD)).toBe(true);
    // a letter outside the basic plane (a surrogate pair; NFKC leaves it) before or after the word is a letter too
    expect(forced(`\u{10428}${LATIN_WORD}`)).toBe(false);
    expect(forced(`${LATIN_WORD}\u{10428}`)).toBe(false);
    expect(forced(`\u{10428} ${LATIN_WORD}`)).toBe(true);
    // the first occurrence is inside a longer word, a later one stands alone: the later one counts
    expect(forced(`${LATIN_WORD}s and ${LATIN_WORD}!`)).toBe(true);
    // punctuation, a hyphen and the text's ends are boundaries
    for (const alone of [
      `-${LATIN_WORD}-`,
      `"${LATIN_WORD}"`,
      `${LATIN_WORD}.`,
      ` ${LATIN_WORD} `,
    ]) {
      expect(forced(alone), alone).toBe(true);
    }
    // a word that is not in the text, and an empty entry, force nothing
    expect(forced("a red sofa")).toBe(false);
    expect(rulesCheck(judgePart(), LISTED, [""]).forced_second).toBe(false);
  });

  it("SJC-13 the claim's list is the only source: no list, an empty list or a list without the word forces nothing, and a claim reads its lists by rules version and refuses a malformed one", () => {
    const held = judgePart({ title: `Sofa ${LATIN_WORD}` });
    expect(rulesCheck(held, LISTED, NO_WORDS).forced_second).toBe(false);
    expect(rulesCheck(held, LISTED, ["other"]).forced_second).toBe(false);
    expect(rulesCheck(held, LISTED, [LATIN_WORD]).forced_second).toBe(true);
    // the claim's `words` is read by rules version, each a list of texts
    const claim = (words: unknown) => parseClaim({ ok: true, jobs: [], policies: {}, words });
    expect(claim({ v1: [LATIN_WORD, ETHIOPIC_WORD], v2: [] })?.words).toEqual(
      new Map([
        ["v1", [LATIN_WORD, ETHIOPIC_WORD]],
        ["v2", []],
      ]),
    );
    // an answer with no `words` key reads as no version having a list (the worker then fails the try)
    expect(parseClaim({ ok: true, jobs: [], policies: {} })?.words).toEqual(new Map());
    // a malformed entry fails the whole claim, as a malformed rulebook does
    for (const bad of [{ v1: "text" }, { v1: [1] }, { v1: [LATIN_WORD, null] }, { v1: { a: 1 } }]) {
      expect(claim(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  it("SJC-15 a listed word the cleaning would rewrite still forces: a run of spaces, spaced or dotted single letters, a look-alike letter in a Latin word; each listed form is cleaned as the ad's text is (INC-1536)", () => {
    const spaced = LATIN_WORD.split("").join(" ");
    const dotted = LATIN_WORD.split("").join(".");
    const lookalike = LATIN_WORD.replace("o", "\u043E");
    const twoWords = `${LATIN_WORD}  ${ETHIOPIC_WORD}`;
    // each listed form below is one that screening_word_ok accepts and cleanForJudge rewrites
    for (const [listed, title] of [
      [spaced, `buy ${LATIN_WORD} now`],
      [dotted, `buy ${LATIN_WORD} now`],
      [lookalike, `buy ${LATIN_WORD} now`],
      [twoWords, `buy ${LATIN_WORD} ${ETHIOPIC_WORD} now`],
      [twoWords, `buy ${LATIN_WORD}   ${ETHIOPIC_WORD} now`],
    ] as const) {
      expect(rulesCheck(judgePart({ title }), LISTED, [listed]), listed).toEqual({
        codes: [],
        forced_second: true,
      });
    }
    // the cleaning never makes a word match inside a longer one
    expect(
      rulesCheck(judgePart({ title: `buy x${LATIN_WORD} now` }), LISTED, [spaced]).forced_second,
    ).toBe(false);
  });
});
