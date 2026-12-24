import { describe, expect, it } from "vitest";

import { callableBy, readCatalogue, type Catalogue } from "../doors/catalogue";
import { TREE_SCAN_MS } from "./kit";
import { plantedCatalogue, plantedFunction } from "./planted-functions";

/**
 * Cursor stage 3 x2 (contract 3, INC-1714, INC-1715) — A PUBLIC DOOR TAKES AN AD BY ITS PUBLIC ID.
 *
 * CF-PUBID-1: a door a browser role without a session may call, and every door on the ad page's
 * short list below, takes an ad as text, never as a uuid: the internal id is not on the public page.
 * No allowlist. It reads each function's newest declaration.
 */
export const AD_PAGE_DOORS = ["listing_messaging", "listing_question_ask", "listing_questions"];
const AD_ARGUMENT = /^p_(?:listing|ad)(?:_id|_public_id)?$/;

export function publicIdFindings(catalogue: Catalogue): string[] {
  const findings: string[] = [];
  for (const fn of catalogue.functions.values()) {
    if (!callableBy(fn, "anon") && !AD_PAGE_DOORS.includes(fn.name)) continue;
    fn.argNames.forEach((name, at) => {
      if (AD_ARGUMENT.test(name) && fn.argTypes[at] === "uuid")
        findings.push(`${fn.name} takes ${name} as a uuid`);
    });
  }
  return findings.sort();
}

describe("the ad page's doors take the public id (cursor-stage3-x2)", () => {
  it(
    "CF-PUBID-1 no public reader and no ad-page door takes an ad as a uuid",
    () => {
      const real = readCatalogue(process.cwd());
      const names = [...real.functions.values()].map((fn) => fn.name);
      for (const name of AD_PAGE_DOORS) expect(names).toContain(name);
      expect(publicIdFindings(real)).toEqual([]);
      const planted = plantedCatalogue(
        plantedFunction("probe_reader", "p_listing uuid", "  RETURN '{}';", "anon"),
        plantedFunction("listing_questions", "p_listing uuid", "  RETURN '{}';", "browser"),
        plantedFunction("probe_by_text", "p_listing text", "  RETURN '{}';", "anon"),
        plantedFunction("probe_owner", "p_listing_id uuid", "  RETURN '{}';", "browser"),
      );
      expect(publicIdFindings(planted)).toEqual([
        "listing_questions takes p_listing as a uuid",
        "probe_reader takes p_listing as a uuid",
      ]);
    },
    TREE_SCAN_MS,
  );
});
