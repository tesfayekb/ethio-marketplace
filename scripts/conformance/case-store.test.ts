import { describe, expect, it } from "vitest";

import { callableBy, readCatalogue, type Catalogue } from "../doors/catalogue";
import { TREE_SCAN_MS } from "./kit";
import { sqlCodeOf } from "./migration-reader";
import { plantedCatalogue, plantedFunction } from "./planted-functions";

/**
 * Cursor stage 3 x2 (contract 4) — THE CASES' LETTERS HAVE ONE WRITER, AND A MEMBER NEVER READS A
 * NOTE.
 *
 * - CF-CASE-1: only `case_letter_write` inserts into `staff_case_letters`, and nothing updates or
 *   deletes a letter (a closed case's letters go with its case);
 * - CF-CASE-2: no browser-callable function outside the staff classes reads a letter's words
 *   without leaving the internal notes out.
 *
 * No allowlist. It reads each function's newest declaration.
 */
export const LETTER_WRITER = "case_letter_write";
const WRITES = /\b(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+(?:public\.)?staff_case_letters\b/i;
const READS = /\b(?:FROM|JOIN)\s+(?:public\.)?staff_case_letters\b/i;
const STAFF_DOOR = /\bdoor_context\s*\(\s*'staff(?:-reader)?'/i;
const LEAVES_NOTES = /\bNOT\s+\w*\.?internal\b|\binternal\s*(?:=|IS)\s*(?:NOT\s+TRUE|false)\b/i;
const BODY_READ = /\.body\b|\bbody\b/i;

export function caseFindings(catalogue: Catalogue): string[] {
  const findings: string[] = [];
  for (const fn of catalogue.functions.values()) {
    const code = sqlCodeOf(fn.body);
    if (fn.name !== LETTER_WRITER && WRITES.test(code))
      findings.push(`${fn.name} writes a case's letters`);
    const member =
      (callableBy(fn, "anon") || callableBy(fn, "authenticated")) && !STAFF_DOOR.test(code);
    if (member && READS.test(code) && BODY_READ.test(code) && !LEAVES_NOTES.test(code))
      findings.push(`${fn.name} reads letters for a member with the internal notes`);
  }
  return findings.sort();
}

describe("the cases' letters (cursor-stage3-x2)", () => {
  it(
    "CF-CASE-1 the letters are written by case_letter_write alone",
    () => {
      const real = readCatalogue(process.cwd());
      const writer = [...real.functions.values()].find((fn) => fn.name === LETTER_WRITER);
      expect(WRITES.test(writer?.body ?? "")).toBe(true);
      expect(caseFindings(real)).toEqual([]);
      expect(
        caseFindings(
          plantedCatalogue(
            plantedFunction(
              "case_second_writer",
              "p_case uuid",
              "  INSERT INTO public.staff_case_letters (case_id, body) VALUES (p_case, 'x');",
              "service",
            ),
          ),
        ),
      ).toEqual(["case_second_writer writes a case's letters"]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-CASE-2 no member's reader answers an internal note",
    () => {
      const read = (filter: string) =>
        caseFindings(
          plantedCatalogue(
            plantedFunction(
              "my_case_probe",
              "p_case uuid",
              `  RETURN (SELECT jsonb_agg(l.body) FROM public.staff_case_letters l WHERE l.case_id = p_case${filter});`,
              "browser",
            ),
          ),
        );
      expect(read("")).toEqual([
        "my_case_probe reads letters for a member with the internal notes",
      ]);
      expect(read(" AND NOT l.internal")).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
