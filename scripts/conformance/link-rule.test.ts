import { readFileSync } from "node:fs";
import { basename } from "node:path";

import { describe, expect, it } from "vitest";

import { foreignLinks } from "../../src/lib/links";
import { TREE_SCAN_MS, walkFiles } from "./kit";
import { LINK_SAMPLES, sampleLiteral } from "./link-samples";
import { lastDeclarationsOf } from "./migration-reader";

/**
 * cursor-stage3-x3 (contract 17, DEC-739) — CF-LINK, ONE LINK RULE IN TWO PLACES. The send route and
 * the screens read `foreignLinks` (src/lib/links.ts); the doors a browser calls itself read
 * `text_has_foreign_link` in the database. The two hold one closed list of top-level names and
 * answer one shared table of samples (link-samples.ts) alike: the TypeScript half is played here,
 * and the SQL half is played by the proof of the migration that declares it, which this census reads
 * to hold every sample with its answer.
 *
 * It MISSES: a text neither table holds, and a letter that a later Unicode version adds (the SQL
 * half carries its letter ranges as they stood when it was written).
 */

const RULE = "text_has_foreign_link";

/** The words of the TypeScript rule's own list, in its order. */
export function namesOfRule(source: string): string[] {
  const list = /const TOP_LEVEL_NAMES[^=]*= new Set\(\[([\s\S]*?)\]\)/.exec(source)?.[1] ?? "";
  return [...list.matchAll(/^\s*"([a-z]+)",$/gm)].map((hit) => hit[1] ?? "");
}

/** The words of the SQL rule's own list, in its order. */
export function namesOfBody(sql: string): string[] {
  const list = /c_names constant text\[\] := ARRAY\[([\s\S]*?)\];/.exec(sql)?.[1] ?? "";
  return [...list.matchAll(/'([a-z]+)'/g)].map((hit) => hit[1] ?? "");
}

/** The samples whose text and answer the file's proof does not hold as one row. */
export function unplayedSamples(sql: string): string[] {
  const proof = sql.slice(sql.indexOf("-- >>> BEGIN PROOF"));
  return LINK_SAMPLES.filter(
    (sample) => !proof.includes(`, ${sampleLiteral(sample.text)}, ${sample.foreign})`),
  ).map((sample) => sample.text);
}

/** The file of the SQL rule's newest declaration. */
function ruleFile(): string {
  const files = walkFiles(["supabase/migrations"], { ext: ["sql"] })
    .map((file) => ({ file: basename(file), sql: readFileSync(file, "utf8") }))
    .sort((a, b) => a.file.localeCompare(b.file));
  const at = lastDeclarationsOf(files).get(RULE)?.file;
  return files.find((entry) => entry.file === at)?.sql ?? "";
}

describe("CF-LINK — one link rule in the browser, the server and the database", () => {
  it(
    "CF-LINK-1 the two lists of top-level names are equal, and the proof plays every shared sample",
    () => {
      const sql = ruleFile();
      const names = namesOfRule(readFileSync("src/lib/links.ts", "utf8"));
      expect(names.length).toBeGreaterThan(100);
      expect(namesOfBody(sql)).toEqual(names);
      expect(unplayedSamples(sql)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("CF-LINK-2 the TypeScript rule answers every shared sample as the table says", () => {
    const wrong = LINK_SAMPLES.filter(
      (sample) => foreignLinks(sample.text).length > 0 !== sample.foreign,
    );
    expect(wrong).toEqual([]);
    // The table asks both ways, and no text twice.
    expect(LINK_SAMPLES.filter((sample) => sample.foreign).length).toBeGreaterThan(20);
    expect(LINK_SAMPLES.filter((sample) => !sample.foreign).length).toBeGreaterThan(20);
    expect(new Set(LINK_SAMPLES.map((sample) => sample.text)).size).toBe(LINK_SAMPLES.length);
  });

  it("CF-LINK-3 a planted name on one side alone, and a planted sample no proof plays, are found", () => {
    const planted = "c_names constant text[] := ARRAY[\n    'com', 'planted'];";
    expect(namesOfBody(planted)).toEqual(["com", "planted"]);
    expect(namesOfRule('const TOP_LEVEL_NAMES: X = new Set([\n  "com",\n]);')).toEqual(["com"]);
    const first = LINK_SAMPLES[0];
    const row = first ? `(1, ${sampleLiteral(first.text)}, ${first.foreign})` : "";
    expect(unplayedSamples(`-- >>> BEGIN PROOF planted\n${row}`)).toEqual(
      LINK_SAMPLES.slice(1).map((sample) => sample.text),
    );
    // The right text with the wrong answer is not played.
    const turned = first ? `(1, ${sampleLiteral(first.text)}, ${!first.foreign})` : "";
    expect(unplayedSamples(`-- >>> BEGIN PROOF planted\n${turned}`)).toHaveLength(
      LINK_SAMPLES.length,
    );
  });
});
