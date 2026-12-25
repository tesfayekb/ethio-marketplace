import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * lovable-lx2 part 2b (INC-1744) — A REFUSAL IS THE BOX'S OWN. A Field that says its refusal
 * inside its `hint` leaves the box unmarked: no `aria-invalid`, no `data-refused`, and the words
 * are a description, never the refusal. So no `hint` of a Field, anywhere under src/, holds an
 * element with `role="alert"`: what refuses a typed answer goes through the Field's `refusal`
 * (its words by `family`, its test id by `refusalTestId`). A hint that says a part of the page did
 * not load (posting's channel boxes, with Refresh) refuses nothing typed and carries no alert.
 */
function alertsInHints(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isJsxAttribute(node) &&
      node.name.getText(source) === "hint" &&
      /\bField(?:Select)?$/.test(node.parent.parent.tagName.getText(source)) &&
      /role=(?:"alert"|\{"alert"\})/.test(node.getText(source))
    )
      found.push(`${file}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("a refusal is the box's own (INC-1744)", () => {
  it(
    "HRF-1 no Field under src/ says an alert inside its hint",
    () => {
      expect(
        alertsInHints(
          "planted.tsx",
          'const a = <Field id="a" hint={bad ? <p role="alert">no</p> : null} refusal={null} />;',
        ),
      ).toEqual(["planted.tsx:1"]);
      expect(
        alertsInHints(
          "planted.tsx",
          'const a = <Field id="a" hint={<p>help</p>} refusal={{ field: "a", reason: "badValue" }} />;',
        ),
      ).toEqual([]);
      const files = walkFiles(["src"], { ext: ["tsx"], skipTests: true });
      expect(files.length).toBeGreaterThan(0);
      expect(files.flatMap((path) => alertsInHints(path, readFileSync(path, "utf8")))).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
