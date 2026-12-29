import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { TREE_SCAN_MS, readAllowlist, report, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor bundle C4, E2 (INC-1367; rule 20, J3) — A TEST'S SCRATCH ROWS ARE REMOVED IN A HOOK.
 * A `finally` inside a test body does not run when the test's own timeout stops the body; an
 * `afterEach` does ("a hook that survives a timeout"). So no test body removes its scratch rows in a
 * `finally`: the keys go into a list the file's `afterEach` empties.
 *
 * - CF-E2E-FINALLY-1: a `finally` block whose nearest enclosing call is a test (`test(…)`,
 *   `test.only/skip/fixme/slow/fail(…)`) and whose body calls scratch removal is a finding.
 *   Scratch removal is a call whose name begins `destroy`, `reap`, `drop`, `cleanup` or `purge` (a
 *   function or a method: `destroyCategory(…)`, `fixture.cleanup()`), or a `.delete(` on a
 *   `.from(…)` chain. THE `finally`s THAT STAY, by this definition, and are not findings: one in an
 *   `afterEach` / `afterAll` hook (it only orders two steps of the hook — 7 today), one in a helper
 *   function outside any test (6 today), and a test's `finally` that only releases a browser
 *   resource or restores a setting — `context.close()`, `context.dispose()`, `release()`,
 *   `page.off(…)`, `page.unroute(…)`, `clearTimeout`, `stopPageBeforePurge`, `switchLanguage`,
 *   `setCapabilities`, an `.update(` back to a stored value. The census counts per file; the
 *   allowlist's key is `<file>#<count>` | reason | until — files whose blocks have not moved yet
 *   (each file moves whole, never half: a count that falls makes its line stale and fails, a count
 *   that rises fails as new removal in a `finally`).
 * - CF-E2E-FINALLY-2: the self-test — planted specs: a removal in a test's `finally` fails by line;
 *   the same removal in an `afterEach`, a browser close, a restore, and a helper's `finally` pass.
 */

type Finding = { file: string; line: number; what: string };

const ALLOWLIST = "scripts/conformance/e2e-scratch-removal-allowlist.txt";
const REMOVAL = /^(?:destroy|reap|drop|cleanup|purge)/;
const TEST_CALL = /^test(?:\.(?:only|skip|fixme|slow|fail))?$/;
const HOOK_CALL = /(?:^|\.)(?:afterEach|afterAll|beforeEach|beforeAll)$/;

/** The line of every `finally` of a test body that removes scratch rows. */
export function removalInFinally(file: string, text: string): Finding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const findings: Finding[] = [];
  /** `test` when the nearest enclosing call is a test, `hook` or `helper` otherwise. */
  const contextOf = (node: ts.Node): "test" | "hook" | "helper" => {
    for (
      let parent: ts.Node | undefined = node.parent;
      parent !== undefined;
      parent = parent.parent
    ) {
      if (ts.isCallExpression(parent)) {
        const callee = parent.expression.getText(source);
        if (TEST_CALL.test(callee)) return "test";
        if (HOOK_CALL.test(callee)) return "hook";
      }
      if (ts.isFunctionDeclaration(parent) || ts.isMethodDeclaration(parent)) return "helper";
    }
    return "helper";
  };
  const removes = (block: ts.Block): boolean => {
    let found = false;
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node)) {
        const callee = node.expression;
        const name = ts.isIdentifier(callee)
          ? callee.text
          : ts.isPropertyAccessExpression(callee)
            ? callee.name.text
            : "";
        if (REMOVAL.test(name)) found = true;
        if (
          name === "delete" &&
          ts.isPropertyAccessExpression(callee) &&
          /\.from\(/.test(callee.expression.getText(source))
        )
          found = true;
      }
      ts.forEachChild(node, visit);
    };
    visit(block);
    return found;
  };
  const visit = (node: ts.Node) => {
    if (ts.isTryStatement(node) && node.finallyBlock !== undefined) {
      if (contextOf(node) === "test" && removes(node.finallyBlock))
        findings.push({
          file,
          line: source.getLineAndCharacterOfPosition(node.finallyBlock.getStart(source)).line + 1,
          what: "removes scratch rows in a finally inside a test body",
        });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return findings;
}

/** The census's keys: `<file>#<count>` for every file with findings. */
export function countKeys(findings: Finding[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const f of findings) counts.set(f.file, (counts.get(f.file) ?? 0) + 1);
  return counts;
}

describe("a test's scratch rows are removed in a hook, never in a finally (INC-1367, J3)", () => {
  it("CF-E2E-FINALLY-1 no test body removes scratch rows in a finally beyond the files named, by count", () => {
    const files = walkFiles(["e2e"], { ext: ["ts"] });
    const findings = files.flatMap((file) => removalInFinally(file, readFileSync(file, "utf8")));
    const counts = countKeys(findings);
    const keys = [...counts].map(([file, count]) => `${file}#${count}`);
    console.log(
      `[e2e-scratch-removal] files: ${files.length}, files with a removal in a finally: ${counts.size}, blocks: ${findings.length}`,
    );
    const allowances = readAllowlist(ALLOWLIST, keys);
    const unnamed = [...counts]
      .filter(([file, count]) => !allowances.has(`${file}#${count}`))
      .map(([file, count]) => ({
        file,
        line: findings.find((f) => f.file === file)?.line ?? 0,
        what: `${count} removal(s) in a finally inside a test body: move them to the file's afterEach, or the count is not the allowance's`,
      }));
    expect(report(unnamed)).toBe("");
  });

  it("CF-E2E-FINALLY-2 planted: a removal in a test's finally fails by line; a hook's, a close, a restore and a helper's pass", () => {
    const planted = [
      'import { test } from "@playwright/test";',
      "test.afterEach(async () => {",
      "  try {",
      "    await a();",
      "  } finally {",
      "    await destroyCategory(slug);",
      "  }",
      "});",
      "async function helper() {",
      "  try {",
      "    await a();",
      "  } finally {",
      "    await reapListing(id);",
      "  }",
      "}",
      'test("T-1 removes in finally", async () => {',
      "  try {",
      "    await a();",
      "  } finally {",
      "    await destroyCategory(slug);",
      "  }",
      "});",
      'test("T-2 removes through the client in finally", async () => {',
      "  try {",
      "    await a();",
      "  } finally {",
      '    await supabase.from("categories").delete().eq("id", id);',
      "  }",
      "});",
      'test("T-3 closes a context and restores", async () => {',
      "  try {",
      "    await a();",
      "  } finally {",
      "    await context.close();",
      "    await setCapabilities([]);",
      '    await admin.from("profiles").update({ x: 1 });',
      "  }",
      "});",
      'test.fixme("T-4 a fixme test removes too", async () => {',
      "  try {",
      "    await a();",
      "  } finally {",
      "    await fixture.cleanup();",
      "  }",
      "});",
      "",
    ].join("\n");
    expect(removalInFinally("planted.spec.ts", planted).map((f) => f.line)).toEqual([19, 26, 42]);
    expect(
      [...countKeys(removalInFinally("planted.spec.ts", planted))].map(([f, n]) => `${f}#${n}`),
    ).toEqual(["planted.spec.ts#3"]);
  });
});
