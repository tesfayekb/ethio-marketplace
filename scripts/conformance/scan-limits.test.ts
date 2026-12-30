import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";
import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * CF-SCAN-1 — A TEST THAT READS THE WHOLE TREE RUNS UNDER THE SCAN'S OWN LIMIT (INC-1394's class; the
 * run of 28 December 2026 in which AAN-1 and CF-MOCK-1 met vitest's five seconds on a slow runner). The
 * tree grows with every lane, so a scan under the default limit fails one day with no fault in it. Read:
 * every test file that names the kit's walker, a test whose body calls it, or calls a function of its
 * own file that does. It passes with a limit in its own call, or `vi.setConfig({ testTimeout: … })` in
 * its file. It MISSES a walk through a function another file exports.
 */
type Finding = { file: string; line: number; what: string };

const SET = /\bvi\.setConfig\(\{ testTimeout\b/;

export function unlimitedScans(files: string[], root = process.cwd()): Finding[] {
  const findings: Finding[] = [];
  for (const path of files) {
    const text = readFileSync(path, "utf8");
    if (!text.includes("walkFiles(") || SET.test(text)) continue;
    const bodies = new Map<string, string>();
    const calls: { call: ts.CallExpression; line: number }[] = [];
    visitTs(path, (node, source) => {
      if (ts.isFunctionDeclaration(node) && node.name !== undefined)
        bodies.set(node.name.text, node.getText());
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer !== undefined &&
        (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
      )
        bodies.set(node.name.text, node.getText());
      if (ts.isCallExpression(node) && /^(?:it|test)\b/.test(node.expression.getText()))
        calls.push({
          call: node,
          line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
        });
    });
    const walkers = new Set(["walkFiles"]);
    const walks = (body: string) => [...walkers].some((name) => body.includes(`${name}(`));
    for (let size = 0; size !== walkers.size; ) {
      size = walkers.size;
      for (const [name, body] of bodies) if (walks(body)) walkers.add(name);
    }
    for (const { call, line } of calls) {
      const body = call.arguments.find(
        (argument) => ts.isArrowFunction(argument) || ts.isFunctionExpression(argument),
      );
      if (call.arguments.length > 2 || body === undefined || !walks(body.getText())) continue;
      findings.push({
        file: relative(root, path).split("\\").join("/"),
        line,
        what: "a scan of the tree under vitest's default limit",
      });
    }
  }
  return findings;
}

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe("a scan of the tree runs under its own limit", () => {
  it("CF-SCAN-1 no test that walks the tree runs under vitest's default limit", () => {
    const files = walkFiles(["src", "scripts"], { ext: ["ts", "tsx"] }).filter((file) =>
      /\.test\.tsx?$/.test(file),
    );
    expect(files.length).toBeGreaterThan(1000);
    expect(report(unlimitedScans(files))).toBe("");
  });

  it("CF-SCAN-2 planted: a walk in the body and one through the file's own function are named; a limit in the call or in the file is enough", () => {
    const root = mkdtempSync(join(tmpdir(), "scan-limits-"));
    roots.push(root);
    const plant = (name: string, text: string) => {
      writeFileSync(join(root, name), text);
      return join(root, name);
    };
    const body = 'it("a", () => { walkFiles(["src"]); });\n';
    expect(
      unlimitedScans(
        [
          plant("direct.test.ts", body),
          plant(
            "through.test.ts",
            'const all = () => walkFiles(["src"]);\nit("a", () => { all(); });\n',
          ),
          plant("own.test.ts", 'it("a", () => { walkFiles(["src"]); }, 30_000);\n'),
          plant("set.test.ts", `vi.setConfig({ testTimeout: 30_000 });\n${body}`),
          plant("none.test.ts", 'const x = "walkFiles(";\nit("a", () => { x.trim(); });\n'),
        ],
        root,
      ).map((hit) => `${hit.file}:${hit.line}`),
    ).toEqual(["direct.test.ts:1", "through.test.ts:2"]);
  });
});
