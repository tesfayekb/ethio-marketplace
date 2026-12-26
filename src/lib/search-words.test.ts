import { describe, expect, it } from "vitest";

import { WORDS } from "@/routes/api/-find-query";

import { cutWords, routerValue, SEARCH_WORDS_MAX, textOf, wordsOf } from "./own-key";

/** L5B — THE WORDS OF A SEARCH in an address, one way: what the box writes, the route takes. */
describe("the words of a search (L5B)", () => {
  it("SWRD-1 a text is trimmed and cut at the route's own bound, never inside a character", () => {
    expect(cutWords("  toyota  corolla ")).toBe("toyota  corolla");
    expect(cutWords("   ")).toBe("");
    const long = "ሀ".repeat(SEARCH_WORDS_MAX + 5);
    expect([...cutWords(long)]).toHaveLength(SEARCH_WORDS_MAX);
    expect(WORDS.safeParse(cutWords(long)).success).toBe(true);
    expect(WORDS.safeParse("ሀ".repeat(SEARCH_WORDS_MAX + 1)).success).toBe(false);
    // the cut falls beside a space: no space is left at the end
    expect(cutWords(`${"a".repeat(SEARCH_WORDS_MAX - 1)} b`)).toBe(
      "a".repeat(SEARCH_WORDS_MAX - 1),
    );
  });

  it("SWRD-2 a text that reads as a number is handed to the router as that number, and is read back as the text", () => {
    expect(routerValue("2012")).toBe(2012);
    for (const text of ["0912", "1e3", "toyota 2012", "", " "])
      expect(routerValue(text)).toBe(text);
    for (const text of ["2012", "0912", "ቤት"]) expect(textOf(routerValue(text))).toBe(text);
    expect(textOf(null)).toBeNull();
    expect(textOf({ q: "a" })).toBeNull();
  });

  it("SWRD-3 the words an address holds: its own q alone, trimmed and cut; anything else is none", () => {
    expect(wordsOf({ q: " ቤት ", sort: "new" })).toBe("ቤት");
    expect(wordsOf({ q: 2012 })).toBe("2012");
    for (const search of [{}, { q: ["a"] }, { q: "  " }, null, undefined, "q=a"])
      expect(wordsOf(search)).toBe("");
    expect(wordsOf(Object.create({ q: "inherited" }) as object)).toBe("");
  });
});
