import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { codeOf, readAllowlist, report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

/**
 * Cursor stage 2 b12, Part D (INC-1512) — A TEST WHOSE ASSERTION FOLLOWS A BRANCH RECORDS THE BRANCH.
 * TR-49 passed whichever way the language's test ended, and nothing said which branch ran, so a
 * green run did not show that the passed branch was ever exercised (INC-1512). A matcher whose
 * expected value is a conditional (`toBe(bar.data === true ? "passed" : "failed")`) judges one of
 * two outcomes by a condition the test read; the test says which it took, as an annotation
 * (`testInfo.annotations.push({ type: "branch", description })`), and the report names it.
 *
 * - CF-BRANCH-1: no matcher under e2e/ takes a conditional as its expected value outside a test
 *   that records a branch annotation, beyond the files named in e2e-branches-allowlist.txt:
 *   `<file> (<count>)` | reason | until. The count only falls: a stale line, a count that moved
 *   or an expired date fails; a new site fails.
 * - CF-BRANCH-2: the self-test — a planted unrecorded conditional matcher is refused; one inside a
 *   test that records the branch, a plain expected value and a comment are not.
 *
 * The rule's own sentence is in `.cursor/rules/20-tests.mdc` (Proof laws, since cursor-stage2-b14);
 * this census is the mechanism it names.
 */

type Finding = { file: string; line: number; what: string };

const ALLOWLIST = "scripts/conformance/e2e-branches-allowlist.txt";
const MATCHERS =
  /^(?:toBe|toEqual|toStrictEqual|toMatchObject|toContain|toHaveText|toHaveCount|toHaveValue|toMatch|toHaveURL|toHaveAttribute)$/;
const RECORDS = /annotations\.push\(\s*\{\s*type:\s*["']branch["']/;
const TEST_CALL = /^test(?:\.(?:only|fixme|slow|fail))?$/;

const unwrap = (node: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(node) || ts.isAsExpression(node) ? unwrap(node.expression) : node;

/** The test call that encloses a node: its function argument holds the node. */
function enclosingTest(node: ts.Node, tree: ts.SourceFile): ts.CallExpression | null {
  for (let at: ts.Node | undefined = node.parent; at !== undefined; at = at.parent)
    if (ts.isCallExpression(at) && TEST_CALL.test(at.expression.getText(tree))) return at;
  return null;
}

/** Each file's conditional-valued matchers outside a test that records its branch, by line. */
export function unrecordedBranches(files: Map<string, string>): Map<string, number[]> {
  const sites = new Map<string, number[]>();
  for (const [file, text] of files) {
    visitTs(
      file,
      (node, tree) => {
        if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
        if (!MATCHERS.test(node.expression.name.text)) return;
        const expected = node.arguments[0];
        if (expected === undefined || !ts.isConditionalExpression(unwrap(expected))) return;
        const test = enclosingTest(node, tree);
        if (test !== null && RECORDS.test(codeOf(test.getText(tree)))) return;
        const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
        sites.set(file, [...(sites.get(file) ?? []), line]);
      },
      text,
    );
  }
  return sites;
}

describe("a test whose assertion follows a branch records it (INC-1512)", () => {
  it(
    "CF-BRANCH-1 no matcher judges a conditional outside a recording test beyond the files named, by count",
    () => {
      const files = new Map(
        walkFiles(["e2e"], { ext: ["ts"] })
          .filter((file) => file.endsWith(".spec.ts"))
          .map((file) => [file, readFileSync(file, "utf8")] as const),
      );
      const sites = unrecordedBranches(files);
      const keys = [...sites].map(([file, lines]) => `${file} (${lines.length})`);
      console.log(
        `[e2e-branches] spec files: ${files.size}, files with an unrecorded branch: ${sites.size}`,
      );
      const allowances = readAllowlist(ALLOWLIST, keys);
      const unnamed: Finding[] = [...sites]
        .filter(([file, lines]) => !allowances.has(`${file} (${lines.length})`))
        .map(([file, lines]) => ({
          file,
          line: lines[0] ?? 1,
          what: `${lines.length} matcher(s) judge a conditional (line ${lines.join(", ")}): record the branch with testInfo.annotations.push({ type: "branch", description }), or the count is not the allowance's`,
        }));
      expect(report(unnamed)).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-BRANCH-2 planted: an unrecorded conditional matcher is refused; a recorded one, a plain value and a comment are not", () => {
    const test = (body: string) =>
      `test("P-1 a test", async ({ page }, testInfo) => {\n${body}\n});`;
    const judged = 'expect(answer.state).toBe(bar.data === true ? "passed" : "failed");';
    const recorded =
      'testInfo.annotations.push({ type: "branch", description: `bar ${bar.data}` });';
    const planted = new Map([
      ["e2e/planted-bare.spec.ts", test(judged)],
      [
        "e2e/planted-wrong-type.spec.ts",
        test(`testInfo.annotations.push({ type: "note" });\n${judged}`),
      ],
      ["e2e/planted-recorded.spec.ts", test(`${recorded}\n${judged}`)],
      ["e2e/planted-wrapped.spec.ts", test("expect(a).toEqual((x ? 1 : 2) as number);")],
      ["e2e/planted-plain.spec.ts", test('expect(answer.state).toBe("passed");')],
      ["e2e/planted-comment.spec.ts", test(`// ${judged}`)],
      ["e2e/planted-helper.spec.ts", `function check() {\n${judged}\n}`],
    ]);
    const found = [...unrecordedBranches(planted)].map(([file, lines]) => [file, lines.length]);
    expect(found).toEqual([
      ["e2e/planted-bare.spec.ts", 1],
      ["e2e/planted-wrong-type.spec.ts", 1],
      ["e2e/planted-wrapped.spec.ts", 1],
      ["e2e/planted-helper.spec.ts", 1],
    ]);
  });
});
