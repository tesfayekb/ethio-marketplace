import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { codeOf, walkFiles } from "../../scripts/conformance/kit";

/**
 * DEC-739 (the operator, 26 Dec 2026) — NO BOX TAKES A LINK OFF THE SITE. Every multi-line box a
 * person writes in (a `Textarea` or a `textarea` under src/features/, the admin's own consoles
 * apart) reads `hasForeignLink` (src/lib/links.ts) and draws `linkNotAllowed`, so the person is told
 * in the box, before Send. It MISSES a one-line `Input` and a box drawn by a component of another
 * file; the forms' own tests cover those.
 */
const BOX = /<[Tt]extarea\b/;
const READS = /\bhasForeignLink\(/;
const SAYS = /linkNotAllowed/;

/** Files whose box is judged by another rule: `path := why`. */
const OTHER_RULE: Readonly<Record<string, string>> = {
  "src/features/account/saved-note-form.tsx":
    "the saver's own note under a saved ad: no other person ever reads it (docs/features/saved.md)",
  "src/features/posting/step-details.tsx":
    "an ad's own text: contact-like.ts in the form, then the rules check of the screening",
};

export function boxesWithoutRule(files: readonly { file: string; text: string }[]): string[] {
  return files
    .filter(({ text }) => BOX.test(codeOf(text)))
    .filter(({ text }) => !(READS.test(text) && SAYS.test(text)))
    .map(({ file }) => file);
}

const files = walkFiles(["src/features"], { ext: ["tsx"], skipTests: true })
  .map((path) => relative(process.cwd(), path).split("\\").join("/"))
  .filter((file) => !file.startsWith("src/features/admin"))
  .map((file) => ({ file, text: readFileSync(file, "utf8") }));

describe("every box refuses a link off the site (DEC-739)", () => {
  it("LBX-1 each box a person writes in reads the one link rule and says its sentence", () => {
    expect(files.filter(({ text }) => BOX.test(codeOf(text))).length).toBeGreaterThan(5);
    expect(boxesWithoutRule(files).filter((file) => !(file in OTHER_RULE))).toEqual([]);
  });

  it("LBX-2 a box without the rule is found, one that reads it without saying so too, and no exception is stale", () => {
    const planted = (text: string) => boxesWithoutRule([{ file: "planted.tsx", text }]);
    expect(planted("<Textarea value={words} />")).toEqual(["planted.tsx"]);
    expect(planted("hasForeignLink(words); <textarea />")).toEqual(["planted.tsx"]);
    expect(planted('hasForeignLink(words); "linkNotAllowed"; <textarea />')).toEqual([]);
    expect(
      Object.keys(OTHER_RULE).filter((file) => !boxesWithoutRule(files).includes(file)),
    ).toEqual([]);
  });

  it("LBX-3 the link rule loads on every phone: no pattern in it looks behind itself, and it imports nothing", () => {
    const rule = codeOf(readFileSync("src/lib/links.ts", "utf8"));
    expect(rule).not.toMatch(/\(\?<[=!]/);
    expect(rule).not.toMatch(/^import /m);
  });
});
