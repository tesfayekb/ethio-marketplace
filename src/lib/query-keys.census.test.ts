import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import ts from "typescript";
import { afterEach, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";

vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * lovable-lset4 — EVERY KEY OF A SIGNED-IN READ OPENS WITH THE ROOT. src/lib/query-keys.ts holds the
 * law (INC-078) and this census holds the keys to it. Judged: every list that is a query key (the
 * value of `queryKey`, a constant named `KEY` or `…_KEY`, the answer of a function named `…Key`) and
 * opens with a word: that word is a public read named below, with why it is the same for everyone.
 */
const PUBLIC_READS: Readonly<Record<string, string>> = {
  "help-answers": "the Help answers, the same for everyone",
  i18n: "the words the site ships with",
  "i18n-usage-map": "where a word is used, a file of the build",
  legal: "the text of a legal document",
  media: "the links of photos a page already names, asked by the photos' own ids",
  "my-listing-schema": "a category's questions, the same for everyone",
  "price-unit-labels": "the units of a price, the same for everyone",
  "screening-reasons": "the reasons an ad can be refused for, the same for everyone",
  "sold-visible-days": "a setting of the site",
};
/** The shell's own removal of a prefix no reader writes any more. */
const SHELL = "src/components/app-shell.tsx";

const named = (node: ts.Node): boolean => {
  let parent = node.parent;
  while (ts.isAsExpression(parent) || ts.isParenthesizedExpression(parent)) parent = parent.parent;
  if (ts.isPropertyAssignment(parent)) return parent.name.getText() === "queryKey";
  if (ts.isArrowFunction(parent)) parent = parent.parent;
  return ts.isVariableDeclaration(parent) && /(?:\bKEY|_KEY|Key)$/.test(parent.name.getText());
};

export function keysOutsideRoot(root: string): { where: string; word: string }[] {
  const found: { where: string; word: string }[] = [];
  for (const file of walkFiles([join(root, "src")], { ext: ["ts", "tsx"], skipTests: true })) {
    const where = relative(root, file);
    if (where === SHELL) continue;
    visitTs(file, (node) => {
      if (!ts.isArrayLiteralExpression(node) || !named(node)) return;
      const first = node.elements[0];
      if (first !== undefined && ts.isStringLiteral(first)) found.push({ where, word: first.text });
    });
  }
  return found;
}

const temps: string[] = [];
afterEach(() => {
  while (temps.length) rmSync(temps.pop() as string, { recursive: true, force: true });
});

it("QKR-1 every query key opens with the sign-out's root or names a public read; no named read is stale", () => {
  const found = keysOutsideRoot(process.cwd());
  expect(found.filter(({ word }) => !Object.hasOwn(PUBLIC_READS, word))).toEqual([]);
  const words = new Set(found.map(({ word }) => word));
  expect(Object.keys(PUBLIC_READS).filter((word) => !words.has(word))).toEqual([]);
});

it("QKR-2 planted: a key with no root is found in each of its forms; the root and a spread pass", () => {
  const root = mkdtempSync(join(tmpdir(), "query-keys-"));
  temps.push(root);
  const file = join(root, "src/features/planted.ts");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(
    file,
    [
      'export const A_KEY = ["a"] as const;',
      'export const bKey = (id: string) => ["b", id] as const;',
      'export const q = { queryKey: ["c", 1] };',
      'export const D_KEY = [AUTH_DERIVED_ROOT, "d"] as const;',
      'export const e = { queryKey: [...D_KEY, "e"] };',
      'const KEY = ["f"];',
      'export const NAMES = ["not a key"];',
    ].join("\n"),
  );
  expect(keysOutsideRoot(root).map(({ word }) => word)).toEqual(["a", "b", "c", "f"]);
});
