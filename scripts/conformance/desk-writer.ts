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
 * CF-DWR-3: the bar's two numbers stand in `desk_writer_bar`, and no other function holds them.
 * CF-DWR-4: the sources of the writer's calls are built by `writerSources` alone.
 * CF-DWR-5 (cursor-stage3-x5): the check's answer has its three keys and the writer hands over on
 * each `no`.
 * CF-DWR-6 (cursor-stage3-x6): the text recorded for a named whole Help answer is that source's
 * own words, never the model's.
 * CF-DWR-7 (cursor-stage3-x7): `desk_write_record` writes the letter to the person only past a
 * refusal that reads the draft's `own_words`.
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
const BAR_NUMBERS = ["100", "97"];
const BAR_SUBJECT = /\bdesk_(?:drafts|writer_levels)\b|\bdesk_writer_bar\b/;
/** A page's size, a text's length bound and a list's size are no reading of the bar. */
const BOUNDS =
  /\bLIMIT\s+\d+|\b(?:char|jsonb_array)_length\s*\([^()]*\)\s*(?:NOT\s+)?(?:BETWEEN\s+\d+\s+AND\s+\d+|[<>=]+\s*\d+)/gi;
const numberIn = (code: string, number: string) =>
  pattern`(?<![\\w.'])${number}(?![\\w'])`.test(code.replace(BOUNDS, " "));

/** A bar function without its two numbers, and any other function over the drafts holding one. */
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

export const RECORD_FUNCTION = "desk_write_record";
const OWN_WORDS = "NOT v_draft.own_words";
/** An `IF … THEN RETURN …; END IF;`: what stands after it is reached only past its condition. */
const REFUSAL = /\bIF\b((?:(?!\bIF\b)[^;])*?)\bTHEN\s+RETURN\b[^;]*;\s*END\s+IF\b/gi;

/** The terms of a condition joined by `OR` outside every parenthesis. */
function sqlAlternatives(condition: string): string[] {
  const terms = [""];
  let depth = 0;
  for (const part of condition.split(/(\(|\)|\bOR\b)/i)) {
    if (part === "(") depth += 1;
    if (part === ")") depth -= 1;
    if (depth === 0 && /^OR$/i.test(part)) terms.push("");
    else terms[terms.length - 1] += part;
  }
  return terms.map((term) => term.replace(/\s+/g, " ").trim());
}

/**
 * CF-DWR-7: the record's letter to the person without, before it and inside no other `IF`, a refusal
 * one of whose own `OR` terms is that the draft's words are not an approved answer's own.
 */
export function letterFindings(bodies: Bodies): string[] {
  const code = sqlCodeOf(bodies.get(RECORD_FUNCTION)?.body ?? "").replace(/'[^'\n]*'/g, "''");
  const letter = code.search(/\bcase_letter_write\s*\(/i);
  if (letter < 0) return [`${RECORD_FUNCTION}: no letter found`];
  const guarded = [...code.slice(0, letter).matchAll(REFUSAL)].some((refusal) => {
    const before = code.slice(0, refusal.index);
    const open = before.match(/(?<!\bEND\s+)\bIF\b/gi)?.length ?? 0;
    const closed = before.match(/\bEND\s+IF\b/gi)?.length ?? 0;
    return open === closed && sqlAlternatives(refusal[1] ?? "").includes(OWN_WORDS);
  });
  return guarded ? [] : [`${RECORD_FUNCTION}: the letter is written whatever own_words says`];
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

/** Each `text` of an end `{ outcome: "ready", text }` under `node`. */
function readyTexts(node: ts.Node): string[] {
  const texts: string[] = [];
  const walk = (at: ts.Node) => {
    if (ts.isObjectLiteralExpression(at)) {
      const value = (name: string) => {
        const property = at.properties.find((one) => one.name?.getText() === name);
        if (property === undefined) return null;
        return ts.isPropertyAssignment(property) ? property.initializer.getText() : name;
      };
      if (value("outcome") === '"ready"') texts.push(value("text") ?? "");
    }
    ts.forEachChild(at, walk);
  };
  walk(node);
  return texts;
}

/**
 * The writer's branch for a whole Help answer (`if (whole !== null)`, `whole` found by
 * `firstWhole`): it takes `ownWords` from that source, records them and no other text, and always
 * ends; no text is recorded before it. `writer` is the writer's file.
 */
export function wholeFindings(writer: string): string[] {
  const found: string[] = [];
  let branches = 0;
  let chosen = false;
  visitTs(
    WRITER_FILE,
    (node) => {
      if (
        ts.isVariableDeclaration(node) &&
        node.name.getText() === "whole" &&
        node.initializer !== undefined &&
        ts.isCallExpression(node.initializer) &&
        node.initializer.expression.getText() === "firstWhole"
      )
        chosen = true;
      if (!ts.isIfStatement(node) || node.expression.getText() !== "whole !== null") return;
      branches += 1;
      const body = node.thenStatement;
      const steps = ts.isBlock(body) ? [...body.statements] : [];
      const taken = steps.filter(
        (step) =>
          ts.isVariableStatement(step) &&
          (step.declarationList.flags & ts.NodeFlags.Const) !== 0 &&
          step.declarationList.declarations.some(
            (one) =>
              one.name.getText() === "{ ownWords }" && one.initializer?.getText() === "whole",
          ),
      );
      if (taken.length !== 1) found.push("ownWords: not taken from the whole answer");
      const texts = readyTexts(body);
      if (texts.length === 0) found.push("text: nothing recorded for the whole answer");
      for (const text of texts)
        if (text !== "ownWords") found.push(`text: ${text} is recorded for the whole answer`);
      const last = steps.at(-1);
      if (last === undefined || !ts.isReturnStatement(last))
        found.push("branch: falls through to the model's answer");
      if (ts.isBlock(node.parent))
        for (const before of node.parent.statements)
          if (before.pos < node.pos && readyTexts(before).length > 0)
            found.push("branch: an end is recorded before it");
    },
    writer,
  );
  if (branches !== 1) found.push(`branch: ${branches} for the whole answer`);
  if (!chosen) found.push("whole: not chosen by firstWhole");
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
