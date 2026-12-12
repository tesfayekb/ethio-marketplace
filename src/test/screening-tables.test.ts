import { describe, expect, it } from "vitest";

import {
  OLDER_THAN_PIPELINE,
  PIPELINE_UNPREFIXED,
  screeningTables,
  screeningTablesOf,
} from "../../e2e/helpers/screening-tables";

describe("INC-1575 — screeningTablesOf", () => {
  it("STB-1 names each prefixed table once, with the unprefixed ones, sorted", () => {
    const tables = screeningTablesOf([
      "CREATE TABLE public.screening_jobs (id uuid);\ncreate table if not exists public.screening_words (w text);",
      "CREATE TABLE public.listing_translations (id uuid);\nCREATE TABLE public.screening_jobs (id uuid);",
    ]);
    expect(tables).toEqual(["listing_translations", "screening_jobs", "screening_words"]);
  });

  it("STB-2 leaves out the older table, a commented one, another schema's and a name that only contains the prefix", () => {
    const tables = screeningTablesOf([
      [
        `CREATE TABLE public.${OLDER_THAN_PIPELINE} (id uuid);`,
        "-- CREATE TABLE public.screening_planted (id uuid);",
        "CREATE TABLE other.screening_elsewhere (id uuid);",
        "CREATE TABLE public.not_screening_here (id uuid);",
        "CREATE TABLE public.e2e_mig_screening_scratch (id uuid);",
      ].join("\n"),
    ]);
    expect(tables).toEqual([]);
  });

  it("STB-3 the repository's migrations name both generations of the pipeline's tables", () => {
    const tables = screeningTables();
    // the base's seven and the seven that came after it
    for (const own of [...PIPELINE_UNPREFIXED, "screening_jobs", "screening_test_runs"])
      expect(tables, `the migrations name ${own}`).toContain(own);
    expect(tables).not.toContain(OLDER_THAN_PIPELINE);
    expect(tables.length).toBeGreaterThanOrEqual(14);
  });
});
