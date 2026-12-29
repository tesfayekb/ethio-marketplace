import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

import { readAllowlist, TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";
import { am } from "./locales/am";
import { en } from "./locales/en";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * L11a — MESSAGES WITH VALUES. A screen fills a message through `tv` (src/i18n/provider.tsx),
 * which fills through the one filler, `fill` (src/lib/fill.ts). This census refuses:
 * (a) a `.replace(` / `.replaceAll(` / `.split(` whose first argument is a string literal or a
 *     regular expression holding a `{name}` placeholder, outside src/lib/fill.ts and the body of
 *     `fillRefusal` (src/lib/refusal.ts);
 * (b) a `fill(` whose first argument is a `t(` call (a screen calls `tv`);
 * (c) a file with a hand-fill that has no line in message-values-allowlist.txt (stale and expired
 *     lines fail);
 * (d) a plural written in brackets in an English or Amharic message;
 * (e) a `.one` without its `.other`, an English form key Amharic lacks, or two forms of a key whose
 *     placeholders differ.
 * (g) a form of a count message that does not name `{count}`, or a plain key left beside its forms
 *     (MVC-11, L11c).
 * (h) a refusal's words that say when (a key ending in `When`) written as "until {when}": its
 *     value is a time from now ("in 1 hour"), so the words say "again {when}" (MVC-13, INC-1752).
 */

const ALLOWLIST = "src/i18n/message-values-allowlist.txt";
const PLACEHOLDER = /\{[A-Za-z]\w*\}/;
/** L11b — `\{name\}` or a bare `{name}`, never a Unicode property or code point (`\p{M}`, `\u{…}`). */
const REGEX_PLACEHOLDER = /\\\{[A-Za-z]\w*\\?\}|(?<!\\[pPu])\{[A-Za-z]\w*\}/;
const EXEMPT_FILE = "src/lib/fill.ts";
const REFUSAL_FILE = "src/lib/refusal.ts";

function holdsPlaceholder(node: ts.Expression | undefined): boolean {
  if (node === undefined) return false;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return PLACEHOLDER.test(node.text);
  if (ts.isTemplateExpression(node))
    return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].some((part) =>
      PLACEHOLDER.test(part),
    );
  if (node.kind === ts.SyntaxKind.RegularExpressionLiteral)
    return REGEX_PLACEHOLDER.test(node.getText());
  return false;
}

function isCallOf(node: ts.Expression | undefined, name: string): boolean {
  return (
    node !== undefined &&
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === name
  );
}

function insideFillRefusal(node: ts.Node): boolean {
  for (let at: ts.Node | undefined = node.parent; at !== undefined; at = at.parent)
    if (ts.isFunctionDeclaration(at) && at.name?.text === "fillRefusal") return true;
  return false;
}

/** The hand-fills of one file, as `line: text`. `name` is the file's path from the root. */
export function handFillsOf(name: string, path: string, text?: string): string[] {
  if (name === EXEMPT_FILE) return [];
  const found: string[] = [];
  visitTs(
    path,
    (node, source) => {
      if (!ts.isCallExpression(node)) return;
      const callee = node.expression;
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      if (
        ts.isPropertyAccessExpression(callee) &&
        ["replace", "replaceAll", "split"].includes(callee.name.text) &&
        holdsPlaceholder(node.arguments[0]) &&
        !(name === REFUSAL_FILE && insideFillRefusal(node))
      )
        found.push(`${line}: .${callee.name.text}(${node.arguments[0]?.getText() ?? ""}`);
      if (ts.isIdentifier(callee) && callee.text === "fill" && isCallOf(node.arguments[0], "t"))
        found.push(`${line}: fill(t(…))`);
    },
    text,
  );
  return found;
}

/** Every file under `root` that holds a hand-fill, by its path from `base`. */
function scan(root: string, base: string): Map<string, string[]> {
  const files = new Map<string, string[]>();
  for (const path of walkFiles([root], { ext: ["ts", "tsx"], skipTests: true })) {
    const name = relative(base, path).split("\\").join("/");
    const fills = handFillsOf(name, path);
    if (fills.length > 0) files.set(name, fills);
  }
  return files;
}

const READER_FILE = "src/i18n/read-with-values.ts";

/**
 * Rule (f), L11b — a family's values: a `tv` call (callee `tv` or `….tv`, two arguments) whose key
 * is not a string literal (nor a template with no substitution) passes `offered({…})`; one whose
 * key is literal never does. The reader itself is not judged.
 */
function familyFaults(root: string, base: string): string[] {
  const faults: string[] = [];
  for (const path of walkFiles([root], { ext: ["ts", "tsx"], skipTests: true })) {
    const name = relative(base, path).split("\\").join("/");
    if (name === READER_FILE) continue;
    visitTs(path, (node, source) => {
      if (!ts.isCallExpression(node) || node.arguments.length !== 2) return;
      const callee = node.expression;
      const isTv =
        (ts.isIdentifier(callee) && callee.text === "tv") ||
        (ts.isPropertyAccessExpression(callee) && callee.name.text === "tv");
      if (!isTv) return;
      const [key, values] = node.arguments;
      const literal = ts.isStringLiteral(key) || ts.isNoSubstitutionTemplateLiteral(key);
      const isOffered =
        ts.isCallExpression(values) &&
        ts.isIdentifier(values.expression) &&
        values.expression.text === "offered";
      const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (!literal && !isOffered)
        faults.push(`${name}:${line} a key chosen at run time needs offered(…)`);
      if (literal && isOffered) faults.push(`${name}:${line} a literal key takes its own values`);
    });
  }
  return faults;
}

/** The files whose hand-fills have no allowance (readAllowlist throws on stale and expired lines). */
function unallowed(found: Map<string, string[]>, allowlist: string): string[] {
  const allowed = readAllowlist(allowlist, found.keys());
  return [...found.keys()].filter((file) => !allowed.has(file));
}

const BRACKET_PLURAL_EN = /[A-Za-z]\((?:s|es|ies)\)/;
const BRACKET_PLURAL_AM = /[\u1200-\u137F]\([\u1200-\u137F]+\)/;

function bracketPlurals(messages: Record<string, string>, pattern: RegExp): string[] {
  return Object.entries(messages)
    .filter(([, text]) => pattern.test(text))
    .map(([key]) => key);
}

function placeholdersOf(text: string): string {
  return [...new Set(Array.from(text.matchAll(/\{([A-Za-z]\w*)\}/g), (m) => m[1]))]
    .sort()
    .join(",");
}

/** (e) — the forms' faults across English and Amharic. */
function formFaults(english: Record<string, string>, amharic: Record<string, string>): string[] {
  const faults: string[] = [];
  const has = (table: Record<string, string>, key: string) => Object.hasOwn(table, key);
  for (const [language, table] of [
    ["en", english],
    ["am", amharic],
  ] as const)
    for (const key of Object.keys(table))
      if (key.endsWith(".one") && !has(table, `${key.slice(0, -4)}.other`))
        faults.push(`${language}: ${key} has no .other`);
  for (const key of Object.keys(english)) {
    if (!key.endsWith(".one")) continue;
    const stem = key.slice(0, -4);
    const forms = [`${stem}.one`, `${stem}.other`];
    for (const form of forms)
      if (!has(amharic, form)) faults.push(`am: lacks English form key ${form}`);
    const sets = new Set(
      forms.flatMap((form) =>
        [english, amharic]
          .filter((table) => has(table, form))
          .map((table) => placeholdersOf(table[form] ?? "")),
      ),
    );
    if (sets.size > 1) faults.push(`${stem}: forms hold different placeholders`);
  }
  return faults;
}

/**
 * (g), L11c — a count message's shape: every form names `{count}`, the number that picks it, and no
 * plain `<stem>` stays beside its `<stem>.one` in either language (a retired key leaves both).
 */
function countFaults(english: Record<string, string>, amharic: Record<string, string>): string[] {
  const faults: string[] = [];
  for (const [language, table] of [
    ["en", english],
    ["am", amharic],
  ] as const)
    for (const [key, text] of Object.entries(table)) {
      const stem = key.endsWith(".one")
        ? key.slice(0, -4)
        : key.endsWith(".other")
          ? key.slice(0, -6)
          : null;
      if (stem === null || !Object.hasOwn(english, `${stem}.one`)) continue;
      if (!text.includes("{count}")) faults.push(`${language}: ${key} does not name {count}`);
      if (key.endsWith(".one") && Object.hasOwn(table, stem))
        faults.push(`${language}: ${stem} stays beside its forms`);
    }
  return faults;
}

let planted: string | null = null;
afterEach(() => {
  if (planted !== null) rmSync(planted, { recursive: true, force: true });
  planted = null;
});

function plant(files: Record<string, string>): string {
  planted = mkdtempSync(join(tmpdir(), "message-values-"));
  for (const [name, text] of Object.entries(files)) {
    const path = join(planted, name);
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, text);
  }
  return planted;
}

describe("message-values census (L11a)", () => {
  it(
    "MVC-1 every hand-fill of a message under src/ sits in a file the allowlist names, with no stale line",
    () => {
      const found = scan("src", ".");
      expect(unallowed(found, ALLOWLIST)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("MVC-2 no English or Amharic message writes a plural in brackets", () => {
    expect(bracketPlurals(en as Record<string, string>, BRACKET_PLURAL_EN)).toEqual([]);
    expect(bracketPlurals(am as Record<string, string>, BRACKET_PLURAL_AM)).toEqual([]);
  });

  it("MVC-3 every form has its other, Amharic holds every form key, and forms share placeholders", () => {
    expect(formFaults(en as Record<string, string>, am as Record<string, string>)).toEqual([]);
  });

  it("MVC-4 a planted hand-fill outside the allowlist fails; an allowlisted one passes", () => {
    const root = plant({
      "src/screen.tsx":
        'export const a = (t: (k: string) => string) => t("k").replace("{n}", "1");\n',
      "src/other.tsx":
        'import { fill } from "./fill";\nexport const b = (t: (k: string) => string) => fill(t("k"), { n: 1 });\n',
      "src/regex.ts": 'export const c = (s: string) => s.replace(/\\{count\\}/g, "2");\n',
      "src/split.ts": 'export const d = (s: string) => s.split("{name}").join("x");\n',
      "src/clean.ts": 'export const e = (s: string) => s.replace("-", "+");\n',
      "allow.txt": "src/other.tsx | its hand-fills move to tv in L11b | 2099-12-31\n",
    });
    const found = scan(join(root, "src"), root);
    expect([...found.keys()].sort()).toEqual([
      "src/other.tsx",
      "src/regex.ts",
      "src/screen.tsx",
      "src/split.ts",
    ]);
    expect(unallowed(found, join(root, "allow.txt")).sort()).toEqual([
      "src/regex.ts",
      "src/screen.tsx",
      "src/split.ts",
    ]);
  });

  it("MVC-5 a stale allowlist line and an expired one fail", () => {
    const root = plant({
      "src/clean.ts": 'export const e = (s: string) => s.replace("-", "+");\n',
      "stale.txt": "src/clean.ts | its hand-fills move to tv in L11b | 2099-12-31\n",
      "src/screen.ts": 'export const a = (s: string) => s.replace("{n}", "1");\n',
      "expired.txt": "src/screen.ts | its hand-fills move to tv in L11b | 2020-01-01\n",
    });
    const found = scan(join(root, "src"), root);
    expect(() => unallowed(found, join(root, "stale.txt"))).toThrow(/stale allowance/);
    expect(() => unallowed(found, join(root, "expired.txt"))).toThrow(/expired allowance/);
  });

  it("MVC-6 a planted bracketed plural fails in both languages", () => {
    expect(bracketPlurals({ k: "{count} item(s)" }, BRACKET_PLURAL_EN)).toEqual(["k"]);
    expect(bracketPlurals({ k: "{count} city(ies)" }, BRACKET_PLURAL_EN)).toEqual(["k"]);
    expect(bracketPlurals({ k: "{count} ቦታ(ዎች)" }, BRACKET_PLURAL_AM)).toEqual(["k"]);
    expect(bracketPlurals({ k: "Version {n} (draft)" }, BRACKET_PLURAL_EN)).toEqual([]);
  });

  it("MVC-8 a regular expression's Unicode property is no placeholder; an escaped placeholder is", () => {
    const root = plant({
      "src/property.ts":
        'export const p = (s: string) => s.normalize("NFKD").replace(/\\p{M}+/gu, "");\n',
      "src/escaped.ts": 'export const q = (s: string) => s.replace(/\\{count\\}/g, "2");\n',
      "src/bare.ts": 'export const r = (s: string) => s.replace(/{count}/g, "2");\n',
    });
    expect([...scan(join(root, "src"), root).keys()].sort()).toEqual([
      "src/bare.ts",
      "src/escaped.ts",
    ]);
  });

  it(
    "MVC-9 every tv call under src/ offers a family's values exactly when its key is chosen at run time",
    () => {
      expect(familyFaults("src", ".")).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("MVC-10 a planted run-time key without offered fails, a literal key with offered fails, the right forms pass", () => {
    const root = plant({
      "src/ternary.ts": 'export const a = (on: boolean) => tv(on ? "x.on" : "x.off", { n: 1 });\n',
      "src/template.ts": "export const b = (s: string) => words.tv(`x.${s}`, { n: 1 });\n",
      "src/literal.ts": 'export const c = () => tv("x.on", offered({ n: 1 }));\n',
      "src/right.ts":
        'export const d = (on: boolean) => [tv(on ? "x.on" : "x.off", offered({ n: 1 })), tv("x.on", { n: 1 }), tv(`x.on`, { n: 1 })];\n',
    });
    expect(familyFaults(join(root, "src"), root)).toEqual([
      "src/literal.ts:1 a literal key takes its own values",
      "src/template.ts:1 a key chosen at run time needs offered(…)",
      "src/ternary.ts:1 a key chosen at run time needs offered(…)",
    ]);
  });

  it("MVC-11 every count message's forms name {count}, and no plain key stays beside its forms", () => {
    expect(countFaults(en as Record<string, string>, am as Record<string, string>)).toEqual([]);
  });

  it("MVC-12 planted: a form without {count} and a stem left beside its forms fail; the right shape passes", () => {
    expect(
      countFaults(
        { "a.one": "{n} x", "a.other": "{n} xs" },
        { "a.one": "{n} y", "a.other": "{n} y" },
      ),
    ).toEqual([
      "en: a.one does not name {count}",
      "en: a.other does not name {count}",
      "am: a.one does not name {count}",
      "am: a.other does not name {count}",
    ]);
    expect(
      countFaults(
        { a: "{count} x", "a.one": "{count} x", "a.other": "{count} xs" },
        { a: "{count} y", "a.one": "{count} y", "a.other": "{count} y" },
      ),
    ).toEqual(["en: a stays beside its forms", "am: a stays beside its forms"]);
    expect(
      countFaults(
        { "a.one": "{count} x", "a.other": "{count} xs" },
        { "a.one": "{count} y", "a.other": "{count} y" },
      ),
    ).toEqual([]);
  });

  it("MVC-13 a refusal's words that say when never read until {when}: its value is a time from now", () => {
    const until = (words: Record<string, string>) =>
      Object.keys(words).filter(
        (key) => key.endsWith("When") && /until \{when\}|እስከ \{when\}/.test(words[key] ?? ""),
      );
    expect(
      until({ aWhen: "Not until {when}.", bWhen: "Try again {when}.", c: "Until {when}." }),
    ).toEqual(["aWhen"]);
    expect(until(en)).toEqual([]);
    expect(until(am)).toEqual([]);
  });

  it("MVC-7 a planted .one without its .other, a missing Amharic form and differing placeholders fail", () => {
    expect(formFaults({ "a.one": "{count} x" }, { "a.one": "{count} y" })).toContain(
      "en: a.one has no .other",
    );
    expect(
      formFaults({ "a.one": "{count} x", "a.other": "{count} xs" }, { "a.other": "{count} y" }),
    ).toContain("am: lacks English form key a.one");
    expect(
      formFaults(
        { "a.one": "{count} x", "a.other": "{count} xs" },
        { "a.one": "{count} y", "a.other": "{n} y" },
      ),
    ).toContain("a: forms hold different placeholders");
  });
});
