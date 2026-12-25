import { describe, expect, it } from "vitest";

import { checkSiteText } from "./translation-checks";
import { termsLeftToJudge } from "./translation-word-forms";

/** The check as the pipeline asks it: the word forms first, then the letters. */
const missing = (target: string, translation: string) =>
  checkSiteText({
    source: "Ask the seller",
    translation,
    sourceLang: "en",
    targetLang: "am",
    terms: termsLeftToJudge(translation, [{ source: "seller", target }]),
    keep: [],
  }).includes("termMissing");

describe("the word forms of an agreed word (lane CTA)", () => {
  it("TWF-1 in the Ethiopic syllabary the last letter of a word may stand in another vowel order, with a prefix and with an ending after it; another consonant and the bare stem are not the word", () => {
    const seller = "\u123b\u132d";
    for (const form of [
      seller,
      `\u1208${seller}`,
      "\u1208\u123b\u1329",
      "\u123b\u132e\u127d",
      "\u123b\u132e\u1279\u1295",
    ]) {
      expect(missing(seller, `${form} \u1325\u12ed\u1241`), form).toBe(false);
    }
    expect(missing(seller, "\u123b\u12ed \u1325\u12ed\u1241")).toBe(true);
    expect(missing(seller, "\u123b \u1325\u12ed\u1241")).toBe(true);
    // The block's last three syllables share a row and are three consonants, not three forms.
    expect(missing("\u123b\u1358", "\u123b\u1359 \u1325\u12ed\u1241")).toBe(true);
    expect(missing("\u123b\u1358", "\u123b\u1358\u1295 \u1325\u12ed\u1241")).toBe(false);
  });

  it("TWF-2 in an entry of two words each may carry its ending, and their order stands", () => {
    const mainPage = "\u12cb\u1293 \u1308\u133d";
    expect(missing(mainPage, "\u12cb\u1293\u12cd \u1308\u1339 \u12ed\u12ad\u1348\u1271")).toBe(
      false,
    );
    expect(missing(mainPage, "\u1308\u133d \u12cb\u1293 \u12ed\u12ad\u1348\u1271")).toBe(true);
  });

  it("TWF-3 a word of any other script is left to the letter check, with a pattern's own characters read as letters", () => {
    const terms = [{ target: "muuzaji" }, { target: "a.c" }, { target: "" }, { target: "  " }];
    expect(termsLeftToJudge("Muulize muuzaja abc", terms)).toEqual(terms);
    // A mixed entry reads its Latin word as written.
    const mixed = [{ target: "a.c \u123b\u132d" }];
    expect(termsLeftToJudge("a.c \u123b\u1329", mixed)).toEqual([]);
    expect(termsLeftToJudge("abc \u123b\u1329", mixed)).toEqual(mixed);
    // A hyphen inside an entry is a letter like any other.
    const joined = [{ target: "\u1208-\u123b\u132d" }];
    expect(termsLeftToJudge("\u1208-\u123b\u1329", joined)).toEqual([]);
    expect(termsLeftToJudge("\u1208\u123b\u1329", joined)).toEqual(joined);
  });
});
