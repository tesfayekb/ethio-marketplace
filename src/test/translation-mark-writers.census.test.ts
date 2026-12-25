import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, codeOf, walkFiles } from "../../scripts/conformance/kit";

/**
 * INC-1550's prevention, the app half (the database half is `security_lints`' census of the
 * translation mark writers, cursor-c1). A translation's AI marks — its AI-approved value and its AI
 * note, on the two translation tables — are written only by the database's own doors and jobs. So no
 * file under src/ names either column, and none reads or writes the two translation tables with
 * `.from(…)`: a route or a server helper reaches a translation only through a door, and the
 * database's census of the writers stays the whole census.
 *
 * One reader (lane LTR): the staff list readers answer each row's note beside its mark, and the
 * console's service reads it there. In that one file a line may name the note only as a property
 * read of a row (`row.ai_note`); a key of an object (`{ ai_note: … }`), an assignment, the bare
 * name in a string and the AI-approved value are findings there as everywhere. Every screen takes
 * the note from the service's own row, so no other file names it.
 *
 * Left out: the generated client types (they name every column) and this file (it names them to
 * match them). Comments are not code (`codeOf`). A file that must name a column or a table is a line
 * of ALLOWED, `key | reason | until`; a line the census no longer finds fails TMW-1, and so does one
 * past its date. The interface texts' table is `ui_translations` (INC-1953: the pattern read
 * `translations` and `entity_translations` alone).
 */

const SKIP = new Set([
  "src/integrations/supabase/types.ts",
  "src/test/translation-mark-writers.census.test.ts",
]);
const ALLOWED: ReadonlyArray<{ key: string; reason: string; until: string }> = [
  {
    key: "src/server/translation-standing.ts",
    reason:
      "lane CTA: reads (never writes) what stands for the keys of a translate-again press, with the server's key; no door answers a list of keys, and a door by keys is a migration",
    until: "2027-06-30",
  },
];

/** The one file that reads the note the list readers answer, and the one form a read takes. */
const READER = "src/features/admin/translations/translations-service.ts";
const NOTE_READ = /(?<=[\w)\]])\??\.ai_note\b(?!\s*=(?!=))/g;

const FINDS: ReadonlyArray<{ what: string; pattern: RegExp }> = [
  { what: "names an AI mark column", pattern: /\bai_(?:approved_value|note)\b/ },
  {
    what: "names an AI mark column in parts",
    pattern:
      /["'`]ai["'`]\s*\+\s*["'`]_(?:approved_value|note)["'`]|["'`]ai_["'`]\s*\+\s*["'`](?:approved_value|note)["'`]/,
  },
  {
    what: "reads or writes a translation table directly",
    pattern: /\.from\(\s*["'`](?:entity_|ui_)?translations["'`]\s*\)/,
  },
];

type Finding = { file: string; line: number; what: string };

function findingsOf(file: string, text: string): Finding[] {
  const found: Finding[] = [];
  codeOf(text)
    .split("\n")
    .forEach((line, index) => {
      const judged = file === READER ? line.replace(NOTE_READ, "") : line;
      for (const { what, pattern } of FINDS)
        if (pattern.test(judged)) found.push({ file, line: index + 1, what });
    });
  return found;
}

describe("the translation mark writers, the app half (INC-1550)", () => {
  it(
    "TMW-1 no file under src/ names an AI mark column or reaches a translation table but through a door",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"] }).filter((file) => !SKIP.has(file));
      const found = files.flatMap((file) => findingsOf(file, readFileSync(file, "utf8")));
      console.log(
        `[TMW] ${files.length} files read; ${found.length} found; ${ALLOWED.length} allowed`,
      );
      const allowed = new Set(ALLOWED.map(({ key }) => key));
      const open = found.filter(({ file }) => !allowed.has(file));
      expect(open.map(({ file, line, what }) => `${file}:${line} ${what}`)).toEqual([]);
      const stale = ALLOWED.filter(({ key }) => !found.some(({ file }) => file === key));
      expect(stale.map(({ key }) => `stale allowance: ${key}`)).toEqual([]);
      const today = new Date().toISOString().slice(0, 10);
      const past = ALLOWED.filter(({ until }) => until < today);
      expect(past.map(({ key, until }) => `expired allowance: ${key} (${until})`)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("TMW-2 a planted writer is found in every form, and a comment or a door call is not", () => {
    const planted = [
      'await admin.from("translations").update({ value });',
      "await admin.from('entity_translations').insert(row);",
      'await admin.from("ui_translations").update({ value });',
      "const row = { ai_note: null };",
      'const column = "ai" + "_approved_value";',
      'const column = "ai_" + "note";',
    ];
    for (const line of planted) expect(findingsOf("src/planted.ts", line), line).toHaveLength(1);
    const clean = [
      "// the ai_note column is the door's to write",
      'await supabase.rpc("admin_machine_translation", { p_key: key });',
      'await admin.from("translation_runs").select("id");',
    ];
    for (const line of clean) expect(findingsOf("src/planted.ts", line), line).toEqual([]);
  });

  it("TMW-3 the one reader reads the note of a row, and nothing else of the marks", () => {
    const reads = [
      "const note = row.ai_note;",
      "reasons: reasonsOf(row.ai_note),",
      "if (row?.ai_note === null) return [];",
    ];
    for (const line of reads) {
      expect(findingsOf(READER, line), line).toEqual([]);
      expect(findingsOf("src/planted.ts", line), line).toHaveLength(1);
    }
    const writes = [
      "row.ai_note = null;",
      "const patch = { ai_note: null };",
      'const column = "ai_note";',
      "const value = row.ai_approved_value;",
      'await admin.from("translations").select("key");',
    ];
    for (const line of writes) expect(findingsOf(READER, line), line).toHaveLength(1);
  });
});
