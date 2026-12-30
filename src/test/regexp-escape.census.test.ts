import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1623 — TEXT ENTERS A PATTERN ESCAPED WHOLE. A name, key or path placed inside a RegExp is
 * escaped by `literal()` from scripts/lib/pattern.ts (the one escaping helper, CF-PATTERN-4),
 * never by a `.replace("<character>", "\\…")` of its own: a string search replaces only the first
 * occurrence, so a second `$` or `.` reaches the pattern unescaped (CodeQL's incomplete string
 * escaping, raised on pull request #222). This census reads every TypeScript and JavaScript file
 * under src/, e2e/ and scripts/, tests included, and refuses a `.replace(` whose search is a string of one or
 * two characters and whose replacement starts with a backslash; and a line whose `.replace(` of a
 * regular expression puts a backslash before what it finds while no `.replace(` on that line
 * escapes the backslash itself (`/\$/g` and not `\\`: CodeQL's alert on pull request #249).
 */
const ONE_OCCURRENCE_ESCAPE =
  /\.replace\(\s*(["'])(?:\\.|(?!\1).){1,2}\1\s*,\s*(?:String\.raw)?(["'`])\\\\/;

/** A `.replace(` of a regular expression literal whose replacement starts with a backslash. */
const PATTERN_ESCAPE =
  /\.replace\(\s*\/((?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+)\/[dgimsuyv]*\s*,\s*(?:String\.raw)?(["'`])\\\\/g;
/** A `.replace(` whose search finds a backslash: a regular expression or a string. */
const BACKSLASH_SEARCH = /\.replace\(\s*(?:\/[^/\n]*\\\\[^/\n]*\/|(["'])\\\\\1)/;

/** True when the line escapes what a regular expression finds but never the backslash itself. */
function escapesWithoutBackslash(line: string): boolean {
  return [...line.matchAll(PATTERN_ESCAPE)].length > 0 && !BACKSLASH_SEARCH.test(line);
}

/** Every line, as `file:line text`, that escapes one occurrence, or leaves the backslash out, by its own replace. */
export function oneOccurrenceEscapes(files: string[]): string[] {
  const hits: string[] = [];
  for (const path of files) {
    const file = relative(process.cwd(), path).split("\\").join("/");
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .forEach((line, i) => {
        if (ONE_OCCURRENCE_ESCAPE.test(line) || escapesWithoutBackslash(line))
          hits.push(`${file}:${i + 1} ${line.trim()}`);
      });
  }
  return hits;
}

/**
 * L5A2 (ruling 5) — A PATTERN BUILT FROM TEXT. The same census also reads every `new RegExp(`:
 * its first argument is a pattern written whole (a string, a template with no value in it, a
 * regular expression) or it is BUILT FROM TEXT, and then every value that enters it must be
 * escaped whole: a call of `literal()` or of a function named for escaping, another pattern's
 * `.source`, a `.replace(` of a character class by `"\\$&"`, or a number written in the file.
 * Anything else is a find: a value whose `.`, `$` or `(` would be read as pattern. The finds that
 * stood on the day the census was widened are held below by file, and a file's count only falls:
 * a new find fails, a file that is not listed fails on its first.
 */
function isEscapedWhole(node: ts.Expression): boolean {
  if (ts.isParenthesizedExpression(node)) return isEscapedWhole(node.expression);
  if (ts.isNumericLiteral(node) || ts.isStringLiteral(node)) return true;
  if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isRegularExpressionLiteral(node)) return true;
  if (ts.isPropertyAccessExpression(node)) return node.name.text === "source";
  if (!ts.isCallExpression(node)) return false;
  const callee = node.expression;
  const name = ts.isIdentifier(callee)
    ? callee.text
    : ts.isPropertyAccessExpression(callee)
      ? callee.name.text
      : "";
  if (name === "literal" || /escape/i.test(name)) return true;
  // The whole escape written out: every metacharacter found, each put behind a backslash.
  const [search, replacement] = node.arguments;
  return (
    name === "replace" &&
    search !== undefined &&
    replacement !== undefined &&
    ts.isRegularExpressionLiteral(search) &&
    /\\\\\]\/[a-z]*g[a-z]*$/.test(search.text) &&
    /^(?:String\.raw)?["'`]\\\\?\$&["'`]$/.test(replacement.getText())
  );
}

/** The values that enter a pattern's text: a template's, a concatenation's, or the argument itself. */
function valuesOf(node: ts.Expression): ts.Expression[] {
  if (ts.isParenthesizedExpression(node)) return valuesOf(node.expression);
  if (ts.isTemplateExpression(node)) return node.templateSpans.map((span) => span.expression);
  if (ts.isTaggedTemplateExpression(node))
    return ts.isTemplateExpression(node.template)
      ? node.template.templateSpans.map((span) => span.expression)
      : [];
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken)
    return [...valuesOf(node.left), ...valuesOf(node.right)];
  return [node];
}

/** Every `new RegExp(` whose pattern holds a value that is not escaped whole, as `file:line text`. */
export function patternsBuiltFromText(files: string[]): string[] {
  const hits: string[] = [];
  for (const path of files) {
    const file = relative(process.cwd(), path).split("\\").join("/");
    // INC-1932 — only a file that names the constructor is parsed: parsing every file of three
    // trees took the test to its time limit on a loaded runner. A file without the name holds no
    // `new RegExp(`, so the find is the same.
    const text = readFileSync(path, "utf8");
    if (!text.includes("RegExp")) continue;
    visitTs(
      path,
      (node, source) => {
        if (!ts.isNewExpression(node) || !ts.isIdentifier(node.expression)) return;
        if (node.expression.text !== "RegExp") return;
        const pattern = node.arguments?.[0];
        if (pattern === undefined || valuesOf(pattern).every(isEscapedWhole)) return;
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        hits.push(`${file}:${line} ${node.getText(source).split(/\r?\n/)[0] ?? ""}`);
      },
      text,
    );
  }
  return hits;
}

/** How many finds each file holds. */
function byFile(hits: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const hit of hits) {
    const file = hit.slice(0, hit.indexOf(":"));
    counts[file] = (Object.hasOwn(counts, file) ? (counts[file] ?? 0) : 0) + 1;
  }
  return counts;
}

/** The files the census reads: src/, e2e/ and all of scripts/. */
const ROOTS = ["src", "e2e", "scripts"];
const EXTENSIONS = ["ts", "tsx", "mts", "mjs", "js"];
/** The platform's own files (it rewrites them itself): not this repository's text to hold. */
const PLATFORM = /^src[\\/]integrations[\\/]/;

/**
 * The patterns built from text that stood when the census was widened (ruling 5), by file. None
 * is this lane's to change; a count here only falls, and a line whose file is clean is removed.
 */
const HELD_BUILT: Readonly<Record<string, number>> = {
  "e2e/ad-page.spec.ts": 4,
  "e2e/admin-attributes-library.spec.ts": 4,
  "e2e/admin-guides.spec.ts": 2,
  "e2e/admin-listings.spec.ts": 8,
  "e2e/admin-monetisation.spec.ts": 1,
  "e2e/admin-roles.spec.ts": 2,
  "e2e/admin-screening.spec.ts": 4,
  "e2e/admin-services.spec.ts": 2,
  "e2e/admin-shell.spec.ts": 5,
  "e2e/admin-translations-console.spec.ts": 1,
  "e2e/admin-translations-data.spec.ts": 1,
  "e2e/admin-translations-governance.spec.ts": 1,
  "e2e/auth-callback.spec.ts": 1,
  "e2e/auth-reset.spec.ts": 1,
  "e2e/auth-signup.spec.ts": 4,
  "e2e/breadcrumbs.spec.ts": 3,
  "e2e/category-nav.spec.ts": 1,
  "e2e/feed-screens.spec.ts": 1,
  "e2e/i18n-coverage.spec.ts": 1,
  "e2e/legal-accept.spec.ts": 1,
  "e2e/legal-admin.spec.ts": 1,
  "e2e/legal-history.spec.ts": 1,
  "e2e/mfa-stepup.spec.ts": 2,
  "e2e/my-listings-ad.spec.ts": 9,
  "e2e/my-listings-page.spec.ts": 4,
  "e2e/name-check-queue.spec.ts": 1,
  "e2e/nightly/auth-resend-exhaustion.spec.ts": 2,
  "e2e/overlays.spec.ts": 3,
  "e2e/post-wizard-bundle2.spec.ts": 1,
  "e2e/post-wizard-specs.spec.ts": 1,
  "e2e/sage-ad-page.spec.ts": 1,
  "e2e/shell.spec.ts": 6,
  "e2e/smoke-auth-i18n.spec.ts": 1,
  "e2e/submenu.spec.ts": 1,
  "scripts/ci/apply-migrations.test.ts": 4,
  "scripts/ci/lane-failure-evidence.test.ts": 2,
  "scripts/conformance/briefs.test.ts": 1,
  "scripts/conformance/changed-tests.test.ts": 1,
  "scripts/conformance/ci-deadlines.test.ts": 2,
  "scripts/conformance/ci-images.test.ts": 1,
  "scripts/conformance/db-proof.test.ts": 1,
  "scripts/conformance/e2e-helpers.test.ts": 1,
  "scripts/conformance/e2e-waits.test.ts": 3,
  "scripts/conformance/executor-hooks.test.ts": 1,
  "scripts/conformance/holds-its-box.test.ts": 5,
  "scripts/conformance/installable.test.ts": 1,
  "scripts/conformance/lanes.test.ts": 1,
  "scripts/conformance/mailbox.test.ts": 1,
  "scripts/conformance/migration-proof-keys.test.ts": 1,
  "scripts/conformance/on-demand-failure.test.ts": 1,
  "scripts/conformance/press.test.ts": 2,
  "scripts/conformance/repeat-lane.test.ts": 1,
  "scripts/conformance/route-client.test.ts": 1,
  "scripts/conformance/shell-bands.test.ts": 2,
  "scripts/lib/pattern.ts": 1,
  "scripts/route-budgets.test.ts": 1,
  "scripts/shell-guards.test.ts": 1,
  "scripts/string-scan-evidence.test.ts": 1,
  "src/components/marketplace/card-tier.test.ts": 1,
  "src/components/marketplace/sort-sheet.test.tsx": 1,
  "src/components/shell/disabled-loading.census.test.ts": 1,
  "src/components/shell/failure-notice.census.test.ts": 2,
  "src/components/shell/id-cells.census.test.ts": 2,
  "src/components/shell/location-data.ts": 2,
  "src/components/ui/touch-size.census.test.ts": 1,
  "src/features/admin-countries/country-dialogs.test.tsx": 1,
  "src/features/admin-listings/move-reasons.test.ts": 1,
  "src/features/admin-listings/tier-reasons.test.ts": 1,
  "src/features/admin-locations/location-editor.test.tsx": 1,
  "src/features/admin-safety/exceptions-decisions.test.tsx": 1,
  "src/features/admin-safety/readings-page-states.test.tsx": 3,
  "src/features/admin-safety/safety-confirm.test.tsx": 1,
  "src/features/admin/admin-shell-states.test.tsx": 3,
  "src/features/admin/translations/translation-codes.test.ts": 1,
  "src/features/legal/legal-public-states.test.tsx": 1,
  "src/features/posting/alias-rules.test.ts": 1,
  "src/features/posting/preview/listing-detail.census.test.ts": 1,
  "src/i18n/i18n-context.ts": 1,
  "src/lib/schemas/theme.ts": 3,
  "src/server/ai/gateway.census.test.ts": 6,
  "src/server/messages/rules.test.ts": 1,
  "src/server/screening/judge-answer.ts": 1,
  "src/server/screening/rules-version.test.ts": 1,
  "src/server/translation-checks.ts": 1,
  "src/test/provider-errors.test.ts": 1,
};

/** The files whose finds exceed what is held, as `file: found (held)`. */
function overHeld(found: Record<string, number>, held: Readonly<Record<string, number>>): string[] {
  return Object.keys(found)
    .sort()
    .filter((file) => (found[file] ?? 0) > (Object.hasOwn(held, file) ? (held[file] ?? 0) : 0))
    .map(
      (file) =>
        `${file}: ${found[file] ?? 0} (${Object.hasOwn(held, file) ? (held[file] ?? 0) : 0})`,
    );
}

describe("text enters a pattern escaped whole (INC-1623)", () => {
  it("RXE-1 no file under src/, e2e/ or scripts/ escapes a pattern's text by a one-occurrence replace or leaves its backslash out", () => {
    const files = walkFiles(ROOTS, { ext: EXTENSIONS, skip: PLATFORM });
    console.log(`[regexp-escape] files read: ${files.length}`);
    expect(files.length).toBeGreaterThan(0);
    expect(oneOccurrenceEscapes(files)).toEqual([]);
  });

  it("RXE-3 no file under src/, e2e/ or scripts/ builds a new RegExp from text that is not escaped whole, beyond what is held by file; a held file's count only falls", () => {
    const files = walkFiles(ROOTS, { ext: EXTENSIONS, skip: PLATFORM });
    const found = byFile(patternsBuiltFromText(files));
    const total = (prefix: RegExp) =>
      Object.entries(found)
        .filter(([file]) => prefix.test(file))
        .reduce((sum, [, count]) => sum + count, 0);
    console.log(
      `[regexp-escape] built from text: src ${total(/^src\//)}, e2e ${total(/^e2e\//)}, ` +
        `scripts/conformance ${total(/^scripts\/conformance\//)}, ` +
        `the rest of scripts ${total(/^scripts\/(?!conformance\/)/)}`,
    );
    expect(overHeld(found, HELD_BUILT)).toEqual([]);
  });

  it("RXE-4 the census names a planted pattern built from a bare value, a template's value and a concatenation, and passes a pattern written whole, literal(), an escaping function, another pattern's source, the whole escape and a number", () => {
    const dir = "node_modules/.cache/rxe-4";
    const file = `${dir}/rxe-planted.ts`;
    const make = "new Reg" + "Exp(";
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        file,
        [
          `const a = ${make}name);`,
          `const b = ${make}\`^\${name}$\`, "i");`,
          `const c = ${make}"^" + name + "$");`,
          `const d = ${make}String.raw\`\\b\${name}\\b\`);`,
          `const e = ${make}"^plain$");`,
          `const f = ${make}\`^\${literal(name)}$\`);`,
          `const g = ${make}"^" + escapeRegExp(name) + "$");`,
          `const h = ${make}\`\${ONE.source}|\${TWO.source}\`, "gu");`,
          `const i = ${make}name.replace(/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&"));`,
          `const j = ${make}\`.{1,\${12}}\`);`,
          `const k = ${make}names.join("|"));`,
        ].join("\n"),
      );
      const hits = patternsBuiltFromText([file]);
      expect(hits.map((hit) => hit.split(" ")[0])).toEqual([
        `${file}:1`,
        `${file}:2`,
        `${file}:3`,
        `${file}:4`,
        `${file}:11`,
      ]);
      expect(overHeld(byFile(hits), {})).toEqual([`${file}: 5 (0)`]);
      expect(overHeld(byFile(hits), { [file]: 5 })).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("RXE-2 the census names a planted one-occurrence escape and a pattern escape without the backslash, and passes literal(), an escape that starts with the backslash and a whole escape", () => {
    const dir = "node_modules/.cache/rxe-2";
    const file = `${dir}/rxe-planted.ts`;
    const search = ".rep" + "lace(";
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        file,
        [
          `const a = new RegExp(\`\\\\s\${name${search}".", "\\\\.")}=\`);`,
          `const b = new RegExp(String.raw\`\${query${search}"$", "\\\\$")}\\.data\`);`,
          "const c = new RegExp(`\\\\s${literal(name)}=`);",
          `const d = label${search}"{country}", ".+");`,
          `const e = names.map((n) => n${search}/\\$/g, "\\\\$"));`,
          `const f = text${search}/\\\\/g, "\\\\\\\\")${search}/\\|/g, "\\\\|");`,
          `const g = key${search}/[.*+?^\${}()|[\\]\\\\]/g, "\\\\$&");`,
        ].join("\n"),
      );
      const hits = oneOccurrenceEscapes([file]);
      expect(hits.map((hit) => hit.split(" ")[0])).toEqual([`${file}:1`, `${file}:2`, `${file}:5`]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
