import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { flaggedPattern, pattern } from "../lib/pattern";
import { visitTs, walkFiles } from "./kit";

/**
 * CF-TW (DEC-556) — a test's copy of a count message is a form the catalogue gives. For every
 * key with English forms (`<key>.one` and `<key>.other`, each holding `{count}`), a string in a
 * test file holding the `.other` text filled with 1, or the `.one` text filled with a number
 * other than 1, is a finding: no reader is ever shown that text. A test's title (the first
 * argument of `describe`, `it`, `test` or a member of theirs) names a test and is not read.
 */

export type CountForm = { key: string; one: string; other: string };
export type Finding = { file: string; line: number; what: string };

const TITLED = new Set(["describe", "it", "test"]);
const NOT_ONE = /(?!1(?![\d.,]))\d+(?:[.,]\d+)*/;

/** The keys with both English forms, each holding `{count}`. */
export function countForms(catalog: Readonly<Record<string, string>>): CountForm[] {
  const forms: CountForm[] = [];
  for (const [name, one] of Object.entries(catalog)) {
    if (!name.endsWith(".one")) continue;
    const key = name.slice(0, -".one".length);
    const other = Object.prototype.hasOwnProperty.call(catalog, `${key}.other`)
      ? catalog[`${key}.other`]
      : undefined;
    if (other === undefined || !one.includes("{count}") || !other.includes("{count}")) continue;
    forms.push({ key, one, other });
  }
  return forms;
}

type Matcher = { key: string; form: "one" | "other"; probe: string; pattern: RegExp };

function matcher(key: string, form: "one" | "other", text: string, count: RegExp): Matcher {
  const parts = text.split(/(\{\w+\})/);
  const source = parts
    .map((part) => (part === "{count}" ? count : /^\{\w+\}$/.test(part) ? /.+?/ : pattern`${part}`))
    .reduce((joined, part) => pattern`${joined}${part}`, /(?:)/);
  const literals = parts.filter((part) => !/^\{\w+\}$/.test(part));
  const probe = literals.reduce((a, b) => (b.trim().length > a.trim().length ? b : a), "").trim();
  return {
    key,
    form,
    probe,
    pattern: flaggedPattern("u")`(?:^|[^\\p{L}\\p{N}.,\\-])${source}(?![\\p{L}\\p{N}])`,
  };
}

/** The wrong fillings of every form: `.other` with 1, `.one` with any other number. */
export function matchers(forms: CountForm[]): Matcher[] {
  return forms.flatMap(({ key, one, other }) => [
    matcher(key, "other", other, /1(?![\d.,]\d)/),
    matcher(key, "one", one, NOT_ONE),
  ]);
}

function isTitle(node: ts.Node): boolean {
  const call = node.parent;
  if (!call || !ts.isCallExpression(call) || call.arguments[0] !== node) return false;
  let callee: ts.Expression = call.expression;
  while (ts.isPropertyAccessExpression(callee) || ts.isCallExpression(callee))
    callee = ts.isCallExpression(callee) ? callee.expression : callee.expression;
  return ts.isIdentifier(callee) && TITLED.has(callee.text);
}

/** Every finding in one file's text. */
export function findInText(file: string, text: string, all: Matcher[]): Finding[] {
  const findings: Finding[] = [];
  visitTs(
    file,
    (node, source) => {
      let value: string | undefined;
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) value = node.text;
      else if (ts.isTemplateExpression(node))
        value = [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(
          "\u0000",
        );
      if (value === undefined || isTitle(node)) return;
      for (const m of all) {
        if (m.probe && !value.includes(m.probe)) continue;
        if (!m.pattern.test(value)) continue;
        const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
        findings.push({
          file,
          line: line + 1,
          what: `${m.key}.${m.form}: ${JSON.stringify(value)}`,
        });
      }
    },
    text,
  );
  return findings;
}

/** The test files: e2e/**\/*.ts, and *.test.ts(x) under src/ and scripts/. */
export function testFiles(root: string): string[] {
  return [
    ...walkFiles([join(root, "e2e")], { ext: ["ts"] }),
    ...walkFiles([join(root, "src"), join(root, "scripts")], { ext: ["ts", "tsx"] }).filter(
      (file) => /\.test\.tsx?$/.test(file),
    ),
  ];
}

/** The census over the tree; `skip` leaves out the census's own planted test. */
export function testWords(
  root: string,
  catalog: Readonly<Record<string, string>>,
  skip: string[] = [],
): Finding[] {
  const all = matchers(countForms(catalog));
  return testFiles(root)
    .map((file) => relative(root, file).split("\\").join("/"))
    .filter((file) => !skip.includes(file))
    .flatMap((file) => findInText(file, readFileSync(join(root, file), "utf8"), all));
}
