import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Stage 2 B3, Part A — WORK AFTER A REQUEST'S ANSWER, one mechanism (`afterAnswer`,
 * src/server/after-answer.ts). The platform's own way to keep a request alive past its answer is the
 * execution context's `waitUntil`; it is read in one place (src/server.ts, into the request's scope,
 * through `afterHookOf` of src/server/request-scope.ts) and used in one place (`afterAnswer`, through
 * `currentAfterHook`). A second reader is a second way to run work after an answer.
 *
 * CF-AFT-1 no file but those three names the hook (`waitUntil`, `afterHookOf`, `currentAfterHook`).
 * CF-AFT-2 `afterAnswer` is called only from a route of src/routes/api/ (the one that has answered),
 * and its argument is a function (work not yet begun), never a promise already started.
 * CF-AFT-3 planted: each form of bypass fails by its line, and the real files pass.
 */

const SCOPE = "src/server/request-scope.ts";
const ENTRY = "src/server.ts";
const MECHANISM = "src/server/after-answer.ts";
/** The files that may name the hook, each the names it may use. */
const HOOK_NAMES: Record<string, readonly string[]> = {
  [ENTRY]: ["afterHookOf"],
  [SCOPE]: ["waitUntil", "afterHookOf", "currentAfterHook"],
  [MECHANISM]: ["currentAfterHook"],
};
const HOOK_WORDS = ["waitUntil", "afterHookOf", "currentAfterHook"];
const CALLERS = "src/routes/api/";

type Finding = { file: string; line: number; what: string };

function filesOf(root: string): string[] {
  const files = walkFiles([join(root, "src")], { ext: ["ts", "tsx"], skipTests: true });
  return files.map((path) => relative(root, path).split("\\").join("/"));
}

/** The uses of the platform's hook by name in one text. */
export function hookUses(file: string, text: string): Finding[] {
  const findings: Finding[] = [];
  const allowed = HOOK_NAMES[file] ?? [];
  visitTs(
    file,
    (node, source) => {
      let name: string | null = null;
      if (ts.isIdentifier(node) && HOOK_WORDS.includes(node.text)) name = node.text;
      else if (ts.isStringLiteral(node) && HOOK_WORDS.includes(node.text)) name = node.text;
      if (name === null || allowed.includes(name)) return;
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      findings.push({
        file,
        line,
        what: `reads the platform's after-answer hook (${name}) outside the one mechanism (src/server/after-answer.ts)`,
      });
    },
    text,
  );
  return findings;
}

/** The calls of `afterAnswer` in one text that stand outside a route or hand it a started promise. */
export function callUses(file: string, text: string): Finding[] {
  const findings: Finding[] = [];
  if (file === MECHANISM) return findings;
  visitTs(
    file,
    (node, source) => {
      if (!ts.isCallExpression(node)) return;
      if (!ts.isIdentifier(node.expression) || node.expression.text !== "afterAnswer") return;
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (!file.startsWith(CALLERS)) {
        findings.push({ file, line, what: "calls afterAnswer outside a route of src/routes/api/" });
        return;
      }
      const work = node.arguments[0];
      if (work === undefined || !(ts.isArrowFunction(work) || ts.isFunctionExpression(work)))
        findings.push({ file, line, what: "hands afterAnswer work already begun, not a function" });
    },
    text,
  );
  return findings;
}

export function afterAnswerFindings(root: string): Finding[] {
  const findings: Finding[] = [];
  for (const file of filesOf(root)) {
    const text = readFileSync(join(root, file), "utf8");
    findings.push(...hookUses(file, text), ...callUses(file, text));
  }
  return findings;
}

describe("work after a request's answer, one mechanism (Stage 2 B3, Part A)", () => {
  it(
    "CF-AFT-1 only the server entry, the request scope and afterAnswer name the platform's hook",
    () => {
      const hook: Finding[] = [];
      const root = process.cwd();
      for (const file of filesOf(root))
        hook.push(...hookUses(file, readFileSync(join(root, file), "utf8")));
      expect(report(hook)).toBe("");
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-AFT-2 afterAnswer is called only from a route of src/routes/api/, with work as a function",
    () => {
      const calls: Finding[] = [];
      const root = process.cwd();
      for (const file of filesOf(root))
        calls.push(...callUses(file, readFileSync(join(root, file), "utf8")));
      expect(report(calls)).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-AFT-3 planted: a second reader of the hook, a call from a job and a started promise each fail by their line; the real tree passes", () => {
    const root = mkdtempSync(join(tmpdir(), "cf-aft-"));
    try {
      mkdirSync(join(root, "src/server/jobs"), { recursive: true });
      mkdirSync(join(root, "src/routes/api"), { recursive: true });
      writeFileSync(join(root, ENTRY), "const hook = afterHookOf(ctx);\n");
      writeFileSync(join(root, SCOPE), "export const a = (c) => c.waitUntil;\n");
      writeFileSync(
        join(root, MECHANISM),
        "const hook = currentAfterHook();\nexport function afterAnswer(work) { void work; }\n",
      );
      writeFileSync(
        join(root, "src/routes/api/x.ts"),
        "afterAnswer(async () => {\n  await start();\n});\n",
      );
      expect(report(afterAnswerFindings(root))).toBe("");

      // a second reader of the platform's hook
      writeFileSync(
        join(root, "src/server/jobs/y.ts"),
        "export const w = (ctx) => ctx.waitUntil(1);\n",
      );
      expect(report(afterAnswerFindings(root))).toBe(
        "src/server/jobs/y.ts:1 reads the platform's after-answer hook (waitUntil) outside the one mechanism (src/server/after-answer.ts)",
      );
      writeFileSync(
        join(root, "src/server/jobs/y.ts"),
        "const w = (ctx) => ctx['waitUntil'](1);\n",
      );
      expect(report(afterAnswerFindings(root))).toContain(
        "src/server/jobs/y.ts:1 reads the platform's",
      );
      // the entry may not name what only the scope and the mechanism name
      writeFileSync(join(root, ENTRY), "const hook = currentAfterHook();\n");
      expect(report(afterAnswerFindings(root))).toContain("src/server.ts:1 reads the platform's");
      writeFileSync(join(root, ENTRY), "const hook = afterHookOf(ctx);\n");

      // a call from a job, and a promise already started
      writeFileSync(join(root, "src/server/jobs/y.ts"), "afterAnswer(async () => 1);\n");
      expect(report(afterAnswerFindings(root))).toBe(
        "src/server/jobs/y.ts:1 calls afterAnswer outside a route of src/routes/api/",
      );
      rmSync(join(root, "src/server/jobs/y.ts"));
      writeFileSync(join(root, "src/routes/api/x.ts"), "\nafterAnswer(start());\n");
      expect(report(afterAnswerFindings(root))).toBe(
        "src/routes/api/x.ts:2 hands afterAnswer work already begun, not a function",
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
