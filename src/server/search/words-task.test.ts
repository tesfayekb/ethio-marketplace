import { describe, expect, it } from "vitest";

import { categoryLine, searchWordsOk, searchWordsOutput, searchWordsStandIn } from "./words-task";

/** Stage 5 (C5W2) — SWT: the AI's reading of the words a search found nothing by is taken whole or not at all. */
const material = {
  words: ["scratchone", "scratchtwo"],
  categories: [categoryLine("scratch-chairs", "Scratch chairs: all kinds"), "scratch-cars: Cars"],
};
const row = (n: number, category: string, language = "en") => ({ n, category, language });

describe("which category a word means (DEC-861)", () => {
  it("SWT-1 an answer names a word that was asked and a category that was offered, or none; a word left out waits", () => {
    expect(searchWordsOk({ rows: [row(1, "scratch-chairs"), row(2, "none")] }, material)).toBe(
      true,
    );
    expect(searchWordsOk({ rows: [row(2, "scratch-cars", "am")] }, material)).toBe(true);
    expect(searchWordsOk({ rows: [] }, material)).toBe(true);
  });

  it("SWT-2 a word nobody asked about, one answered twice, a category of the AI's own and a language that is no code fail the whole answer", () => {
    for (const rows of [
      [row(3, "none")],
      [row(0, "none")],
      [row(1.5, "none")],
      [row(1, "none"), row(1, "scratch-cars")],
      [row(1, "scratch-boats")],
      [row(1, "Scratch chairs")],
      [row(1, "scratch-cars", "english")],
    ])
      expect(searchWordsOk({ rows }, material), JSON.stringify(rows)).toBe(false);
    expect(searchWordsOutput.safeParse({ rows: [{ ...row(1, "none"), why: "x" }] }).success).toBe(
      false,
    );
  });

  it("SWT-3 the stand-in of a test build files nothing", () => {
    expect(searchWordsOk(searchWordsOutput.parse(searchWordsStandIn()), material)).toBe(true);
    expect(searchWordsStandIn().rows).toEqual([]);
  });
});
