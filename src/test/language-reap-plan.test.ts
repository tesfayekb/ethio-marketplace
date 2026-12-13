import { describe, expect, it } from "vitest";

import {
  drawFreePickerLanguage,
  drawScratchLanguageCode,
  malformedLanguageCodes,
  planLanguageReap,
  SCRATCH_LANGUAGE_CODE,
  scratchLanguageName,
  type LanguageReapRow,
} from "../../e2e/helpers/language-reap-plan";

const OLD = "2026-12-11T10:00:00Z";
const FRESH = "2026-12-11T12:30:00Z";
const CUTOFF = "2026-12-11T12:00:00Z";

/** A scratch language row as `scratchTarget` writes it, made at `created`. */
const scratch = (code: string, created: string): LanguageReapRow => ({
  code,
  name_en: scratchLanguageName(code),
  created_at: created,
});

describe("INC-1584 — planLanguageReap", () => {
  it("SLP-1 plans the stale scratch language and never the fresh one", () => {
    const plan = planLanguageReap([scratch("qabcdefg", OLD), scratch("qhijklmn", FRESH)], CUTOFF);
    expect(plan).toEqual(["qabcdefg"]);
  });

  it("SLP-2 never plans a real code or a look-alike, whatever its age", () => {
    const rows: LanguageReapRow[] = [
      // A real language whose code begins with `q`, under its real name.
      { code: "qu", name_en: "Quechua", created_at: OLD },
      // The scratch name over a code of the wrong shape (too short, too long, a digit, a capital).
      { code: "qu", name_en: scratchLanguageName("qu"), created_at: OLD },
      { code: "qabcdefgh", name_en: scratchLanguageName("qabcdefgh"), created_at: OLD },
      { code: "qabcde1g", name_en: scratchLanguageName("qabcde1g"), created_at: OLD },
      { code: "Qabcdefg", name_en: scratchLanguageName("Qabcdefg"), created_at: OLD },
      // The scratch code's shape under a real name, and under another scratch code's name.
      { code: "qrstuvwx", name_en: "Quechua", created_at: OLD },
      { code: "qrstuvwx", name_en: scratchLanguageName("qabcdefg"), created_at: OLD },
      // A code that does not begin with the stem.
      { code: "abcdefgh", name_en: scratchLanguageName("abcdefgh"), created_at: OLD },
      // The one stale scratch language among them.
      scratch("qzyxwvut", OLD),
    ];
    expect(planLanguageReap(rows, CUTOFF)).toEqual(["qzyxwvut"]);
  });

  it("SLP-3 a date or a cutoff that cannot be read plans nothing; a row made at the cutoff is kept", () => {
    expect(planLanguageReap([scratch("qabcdefg", "not a date")], CUTOFF)).toEqual([]);
    expect(planLanguageReap([scratch("qabcdefg", OLD)], "not a date")).toEqual([]);
    expect(planLanguageReap([scratch("qabcdefg", CUTOFF)], CUTOFF)).toEqual([]);
  });

  it("SLP-4 plans the stale scratch languages in the order the rows came, skipping a fresh one between", () => {
    const plan = planLanguageReap(
      [scratch("qbbbbbbb", OLD), scratch("qcccccch", FRESH), scratch("qaaaaaaa", OLD)],
      CUTOFF,
    );
    expect(plan).toEqual(["qbbbbbbb", "qaaaaaaa"]);
  });

  it("SLP-5 a language the maker draws is one the plan reads, at the draw's extremes too", () => {
    for (const draw of [() => 0, () => 0.5, () => 0.999999, () => 1]) {
      const code = drawScratchLanguageCode(draw);
      expect(SCRATCH_LANGUAGE_CODE.test(code), code).toBe(true);
      expect(planLanguageReap([scratch(code, OLD)], CUTOFF), code).toEqual([code]);
    }
    for (let drawn = 0; drawn < 50; drawn += 1)
      expect(SCRATCH_LANGUAGE_CODE.test(drawScratchLanguageCode())).toBe(true);
  });

  it("SLP-6 every malformed code is made from the scratch code, reads as none under the verdict's shape, and is no scratch code (INC-1588)", () => {
    const shape = /^[a-z]{2,8}$/;
    const read = (draw: () => number) => {
      const codes = malformedLanguageCodes(draw);
      expect(codes, "seven shapes").toHaveLength(7);
      expect(new Set(codes).size, "no two alike").toBe(7);
      for (const code of codes) {
        expect(shape.test(code), `"${code}"`).toBe(false);
        expect(SCRATCH_LANGUAGE_CODE.test(code), `"${code}"`).toBe(false);
      }
      return codes;
    };
    for (const draw of [() => 0, () => 0.5, () => 0.999999, () => 1]) {
      // Each is made from the code the same draw gives: none carries a letter that code lacks.
      const letters = new Set(drawScratchLanguageCode(draw));
      for (const code of read(draw))
        for (const letter of code.toLowerCase().replace(/[^a-z]/g, ""))
          expect(letters.has(letter), `"${code}" holds ${letter}`).toBe(true);
    }
    for (let drawn = 0; drawn < 50; drawn += 1) read(Math.random);
  });

  it("SLP-7 a picker language is drawn from those the roster does not hold, at the draw's extremes too; none left is null (INC-1588)", () => {
    const offered = [
      { code: "aa", name: "A" },
      { code: "bb", name: "B" },
      { code: "cc", name: "C" },
      { code: "dd", name: "D" },
    ];
    const held = new Set(["aa", "cc"]);
    // The offered entry is returned as it came (its name too), in the picker's order.
    expect(drawFreePickerLanguage(offered, held, () => 0)).toEqual({ code: "bb", name: "B" });
    expect(drawFreePickerLanguage(offered, held, () => 0.5)).toEqual({ code: "dd", name: "D" });
    expect(drawFreePickerLanguage(offered, held, () => 0.999999)).toEqual({
      code: "dd",
      name: "D",
    });
    expect(drawFreePickerLanguage(offered, held, () => 1)).toEqual({ code: "dd", name: "D" });
    for (let drawn = 0; drawn < 50; drawn += 1)
      expect(held.has(drawFreePickerLanguage(offered, held)?.code ?? "aa")).toBe(false);
    // The roster holds every one, or the picker offers none.
    expect(drawFreePickerLanguage(offered, new Set(offered.map((entry) => entry.code)))).toBeNull();
    expect(drawFreePickerLanguage([], held)).toBeNull();
    // The draw never reads a held code, whatever the order they come in.
    expect(drawFreePickerLanguage(offered, new Set(["bb", "dd"]), () => 0)).toEqual({
      code: "aa",
      name: "A",
    });
  });
});
