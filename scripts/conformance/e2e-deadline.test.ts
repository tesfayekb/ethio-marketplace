import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi, afterEach } from "vitest";

import { deadlineFetch } from "../../e2e/helpers/deadline-fetch";
import { TREE_SCAN_MS, walkFiles } from "./kit";

/**
 * cursor-stage3-x2 (contract 17, INC-1711) — CF-E2E-DEADLINE-1: every `fetch(` under e2e/ goes
 * through e2e/helpers/deadline-fetch.ts; a fetch inside the page (a `.evaluate(` or
 * `inBrowserClient(` callback, which cannot import it) carries `signal: AbortSignal.timeout(…)`.
 * No allowlist.
 */
const HELPER = "e2e/helpers/deadline-fetch.ts";

const inPage = (node: ts.Node): boolean => {
  for (let at: ts.Node = node; at.parent !== undefined; at = at.parent) {
    const call = at.parent;
    if (!ts.isCallExpression(call) || !call.arguments.some((arg) => arg === at)) continue;
    const callee = call.expression;
    const name = ts.isPropertyAccessExpression(callee) ? callee.name.text : callee.getText();
    if (name === "evaluate" || name === "inBrowserClient") return true;
  }
  return false;
};

const bounded = (call: ts.CallExpression): boolean => {
  const init = call.arguments[1];
  return (
    init !== undefined &&
    ts.isObjectLiteralExpression(init) &&
    init.properties.some(
      (property) =>
        ts.isPropertyAssignment(property) &&
        property.name.getText() === "signal" &&
        property.initializer.getText().startsWith("AbortSignal.timeout("),
    )
  );
};

export function bareFetches(file: string, text: string): string[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "fetch" &&
      !(inPage(node) && bounded(node))
    )
      found.push(`${file}:${String(source.getLineAndCharacterOfPosition(node.pos).line + 1)}`);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("the browser tests' requests have a deadline (cursor-stage3-x2)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it(
    "CF-E2E-DEADLINE-1 no fetch under e2e/ is bare",
    () => {
      const root = process.cwd();
      const offenders = walkFiles([join(root, "e2e")], { ext: ["ts"] })
        .map((file) => relative(root, file).split("\\").join("/"))
        .filter((file) => file !== HELPER)
        .flatMap((file) => bareFetches(file, readFileSync(join(root, file), "utf8")));
      expect(offenders).toEqual([]);
      // planted: a bare fetch, and one in the page without its signal
      expect(bareFetches("e2e/x.ts", "await fetch(url);")).toEqual(["e2e/x.ts:1"]);
      expect(bareFetches("e2e/x.ts", 'await page.evaluate(() => fetch("/a"));')).toEqual([
        "e2e/x.ts:1",
      ]);
      expect(
        bareFetches(
          "e2e/x.ts",
          'await page.evaluate(() => fetch("/a", { signal: AbortSignal.timeout(20_000) }));',
        ),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("E2D-1 a request past its deadline names the address and the time waited", async () => {
    vi.stubGlobal(
      "fetch",
      (_url: string, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
        }),
    );
    await expect(deadlineFetch("http://x.test/rest/v1/rpc/door?a=1", {}, 100)).rejects.toThrow(
      /\[e2e:deadline\] http:\/\/x\.test\/rest\/v1\/rpc\/door did not answer: waited 0\.1 s/,
    );
    vi.stubGlobal("fetch", async () => new Response(null, { status: 204 }));
    expect((await deadlineFetch("http://x.test/a")).status).toBe(204);
  });
});
