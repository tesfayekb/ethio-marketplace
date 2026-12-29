import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, report, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor stage 2 b13 (INC-1588's prevention) — A SPEC WRITES NO ROW'S CODE AS A LITERAL.
 * A language, country or currency code that a browser test gives to a row it makes is drawn by the
 * helpers (`drawScratchLanguageCode` and `drawFreePickerLanguage`, e2e/helpers/language-reap-plan.ts;
 * `scratchCountryCode`, e2e/helpers/countries.ts), never typed: a literal is a code a real row may
 * already hold, and the test that writes it fails (or deletes that row) far from its cause. A code a
 * test points AT (a listing's `country: "ET"`, a door's `p_language: "en"`) is a reference to a real
 * row, not the row's own code, and is not read here.
 *
 * - CF-E2E-CODE-1: no `*.spec.ts` under e2e/ gives a code-shaped literal (two or three letters, or a
 *   const in its scope whose value is one) to a scratch row's writer. A writer is (a) a call of
 *   `.insert`, `.update`, `.upsert` or `.delete` on `.from("languages" | "countries" | "currencies")`,
 *   taken with the whole chain it ends (`.delete().eq("code", …)`): the literal is a `code` property
 *   of its arguments or the value of a `code` filter (`.eq`, `.in`, `.match`); (b) a call of a helper
 *   that writes such a row from the code it is given (`CODE_WRITERS`, each an exported function under
 *   e2e/helpers whose parameter is `code`: this test fails a helper missing from the list and a name
 *   the helpers no longer export). No allowlist: a hit is moved onto a draw, never excused.
 * - CF-E2E-CODE-2: the self-test — a planted spec that gives a literal to each writer (the chain and
 *   the helper, by name, by a scope's const, in an array, by `.match`) fails by line; a drawn code, a
 *   reference to a real row, a read, a const shadowed by a parameter and a longer code pass.
 */

type Finding = { file: string; line: number; what: string };

const TABLES = new Set(["languages", "countries", "currencies"]);
const WRITE_METHODS = new Set(["insert", "update", "upsert", "delete"]);
const FROM_TABLE = /\.from\(\s*["'](languages|countries|currencies)["']\s*\)/;
/** The helpers that write a `languages`, `countries` or `currencies` row from the code they are given. */
export const CODE_WRITERS: readonly string[] = [
  "destroyCountry",
  "destroyCurrency",
  "ensureFenceLanguage",
  "seedCountry",
];
const CODE_SHAPE = /^[A-Za-z]{2,3}$/;

/** The exported functions of a helper file that write one of the three tables and take a `code`. */
export function helperWriters(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const names: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      ts.isFunctionDeclaration(node) &&
      node.name !== undefined &&
      node.body !== undefined &&
      (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export) !== 0 &&
      node.parameters.some((param) => ts.isIdentifier(param.name) && param.name.text === "code")
    ) {
      const body = node.body.getText(source);
      if (FROM_TABLE.test(body) && /\.(?:insert|update|upsert|delete)\(/.test(body))
        names.push(node.name.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}

/** The code-shaped literal an expression is, or that the const it names holds; null otherwise. */
function literalOf(node: ts.Node): string | null {
  if (ts.isStringLiteralLike(node)) return CODE_SHAPE.test(node.text) ? node.text : null;
  if (!ts.isIdentifier(node)) return null;
  const name = node.text;
  const declares = (declaration: ts.VariableDeclaration) =>
    ts.isIdentifier(declaration.name) && declaration.name.text === name;
  for (let scope: ts.Node | undefined = node.parent; scope !== undefined; scope = scope.parent) {
    // A parameter or a loop's variable of the same name is another value: not read.
    if (
      ts.isFunctionLike(scope) &&
      scope.parameters.some((param) => ts.isIdentifier(param.name) && param.name.text === name)
    )
      return null;
    if (
      (ts.isForOfStatement(scope) || ts.isForInStatement(scope) || ts.isForStatement(scope)) &&
      scope.initializer !== undefined &&
      ts.isVariableDeclarationList(scope.initializer) &&
      scope.initializer.declarations.some(declares)
    )
      return null;
    const statements =
      ts.isBlock(scope) || ts.isSourceFile(scope) || ts.isModuleBlock(scope)
        ? scope.statements
        : [];
    for (const statement of statements) {
      if (!ts.isVariableStatement(statement)) continue;
      const declaration = statement.declarationList.declarations.find(declares);
      if (declaration === undefined) continue;
      const init = declaration.initializer;
      return init !== undefined && ts.isStringLiteralLike(init) && CODE_SHAPE.test(init.text)
        ? init.text
        : null;
    }
  }
  return null;
}

/** The value a `code` filter or a `.match` object of a chain's call holds; null when the call is none. */
function filterValue(call: ts.CallExpression): ts.Expression | null {
  const callee = call.expression;
  if (!ts.isPropertyAccessExpression(callee)) return null;
  const [first, second] = call.arguments;
  if (callee.name.text === "match") return first ?? null;
  if (callee.name.text !== "eq" && callee.name.text !== "in") return null;
  return first !== undefined && ts.isStringLiteralLike(first) && first.text === "code"
    ? (second ?? null)
    : null;
}

/** The code literals a spec file's text gives to a scratch row's writer, one finding each. */
export function codeLiteralFindings(file: string, text: string): Finding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const findings: Finding[] = [];
  const seen = new Set<ts.Node>();
  const lineOf = (node: ts.Node) =>
    source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const take = (node: ts.Node, writer: string) => {
    const literal = literalOf(node);
    if (literal === null || seen.has(node)) return;
    seen.add(node);
    findings.push({
      file,
      line: lineOf(node),
      what: `writes the code "${literal}" as a literal to ${writer}`,
    });
  };
  /** The codes in an argument: the expression, an array's elements, an object's `code` property. */
  const codesIn = (node: ts.Node, writer: string): void => {
    if (ts.isArrayLiteralExpression(node)) {
      for (const element of node.elements) codesIn(element, writer);
    } else if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (ts.isShorthandPropertyAssignment(property) && property.name.text === "code")
          take(property.name, writer);
        if (
          ts.isPropertyAssignment(property) &&
          (ts.isIdentifier(property.name) || ts.isStringLiteralLike(property.name)) &&
          property.name.text === "code"
        )
          codesIn(property.initializer, writer);
      }
    } else take(node, writer);
  };
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const table = ts.isPropertyAccessExpression(callee)
        ? FROM_TABLE.exec(callee.expression.getText(source))?.[1]
        : undefined;
      if (
        ts.isPropertyAccessExpression(callee) &&
        WRITE_METHODS.has(callee.name.text) &&
        table !== undefined &&
        TABLES.has(table)
      ) {
        const writer = `.from("${table}").${callee.name.text}()`;
        for (const argument of node.arguments) codesIn(argument, writer);
        // The whole chain the write ends: `.from(...).delete().eq("code", x)`.
        let top: ts.Node = node;
        while (
          ts.isPropertyAccessExpression(top.parent) &&
          ts.isCallExpression(top.parent.parent) &&
          top.parent.parent.expression === top.parent
        ) {
          top = top.parent.parent;
          const value = ts.isCallExpression(top) ? filterValue(top) : null;
          if (value !== null) codesIn(value, writer);
        }
      }
      const name = ts.isIdentifier(callee)
        ? callee.text
        : ts.isPropertyAccessExpression(callee)
          ? callee.name.text
          : "";
      const first = node.arguments[0];
      if (CODE_WRITERS.includes(name) && first !== undefined) take(first, `${name}()`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return findings.sort((a, b) => a.line - b.line);
}

describe("a spec writes no row's code as a literal (INC-1588)", () => {
  it("CF-E2E-CODE-1 no spec file under e2e/ gives a code-shaped literal to a scratch row's writer; the helpers' writers are the census's list", () => {
    const files = walkFiles(["e2e"], { ext: ["ts"] });
    const specs = files.filter((file) => file.endsWith(".spec.ts"));
    const findings = specs.flatMap((file) => codeLiteralFindings(file, readFileSync(file, "utf8")));
    console.log(`[e2e-codes] specs: ${specs.length}, writers: ${CODE_WRITERS.join(", ")}`);
    expect(report(findings)).toBe("");

    // The list is the helpers' own: every exported writer of a code row under e2e/helpers is in it,
    // and every name in it is one the helpers export.
    const helpers = files.filter((file) => file.startsWith("e2e/helpers/"));
    const found = helpers.flatMap((file) => helperWriters(file, readFileSync(file, "utf8"))).sort();
    expect(found).toEqual([...CODE_WRITERS].sort());
  });

  it("CF-E2E-CODE-2 planted: a literal through each writer, by name, by a const, in an array and by match fails by line; a drawn code, a reference, a read and a shadowed const pass", () => {
    const planted = (text: string) =>
      codeLiteralFindings("planted.spec.ts", text).map((f) => [f.line, f.what]);
    expect(planted('await ensureFenceLanguage("sw");\n')).toEqual([
      [1, 'writes the code "sw" as a literal to ensureFenceLanguage()'],
    ]);
    expect(planted('await seedCountry("XK");\nawait destroyCountry("XK");\n')).toEqual([
      [1, 'writes the code "XK" as a literal to seedCountry()'],
      [2, 'writes the code "XK" as a literal to destroyCountry()'],
    ]);
    expect(planted('await admin.from("languages").delete().eq("code", "sw");\n')).toEqual([
      [1, 'writes the code "sw" as a literal to .from("languages").delete()'],
    ]);
    expect(
      planted('const code = "sw";\nawait admin.from("languages").delete().eq("code", code);\n'),
    ).toEqual([[2, 'writes the code "sw" as a literal to .from("languages").delete()']]);
    expect(planted('await admin.from("countries").insert({ code: "XK", name_en: x });\n')).toEqual([
      [1, 'writes the code "XK" as a literal to .from("countries").insert()'],
    ]);
    expect(
      planted('await admin.from("currencies").upsert([{ code: "ETB" }, { code: other }]);\n'),
    ).toEqual([[1, 'writes the code "ETB" as a literal to .from("currencies").upsert()']]);
    expect(
      planted('await admin.from("languages").update({ on: false }).in("code", ["sw", "am"]);\n'),
    ).toEqual([
      [1, 'writes the code "sw" as a literal to .from("languages").update()'],
      [1, 'writes the code "am" as a literal to .from("languages").update()'],
    ]);
    expect(
      planted('const c = `sw`;\nawait admin.from("languages").delete().match({ code: c });\n'),
    ).toEqual([[2, 'writes the code "sw" as a literal to .from("languages").delete()']]);

    // Passes: a drawn code, a reference to a real row, a read, a const shadowed by a parameter, a
    // longer code, a door's argument, and a helper called with a drawn code.
    expect(
      planted(
        [
          "const code = drawScratchLanguageCode();",
          'await admin.from("languages").delete().eq("code", code);',
          'await admin.from("listings").insert({ country: "ET", country_code: "ET" });',
          'await admin.from("countries").insert({ code: drawn, currency_code: "USD" });',
          'await admin.from("languages").select("code").eq("code", "en");',
          'const lang = "sw";',
          "async function remove(lang: string) {",
          '  await admin.from("languages").delete().eq("code", lang);',
          "}",
          'await admin.from("languages").delete().eq("code", "qabcdefg");',
          'await anon.rpc("legal_in_force", { p_country: "US", p_language: "en" });',
          "await ensureFenceLanguage(fence);",
          "await seedCountry(await scratchCountryCode());",
        ].join("\n"),
      ),
    ).toEqual([]);
  });
});
