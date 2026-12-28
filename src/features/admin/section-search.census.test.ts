import { describe, expect, it } from "vitest";

import { ADMIN_SECTIONS } from "./sections";

/**
 * lovable-lx6 (item 0) — EVERY SECTION SAYS THE WORDS IT MAY BE LOOKED FOR BY. A section's name
 * changed (Support is Help requests, Approved answers is Help answers), and a person still looks
 * for the old word: `searchKey` holds those words as plain data, never drawn. This census holds
 * that no section is without one, and that each is a short list of plain words.
 */
type Keyed = { readonly id: string; readonly searchKey?: string };

/** The sections whose search words are missing or are not a list of plain words. */
function without(sections: readonly Keyed[]): string[] {
  return sections
    .filter((section) => {
      const words = (section.searchKey ?? "").split(",").map((word) => word.trim());
      return (
        words.length < 2 ||
        words.length > 6 ||
        words.some((word) => !/^[A-Za-z][A-Za-z ]{1,24}$/.test(word)) ||
        new Set(words.map((word) => word.toLowerCase())).size !== words.length
      );
    })
    .map((section) => section.id);
}

describe("the sections' search words (lovable-lx6, item 0)", () => {
  it("LXK-1 every section of the register has its search words: two to six plain words, none twice; the Help requests still answer to their old names uf:A43.1", () => {
    expect(without(ADMIN_SECTIONS)).toEqual([]);
    const words = (id: string) => ADMIN_SECTIONS.find((section) => section.id === id)?.searchKey;
    expect(words("inbox")).toBe("support, contact, ticket, question, inbox, help desk");
    expect(words("inboxAnswers")).toBe("FAQ, common questions, topics");
    expect(words("inboxDrafts")).toBe("AI answers, assistant, writer, practice, trial");
  });

  it("LXK-2 a planted section with no words, with one word, with a word twice or with a mark is named", () => {
    const planted: readonly Keyed[] = [
      { id: "none" },
      { id: "empty", searchKey: "" },
      { id: "one", searchKey: "alone" },
      { id: "twice", searchKey: "help, Help" },
      { id: "mark", searchKey: "help, <b>" },
      { id: "good", searchKey: "help, questions" },
    ];
    expect(without(planted)).toEqual(["none", "empty", "one", "twice", "mark"]);
  });
});
