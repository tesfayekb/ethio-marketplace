import { describe, expect, it } from "vitest";

import { cleanWord, reasonHoldsWord, wordLength, wordProblem } from "./word-form";

describe("WDF the Add a word form's cleaning (INC-1630)", () => {
  it("WDF-1 a typed word is trimmed, NFKC-normalised and lower-cased, ends trimmed again uf:A41.3", () => {
    expect(cleanWord("  Scratch Word  ")).toBe("scratch word");
    // full-width letters and a wide space become their plain forms
    expect(cleanWord("ＳＣＲＡＴＣＨ\u3000")).toBe("scratch");
    expect(cleanWord("ﬁx")).toBe("fix");
    expect(cleanWord("   ")).toBe("");
  });

  it("WDF-2 a length is counted in characters, as the door counts it uf:A41.3", () => {
    expect(wordLength("ab")).toBe(2);
    expect(wordLength("𝒶𝒷")).toBe(2);
    expect(wordLength("ሰላም")).toBe(3);
  });

  it("WDF-3 under 2 or over 64 characters is refused; 2 and 64 pass uf:A41.3", () => {
    expect(wordProblem("a")).toBe("tooShort");
    expect(wordProblem("ab")).toBeNull();
    expect(wordProblem("a".repeat(64))).toBeNull();
    expect(wordProblem("a".repeat(65))).toBe("tooLong");
  });

  it("WDF-4 a reason that holds the word in any case or width is caught; one that does not passes uf:A41.3", () => {
    expect(reasonHoldsWord("Staff asked for SCRATCH today", "scratch")).toBe(true);
    expect(reasonHoldsWord("ｓｃｒａｔｃｈ was reported", "scratch")).toBe(true);
    expect(reasonHoldsWord("Reported by the review team", "scratch")).toBe(false);
    expect(reasonHoldsWord("anything", "")).toBe(false);
  });
});
