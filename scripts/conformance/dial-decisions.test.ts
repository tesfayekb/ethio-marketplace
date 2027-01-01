import { describe, expect, it, vi } from "vitest";
import { dialDecisionFindings, migrationSeedFiles, seededValue } from "./dial-decisions";
import { TREE_SCAN_MS } from "./kit";

// the first test reads every migration: it runs under the scan's own limit (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

const seed = {
  file: "1.sql",
  sql: "INSERT INTO public.screening_dials (dial, country_code, value) VALUES\n  ('e2e_dial', NULL, 3);",
};

describe("a dial whose decision names its number is seeded with it (INC-1703)", () => {
  it("SEC3-D1 the migrations seed every listed dial with its decision's number", () => {
    expect(dialDecisionFindings(migrationSeedFiles())).toEqual([]);
  });

  it("SEC3-D2 a planted seed at another number is refused; the later update heals it; a proof and a comment write nothing", () => {
    const decided = [{ dial: "e2e_dial", value: 10, decision: "DEC-0" }];
    expect(dialDecisionFindings([seed], decided)).toEqual([
      "e2e_dial: DEC-0 names 10, the migrations seed 3",
    ]);
    const heal = {
      file: "2.sql",
      sql: "CREATE TEMPORARY VIEW due AS SELECT id FROM public.screening_dials WHERE dial = 'e2e_dial';\nUPDATE public.screening_dials d SET value = 10 WHERE d.id IN (SELECT id FROM due);",
    };
    expect(dialDecisionFindings([seed, heal], decided)).toEqual([]);
    const proof = {
      file: "3.sql",
      sql: "DO $$\nBEGIN\n  UPDATE public.screening_dials SET value = 1 WHERE dial = 'e2e_dial';\nEND $$;\n-- UPDATE public.screening_dials SET value = 2 WHERE dial = 'e2e_dial';",
    };
    expect(seededValue([seed, heal, proof], "e2e_dial")).toBe(10);
    const elsewhere = {
      file: "4.sql",
      sql: "SELECT 1 FROM public.screening_dials WHERE dial = 'e2e_dial';\nUPDATE public.screening_dials SET value = 5 WHERE dial = 'other_dial';\nUPDATE public.screening_dials SET value = 6 WHERE dial = 'e2e_dial' AND country_code = 'XX';\nUPDATE public.screening_dials SET value = 8 WHERE dial = 'e2e_dial' AND country_code IN ('XX', 'YY');\nUPDATE public.screening_dials SET value = 9 WHERE dial = 'e2e_dial' AND country_code IS NOT NULL;",
    };
    expect(seededValue([seed, heal, elsewhere], "e2e_dial")).toBe(10);
    const listed = {
      file: "5.sql",
      sql: "UPDATE public.screening_dials SET floor = 0, value = 7 WHERE dial = 'e2e_dial';",
    };
    expect(seededValue([seed, heal, listed], "e2e_dial")).toBe(7);
    expect(dialDecisionFindings([], decided)).toEqual([
      "e2e_dial: DEC-0 names 10, the migrations seed nothing",
    ]);
  });
});
