import { readFileSync } from "node:fs";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-1612 — AWL-1, THE STAFF LOOPS' CENSUS. A staff action over a list that goes on past a
 * failure runs through `runLimited` (src/lib/run-limited.ts), never one awaited call at a time in
 * a loop of its own.
 *
 * It reads every `.ts`/`.tsx` under src/features/admin and each staff folder beside it whose name
 * starts with `admin-` (tests aside). A hit is a `for…of` loop, or a `.forEach` callback, whose
 * body holds a `try` that awaits a call and whose `catch` has no `break`, no `return` and no
 * `throw` (outside a function nested in it): a loop that goes on past a failure, one call at a
 * time. A loop that stops on an answer (a `break`, `return` or `throw` in its catch, or no `try`
 * at all) is outside it. Counted loops (`for (;;)`, `for (let i …)`) are not loops over a list.
 *
 * It MISSES: a loop whose awaited call is inside a helper the loop calls without `try`; a
 * `while` loop over a queue; `.map` with `await` in sequence via `reduce`. No allowance lines.
 */

function insideNestedFunction(node: ts.Node, stop: ts.Node): boolean {
  for (let at = node.parent; at !== undefined && at !== stop; at = at.parent) {
    if (ts.isFunctionLike(at)) return true;
  }
  return false;
}

function goesOnPastFailure(body: ts.Node): boolean {
  let found = false;
  const walk = (node: ts.Node) => {
    if (found) return;
    if (
      ts.isTryStatement(node) &&
      node.catchClause !== undefined &&
      !insideNestedFunction(node, body)
    ) {
      let awaits = false;
      const findAwait = (inner: ts.Node) => {
        if (ts.isAwaitExpression(inner) && !insideNestedFunction(inner, node.tryBlock))
          awaits = true;
        else ts.forEachChild(inner, findAwait);
      };
      findAwait(node.tryBlock);
      let stops = false;
      const catchBlock = node.catchClause.block;
      const findStop = (inner: ts.Node) => {
        if (
          (ts.isBreakStatement(inner) ||
            ts.isReturnStatement(inner) ||
            ts.isThrowStatement(inner)) &&
          !insideNestedFunction(inner, catchBlock)
        )
          stops = true;
        else ts.forEachChild(inner, findStop);
      };
      findStop(catchBlock);
      if (awaits && !stops) found = true;
    }
    ts.forEachChild(node, walk);
  };
  walk(body);
  return found;
}

export function oneAtATimeLoops(file: string, text?: string): number[] {
  const lines: number[] = [];
  visitTs(
    file,
    (node, source) => {
      let body: ts.Node | undefined;
      if (ts.isForOfStatement(node)) body = node.statement;
      else if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === "forEach"
      ) {
        const callback = node.arguments[0];
        if (
          callback !== undefined &&
          (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback))
        )
          body = callback.body;
      }
      if (body !== undefined && goesOnPastFailure(body))
        lines.push(source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1);
    },
    text,
  );
  return lines;
}

describe("AWL-1 a staff action over a list does not wait on one call at a time", () => {
  it(
    "AWL-1 no staff loop awaits one call per item past a failure outside runLimited",
    () => {
      const files = walkFiles(["src/features"], { ext: ["ts", "tsx"], skipTests: true }).filter(
        (path) => /src\/features\/admin(?:-[^/]+)?\//.test(path),
      );
      expect(files.some((path) => path.endsWith("admin/translations/use-translations.ts"))).toBe(
        true,
      );
      expect(files.some((path) => path.endsWith("admin-categories/categories-page.tsx"))).toBe(
        true,
      );
      const hits = files.flatMap((file) => oneAtATimeLoops(file).map((line) => `${file}:${line}`));
      expect(hits).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("AWL-2 a planted loop that goes on past a failure is a hit; its twin with a break is not", () => {
    const loop = (stop: string) => `
      async function run(ids: string[]) {
        for (const id of ids) {
          try {
            await send(id);
          } catch (error) {
            failed.push(id);${stop}
          }
        }
      }`;
    expect(oneAtATimeLoops("planted.ts", loop(""))).toEqual([3]);
    expect(oneAtATimeLoops("planted.ts", loop(" break;"))).toEqual([]);
    expect(oneAtATimeLoops("planted.ts", loop(" throw error;"))).toEqual([]);
    expect(
      oneAtATimeLoops(
        "planted.ts",
        "ids.forEach(async (id) => { try { await send(id); } catch { failed.push(id); } });",
      ),
    ).toEqual([1]);
    expect(
      oneAtATimeLoops(
        "planted.ts",
        "await runLimited(ids, 6, async (id) => { try { await send(id); } catch { failed.push(id); } });",
      ),
    ).toEqual([]);
    expect(oneAtATimeLoops("planted.ts", "for (const id of ids) { await send(id); }")).toEqual([]);
  });
});
