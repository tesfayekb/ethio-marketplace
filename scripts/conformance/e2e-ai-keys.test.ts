import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { AI_FEATURES } from "../../src/server/ai/meter";
import { TREE_SCAN_MS, readAllowlist, report, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * Cursor bundle C4, E1 (INC-1369) — A SPEC WRITES NO REAL `ai_features` KEY.
 * The fifteen feature keys (`AI_FEATURES`, src/server/ai/meter.ts) are the switches of ethio-staging,
 * which every lane shares: a spec that seeds, changes or removes one — a switch left off by a test
 * that timed out — turns an unrelated lane's AI call off. A test writes a SCRATCH key only, made by
 * the file's `scratchFeature()` (e2e-sv-<time>-<random>), removed in an `afterEach` (J3).
 *
 * - CF-E2E-AI-1: no file under e2e/ writes a real key. A write is a call of `.insert`, `.update`,
 *   `.upsert` or `.delete` on `.from("ai_features")`, or any call that names the door
 *   `admin_set_ai_feature` or `ai_record_spend` (the doors that change a switch or the meter), taken
 *   with the whole chain it ends (`.delete().eq("feature", …)`). Inside a write, a string literal
 *   that is a real key is a finding; so is a `feature` / `p_feature` value that is a string literal
 *   not beginning `e2e-`; a file with a write names its helper (`function scratchFeature`) or fails.
 *   A recorded exception is a line in e2e-ai-keys-allowlist.txt: `<file>#<key>` | reason | until.
 * - CF-E2E-AI-2: the self-test — a planted spec that writes `writing_helper` through the door, one
 *   that deletes `photo_screen` by `.eq("feature", …)`, one that seeds a bare literal key and one
 *   whose write has no helper each fail by line; a scratch-keyed write passes.
 */

type Finding = { file: string; line: number; what: string };

const ALLOWLIST = "scripts/conformance/e2e-ai-keys-allowlist.txt";
const REAL: ReadonlySet<string> = new Set(AI_FEATURES);
const WRITE_METHODS = new Set(["insert", "update", "upsert", "delete"]);
const WRITE_DOORS = new Set(["admin_set_ai_feature", "ai_record_spend"]);
const FROM_TABLE = /\.from\(\s*["']ai_features["']\s*\)/;
const HELPER = "scratchFeature";
const SCRATCH_PREFIX = "e2e-";
const KEY_NAMES = new Set(["feature", "p_feature"]);

/** The writes of `ai_features` a file's text makes, and what is wrong with each. */
export function aiKeyFindings(file: string, text: string): Finding[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const findings: Finding[] = [];
  const lineOf = (node: ts.Node) =>
    source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const sites: ts.Node[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const door = node.arguments.some(
        (arg) => ts.isStringLiteralLike(arg) && WRITE_DOORS.has(arg.text),
      );
      const table =
        ts.isPropertyAccessExpression(callee) &&
        WRITE_METHODS.has(callee.name.text) &&
        FROM_TABLE.test(callee.expression.getText(source));
      if (door || table) {
        // The whole chain the write ends: `.from(...).delete().eq("feature", x)`.
        let top: ts.Node = node;
        while (
          ts.isPropertyAccessExpression(top.parent) &&
          ts.isCallExpression(top.parent.parent) &&
          top.parent.parent.expression === top.parent
        )
          top = top.parent.parent;
        sites.push(top);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  for (const site of sites) {
    const inside = (node: ts.Node) => {
      if (ts.isStringLiteralLike(node) && REAL.has(node.text))
        findings.push({
          file,
          line: lineOf(node),
          what: `writes the real ai_features key ${node.text}`,
        });
      if (
        ts.isPropertyAssignment(node) &&
        KEY_NAMES.has(node.name.getText(source)) &&
        ts.isStringLiteralLike(node.initializer) &&
        !REAL.has(node.initializer.text) &&
        !node.initializer.text.startsWith(SCRATCH_PREFIX)
      )
        findings.push({
          file,
          line: lineOf(node),
          what: `writes the key "${node.initializer.text}", which is not a scratch key (${SCRATCH_PREFIX}…)`,
        });
      ts.forEachChild(node, inside);
    };
    inside(site);
  }
  if (sites.length > 0 && !text.includes(`function ${HELPER}(`))
    findings.push({
      file,
      line: lineOf(sites[0] ?? source),
      what: `writes ai_features and declares no \`function ${HELPER}()\` for its keys`,
    });
  return findings;
}

const PLANTED_HELPER = "function scratchFeature(): string { return `e2e-sv-${Date.now()}`; }\n";

describe("a spec writes no real ai_features key (INC-1369)", () => {
  it("CF-E2E-AI-1 no file under e2e/ seeds, changes or removes one of the fifteen switches", () => {
    const files = walkFiles(["e2e"], { ext: ["ts"] });
    const findings = files.flatMap((file) => aiKeyFindings(file, readFileSync(file, "utf8")));
    const writers = files.filter((file) =>
      /\.from\(\s*["']ai_features["']\s*\)\s*\.(?:insert|update|upsert|delete)|admin_set_ai_feature|ai_record_spend/.test(
        readFileSync(file, "utf8"),
      ),
    );
    console.log(
      `[e2e-ai-keys] files: ${files.length}, writers: ${writers.join(", ")}, helper: ${HELPER}`,
    );
    const allowances = readAllowlist(
      ALLOWLIST,
      findings.map((f) => `${f.file}#${f.what}`),
    );
    expect(report(findings.filter((f) => !allowances.has(`${f.file}#${f.what}`)))).toBe("");
    expect(REAL.size).toBe(15);
  });

  it("CF-E2E-AI-2 planted: a real key through the door, through .eq, a bare literal and no helper fail; a scratch key passes", () => {
    const door = `${PLANTED_HELPER}await pageDoor(page, "admin_set_ai_feature", {\n  p_feature: "writing_helper",\n});\n`;
    expect(aiKeyFindings("planted.spec.ts", door).map((f) => [f.line, f.what])).toEqual([
      [3, "writes the real ai_features key writing_helper"],
    ]);
    const eq = `${PLANTED_HELPER}await admin.from("ai_features").delete().eq("feature", "photo_screen");\n`;
    expect(aiKeyFindings("planted.spec.ts", eq).map((f) => f.what)).toEqual([
      "writes the real ai_features key photo_screen",
    ]);
    const bare = `${PLANTED_HELPER}await admin.from("ai_features").insert({ feature: "made-up", unit: "call" });\n`;
    expect(aiKeyFindings("planted.spec.ts", bare).map((f) => f.what)).toEqual([
      'writes the key "made-up", which is not a scratch key (e2e-…)',
    ]);
    const unhelped = 'await admin.from("ai_features").insert({ feature: key });\n';
    expect(aiKeyFindings("planted.spec.ts", unhelped).map((f) => f.what)).toEqual([
      "writes ai_features and declares no `function scratchFeature()` for its keys",
    ]);
    const scratch = `${PLANTED_HELPER}const key = scratchFeature();\nawait admin.from("ai_features").insert({ feature: key });\nawait pageDoor(page, "admin_set_ai_feature", { p_feature: key });\nawait admin.from("ai_features").delete().eq("feature", key);\n// a read of a real key is not a write\nawait admin.from("ai_features").select("*").eq("feature", "writing_helper");\n`;
    expect(aiKeyFindings("planted.spec.ts", scratch)).toEqual([]);
  });
});
