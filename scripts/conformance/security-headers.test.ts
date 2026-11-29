import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { report, visitTs } from "./kit";

/**
 * Cursor bundle C1, fix A — EVERY RESPONSE CARRIES THE SECURITY HEADERS. The server's one entry,
 * `fetch` in src/server.ts, is where every answer passes; each answer it returns goes through
 * `withSecurityHeaders` (src/server/security-headers.ts), which rebuilds it with the headers. A
 * `return` of that function that does not is an answer without them.
 *
 * The census reads src/server.ts's default export, its `fetch` method, and every place the method
 * hands an answer on: each `return` (at any depth, so the callback `runInRequestScope` runs is
 * judged too) and each arrow function with an expression body. Each is a call of
 * `withSecurityHeaders` — or the return of `runInRequestScope`, the scope's runner, whose callback
 * the same rule judges. No allowlist. What it does not judge: the headers' values (SHD-1 → SHD-6)
 * and the built server's answers (e2e/security-headers.spec.ts).
 */

const ENTRY = "src/server.ts";
const APPLIER = "withSecurityHeaders";
const RUNNER = "runInRequestScope";

type Finding = { file: string; line: number; what: string };

/** The callee's name of a call, through `await` and parentheses; null for anything else. */
function calleeOf(node: ts.Expression | undefined): string | null {
  let current = node;
  while (
    current !== undefined &&
    (ts.isAwaitExpression(current) || ts.isParenthesizedExpression(current))
  )
    current = current.expression;
  if (current === undefined || !ts.isCallExpression(current)) return null;
  return ts.isIdentifier(current.expression) ? current.expression.text : null;
}

/** Each place `fetch` hands an answer on that does not pass through the headers function. */
export function bareAnswers(file: string, text: string): Finding[] {
  const findings: Finding[] = [];
  let fetchCount = 0;
  visitTs(
    file,
    (node, source) => {
      if (!ts.isMethodDeclaration(node) && !ts.isPropertyAssignment(node)) return;
      if (node.name.getText(source) !== "fetch") return;
      if (!ts.isObjectLiteralExpression(node.parent)) return;
      fetchCount += 1;
      const judge = (answer: ts.Expression | undefined, at: ts.Node) => {
        const callee = calleeOf(answer);
        if (callee === APPLIER || callee === RUNNER) return;
        const line = source.getLineAndCharacterOfPosition(at.getStart(source)).line + 1;
        findings.push({
          file,
          line,
          what: `an answer of fetch does not pass through ${APPLIER} (src/server/security-headers.ts)`,
        });
      };
      const walk = (inner: ts.Node) => {
        if (ts.isReturnStatement(inner)) judge(inner.expression, inner);
        if (ts.isArrowFunction(inner) && !ts.isBlock(inner.body)) judge(inner.body, inner);
        ts.forEachChild(inner, walk);
      };
      const body = ts.isMethodDeclaration(node) ? node.body : node.initializer;
      if (body !== undefined) ts.forEachChild(body, walk);
    },
    text,
  );
  if (fetchCount !== 1)
    findings.push({ file, line: 1, what: `${file} has ${fetchCount} fetch methods, not one` });
  return findings;
}

// `fetch` of src/server.ts as it stood at a9ea020c4, before the headers: three answers leave it.
const BASE_FETCH = `
export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(request, response);
    } catch (error) {
      const gone = clientAborted(request);
      if (gone) return gone;
      logSsrError(request, error);
      return new Response(renderErrorPage(error), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
`;

describe("every response carries the security headers (cursor bundle C1, fix A)", () => {
  it("CF-SHD-1 every answer src/server.ts's fetch hands on passes through the headers function", () => {
    expect(report(bareAnswers(ENTRY, readFileSync(ENTRY, "utf8")))).toBe("");
  });

  it("CF-SHD-2 planted: the base's fetch fails once for each of its three answers; a fourth bare answer and an expression-bodied callback fail too", () => {
    const base = bareAnswers(ENTRY, BASE_FETCH);
    expect(base.map(({ line }) => line).sort((x, y) => x - y)).toEqual([7, 10, 12]);
    expect(report(base)).toContain(
      `${ENTRY}:7 an answer of fetch does not pass through ${APPLIER} (src/server/security-headers.ts)`,
    );

    const scoped = `export default {
  async fetch(request: Request) {
    return runInRequestScope(scope, async () => {
      if (request.method === "HEAD") return new Response(null);
      return withSecurityHeaders(await answer(request), scope);
    });
  },
};`;
    expect(report(bareAnswers(ENTRY, scoped))).toBe(
      `${ENTRY}:4 an answer of fetch does not pass through ${APPLIER} (src/server/security-headers.ts)`,
    );

    const arrow = `export default {
  fetch: (request: Request) => runInRequestScope(scope, () => answer(request)),
};`;
    expect(report(bareAnswers(ENTRY, arrow))).toBe(
      `${ENTRY}:2 an answer of fetch does not pass through ${APPLIER} (src/server/security-headers.ts)`,
    );

    // a server with no fetch, or with two, is not a judged server
    expect(report(bareAnswers(ENTRY, "export default {};"))).toContain("has 0 fetch methods");
  });
});
