import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "./kit";
import {
  dialFindings,
  MARKET_DIALS_ALLOWLIST,
  marketDialOffenders,
  readMigrations,
} from "./market-dials";
import { PLANTED_FILE, plantedFunction } from "./planted-functions";

const ROOT = process.cwd();

/** The planted tree's findings: one function with the body given. */
const planted = (body: string) =>
  dialFindings([
    { file: PLANTED_FILE, sql: plantedFunction("probe_limit", "p_country text", body, "service") },
  ]).map((finding) => finding.what);

describe("a limit is read with its market's row (cursor-stage3-x2)", () => {
  it(
    "CF-MKD-1 no function reads a limit past its market but by a dated allowance",
    () => {
      const findings = dialFindings(readMigrations(ROOT));
      // never vacuous: the census still sees the readers its allowance lines name
      expect(findings.length).toBeGreaterThan(0);
      expect(marketDialOffenders(findings, join(ROOT, MARKET_DIALS_ALLOWLIST))).toEqual([]);

      // planted: a direct read of the limits' table and a call with no country are both refused
      expect(planted("  RETURN (SELECT to_jsonb(d.value) FROM public.screening_dials d);")).toEqual(
        ["reads public.screening_dials"],
      );
      expect(planted("  RETURN to_jsonb(public.screening_dial('messages.per_day'));")).toEqual([
        "calls screening_dial with no country",
      ]);
      expect(
        planted("  RETURN to_jsonb(public.screening_dial('messages.per_day', NULL));"),
      ).toEqual(["calls screening_dial with no country"]);
      expect(
        planted("  RETURN to_jsonb(public.screening_dial('messages.per_day', p_country));"),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
