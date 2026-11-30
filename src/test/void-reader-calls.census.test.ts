import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-849's prevention — A READER'S CALLER HANDLES ITS FAILURE. A call started with `void` of a
 * function whose body throws the typed failure (`throw readFailed(…)` outside a `try`) carries a
 * rejection handler: a `.catch(` or a two-argument `.then(` on its chain. A name match is not
 * enough (a local `save` shares a reader's name), so the census resolves each `void` call to the
 * function its file IMPORTS, reads that module and judges that function's own body.
 *
 * LIMIT (accepted, L3 ruling 1): it looks one level deep. A wrapper that only awaits a throwing
 * reader is not judged; the wrappers seen are printed as `[void-reader] wrapper …` for the report.
 * Local functions and inline async calls are not imports, so they are not judged.
 */

type VoidCall = {
  file: string;
  line: number;
  callee: string;
  handled: boolean;
  target: Target | null;
};
type Target = { file: string; name: string };

const sourceCache = new Map<string, ts.SourceFile | null>();
function sourceOf(file: string): ts.SourceFile | null {
  if (!sourceCache.has(file)) {
    sourceCache.set(
      file,
      existsSync(file)
        ? ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true)
        : null,
    );
  }
  return sourceCache.get(file) ?? null;
}

function resolveModule(from: string, specifier: string): string | null {
  const base = specifier.startsWith("@/")
    ? join("src", specifier.slice(2))
    : specifier.startsWith(".")
      ? join(dirname(from), specifier)
      : null;
  if (base === null) return null;
  for (const candidate of [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ])
    if (/\.tsx?$/.test(candidate) && existsSync(candidate)) return candidate;
  return null;
}

/** The file's imported names: local name → the module and the name it exports. */
function importsOf(source: ts.SourceFile): Map<string, Target> {
  const found = new Map<string, Target>();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier))
      continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings === undefined || !ts.isNamedImports(bindings)) continue;
    const module = resolveModule(source.fileName, statement.moduleSpecifier.text);
    if (module === null) continue;
    for (const element of bindings.elements)
      found.set(element.name.text, {
        file: module,
        name: (element.propertyName ?? element.name).text,
      });
  }
  return found;
}

/** The body of the named top-level function (a declaration or a const arrow/function). */
function bodyOf(target: Target): ts.Node | null {
  const source = sourceOf(target.file);
  if (source === null) return null;
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === target.name)
      return statement.body ?? null;
    if (ts.isVariableStatement(statement))
      for (const declaration of statement.declarationList.declarations)
        if (
          ts.isIdentifier(declaration.name) &&
          declaration.name.text === target.name &&
          declaration.initializer !== undefined &&
          (ts.isArrowFunction(declaration.initializer) ||
            ts.isFunctionExpression(declaration.initializer))
        )
          return declaration.initializer.body;
  }
  return null;
}

/** True when the body throws `readFailed(…)` outside a `try` block (a nested function is its own). */
export function throwsTypedFailure(body: ts.Node): boolean {
  const visit = (node: ts.Node, inTry: boolean): boolean => {
    if (node !== body && (ts.isFunctionLike(node) || ts.isClassLike(node))) return false;
    if (
      !inTry &&
      ts.isThrowStatement(node) &&
      node.expression !== undefined &&
      ts.isCallExpression(node.expression) &&
      ts.isIdentifier(node.expression.expression) &&
      node.expression.expression.text === "readFailed"
    )
      return true;
    if (ts.isTryStatement(node))
      return (
        visit(node.tryBlock, true) ||
        (node.catchClause !== undefined && visit(node.catchClause, inTry)) ||
        (node.finallyBlock !== undefined && visit(node.finallyBlock, inTry))
      );
    return ts.forEachChild(node, (child) => visit(child, inTry)) === true;
  };
  return visit(body, false);
}

/** Every `void <imported call>…` of the given files, its chain's handler and its resolved target. */
export function voidCalls(files: string[]): VoidCall[] {
  const found: VoidCall[] = [];
  for (const path of files) {
    sourceCache.delete(path);
    const source = sourceOf(path);
    if (source === null) continue;
    const imports = importsOf(source);
    const file = relative(process.cwd(), path).split("\\").join("/");
    const visit = (node: ts.Node) => {
      if (ts.isVoidExpression(node)) {
        let expression: ts.Expression = node.expression;
        let handled = false;
        while (
          ts.isCallExpression(expression) &&
          ts.isPropertyAccessExpression(expression.expression)
        ) {
          const method = expression.expression.name.text;
          if (method === "catch" || (method === "then" && expression.arguments.length >= 2))
            handled = true;
          expression = expression.expression.expression;
        }
        if (ts.isCallExpression(expression) && ts.isIdentifier(expression.expression)) {
          const callee = expression.expression.text;
          found.push({
            file,
            line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
            callee,
            handled,
            target: imports.get(callee) ?? null,
          });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return found;
}

/** The unhandled `void` calls whose imported function throws the typed failure. */
export function unhandled(calls: VoidCall[]): string[] {
  return calls
    .filter(({ handled, target }) => {
      if (handled || target === null) return false;
      const body = bodyOf(target);
      return body !== null && throwsTypedFailure(body);
    })
    .map(({ file, line, callee }) => `${file}:${line} void ${callee}(…)`);
}

/** One level further, for the report only: unhandled calls of a wrapper that calls a throwing reader. */
function wrappers(calls: VoidCall[]): string[] {
  const out: string[] = [];
  for (const { file, line, callee, handled, target } of calls) {
    if (handled || target === null) continue;
    const body = bodyOf(target);
    const source = sourceOf(target.file);
    if (body === null || source === null || throwsTypedFailure(body)) continue;
    const imports = importsOf(source);
    const reached = new Set<string>();
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
        const inner = imports.get(node.expression.text);
        const innerBody = inner === undefined ? null : bodyOf(inner);
        if (innerBody !== null && throwsTypedFailure(innerBody)) reached.add(node.expression.text);
      }
      ts.forEachChild(node, visit);
    };
    visit(body);
    if (reached.size > 0)
      out.push(`${file}:${line} void ${callee}(…) → ${[...reached].join(", ")}`);
  }
  return out;
}

describe("a reader's void caller handles its failure (INC-849)", () => {
  it(
    "VDC-1 no void call of an imported reader that throws the typed failure goes without a rejection handler",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      const calls = voidCalls(files);
      const judged = calls.filter(({ target }) => target !== null);
      console.log(
        `[void-reader] files read: ${files.length}; void calls: ${calls.length}; of imported functions: ${judged.length}`,
      );
      for (const line of wrappers(calls)) console.log(`[void-reader] wrapper ${line}`);
      expect(judged.length).toBeGreaterThan(0);
      expect(unhandled(calls)).toEqual([]);
      // Timeout: reads the src tree (INC-1394).
    },
    TREE_SCAN_MS,
  );

  it("VDC-2 the census names a planted unhandled void call and passes each handled form", () => {
    const dir = "node_modules/.cache/vdc-2";
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        `${dir}/reader.ts`,
        [
          "declare function readFailed(error: unknown): Error;",
          "export async function readThing(): Promise<number> {",
          "  const error: unknown = null;",
          "  if (error) throw readFailed(error);",
          "  return 1;",
          "}",
          "export async function safeThing(): Promise<number> {",
          "  try {",
          "    throw readFailed(null);",
          "  } catch {",
          "    return 0;",
          "  }",
          "}",
          "",
        ].join("\n"),
      );
      writeFileSync(
        `${dir}/caller.ts`,
        [
          'import { readThing, safeThing } from "./reader";',
          "const save = async () => 1;",
          "export function run(): void {",
          "  void readThing();",
          "  void readThing().catch(() => 0);",
          "  void readThing().then(() => 0, () => 1);",
          "  void readThing().then(() => 0);",
          "  void safeThing();",
          "  void save();",
          "}",
          "",
        ].join("\n"),
      );
      const caller = `${dir}/caller.ts`;
      expect(unhandled(voidCalls([caller]))).toEqual([
        `${caller}:4 void readThing(…)`,
        `${caller}:7 void readThing(…)`,
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
