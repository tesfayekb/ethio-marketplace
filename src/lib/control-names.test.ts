import { describe, expect, it } from "vitest";

import { controlNames, namePieces } from "./control-names";

const joined = (text: string) =>
  namePieces(text)
    .map((piece) => piece.text)
    .join("");

describe("a control's name in a text (lovable-lx10, DEC-751)", () => {
  it("CNM-1 a name stands between straight double quotes or « »; joined again the pieces are the text, letter for letter; each name is listed once, without its marks", () => {
    const en = 'Open "My settings", then "Sign-in and security".';
    expect(namePieces(en)).toEqual([
      { text: "Open ", name: false },
      { text: '"My settings"', name: true },
      { text: ", then ", name: false },
      { text: '"Sign-in and security"', name: true },
      { text: ".", name: false },
    ]);
    const am = "ምን ያህል እንደቀረዎት «የእኔ ማስታወቂያዎች» ላይ ይታያል።";
    expect(joined(am)).toBe(am);
    expect(namePieces(am).filter((piece) => piece.name)).toEqual([
      { text: "«የእኔ ማስታወቂያዎች»", name: true },
    ]);
    expect(controlNames(`${en}\n${am} "My settings"`)).toEqual([
      "My settings",
      "Sign-in and security",
      "የእኔ ማስታወቂያዎች",
    ]);
    expect(controlNames('"A"')).toEqual(["A"]);
    expect(controlNames(`"${"a".repeat(60)}"`)).toEqual(["a".repeat(60)]);
  });

  it("CNM-2 what is no name stays plain: a lone mark, two measures in one line, marks across a line break, empty or blank marks, a quoted text over sixty characters, and a text with no mark", () => {
    for (const text of [
      'A 5" screen',
      'A 5" screen and a 7" one',
      '"one\ntwo"',
      '""',
      '"   "',
      "«»",
      `"${"a".repeat(61)}"`,
      "No name here.",
      "",
    ]) {
      expect(namePieces(text).some((piece) => piece.name)).toBe(false);
      expect(joined(text)).toBe(text);
      expect(controlNames(text)).toEqual([]);
    }
  });
});
