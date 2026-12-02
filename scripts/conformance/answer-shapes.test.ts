import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";
import { readPlacedAllowlist, report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

/**
 * INC-1383 (cursor bundle C11, CF-BOOL-1…3) — A DATABASE ANSWER REACHES A SCREEN, A ROUTE OR A JOB
 * ONLY THROUGH ITS SHAPE CHECK. `Boolean(data)` turned the failure crawl's wrong-shaped `[]` into
 * "has a password"; `data === true` turns the same answer into `counted: false`. Both are a
 * success-shaped answer for a failed read. The census reads every file under src/ (tests and the
 * platform's generated client excepted) and reports each place where an answer — `data`, or any
 * `<name>.data` — is turned into a boolean or a number by `Boolean(…)`, `Number(…)`, `!!…` or a
 * comparison with `true` / `false`, in a function that holds no `typeof` check of that same
 * expression. A place that is right by design carries a line in answer-shapes-allowlist.txt
 * (`<file>#<text> | <reason> | <until>`, the key one line of the file, INC-1293).
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ALLOWLIST = join(dirname(fileURLToPath(import.meta.url)), "answer-shapes-allowlist.txt");

type Finding = { file: string; line: number; what: string };

/** The expression without its parentheses, assertions and non-null marks. */
function bare(node: ts.Expression): ts.Expression {
  let current = node;
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isNonNullExpression(current) ||
    ts.isTypeAssertionExpression(current)
  )
    current = current.expression;
  return current;
}

/** The text of a database answer (`data`, `x.data`, `x.y.data`), or null for anything else. */
function answerText(node: ts.Expression, source: ts.SourceFile): string | null {
  const expression = bare(node);
  if (ts.isIdentifier(expression)) return expression.text === "data" ? "data" : null;
  if (ts.isPropertyAccessExpression(expression) && expression.name.text === "data")
    return expression.getText(source);
  return null;
}

/** The nearest function around a node (or the file), whose text is the scope of a shape check. */
function scopeOf(node: ts.Node): ts.Node {
  let current: ts.Node = node;
  while (current.parent !== undefined && !ts.isSourceFile(current.parent)) {
    current = current.parent;
    if (
      ts.isFunctionLike(current) &&
      !ts.isTypeNode(current) &&
      !ts.isInterfaceDeclaration(current)
    )
      return current;
  }
  return current.parent ?? current;
}

/** The `!` operand of a `!!x`, or null. */
function doubleBang(node: ts.Node): ts.Expression | null {
  if (!ts.isPrefixUnaryExpression(node) || node.operator !== ts.SyntaxKind.ExclamationToken)
    return null;
  const inner = bare(node.operand);
  return ts.isPrefixUnaryExpression(inner) && inner.operator === ts.SyntaxKind.ExclamationToken
    ? inner.operand
    : null;
}

const COMPARISONS = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
]);

const isBooleanLiteral = (node: ts.Expression) =>
  node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword;

/** What a node coerces, as `Boolean(data)`, or null when it coerces no answer. */
function coercion(node: ts.Node, source: ts.SourceFile): { answer: string; what: string } | null {
  if (
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    (node.expression.text === "Boolean" || node.expression.text === "Number")
  ) {
    const [argument] = node.arguments;
    const answer = argument === undefined ? null : answerText(argument, source);
    if (answer !== null) return { answer, what: `${node.expression.text}(${answer})` };
  }
  const banged = doubleBang(node);
  if (banged !== null) {
    const answer = answerText(banged, source);
    if (answer !== null) return { answer, what: `!!${answer}` };
  }
  if (ts.isBinaryExpression(node) && COMPARISONS.has(node.operatorToken.kind)) {
    const left = answerText(node.left, source);
    const right = answerText(node.right, source);
    if (left !== null && isBooleanLiteral(node.right))
      return { answer: left, what: node.getText(source) };
    if (right !== null && isBooleanLiteral(node.left))
      return { answer: right, what: node.getText(source) };
  }
  return null;
}

/** Every answer coerced to a boolean or a number, in `files` ({ file, text } by root-relative path). */
export function answerShapeFindings(files: Array<{ file: string; text: string }>): Finding[] {
  const findings: Finding[] = [];
  for (const { file, text } of files) {
    visitTs(
      file,
      (node, source) => {
        const found = coercion(node, source);
        if (found === null) return;
        if (scopeOf(node).getText(source).includes(`typeof ${found.answer}`)) return;
        findings.push({
          file,
          line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
          what: `${found.what} — a database answer coerced with no shape check of ${found.answer}`,
        });
      },
      text,
    );
  }
  return findings;
}

function srcFiles(): Array<{ file: string; text: string }> {
  return walkFiles([join(ROOT, "src")], { ext: ["ts", "tsx"], skipTests: true })
    .filter((path) => !path.includes("/src/integrations/") && !/\.test\.tsx?$/.test(path))
    .map((path) => ({
      file: relative(ROOT, path).split("\\").join("/"),
      text: readFileSync(path, "utf8"),
    }));
}

const tempRoots: string[] = [];
afterEach(() => {
  while (tempRoots.length) rmSync(tempRoots.pop() as string, { recursive: true, force: true });
});

describe("a database answer is shape-checked before it is a boolean or a number (INC-1383)", () => {
  it(
    "CF-BOOL-1 no file under src/ coerces a database answer with no shape check, but the allowlist's",
    () => {
      const files = srcFiles();
      expect(files.length).toBeGreaterThan(500);
      const findings = answerShapeFindings(files);
      const allowed = readPlacedAllowlist(
        ALLOWLIST,
        findings.map((finding) => `${finding.file}:${finding.line}`),
        { permanent: true, root: ROOT },
      );
      const breaches = findings.filter(
        (finding) => !allowed.has(`${finding.file}:${finding.line}`),
      );
      console.log(
        `[answer-shapes] scanned: ${files.length}, found: ${findings.length}, breaches: ${breaches.length}`,
      );
      expect(report(breaches)).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-BOOL-3 planted: each coercion of an answer is named; a shape check, a boolean read and a non-answer pass", () => {
    const planted = [
      "export async function a(supabase: C) {",
      '  const { data } = await supabase.rpc("has_password");',
      "  return { ok: true, hasPassword: Boolean(data) };",
      "}",
      "export async function b(supabase: C) {",
      '  const { data } = await supabase.rpc("count_it");',
      "  return { counted: data === true, n: Number(data), seen: !!data, no: data !== false };",
      "}",
      "export async function c(supabase: C) {",
      '  const lease = await supabase.rpc("job_lease_take");',
      "  if (lease.data !== true) return null;",
      "  return Boolean(lease.data);",
      "}",
      "export async function d(supabase: C) {",
      '  const { data } = await supabase.rpc("has_password");',
      '  if (typeof data !== "boolean") throw new Error("shape");',
      "  return { ok: true, hasPassword: data === true, again: Boolean(data) };",
      "}",
      "export function e(options: { data: unknown }, other: number) {",
      "  return [Boolean(other), Number(options), options.data === 1, !!other, other === true];",
      "}",
      "",
    ].join("\n");
    expect(
      answerShapeFindings([{ file: "planted.ts", text: planted }]).map(
        (finding) => `${finding.line} ${finding.what.split(" — ")[0]}`,
      ),
    ).toEqual([
      "3 Boolean(data)",
      "7 data === true",
      "7 Number(data)",
      "7 !!data",
      "7 data !== false",
      "11 lease.data !== true",
      "12 Boolean(lease.data)",
    ]);
  });

  it("CF-BOOL-2 a stale or an expired allowlist line fails, and a good one is read", () => {
    const temp = mkdtempSync(join(tmpdir(), "answer-shapes-"));
    tempRoots.push(temp);
    mkdirSync(join(temp, "src"));
    writeFileSync(join(temp, "src", "x.ts"), "return query.data === true ? 1 : 0;\n");
    const read = (text: string, found: string[]) => {
      const path = join(temp, "allowlist.txt");
      writeFileSync(path, text);
      return readPlacedAllowlist(path, found, { permanent: true, root: temp });
    };
    const key = "src/x.ts#return query.data === true ? 1 : 0;";
    expect(
      read(`${key} | the query's own select | permanent\n`, ["src/x.ts:1"]).has("src/x.ts:1"),
    ).toBe(true);
    // stale: the line is no longer a finding
    expect(() => read(`${key} | the query's own select | permanent\n`, [])).toThrow(/stale/);
    // expired: its date has passed
    expect(() => read(`${key} | the query's own select | 2020-01-01\n`, ["src/x.ts:1"])).toThrow(
      /expired/,
    );
    // a key that matches no line of the tree
    expect(() =>
      read("src/x.ts#return nothing here | a reason | permanent\n", ["src/x.ts:1"]),
    ).toThrow(/matches no line/);
  });
});
