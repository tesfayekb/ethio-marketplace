import { describe, expect, it } from "vitest";
import { MARKS, LOOKALIKES, cleanForJudge, forJudge, maskContacts } from "./clean";

/**
 * Cursor stage 2, pull request B, part 2 (Part D) — the masking and the cleaning (SJC-1 to SJC-4,
 * SJC-9). The patterns' bounds, written beside each in clean.ts and in the translation checks:
 *  - MESSENGER_RE: at most 2048 characters after the slash, a one-character look-behind;
 *  - SPREAD_RE: a run is at most 41 letters, two characters a repetition, at most 40 steps given back;
 *  - WORD_RE: one pass; the four contact patterns are the translation checks' (TXC-14 there).
 */

const EMAIL = "seller.name@example.org";
const LINK = "https://example.org/shop?id=1";
const PHONE = "+251 91 123 4567";
const HANDLE = "@fake_handle";

describe("the masking (SJC-1)", () => {
  it("SJC-1 each phone-like string, e-mail address, web link and handle becomes its mark; a text with none is unchanged", () => {
    expect(maskContacts(`write ${EMAIL} now`)).toBe(`write ${MARKS.email} now`);
    expect(maskContacts(`see ${LINK} today`)).toBe(`see ${MARKS.link} today`);
    expect(maskContacts(`see www.example.org today`)).toBe(`see ${MARKS.link} today`);
    expect(maskContacts(`chat t.me/fakechannel or wa.me/251911234567`)).toBe(
      `chat ${MARKS.link} or ${MARKS.link}`,
    );
    expect(maskContacts(`call ${PHONE} now`)).toBe(`call ${MARKS.phone} now`);
    expect(maskContacts(`ask ${HANDLE} now`)).toBe(`ask ${MARKS.handle} now`);
    // INC-1617: a dotted name is one handle; a number after an at sign, and a lone at sign, are none
    expect(maskContacts("ask @addis.dress.house now")).toBe(`ask ${MARKS.handle} now`);
    expect(maskContacts("ask @_fake now")).toBe(`ask ${MARKS.handle} now`);
    expect(maskContacts("one @a_b and two @c.d")).toBe(
      `one ${MARKS.handle} and two ${MARKS.handle}`,
    );
    for (const text of ["costs @5000 birr", "price @ 5000", "a @ b", "@1abc", "@."]) {
      expect(maskContacts(text), text).toBe(text);
    }
    // a link that holds an at sign is one link, not a link and a handle
    expect(maskContacts("see https://example.org/@name now")).toBe(`see ${MARKS.link} now`);
    const plain = "A red sofa, three seats, 120 cm wide. Good condition.";
    expect(maskContacts(plain)).toBe(plain);
    expect(forJudge(plain, 200)).toBe(plain);
    // the marks hold no contact: masking twice changes nothing more
    const once = forJudge(`${EMAIL} ${LINK} ${PHONE} ${HANDLE}`, 400);
    expect(once).toBe(`${MARKS.email} ${MARKS.link} ${MARKS.phone} ${MARKS.handle}`);
    expect(maskContacts(once)).toBe(once);
  });
});

describe("the cleaning (SJC-2 to SJC-4)", () => {
  it("SJC-2 Unicode NFKC: a full-width at sign and digits read as their plain forms, so the masking sees them; plain text is unchanged", () => {
    expect(cleanForJudge("ｗｗｗ．example．org", 100)).toBe("www.example.org");
    expect(forJudge("name＠example.org", 100)).toBe(MARKS.email);
    expect(forJudge("call ０９１１２３４５６７８", 100)).toBe(`call ${MARKS.phone}`);
    const plain = "Sofa — 3 seats, café style";
    expect(cleanForJudge(plain, 100)).toBe(plain);
  });

  it("SJC-3 a run of four or more single letters joined by one separator is joined; three letters, words and ordinary punctuation are not", () => {
    expect(cleanForJudge("s e l l i n g", 100)).toBe("selling");
    expect(cleanForJudge("c.a.s.h", 100)).toBe("cash");
    expect(cleanForJudge("n-u-d-e-s", 100)).toBe("nudes");
    expect(cleanForJudge("g_u_n_s", 100)).toBe("guns");
    expect(cleanForJudge("d*r*u*g*s now", 100)).toBe("drugs now");
    expect(cleanForJudge("this a b c d is joined", 100)).toBe("this abcd is joined");
    // what it must not change
    for (const text of [
      "a b c",
      "A. B. C.",
      "size S M L XL",
      "I am a boy",
      "plan a, b or c",
      "3 x 4 m",
      "e-mail",
    ]) {
      expect(cleanForJudge(text, 100)).toBe(text);
    }
    // a separator of two characters breaks the run
    expect(cleanForJudge("a--b--c--d", 100)).toBe("a--b--c--d");
  });

  it("SJC-4 a Cyrillic or Greek letter that looks like a Latin one is replaced in a word whose other letters are Latin; a word of another script is not changed", () => {
    expect(cleanForJudge("p\u0430ypal", 100)).toBe("paypal");
    expect(cleanForJudge("g\u043e\u043eds", 100)).toBe("goods");
    expect(cleanForJudge("S\u0430le", 100)).toBe("Sale");
    expect(cleanForJudge("\u03BF\u03BDline", 100)).toBe("ovline");
    // what it must not change
    expect(cleanForJudge("\u0430\u043a", 100)).toBe("\u0430\u043a"); // a Cyrillic word: no Latin letter
    expect(cleanForJudge("\u03B1\u03B2\u03B3", 100)).toBe("\u03B1\u03B2\u03B3"); // a Greek word
    expect(cleanForJudge("\u1230\u120B\u121D", 100)).toBe("\u1230\u120B\u121D"); // Ethiopic
    expect(cleanForJudge("sofa \u043c\u0430\u043a", 100)).toBe("sofa \u043c\u0430\u043a");
    // a letter outside the closed table stays, and the word with it is not changed
    expect(cleanForJudge("ab\u0434", 100)).toBe("ab\u0434");
    expect(LOOKALIKES.has("\u0434")).toBe(false);
    // the table maps only Cyrillic and Greek letters to Latin ones
    for (const [from, to] of LOOKALIKES) {
      expect(/^[A-Za-z]$/.test(to)).toBe(true);
      expect(/^[\u0370-\u03FF\u0400-\u052F]$/u.test(from)).toBe(true);
    }
  });
});

describe("a pattern's bound on a long text (SJC-9)", () => {
  it("SJC-9 texts built to defeat each pattern are read in linear time and never throw", () => {
    const long = 100_000;
    const hostile = [
      "a ".repeat(40_000),
      "a.".repeat(40_000) + "1",
      "1 ".repeat(40_000),
      "1".repeat(80_000),
      "@".repeat(80_000),
      "@a".repeat(40_000),
      "@a.".repeat(26_000),
      `@${"a".repeat(80_000)}`,
      "a@".repeat(40_000),
      `t.me/${"x".repeat(80_000)}`,
      `www.${"x.".repeat(40_000)}`,
      "\u043e".repeat(80_000),
      `${"a-".repeat(30)}a1`.repeat(1_500),
    ];
    const started = Date.now();
    for (const text of hostile) {
      expect(() => forJudge(text, long, { lines: true })).not.toThrow();
      // a mark is at most 2.4 times the shortest string it replaces: the text stays within a small multiple
      expect(forJudge(text, long).length).toBeLessThanOrEqual(long * 3);
    }
    // thirty texts' worth of work in a second or two on any machine; a quadratic pattern takes minutes
    expect(Date.now() - started).toBeLessThan(5_000);
  });
});
