import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "./kit";
import { replayDdl } from "./schema-state";
import {
  FLOOR,
  grantedTables,
  stampOf,
  tableGaps,
  templateFindings,
  templateGaps,
} from "./schema-template";

/**
 * Cursor bundle C2b, Part C — EVERY NEW TABLE MEETS ONE SCHEMA TEMPLATE. A table created from the
 * floor on has row-level security, its grant lines, created_at and updated_at with the trigger, its
 * country columns classed and, with a person column, its pool-reset-map line. Each rule is proven on a
 * planted table through the same functions.
 */

const GOOD = [
  "CREATE TABLE public.widgets (id uuid PRIMARY KEY, name text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());",
  "ALTER TABLE public.widgets ENABLE ROW LEVEL SECURITY;",
  "REVOKE ALL ON public.widgets FROM PUBLIC, anon, authenticated;",
  "GRANT ALL ON public.widgets TO service_role;",
  "CREATE TRIGGER widgets_updated_at BEFORE UPDATE ON public.widgets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();",
].join("\n");

const gaps = (sql: string, classed: string[] = [], pooled: string[] = []) =>
  tableGaps(
    replayDdl([{ file: "x.sql", sql }]),
    "widgets",
    grantedTables(sql),
    new Set(classed),
    new Set(pooled),
  );

describe("a new table's template (Cursor bundle C2b, Part C)", () => {
  it(
    "CF-SCHEMA-TEMPLATE-1 the tree: every table created from the floor meets the template",
    () => {
      expect(templateFindings(process.cwd())).toEqual([]);
      // The census judges the lane's own tables, and it is not blind: from the first migration of the
      // history the same census finds the tables the template was written after.
      expect(FLOOR).toBe("20261129145000");
      expect(templateFindings(process.cwd(), "00000000000000").length).toBeGreaterThan(0);
      expect(templateGaps(process.cwd()).length).toBeGreaterThan(0);
      expect(stampOf("20261129145300_d612534a-cab2-4a2b-938d-60bf827274e2.sql")).toBe(
        "20261129145300",
      );
    },
    TREE_SCAN_MS,
  );

  it("CF-SCHEMA-TEMPLATE-2 a table without updated_at, its trigger, row-level security or grant lines is named", () => {
    expect(gaps(GOOD)).toEqual([]);
    expect(gaps(GOOD.replace(", updated_at timestamptz NOT NULL DEFAULT now()", ""))).toEqual([
      "widgets: no updated_at column",
    ]);
    expect(gaps(GOOD.replace(/CREATE TRIGGER.*/, ""))).toEqual([
      "widgets: updated_at has no update_updated_at_column trigger",
    ]);
    expect(gaps(GOOD.replace(/ALTER TABLE.*\n/, ""))).toEqual(["widgets: no row-level security"]);
    expect(gaps(GOOD.replace(/REVOKE.*\n|GRANT.*\n/g, ""))).toEqual([
      "widgets: no GRANT or REVOKE line",
    ]);
  });

  it("CF-SCHEMA-TEMPLATE-3 a table with a person column and no pool-reset-map line, or an unclassed country column, is named", () => {
    const person = GOOD.replace("name text", "user_id uuid");
    expect(gaps(person)).toEqual([
      "widgets: holds a person's data and has no line in the pool-reset map",
    ]);
    expect(gaps(person, [], ["widgets"])).toEqual([]);
    const keyed = GOOD.replace("name text", "owner uuid REFERENCES public.profiles(user_id)");
    expect(gaps(keyed)).toEqual([
      "widgets: holds a person's data and has no line in the pool-reset map",
    ]);
    const country = GOOD.replace("name text", "country_code char(2)");
    expect(gaps(country)).toEqual([
      "widgets: the country column country_code is not classed in market-columns.txt",
    ]);
    expect(gaps(country, ["widgets.country_code"])).toEqual([]);
  });
});
