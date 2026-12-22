import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-1623 — TEXT ENTERS A PATTERN ESCAPED WHOLE. A name, key or path placed inside a RegExp is
 * escaped by `literal()` from scripts/lib/pattern.ts (the one escaping helper, CF-PATTERN-4),
 * never by a `.replace("<character>", "\\…")` of its own: a string search replaces only the first
 * occurrence, so a second `$` or `.` reaches the pattern unescaped (CodeQL's incomplete string
 * escaping, raised on pull request #222). This census reads every TypeScript file under src/,
 * e2e/ and scripts/conformance/, tests included (the rest of scripts/ joins it once INC-1908's
 * one line there is on `literal()`), and refuses a `.replace(` whose search is a string of one or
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

describe("text enters a pattern escaped whole (INC-1623)", () => {
  it("RXE-1 no file under src/, e2e/ or scripts/conformance/ escapes a pattern's text by a one-occurrence replace or leaves its backslash out", () => {
    const files = walkFiles(["src", "e2e", "scripts/conformance"], { ext: ["ts", "tsx"] });
    console.log(`[regexp-escape] files read: ${files.length}`);
    expect(files.length).toBeGreaterThan(0);
    expect(oneOccurrenceEscapes(files)).toEqual([]);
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
