import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, codeOf, walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-2048's prevention (INC-297's class: a label that is already a phrase is never wrapped in
 * another). A price unit's label carries its own preposition ("Per Hour"), and the one price line
 * adds one, so a screen that prints the label as it stands says "per Per Hour". The noun of a
 * stored unit comes from ONE reader, `storedUnitNoun` (src/features/posting/price-line.ts): the
 * ad page built its own from the document's label and said the preposition twice on the
 * published site.
 *
 * The census reads every file under src/ that takes a unit's labels, either as the public
 * document's `unit_label` (a property read) or from the labels hook (`usePriceUnitLabels(`), and
 * asks that the same file calls `storedUnitNoun(`. A declaration of the shape (an interface line,
 * a schema line) reads nothing and is not a finding. Left out: tests, the generated client types,
 * the hook's own file and this file. Comments are not code (`codeOf`).
 */

const SKIP = new Set([
  "src/integrations/supabase/types.ts",
  "src/features/posting/use-price-unit-labels.ts",
  "src/test/price-unit-noun.census.test.ts",
]);

const TAKES = /\.unit_label\b|\busePriceUnitLabels\(/;
const READER = /\bstoredUnitNoun\(/;

/** True when the file takes a unit's labels and never asks the one reader for the noun. */
function skipsTheReader(text: string): boolean {
  const code = codeOf(text);
  return TAKES.test(code) && !READER.test(code);
}

describe("the price unit's noun comes from one reader (INC-2048)", () => {
  it(
    "PUN-1 every file under src/ that takes a unit's labels asks storedUnitNoun for the noun",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"] }).filter(
        (file) => !SKIP.has(file) && !/\.test\.tsx?$/.test(file),
      );
      const takers = files.filter((file) => TAKES.test(codeOf(readFileSync(file, "utf8"))));
      const open = files.filter((file) => skipsTheReader(readFileSync(file, "utf8")));
      console.log(`[PUN] ${files.length} files read; ${takers.length} take a unit's labels`);
      expect(takers.length).toBeGreaterThan(0);
      expect(open).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("PUN-2 a planted screen that prints the label itself is found; the reader, a declaration and a comment are not", () => {
    const planted = [
      "const basis = catalogText(doc.price.unit_label?.en, doc.price.unit_label?.am, language);",
      "const labels = usePriceUnitLabels(true);\nconst unit = labels?.[row.priceUnit]?.en ?? null;",
    ];
    for (const text of planted) expect(skipsTheReader(text), text).toBe(true);
    const clean = [
      "const label = doc.price.unit_label;\nconst unit = storedUnitNoun(doc.price.unit, null, { [doc.price.unit]: label }, language);",
      "const labels = usePriceUnitLabels(true);\nconst unit = storedUnitNoun(row.priceUnit, row.priceUnitText, labels, language);",
      "interface Price {\n  unit_label: { en: string; am: string | null } | null;\n}",
      "// the ad page reads doc.price.unit_label through the reader",
    ];
    for (const text of clean) expect(skipsTheReader(text), text).toBe(false);
  });
});
