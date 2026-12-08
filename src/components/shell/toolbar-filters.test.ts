import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { walkFiles } from "../../../scripts/conformance/kit";

/** INC-1530: a toolbar's filters slot draws only the shared filter mechanism. */
function findings(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const failures: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(source) === "TableToolbar"
    ) {
      for (const prop of node.attributes.properties) {
        if (!ts.isJsxAttribute(prop) || prop.name.getText(source) !== "filters") continue;
        const initializer = prop.initializer;
        let value =
          initializer && ts.isJsxExpression(initializer) ? initializer.expression : undefined;
        while (value && ts.isParenthesizedExpression(value)) value = value.expression;
        const tag =
          value && ts.isJsxSelfClosingElement(value)
            ? value.tagName
            : value && ts.isJsxElement(value)
              ? value.openingElement.tagName
              : undefined;
        if (tag?.getText(source) !== "FiltersButton") {
          const line = source.getLineAndCharacterOfPosition(prop.getStart(source)).line + 1;
          failures.push(`${file}:${line} filters must draw FiltersButton`);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return failures;
}
describe("the toolbar filters slot", () => {
  it("TBF-1 every source toolbar has no filters or draws FiltersButton", () => {
    expect(
      walkFiles(["src"], { ext: ["ts", "tsx", "js", "jsx"] })
        .filter((file) => !/\.(?:test|spec)\./.test(file))
        .flatMap((file) => findings(file, readFileSync(file, "utf8"))),
    ).toEqual([]);
  }, 30_000);
  it("TBF-2 refuses a planted bare select and passes the shared button and absent slot", () => {
    expect(
      findings("planted.tsx", "const toolbar = <TableToolbar\n filters={<select />} />;"),
    ).toEqual(["planted.tsx:2 filters must draw FiltersButton"]);
    expect(
      findings(
        "planted.tsx",
        "const toolbar = <TableToolbar filters={<FiltersButton filters={filters} />} />;",
      ),
    ).toEqual([]);
    expect(findings("planted.tsx", "const toolbar = <TableToolbar />;")).toEqual([]);
  });
});
