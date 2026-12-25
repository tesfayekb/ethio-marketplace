import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

/**
 * lovable-lx2 part 2a, ruling 2 (INC-1747) — A THING OPENED IN PLACE STARTS AFRESH. An inbox opens
 * one conversation, one request or one report by its address (`?c=`, `?case=`) without leaving the
 * page, so the view of one stays mounted when the address moves to another, and with it the words
 * typed for the first person. The view is therefore keyed by the id it is given: every element of a
 * `…View` component under src/features that takes an `id` or a `conversation` carries a `key`.
 */
const TAKES = new Set(["id", "conversation"]);

function unkeyed(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const names = node.attributes.properties.flatMap((one) =>
        ts.isJsxAttribute(one) ? [one.name.getText(source)] : [],
      );
      const tag = node.tagName.getText(source);
      if (/View$/.test(tag) && names.some((name) => TAKES.has(name)) && !names.includes("key"))
        found.push(
          `${file}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1} <${tag}>`,
        );
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("a thing opened in place starts afresh (INC-1747)", () => {
  it(
    "OIP-1 every view under src/features that is given an id or a conversation is keyed by it",
    () => {
      expect(unkeyed("planted.tsx", "const a = <CaseView id={x} onBack={() => y > 1} />;")).toEqual(
        ["planted.tsx:1 <CaseView>"],
      );
      expect(unkeyed("planted.tsx", "const a = <CaseView key={x} id={x} />;")).toEqual([]);
      const files = walkFiles(["src/features"], { ext: ["tsx"], skipTests: true });
      expect(files.length).toBeGreaterThan(0);
      expect(files.flatMap((path) => unkeyed(path, readFileSync(path, "utf8")))).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
