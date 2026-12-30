import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";
import { AI_TASKS } from "../../src/server/ai/tasks";
import { report, TREE_SCAN_MS, walkFiles } from "./kit";
import { doBlocksOf, lastDeclarationsOf, sqlCodeOf, type MigrationText } from "./migration-reader";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * cursor-stage2-scr (INC-1628) — A PROVIDER THAT REFUSES FOR PAYMENT PAUSES ITS FEATURES IN ONE
 * PLACE. No allowlist.
 *
 * - CF-AIP-1: every task of src/server/ai/tasks.ts calls, through its adapter, the provider the
 *   migrations' last state gives the task's feature (`ai_features.provider`: the column's default,
 *   then each later write outside a DO block). A Photoroom adapter on a feature of another
 *   provider, or the reverse, is named: its refusal would pause the wrong provider's features.
 * - CF-AIP-2: the newest declaration of `ai_feature_gate` reads `ai_providers`.
 * - CF-AIP-3: no file under e2e/ writes a real provider. A write is `.insert`, `.update`, `.upsert`
 *   or `.delete` on the provider tables, or a call that names one of the three staff doors. A spec
 *   writes a SCRATCH key only, made by the file's `scratchProvider()`.
 */

type Finding = { file: string; line: number; what: string };
type Task = { id: string; feature: string; provider: string };

const TASKS_FILE = "src/server/ai/tasks.ts";
const REAL = new Set(["google", "photoroom"]);
const WRITE_METHODS = new Set(["insert", "update", "upsert", "delete"]);
const WRITE_DOORS = new Set([
  "admin_set_ai_provider",
  "admin_record_ai_credit",
  "admin_ai_provider_resume",
]);
const FROM_TABLE = /\.from\(\s*["'](?:ai_providers|ai_provider_events)["']\s*\)/;
const KEY_NAMES = new Set(["provider", "p_provider"]);
const HELPER = "scratchProvider";
const SCRATCH_PREFIX = "e2e-";

const migrations = (): MigrationText[] =>
  walkFiles(["supabase/migrations"], { ext: ["sql"] }).map((file) => ({
    file,
    sql: readFileSync(file, "utf8"),
  }));

/** Each feature's provider as the migrations leave it, and every write this cannot read. */
export function providersOfFeatures(files: ReadonlyArray<MigrationText>): {
  fallback: string | null;
  of: Map<string, string>;
  unread: Finding[];
} {
  let fallback: string | null = null;
  const of = new Map<string, string>();
  const unread: Finding[] = [];
  for (const { file, sql } of files) {
    const code = sqlCodeOf(sql);
    const blocks = doBlocksOf(sql).map((b) => [b.offset, b.offset + b.text.length] as const);
    const statements = code.matchAll(
      /\b(?:ALTER\s+TABLE|UPDATE|INSERT\s+INTO)\s+(?:public\.)?ai_features\b[^;]*;/gi,
    );
    for (const hit of statements) {
      const text = hit[0];
      const at = hit.index;
      if (blocks.some(([from, to]) => at >= from && at < to)) continue;
      const refuse = () =>
        unread.push({
          file,
          line: code.slice(0, at).split("\n").length,
          what: "writes ai_features.provider in a form this census cannot read",
        });
      if (/^ALTER/i.test(text)) {
        const added = /ADD\s+COLUMN\s+provider\s+text[^,;]*?DEFAULT\s+'([^']+)'/i.exec(text);
        if (added?.[1] !== undefined) fallback = added[1];
      } else if (/^UPDATE/i.test(text)) {
        if (!/\bSET\b[^;]*?\bprovider\s*=/i.test(text)) continue;
        const to = /\bprovider\s*=\s*'([^']+)'/i.exec(text)?.[1];
        const one = /\bWHERE\s+feature\s*=\s*'([^']+)'\s*;/i.exec(text)?.[1];
        const many = /\bWHERE\s+feature\s+IN\s*\(([^)]*)\)\s*;/i.exec(text)?.[1];
        const features = one !== undefined ? [one] : (many?.match(/[a-z_]+/g) ?? []);
        if (to === undefined || features.length === 0) refuse();
        else for (const feature of features) of.set(feature, to);
      } else {
        const columns = /ai_features\s*\(([^)]*)\)/i.exec(text)?.[1];
        const names = columns?.split(",").map((c) => c.trim().toLowerCase()) ?? [];
        const index = names.indexOf("provider");
        if (columns !== undefined && index < 0) continue;
        const rows = [...text.matchAll(/\(\s*'([a-z_]+)'([^()]*)\)/g)];
        if (columns === undefined || rows.length === 0) refuse();
        for (const row of rows) {
          const cells = `'${row[1]}'${row[2] ?? ""}`.split(",").map((c) => c.trim());
          const value = /^'([^']+)'$/.exec(cells[index] ?? "")?.[1];
          if (value === undefined) refuse();
          else of.set(row[1] ?? "", value);
        }
      }
    }
  }
  return { fallback, of, unread };
}

/** The tasks whose adapter is another provider's than their feature's. */
export function adapterFindings(
  tasks: ReadonlyArray<Task>,
  files: ReadonlyArray<MigrationText>,
): Finding[] {
  const { fallback, of, unread } = providersOfFeatures(files);
  const wrong = tasks.flatMap((task) => {
    const provider = of.get(task.feature) ?? fallback;
    const photoroom = task.provider.startsWith("photoroom");
    if (provider !== null && photoroom === (provider === "photoroom")) return [];
    const what = `${task.id}: ${task.provider} on ${task.feature}, whose provider is ${provider}`;
    return [{ file: TASKS_FILE, line: 1, what }];
  });
  return [...unread, ...wrong];
}

/** A finding when the newest gate no longer reads the providers. */
export function gateFindings(files: ReadonlyArray<MigrationText>): Finding[] {
  const gate = lastDeclarationsOf(files).get("ai_feature_gate");
  if (gate !== undefined && /\bpublic\.ai_providers\b/.test(gate.body)) return [];
  return [
    {
      file: gate?.file ?? "supabase/migrations",
      line: gate?.line ?? 1,
      what: "the newest ai_feature_gate does not read ai_providers",
    },
  ];
}

/** The writes of a provider a file's text makes, and what is wrong with each. */
export function providerKeyFindings(file: string, text: string): Finding[] {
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
        // The whole chain the write ends: `.from(...).update(…).eq("provider", x)`.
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
        findings.push({ file, line: lineOf(node), what: `writes the real provider ${node.text}` });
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
          what: `writes "${node.initializer.text}", which is not a scratch provider`,
        });
      ts.forEachChild(node, inside);
    };
    inside(site);
  }
  if (sites.length > 0 && !text.includes(`function ${HELPER}(`))
    findings.push({
      file,
      line: lineOf(sites[0] ?? source),
      what: `writes a provider and declares no \`function ${HELPER}()\``,
    });
  return findings;
}

describe("a provider's payment state is one place (INC-1628)", () => {
  it(
    "CF-AIP-1 every task's adapter is its feature's provider; a planted Photoroom task fails",
    () => {
      const files = migrations();
      expect(report(adapterFindings(AI_TASKS, files))).toBe("");
      const state = providersOfFeatures(files);
      expect(state.fallback).toBe("google");
      expect(state.of.get("background_removal")).toBe("photoroom");

      const planted = { id: "planted", feature: "writing_helper", provider: "photoroom-segment" };
      expect(adapterFindings([planted], files).map((f) => f.what)).toEqual([
        "planted: photoroom-segment on writing_helper, whose provider is google",
      ]);
      const reverse = { id: "planted", feature: "background_removal", provider: "gemini-text" };
      expect(adapterFindings([reverse], files)).toHaveLength(1);
      // the last state counts: a later migration that moves a feature moves the verdict
      const moved = {
        file: "supabase/migrations/29990101000000_planted.sql",
        sql: "UPDATE public.ai_features SET provider = 'photoroom' WHERE feature = 'writing_helper';\n",
      };
      expect(adapterFindings([planted], [...files, moved])).toEqual([]);
      const unreadable = { ...moved, sql: "UPDATE public.ai_features SET provider = v_to;\n" };
      expect(adapterFindings([], [...files, unreadable])).toHaveLength(1);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-AIP-2 the newest gate reads ai_providers; a planted gate without the rule fails",
    () => {
      const files = migrations();
      expect(report(gateFindings(files))).toBe("");
      const planted = {
        file: "supabase/migrations/29990101000000_planted.sql",
        sql: [
          "CREATE OR REPLACE FUNCTION public.ai_feature_gate(p_feature text)",
          "RETURNS jsonb LANGUAGE sql AS $$",
          "  -- public.ai_providers is only named in a comment",
          "  SELECT jsonb_build_object('on', enabled) FROM public.ai_features WHERE feature = p_feature",
          "$$;",
        ].join("\n"),
      };
      expect(gateFindings([...files, planted]).map((f) => f.what)).toEqual([
        "the newest ai_feature_gate does not read ai_providers",
      ]);
    },
    TREE_SCAN_MS,
  );

  it("CF-AIP-3 no file under e2e/ writes a real provider; a planted spec that updates google fails", () => {
    const findings = walkFiles(["e2e"], { ext: ["ts"] }).flatMap((file) =>
      providerKeyFindings(file, readFileSync(file, "utf8")),
    );
    expect(report(findings)).toBe("");

    const helper = "function scratchProvider(): string { return `e2e-p-${Date.now()}`; }\n";
    const update = `${helper}await admin.from("ai_providers").update({ state: "stopped" }).eq("provider", "google");\n`;
    expect(providerKeyFindings("planted.spec.ts", update).map((f) => [f.line, f.what])).toEqual([
      [2, "writes the real provider google"],
    ]);
    const door = `${helper}await pageDoor(page, "admin_ai_provider_resume", { p_provider: "photoroom" });\n`;
    expect(providerKeyFindings("planted.spec.ts", door).map((f) => f.what)).toEqual([
      "writes the real provider photoroom",
    ]);
    const bare = `${helper}await admin.from("ai_providers").insert({ provider: "made-up" });\n`;
    expect(providerKeyFindings("planted.spec.ts", bare).map((f) => f.what)).toEqual([
      'writes "made-up", which is not a scratch provider',
    ]);
    const unhelped = 'await admin.from("ai_provider_events").delete().eq("provider", key);\n';
    expect(providerKeyFindings("planted.spec.ts", unhelped).map((f) => f.what)).toEqual([
      "writes a provider and declares no `function scratchProvider()`",
    ]);
    const scratch = `${helper}const key = scratchProvider();\nawait admin.from("ai_providers").insert({ provider: key });\nawait admin.from("ai_providers").select("state").eq("provider", "google");\n`;
    expect(providerKeyFindings("planted.spec.ts", scratch)).toEqual([]);
  });
});
