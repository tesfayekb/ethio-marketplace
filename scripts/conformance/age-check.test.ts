import { describe, expect, it } from "vitest";

import { readCatalogue, type Catalogue } from "../doors/catalogue";
import { flaggedPattern } from "../lib/pattern";
import { TREE_SCAN_MS } from "./kit";
import { sqlCodeOf } from "./migration-reader";
import { plantedCatalogue, plantedFunction } from "./planted-functions";

/**
 * Cursor stage 3 x2 (contract 11, DEC-725) — A PAUSE FOR BEING UNDER 18 STANDS ON A QUOTE.
 *
 * CF-AGE-1: a `minor_pauses` row is made live only by `minor_pause_write` and by
 * `minor_pause_resume` (a review putting back a wrongly released pause), each of which asks the
 * one quote check `minor_quote_ok`; `minor_pause_write` is called only by the two named writers
 * (`minor_check_record`, the minute job's, and `admin_standing_decide`, a person's), and
 * `minor_pause_resume` only by `admin_ai_decision_review`. No allowlist.
 */
export const PAUSE_WRITERS = ["minor_pause_write", "minor_pause_resume"];
export const CALLERS: Record<string, readonly string[]> = {
  minor_pause_write: ["minor_check_record", "admin_standing_decide"],
  minor_pause_resume: ["admin_ai_decision_review"],
};
const MAKES_LIVE =
  /\bINSERT\s+INTO\s+(?:public\.)?minor_pauses\b|\bUPDATE\s+(?:public\.)?minor_pauses\b[^;]*?\bended_at\s*=\s*NULL\b/i;
const ASKS_QUOTE = /\bminor_quote_ok\s*\(/i;

export function ageFindings(catalogue: Catalogue): string[] {
  const findings: string[] = [];
  for (const fn of catalogue.functions.values()) {
    const code = sqlCodeOf(fn.body);
    if (MAKES_LIVE.test(code)) {
      if (!PAUSE_WRITERS.includes(fn.name)) findings.push(`${fn.name} writes a pause`);
      else if (!ASKS_QUOTE.test(code)) findings.push(`${fn.name} writes a pause on no quote check`);
    }
    for (const [writer, callers] of Object.entries(CALLERS))
      if (
        fn.name !== writer &&
        !callers.includes(fn.name) &&
        flaggedPattern("i")`\\b${writer}\\s*\\(`.test(code)
      )
        findings.push(`${fn.name} calls ${writer}`);
  }
  return findings.sort();
}

describe("the under-18 pause (cursor-stage3-x2)", () => {
  it(
    "CF-AGE-1 every writer of a pause asks the one quote check, and no third writer exists",
    () => {
      const real = readCatalogue(process.cwd());
      for (const name of [...PAUSE_WRITERS, ...Object.values(CALLERS).flat()])
        expect(
          [...real.functions.values()].map((fn) => fn.name),
          name,
        ).toContain(name);
      expect(ageFindings(real)).toEqual([]);

      const planted = plantedCatalogue(
        plantedFunction(
          "third_writer",
          "p_person uuid",
          "  INSERT INTO public.minor_pauses (person_id) VALUES (p_person);",
          "service",
        ),
        plantedFunction(
          "third_caller",
          "p_check uuid",
          "  PERFORM public.minor_pause_write(p_check, 'x', NULL, NULL);",
          "service",
        ),
        plantedFunction(
          "minor_pause_resume",
          "p_pause uuid",
          "  UPDATE public.minor_pauses p SET ended_at = NULL WHERE p.id = p_pause;",
          "service",
        ),
      );
      expect(ageFindings(planted)).toEqual([
        "minor_pause_resume writes a pause on no quote check",
        "third_caller calls minor_pause_write",
        "third_writer writes a pause",
      ]);
    },
    TREE_SCAN_MS,
  );
});
