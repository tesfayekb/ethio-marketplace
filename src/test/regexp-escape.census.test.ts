import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-1623 — TEXT ENTERS A PATTERN ESCAPED WHOLE. A name, key or path placed inside a RegExp is
 * escaped by `literal()` from scripts/lib/pattern.ts (the one escaping helper, CF-PATTERN-4),
 * never by a `.replace("<character>", "\\…")` of its own: a string search replaces only the first
 * occurrence, so a second `$` or `.` reaches the pattern unescaped (CodeQL's incomplete string
 * escaping, raised on pull request #222). This census reads every TypeScript file under src/ and
 * refuses a `.replace(` whose search is a string of one or two characters and whose replacement
 * starts with a backslash.
 */
const ONE_OCCURRENCE_ESCAPE =
  /\.replace\(\s*(["'])(?:\\.|(?!\1).){1,2}\1\s*,\s*(?:String\.raw)?(["'`])\\\\/;

/** Every line, as `file:line text`, that escapes one occurrence by its own replace. */
export function oneOccurrenceEscapes(files: string[]): string[] {
  const hits: string[] = [];
  for (const path of files) {
    const file = relative(process.cwd(), path).split("\\").join("/");
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .forEach((line, i) => {
        if (ONE_OCCURRENCE_ESCAPE.test(line)) hits.push(`${file}:${i + 1} ${line.trim()}`);
      });
  }
  return hits;
}

describe("text enters a pattern escaped whole (INC-1623)", () => {
  it("RXE-1 no file under src/ escapes a pattern's text by a one-occurrence replace", () => {
    const files = walkFiles(["src"], { ext: ["ts", "tsx"] });
    console.log(`[regexp-escape] files read: ${files.length}`);
    expect(files.length).toBeGreaterThan(0);
    expect(oneOccurrenceEscapes(files)).toEqual([]);
  });

  it("RXE-2 the census names a planted one-occurrence escape and passes literal()", () => {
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
        ].join("\n"),
      );
      const hits = oneOccurrenceEscapes([file]);
      expect(hits.map((hit) => hit.split(" ")[0])).toEqual([`${file}:1`, `${file}:2`]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
