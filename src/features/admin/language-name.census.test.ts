import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../../scripts/conformance/kit";

const OWNER = "src/features/admin/language-name.ts";
const prefix = ["admin", "legal", "lang", ""].join(".");
function builds(file: string, text: string): boolean {
  let found = false;
  visitTs(
    file,
    (node) => {
      if (ts.isTemplateExpression(node) && node.head.text.startsWith(prefix)) found = true;
      if (ts.isStringLiteral(node) && node.text.startsWith(prefix)) {
        // Catalogue and test-map property names declare keys; a value builds a name lookup.
        if (!(ts.isPropertyAssignment(node.parent) && node.parent.name === node)) found = true;
      }
    },
    text,
  );
  return found;
}

describe("language-name ownership census", () => {
  it(
    "LNM-C1 only the hook builds a legal language key, and the planted former branch is refused",
    () => {
      expect(builds(OWNER, readFileSync(OWNER, "utf8"))).toBe(true);
      const plant =
        'const name = row.language === "en" || row.language === "am" ? t(`' +
        prefix +
        "${row.language}`) : row.language;";
      expect(builds("src/features/admin/planted-language-name.ts", plant)).toBe(true);
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      expect(
        files.filter((file) => file !== OWNER && builds(file, readFileSync(file, "utf8"))),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
