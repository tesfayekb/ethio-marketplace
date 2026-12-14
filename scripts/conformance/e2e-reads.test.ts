import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

/**
 * Cursor stage 2 b16 (INC-1608, INC-1609; DEC-628 C) — A BROWSER TEST JUDGES A PAGE BY THE PAGE'S
 * OWN READ. TR-30 sampled `publish.isEnabled()` once, right after the switch was drawn, while the
 * roster's coverage read — the read that disables it — had not answered, and clicked a switch that
 * then went dead (INC-1608). One sample of a control's state is true only of the instant it was
 * taken; the state a branch can rely on is the one the page reaches after the read that decides it.
 *
 * - CF-E2E-READ-1: under e2e/, every `await <locator>.isEnabled()` and `await <locator>.isDisabled()`
 *   (the same sample under two names; also through `.catch(...)`) has, as the statement directly
 *   before the one that holds it, a wait for the read that decides the control, which names it:
 *   (a) `await expect(<another locator>, "<the read, in words>").<polling matcher>(…)` — a
 *   web-first assertion on the element the read draws (a coverage cell, a pager's range), never on
 *   the sampled control itself (its own visibility says nothing of the read), carrying its message;
 *   (b) `await expect.poll(…)…`; or (c) an await of the page's own answer: a statement that awaits
 *   `page.waitForResponse(…)` or a name bound to one in the file. A poll's callback
 *   (`poll: () => locator.isDisabled()`) is repeated, so it is not an awaited sample and is not
 *   read. There is no allowlist: a hit is given its wait, never excused.
 * - CF-E2E-READ-2: the self-test — planted samples with no wait, a wait on the control itself, a
 *   wait with no message, and a non-polling `expect` fail by line; the three accepted waits and a
 *   poll's callback pass.
 *
 * Its caller is named in scripts/conformance/wired.test.ts; its sentence is in
 * docs/features/e2e-harness.md.
 */

type Finding = { file: string; line: number; what: string };

const SAMPLES = new Set(["isEnabled", "isDisabled"]);
/** The matchers that retry until they hold (Playwright's web-first assertions). */
const POLLING = new Set([
  "toBeAttached",
  "toBeChecked",
  "toBeDisabled",
  "toBeEditable",
  "toBeEmpty",
  "toBeEnabled",
  "toBeFocused",
  "toBeHidden",
  "toBeVisible",
  "toContainText",
  "toHaveAttribute",
  "toHaveClass",
  "toHaveCount",
  "toHaveCSS",
  "toHaveId",
  "toHaveText",
  "toHaveTitle",
  "toHaveURL",
  "toHaveValue",
  "toHaveValues",
]);

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node;

/** The `<receiver>.isEnabled` / `.isDisabled` access an awaited expression samples, through `.catch(…)`. */
function sampleOf(expression: ts.Expression): ts.PropertyAccessExpression | null {
  const call = unwrap(expression);
  if (!ts.isCallExpression(call) || !ts.isPropertyAccessExpression(call.expression)) return null;
  const callee = call.expression;
  if (SAMPLES.has(callee.name.text)) return callee;
  if (callee.name.text === "catch") return sampleOf(callee.expression);
  return null;
}

/** The statement that holds a node, and the statements beside it. */
function statementOf(
  node: ts.Node,
): { statement: ts.Node; beside: readonly ts.Statement[] } | null {
  for (let at: ts.Node = node; at.parent !== undefined; at = at.parent) {
    const parent = at.parent;
    if (
      ts.isBlock(parent) ||
      ts.isSourceFile(parent) ||
      ts.isModuleBlock(parent) ||
      ts.isCaseClause(parent) ||
      ts.isDefaultClause(parent)
    )
      return { statement: at, beside: parent.statements };
  }
  return null;
}

/** Names bound in a file to the page's own answer: `const answered = page.waitForResponse(…)`. */
function answerNames(source: ts.SourceFile): Set<string> {
  const names = new Set<string>();
  const visit = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer !== undefined &&
      /\.waitForResponse\(/.test(node.initializer.getText(source))
    )
      names.add(node.name.text);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return names;
}

/** True when the statement awaits the page's own answer (a call of waitForResponse, or its name). */
function awaitsAnswer(statement: ts.Node, answers: ReadonlySet<string>, source: ts.SourceFile) {
  let found = false;
  const visit = (node: ts.Node) => {
    if (ts.isAwaitExpression(node)) {
      const operand = unwrap(node.expression);
      if (ts.isIdentifier(operand) && answers.has(operand.text)) found = true;
      else if (/\.waitForResponse\(/.test(operand.getText(source))) found = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(statement);
  return found;
}

/** True when the statement is `await expect(…).<matcher>(…)` or `await expect.poll(…)…` named so. */
function waitsOnAnother(statement: ts.Node, sampled: string, source: ts.SourceFile): boolean {
  if (!ts.isExpressionStatement(statement)) return false;
  const awaited = unwrap(statement.expression);
  if (!ts.isAwaitExpression(awaited)) return false;
  const matcher = unwrap(awaited.expression);
  if (!ts.isCallExpression(matcher) || !ts.isPropertyAccessExpression(matcher.expression))
    return false;
  let target = unwrap(matcher.expression.expression);
  if (ts.isPropertyAccessExpression(target) && target.name.text === "not")
    target = unwrap(target.expression);
  if (!ts.isCallExpression(target)) return false;
  const root = target.expression;
  if (
    ts.isPropertyAccessExpression(root) &&
    ts.isIdentifier(root.expression) &&
    root.expression.text === "expect" &&
    root.name.text === "poll"
  )
    return true;
  if (!ts.isIdentifier(root) || root.text !== "expect") return false;
  if (!POLLING.has(matcher.expression.name.text)) return false;
  const [locator, message] = target.arguments;
  if (locator === undefined || message === undefined) return false;
  if (!ts.isStringLiteralLike(message) && !ts.isTemplateExpression(message)) return false;
  return locator.getText(source) !== sampled;
}

/** Each awaited `isEnabled()` / `isDisabled()` of the files that has no wait for its read before it. */
export function bareSamples(files: Map<string, string>): Finding[] {
  const found: Finding[] = [];
  for (const [file, text] of files) {
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const answers = answerNames(source);
    visitTs(
      file,
      (node, tree) => {
        if (!ts.isAwaitExpression(node)) return;
        const callee = sampleOf(node.expression);
        if (callee === null) return;
        const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
        const held = statementOf(node);
        const at = held === null ? -1 : held.beside.indexOf(held.statement as ts.Statement);
        const before = held === null || at < 1 ? undefined : held.beside[at - 1];
        const sampled = unwrap(callee.expression).getText(tree);
        const waits =
          before !== undefined &&
          (waitsOnAnother(before, sampled, tree) || awaitsAnswer(before, answers, tree));
        if (!waits)
          found.push({
            file,
            line,
            what: `${callee.name.text}() is sampled with no wait for the read that decides it on the statement before: await the page's own answer, or an assertion on what the read draws, with its message naming the read (CF-E2E-READ-1, INC-1608)`,
          });
      },
      text,
    );
  }
  return found;
}

describe("a browser test judges a page by the page's own read (INC-1608)", () => {
  it(
    "CF-E2E-READ-1 no spec or helper under e2e/ samples isEnabled() or isDisabled() without the wait for its read before it",
    () => {
      const files = new Map(
        walkFiles(["e2e"], { ext: ["ts"] }).map(
          (file) => [file, readFileSync(file, "utf8")] as const,
        ),
      );
      const found = bareSamples(files);
      console.log(`[e2e-reads] files read: ${files.size}, bare samples: ${found.length}`);
      expect(report(found)).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-E2E-READ-2 planted: a sample with no wait, on its own control, unnamed or after a plain expect fails by line; a named wait, a poll and the page's answer pass", () => {
    const test = (body: string) => `test("a planted read", async ({ page }) => {\n${body}\n});`;
    const planted = new Map([
      [
        "e2e/planted-own-control.spec.ts",
        test(
          [
            "const publish = langRow(page, code).getByTestId(id);",
            "await expect(publish).toBeVisible({ timeout: 20000 });",
            "if (await publish.isEnabled()) {",
            "}",
          ].join("\n"),
        ),
      ],
      ["e2e/planted-first.spec.ts", test(["if (await publish.isEnabled()) {", "}"].join("\n"))],
      [
        "e2e/planted-catch.spec.ts",
        test(
          [
            'const next = page.getByTestId("category-pagination-next");',
            "if (!(await next.isEnabled().catch(() => false))) break;",
          ].join("\n"),
        ),
      ],
      [
        "e2e/planted-disabled.spec.ts",
        test(
          [
            'const next = page.getByRole("button", { name: en["prim.table.next"] });',
            "if (await next.isDisabled()) throw new Error(`[e2e:asf] listed`);",
          ].join("\n"),
        ),
      ],
      [
        "e2e/planted-unnamed.spec.ts",
        test(
          [
            'await expect(page.getByTestId("lang-coverage-zxa")).toContainText(/\\d/);',
            "if (await publish.isEnabled()) {",
            "}",
          ].join("\n"),
        ),
      ],
      [
        "e2e/planted-plain.spec.ts",
        test(
          [
            'expect(await page.getByTestId("lang-coverage-zxa").textContent(), "the read").toMatch(/\\d/);',
            "if (await publish.isEnabled()) {",
            "}",
          ].join("\n"),
        ),
      ],
      [
        "e2e/planted-named.spec.ts",
        test(
          [
            'await expect(page.getByTestId("lang-coverage-zxa"), "the roster drew its coverage").toContainText(/\\d/);',
            "if (await publish.isEnabled()) {",
            "}",
          ].join("\n"),
        ),
      ],
      [
        "e2e/planted-poll.spec.ts",
        test(
          [
            "await expect.poll(() => coverageOf(page), { message: 'the roster drew its coverage' }).toBe(true);",
            "if (await publish.isDisabled()) {",
            "}",
          ].join("\n"),
        ),
      ],
      [
        "e2e/planted-answer.spec.ts",
        test(
          [
            'const statsRead = page.waitForResponse((response) => response.url().includes("stats"));',
            "await gotoReady(page, path);",
            'expect((await statsRead).ok(), "the stats read").toBe(true);',
            "if (await publish.isEnabled()) {",
            "}",
          ].join("\n"),
        ),
      ],
      [
        "e2e/planted-callback.spec.ts",
        test(
          [
            "await awaitGuardedOutcome(page, secret, {",
            "  poll: () => page.getByTestId(id).isDisabled(),",
            "});",
          ].join("\n"),
        ),
      ],
      ["e2e/planted-comment.spec.ts", test("// if (await publish.isEnabled()) {}")],
    ]);
    expect(bareSamples(planted).map((f) => `${f.file}:${f.line}`)).toEqual([
      "e2e/planted-own-control.spec.ts:4",
      "e2e/planted-first.spec.ts:2",
      "e2e/planted-catch.spec.ts:3",
      "e2e/planted-disabled.spec.ts:3",
      "e2e/planted-unnamed.spec.ts:3",
      "e2e/planted-plain.spec.ts:3",
    ]);
  });
});
