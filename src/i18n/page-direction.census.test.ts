import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";

const OWNER = "src/i18n/provider.tsx";
const HOLDER = { file: "e2e/shell.spec.ts", name: "holdRightToLeft" };

/** The page's root element, by its own name or by a constant that holds it. */
const ROOT = /documentElement$/;

/** Each write of the page's `dir`, named by the function it sits in ("" at the top of the file). */
function writers(file: string, text: string): string[] {
  const found: string[] = [];
  const roots = new Set<string>();
  const isRoot = (node: ts.Expression) => ROOT.test(node.getText()) || roots.has(node.getText());
  const within = (node: ts.Node): string => {
    let name = "";
    for (let up: ts.Node | undefined = node; up; up = up.parent)
      if (ts.isFunctionDeclaration(up) && up.name) name = up.name.text;
    return name;
  };
  visitTs(
    file,
    (node) => {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer &&
        ROOT.test(node.initializer.getText())
      )
        roots.add(node.name.text);
      if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isPropertyAccessExpression(node.left) &&
        node.left.name.text === "dir" &&
        isRoot(node.left.expression)
      )
        found.push(within(node));
      if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === "setAttribute" &&
        isRoot(node.expression.expression) &&
        node.arguments[0] !== undefined &&
        ts.isStringLiteralLike(node.arguments[0]) &&
        node.arguments[0].text === "dir"
      )
        found.push(within(node));
    },
    text,
  );
  return found;
}

describe("the page's direction has one writer (INC-1118)", () => {
  it(
    "PDIR-1 in the site only the language provider writes it, and a planted write is refused",
    () => {
      expect(writers(OWNER, readFileSync(OWNER, "utf8"))).toHaveLength(1);
      expect(writers("src/planted.ts", 'document.documentElement.dir = "rtl";')).toEqual([""]);
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      expect(
        files.filter((f) => f !== OWNER && writers(f, readFileSync(f, "utf8")).length > 0),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "PDIR-2 a browser test holds it through the one function, and the former single write is refused",
    () => {
      const former =
        'test("x", async () => { await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl")); });';
      expect(writers("e2e/planted.spec.ts", former)).toEqual([""]);
      const files = walkFiles(["e2e"], { ext: ["ts"] });
      const all = files.flatMap((file) =>
        writers(file, readFileSync(file, "utf8")).map((name) => ({ file, name })),
      );
      expect(all).toEqual([HOLDER]);
    },
    TREE_SCAN_MS,
  );
});
