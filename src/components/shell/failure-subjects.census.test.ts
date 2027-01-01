import ts from "typescript";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { TREE_SCAN_MS, visitTs, walkFiles } from "../../../scripts/conformance/kit";

vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * lovable-lset5 — THE FAILURE BOX OPENS WITH A WHOLE SENTENCE (INC-1804): FailureNotice draws its
 * `subject` as a line of its own above the reason, so "your time away" stood there as a fragment.
 * Judged: the words of every key written out in a `subject` (an attribute or a property whose value
 * calls `t("…")`). The English open with a capital letter, a digit or a value's place; the Amharic
 * are there and open in their own script, so no English stands in for them. A key put together while
 * the page runs is not read here.
 */
export function subjectKeys(file: string): string[] {
  const keys: string[] = [];
  const calls = (node: ts.Node): void => {
    if (ts.isCallExpression(node) && /^tv?$/.test(node.expression.getText())) {
      const first = node.arguments[0];
      if (first !== undefined && ts.isStringLiteral(first)) keys.push(first.text);
    }
    ts.forEachChild(node, calls);
  };
  visitTs(file, (node) => {
    if (
      (ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) &&
      node.name.getText() === "subject" &&
      node.initializer !== undefined
    )
      calls(node.initializer);
  });
  return keys;
}
const WHOLE = /^[\p{Lu}\p{N}{“"]/u;
const WHOLE_AM = /^[\p{Script=Ethiopic}\p{N}{“"]/u;

const temps: string[] = [];
afterEach(() => {
  while (temps.length) rmSync(temps.pop() as string, { recursive: true, force: true });
});

it("FSC-1 every failure's subject written out in the code opens as a sentence does, in English and in Amharic", () => {
  const keys = new Set(
    walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).flatMap(subjectKeys),
  );
  expect(keys.size).toBeGreaterThan(0);
  expect([...keys].filter((key) => !WHOLE.test(ownValue(en, key) ?? ""))).toEqual([]);
  expect([...keys].filter((key) => !WHOLE_AM.test(ownValue(am, key) ?? ""))).toEqual([]);
});

it("FSC-2 planted: a subject is found as an attribute and as a property; a fragment is refused", () => {
  const root = mkdtempSync(join(tmpdir(), "subjects-"));
  temps.push(root);
  const file = join(root, "planted.tsx");
  writeFileSync(
    file,
    'const a = <Box subject={t("one")} />;\nconst b = { subject: open ? t("two") : tv("three", {}) };\nconst c = { title: t("four") };\n',
  );
  expect(subjectKeys(file)).toEqual(["one", "two", "three"]);
  expect(WHOLE.test("your time away")).toBe(false);
  expect(WHOLE.test("Your time away couldn't be loaded.")).toBe(true);
  expect(WHOLE_AM.test("Your time away couldn't be loaded.")).toBe(false);
  expect(WHOLE_AM.test(am["away.loadError"])).toBe(true);
});
