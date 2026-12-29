import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

import {
  GUIDE_KEY,
  GUIDE_PAGES_ALLOWED,
  GUIDE_PAGES_REFUSED,
  guideSources,
} from "../../src/server/desk/writer-sources";
import { parseManifest } from "../doors/manifest";
import { pattern } from "../lib/pattern";
import { visitTs, walkFiles } from "./kit";
import { lastDeclarations, sqlCodeOf } from "./migration-reader";

/**
 * Cursor stage 3 x4 (contract 10) — THE DESK WRITER'S GUARDS.
 * CF-DWR-1: the two page lists cover every page of the Guide, and no refused page reaches a source.
 * CF-DWR-2: no function a member or a visitor may execute reads the drafts, notes or proposals.
 * CF-DWR-3: the bar's three numbers stand in `desk_writer_bar`, and no other function holds them.
 * CF-DWR-4: the sources of the writer's calls are built by `writerSources` alone.
 * CF-DWR-5 (cursor-stage3-x5): the check's answer has its three keys and the writer hands over on
 * each `no`.
 */

/** The pages no list may allow, whatever else changes. */
const NEVER = ["admin", "impersonation"];

export function guideFindings(
  catalogue: Readonly<Record<string, string>>,
  allowed: readonly string[] = GUIDE_PAGES_ALLOWED,
  refused: readonly string[] = GUIDE_PAGES_REFUSED,
): string[] {
  const found = new Set<string>();
  for (const page of NEVER) if (allowed.includes(page)) found.add(`${page}: allowed`);
  for (const key of Object.keys(catalogue)) {
    const page = GUIDE_KEY.exec(key)?.[1];
    if (page !== undefined && !allowed.includes(page) && !refused.includes(page))
      found.add(`${page}: on neither list`);
  }
  for (const source of guideSources(catalogue, catalogue)) {
    const page = source.key.split(".")[0] ?? "";
    if (refused.includes(page) || NEVER.includes(page)) found.add(`${page}: reaches the sources`);
  }
  return [...found];
}

export const DESK_TABLES = /\bdesk_(?:drafts|notes|proposals)\b/;
const STAFF = ["staff", "staff-reader"];
const CALLED = /\bpublic\.([a-z_][a-z0-9_]*)\s*\(/g;

type Door = { name: string; class: string; roles: readonly string[] };
type Bodies = ReadonlyMap<string, { body: string }>;

export function doorsOf(root: string): Door[] {
  const manifest = parseManifest(readFileSync(join(root, "scripts/doors/manifest.txt"), "utf8"));
  return [...manifest.lines].map(([key, line]) => ({
    name: key.slice(0, key.indexOf("(")),
    class: line.class,
    roles: line.roles,
  }));
}

/** Each member's or visitor's door that reads a desk table, itself or through what it calls. */
export function memberReaders(doors: readonly Door[], bodies: Bodies): string[] {
  const found: string[] = [];
  for (const door of doors) {
    if (STAFF.includes(door.class) || door.roles.length === 0) continue;
    const seen = new Set<string>();
    const queue: string[][] = [[door.name]];
    while (queue.length > 0) {
      const chain = queue.shift() ?? [];
      const name = chain.at(-1) ?? "";
      if (seen.has(name)) continue;
      seen.add(name);
      const code = sqlCodeOf(bodies.get(name)?.body ?? "");
      if (DESK_TABLES.test(code)) {
        found.push(chain.join(" > "));
        break;
      }
      for (const call of code.matchAll(CALLED)) queue.push([...chain, call[1] ?? ""]);
    }
  }
  return found;
}

export const BAR_FUNCTION = "desk_writer_bar";
const BAR_NUMBERS = ["200", "97", "14"];
const BAR_SUBJECT = /\bdesk_(?:drafts|writer_levels)\b|\bdesk_writer_bar\b/;
/** A page's size and a text's length bound are no reading of the bar. */
const BOUNDS =
  /\bLIMIT\s+\d+|\bchar_length\s*\([^()]*\)\s*(?:NOT\s+)?(?:BETWEEN\s+\d+\s+AND\s+\d+|[<>=]+\s*\d+)/gi;
const numberIn = (code: string, number: string) =>
  pattern`(?<![\\w.'])${number}(?![\\w'])`.test(code.replace(BOUNDS, " "));

/** A bar function without its three numbers, and any other function over the drafts holding one. */
export function barFindings(bodies: Bodies): string[] {
  const found: string[] = [];
  const bar = sqlCodeOf(bodies.get(BAR_FUNCTION)?.body ?? "");
  for (const number of BAR_NUMBERS)
    if (!numberIn(bar, number)) found.push(`${BAR_FUNCTION}: no ${number}`);
  for (const [name, { body }] of bodies) {
    if (name === BAR_FUNCTION) continue;
    const code = sqlCodeOf(body);
    if (!BAR_SUBJECT.test(code)) continue;
    for (const number of BAR_NUMBERS)
      if (numberIn(code, number)) found.push(`${name}: holds ${number}`);
  }
  return found;
}

export const WRITER_FILE = "src/server/desk/writer.ts";
const WRITER_TASKS = ["desk_write", "desk_write_check"];

/**
 * A call of a writer's task outside the writer's file, or a `desk_write` call whose sources do not
 * come from a name declared as `await writerSources(…)`. `files` maps a path to its text.
 */
export function sourceFindings(files: ReadonlyMap<string, string>): string[] {
  const found: string[] = [];
  for (const [file, text] of files) {
    const built = new Set<string>();
    const calls: { task: string; sources: string | null }[] = [];
    visitTs(
      file,
      (node) => {
        if (
          ts.isVariableDeclaration(node) &&
          node.initializer !== undefined &&
          ts.isAwaitExpression(node.initializer) &&
          ts.isCallExpression(node.initializer.expression) &&
          node.initializer.expression.expression.getText() === "writerSources"
        )
          built.add(node.name.getText());
        if (!ts.isCallExpression(node) || node.expression.getText() !== "aiCall") return;
        const [task, material] = node.arguments;
        if (task === undefined || !ts.isStringLiteral(task)) return;
        if (!WRITER_TASKS.includes(task.text)) return;
        const sources =
          material !== undefined && ts.isObjectLiteralExpression(material)
            ? material.properties.find((property) => property.name?.getText() === "sources")
            : undefined;
        calls.push({
          task: task.text,
          sources:
            sources !== undefined && ts.isPropertyAssignment(sources)
              ? (/^[A-Za-z_]+/.exec(sources.initializer.getText())?.[0] ?? null)
              : null,
        });
      },
      text,
    );
    for (const call of calls) {
      if (file !== WRITER_FILE) found.push(`${file}: calls ${call.task}`);
      else if (call.task === "desk_write" && !built.has(call.sources ?? ""))
        found.push(`${file}: desk_write's sources are not writerSources'`);
    }
  }
  return found;
}

/** Each key of the check's answer, with the one word that lets an answer through. */
export const CHECK_PASSES: Readonly<Record<string, string>> = {
  supported: "yes",
  responds: "yes",
  harm: "no",
};

/** The terms of a condition joined by `||` alone: any one of them is enough to hand over. */
function alternatives(condition: ts.Expression): string[] {
  return ts.isBinaryExpression(condition) &&
    condition.operatorToken.kind === ts.SyntaxKind.BarBarToken
    ? [...alternatives(condition.left), ...alternatives(condition.right)]
    : [condition.getText()];
}

/**
 * A check's shape without its three keys, and each key whose other word the writer does not hand
 * over on by itself. `writer` is the writer's file.
 */
export function checkFindings(keys: readonly string[], writer: string): string[] {
  const wanted = Object.keys(CHECK_PASSES);
  const found = wanted.filter((key) => !keys.includes(key)).map((key) => `${key}: not answered`);
  found.push(...keys.filter((key) => !wanted.includes(key)).map((key) => `${key}: not judged`));
  const handed = new Set<string>();
  visitTs(
    WRITER_FILE,
    (node) => {
      if (ts.isIfStatement(node) && node.thenStatement.getText().includes('outcome: "handed"'))
        for (const term of alternatives(node.expression)) handed.add(term);
    },
    writer,
  );
  for (const [key, passes] of Object.entries(CHECK_PASSES))
    if (!handed.has(`checked.value.${key} !== "${passes}"`))
      found.push(`${key}: the writer does not hand over`);
  return found;
}

export function sourceFiles(root: string): Map<string, string> {
  const files = walkFiles([join(root, "src")], { ext: ["ts", "tsx"], skipTests: true });
  return new Map(
    files.map((file) => [file.slice(root.length + 1), readFileSync(file, "utf8")] as const),
  );
}

export function bodiesOf(root: string): Bodies {
  return lastDeclarations(root);
}
