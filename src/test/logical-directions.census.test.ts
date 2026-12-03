import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";

import { readAllowlist, TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";

/**
 * L11a — LOGICAL DIRECTIONS (Knowledge C5). Every class a screen uses is safe for a right-to-left
 * language: the census reads every class string under src/ (a `className`, the arguments of
 * `cn` / `cva` / `clsx` / `twMerge`, and a `Record<…, string>` class map), strips each class's
 * variant prefixes (`md:`, `first:`, `[&>x]:`, `!`, `-`) and refuses a physical-direction utility:
 * one-sided margin and padding, left/right insets, left/right text alignment, one-sided borders and
 * radii, floats and clears. An allowance names a file and a class, never a line number.
 */

const ALLOWLIST = "src/test/logical-directions-allowlist.txt";
export const PHYSICAL =
  /^(?:(?:m|p|scroll-m|scroll-p)[lr]-|(?:left|right)-|text-(?:left|right)$|border-[lr](?:-|$)|rounded-(?:[lr]|[tb][lr])(?:-|$)|float-(?:left|right)$|clear-(?:left|right)$|space-x-reverse$)/;
const CLASS_CALLS = new Set(["cn", "cva", "clsx", "twMerge"]);

/** The class a token names once its variant prefixes are stripped. */
export function bareClass(token: string): string {
  let bare = token;
  // Variants end at the last `:` outside brackets.
  let depth = 0;
  let cut = -1;
  for (let i = 0; i < bare.length; i++) {
    const c = bare[i];
    if (c === "[") depth++;
    else if (c === "]") depth--;
    else if (c === ":" && depth === 0) cut = i;
  }
  bare = bare.slice(cut + 1);
  return bare.replace(/^[!-]+/, "").replace(/!$/, "");
}

function textsOf(node: ts.Node, out: string[]): void {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) out.push(node.text);
  else if (ts.isTemplateExpression(node)) {
    out.push(node.head.text);
    node.templateSpans.forEach((span) => out.push(span.literal.text));
  }
  ts.forEachChild(node, (child) => textsOf(child, out));
}

function isClassMap(node: ts.VariableDeclaration): boolean {
  const type = node.type;
  return (
    type !== undefined &&
    ts.isTypeReferenceNode(type) &&
    type.typeName.getText() === "Record" &&
    type.typeArguments?.[1]?.kind === ts.SyntaxKind.StringKeyword
  );
}

/** The physical-direction classes of one file, by bare class. */
export function physicalClassesOf(path: string, text?: string): string[] {
  const strings: string[] = [];
  visitTs(
    path,
    (node) => {
      if (
        ts.isJsxAttribute(node) &&
        /^(?:className|\w+ClassName)$/.test(node.name.getText()) &&
        node.initializer !== undefined
      )
        textsOf(node.initializer, strings);
      else if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        CLASS_CALLS.has(node.expression.text)
      )
        node.arguments.forEach((arg) => textsOf(arg, strings));
      else if (ts.isVariableDeclaration(node) && isClassMap(node) && node.initializer !== undefined)
        textsOf(node.initializer, strings);
    },
    text,
  );
  const found = new Set<string>();
  for (const value of strings)
    for (const token of value.split(/\s+/)) {
      const bare = bareClass(token);
      if (bare !== "" && PHYSICAL.test(bare)) found.add(bare);
    }
  return [...found].sort();
}

function scan(root: string, base: string): string[] {
  const keys: string[] = [];
  for (const path of walkFiles([root], {
    ext: ["ts", "tsx"],
    skipTests: true,
    skip: /src[\\/]integrations[\\/]/,
  })) {
    const file = relative(base, path).split("\\").join("/");
    for (const bare of physicalClassesOf(path)) keys.push(`${file}::${bare}`);
  }
  return keys;
}

function unallowed(keys: string[], allowlist: string): string[] {
  const allowed = readAllowlist(allowlist, keys, { permanent: true });
  return keys.filter((key) => !allowed.has(key));
}

let planted: string | null = null;
afterEach(() => {
  if (planted !== null) rmSync(planted, { recursive: true, force: true });
  planted = null;
});

describe("logical-directions census (L11a)", () => {
  it(
    "LDC-1 no class string under src/ uses a physical direction outside its allowance",
    () => {
      expect(unallowed(scan("src", "."), ALLOWLIST)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("LDC-2 planted physical classes fail; logical classes and an id outside a class string pass", () => {
    planted = mkdtempSync(join(tmpdir(), "logical-directions-"));
    const file = join(planted, "planted.tsx");
    writeFileSync(
      file,
      [
        'const cn = (...v: string[]) => v.join(" ");',
        'export const A = () => <div className="ml-2 ms-2 text-start" />;',
        'export const B = () => <div className={cn("md:pr-4", "first:rounded-l-md")} />;',
        'const MAP: Record<string, string> = { a: "-left-1 top-0" };',
        'export const ids = [{ id: "ml-x" }, MAP];',
      ].join("\n"),
    );
    expect(physicalClassesOf(file)).toEqual(["left-1", "ml-2", "pr-4", "rounded-l-md"]);
  });

  it("LDC-3 a stale allowance fails", () => {
    planted = mkdtempSync(join(tmpdir(), "logical-directions-"));
    const list = join(planted, "allow.txt");
    writeFileSync(list, "src/gone.tsx::ml-2 | planted | permanent\n");
    expect(() => unallowed([], list)).toThrow(/stale allowance/);
  });
});
