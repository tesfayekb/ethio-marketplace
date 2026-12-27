import { describe, expect, it } from "vitest";

import { cleanLetter, isOneLetter, scriptOf } from "./letter-script";

describe("ASL a letter's own script", () => {
  it("ASL-1 the script is read from the letter, in the form a rule's row holds, and an unlisted one is named other", () => {
    for (const [letter, script] of [
      ["ä", "latin"],
      ["ሀ", "ethiopic"],
      ["ა", "georgian"],
      ["ة", "arabic"],
      ["ё", "cyrillic"],
      ["ⴰ", "tifinagh"],
      ["Ꭰ", "other"],
    ] as const) {
      expect(scriptOf(letter), letter).toBe(script);
      expect(scriptOf(letter)).toMatch(/^[a-z]{3,20}$/);
    }
  });

  it("ASL-2 what is typed is kept as the door keeps it, and only one letter is a letter", () => {
    expect(cleanLetter("  Ä ")).toBe("ä");
    expect(cleanLetter("a\u0308")).toBe("ä");
    for (const one of ["a", "ሀ", "ä"]) expect(isOneLetter(one), one).toBe(true);
    for (const not of ["", "ab", "1", "-", " ", "\u0308"])
      expect(isOneLetter(not), not).toBe(false);
  });
});
