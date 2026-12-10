import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ownMarkOf, stampOf } from "./migration-mark";

/**
 * CF-APM-5 (DEC-620) — ONE MARK READER: the staging preflight (scripts/e2e-migration-preflight.ts) and the apply
 * workflow (scripts/ci/apply-migrations.ts) read a migration's declared mark through this module; the newest
 * `migration_marks` literal wins over the pre-check's older mark; a file with none falls back to its stamp.
 */

const PREV = "20261210100000";
const migration = (mark: string, previous: string) =>
  `DO $pre$ BEGIN IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '${previous}') THEN RAISE EXCEPTION 'x'; END IF; END $pre$;\nselect 1;\nINSERT INTO public.migration_marks (version) VALUES ('${mark}') ON CONFLICT DO NOTHING;\n`;

describe("CF-APM-5 one mark reader", () => {
  it("reads the newest literal, falls back to the stamp, and is the preflight's and the apply's reader", () => {
    expect(ownMarkOf(migration("20261210110000", PREV), "20261210064500_x.sql")).toBe(
      "20261210110000",
    );
    expect(ownMarkOf("select 1;", "20250101000000_x.sql")).toBe("20250101000000");
    expect(stampOf("20250101000000_x.sql")).toBe("20250101000000");
    const preflight = readFileSync("scripts/e2e-migration-preflight.ts", "utf8");
    expect(preflight).toContain('import { ownMarkOf, stampOf } from "./lib/migration-mark";');
    expect(preflight).not.toMatch(/matchAll\(\/migration_marks/);
    expect(readFileSync("scripts/ci/apply-migrations.ts", "utf8")).toContain(
      'import { ownMarkOf } from "../lib/migration-mark";',
    );
  });
});
