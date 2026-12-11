import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1567 (a) — a staff screen draws a model code only through the one code cell (code-cell.tsx): no other
 * file of the area reads the codes' words, and no screen draws a code as its own text.
 */
const AREA = "src/features/admin-safety";
const HOME = "code-cell.tsx";
const WORDS_READ = /ownValue\(\s*POLICY_WORDS/;
const CODE_AS_TEXT = />\s*\{\s*(?:entry|row|code)\.code\s*\}\s*</;

function residue(files: readonly { name: string; text: string }[]): string[] {
  return files
    .filter((file) => file.name !== HOME)
    .filter((file) => WORDS_READ.test(file.text) || CODE_AS_TEXT.test(file.text))
    .map((file) => file.name);
}

const files = walkFiles([AREA], { ext: ["tsx"], skipTests: true }).map((file) => ({
  name: file.slice(AREA.length + 1),
  text: readFileSync(file, "utf8"),
}));

describe("safety code cell census (INC-1567)", () => {
  it("MCC-1 a staff screen draws a model code only through SafetyCodeCell", () => {
    expect(residue(files)).toEqual([]);
  });

  it("MCC-2 a planted screen that draws a code as its own text, or reads the codes' words itself, is refused", () => {
    const planted = [
      { name: "planted-a.tsx", text: "<span>{entry.code}</span>" },
      { name: "planted-b.tsx", text: "const words = ownValue(POLICY_WORDS, row.code);" },
    ];
    expect(residue([...files, ...planted])).toEqual(["planted-a.tsx", "planted-b.tsx"]);
  });
});
