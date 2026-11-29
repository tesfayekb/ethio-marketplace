import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "./kit";
import {
  bodyPartitionLiterals,
  functionProblems,
  grantsOn,
  MARKET_COLUMNS,
  MARKET_FUNCTIONS,
  marketFindings,
  sourcePartitionLiterals,
  tableProblems,
} from "./markets";
import { replayDdl } from "./schema-state";

/**
 * Cursor bundle C2b, Part A — THE MARKET REGISTRY. `markets` has its columns and is born closed, its
 * three functions exist with their grants, manifest lines and public-surface lines, and no function
 * body or source file outside src/server/media/ names a storage partition by literal. Each rule is
 * proven on a planted bypass through the same functions.
 */

const GOOD_TABLE = [
  `CREATE TABLE public.markets (${MARKET_COLUMNS.map((name) => `${name} text`).join(", ")});`,
  "ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;",
  "CREATE POLICY a ON public.markets FOR SELECT TO anon, authenticated USING (false);",
  "CREATE POLICY b ON public.markets FOR INSERT TO anon, authenticated WITH CHECK (false);",
  "CREATE POLICY c ON public.markets FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);",
  "CREATE POLICY d ON public.markets FOR DELETE TO anon, authenticated USING (false);",
].join("\n");
const state = (sql: string) => replayDdl([{ file: "x.sql", sql }]);

describe("the market registry (Cursor bundle C2b, Part A)", () => {
  it(
    "CF-MARKETS-1 the tree: the registry is born closed, its functions are granted as designed, no partition is named by literal",
    () => {
      expect(
        marketFindings(
          process.cwd(),
          join(process.cwd(), "scripts/conformance/markets-allowlist.txt"),
        ),
      ).toEqual([]);
      expect(MARKET_FUNCTIONS.map((fn) => fn.name)).toEqual([
        "market_partition",
        "admin_markets",
        "admin_set_market",
      ]);
    },
    TREE_SCAN_MS,
  );

  it("CF-MARKETS-2 the table: a missing or extra column, no row-level security, an open policy or a missing policy is named", () => {
    expect(tableProblems(state(GOOD_TABLE))).toEqual([]);
    expect(tableProblems(state(""))).toEqual(["public.markets does not exist"]);
    expect(tableProblems(state(GOOD_TABLE.replace("legal_entity text, ", "")))).toEqual([
      "markets lacks the column legal_entity",
    ]);
    expect(
      tableProblems(state(GOOD_TABLE.replace("updated_at text", "updated_at text, extra text"))),
    ).toEqual(["markets holds the column extra, which no line names"]);
    expect(tableProblems(state(GOOD_TABLE.replace(/ALTER TABLE.*\n/, "")))).toEqual([
      "markets has no row-level security",
    ]);
    expect(
      tableProblems(
        state(
          GOOD_TABLE.replace(
            "FOR DELETE TO anon, authenticated USING (false)",
            "FOR DELETE TO anon, authenticated USING (true)",
          ),
        ),
      ),
    ).toEqual(["the policy d is not a deny for anon and authenticated"]);
    expect(tableProblems(state(GOOD_TABLE.replace(/CREATE POLICY d.*\n?/, "")))).toEqual([
      "markets holds the policies INSERT,SELECT,UPDATE, not one deny policy per command",
    ]);
  });

  it("CF-MARKETS-3 the grants: a function born executable by PUBLIC and never revoked, a browser grant on the service-only reader, a missing grant", () => {
    const [partition] = MARKET_FUNCTIONS;
    if (partition === undefined) throw new Error("no function");
    const create =
      "CREATE FUNCTION public.market_partition(p_country text) RETURNS text AS $f$ SELECT 1 $f$ LANGUAGE sql;";
    const revoke =
      "REVOKE ALL ON FUNCTION public.market_partition(text) FROM PUBLIC, anon, authenticated;";
    const grant = "GRANT EXECUTE ON FUNCTION public.market_partition(text) TO service_role;";
    const held = (sql: string) => grantsOn([{ sql }], "FUNCTION public.market_partition(text)");
    expect(functionProblems(partition, true, held([create, revoke, grant].join("\n")))).toEqual([]);
    expect(functionProblems(partition, true, held([create, grant].join("\n")))).toEqual([
      "market_partition is executable by PUBLIC",
    ]);
    expect(
      functionProblems(
        partition,
        true,
        held(
          [
            create,
            revoke,
            grant,
            "GRANT EXECUTE ON FUNCTION public.market_partition(text) TO authenticated;",
          ].join("\n"),
        ),
      ),
    ).toEqual(["market_partition is executable by authenticated"]);
    expect(functionProblems(partition, true, held([create, revoke].join("\n")))).toEqual([
      "market_partition is not executable by service_role",
    ]);
    expect(functionProblems(partition, false, held([revoke, grant].join("\n")))).toEqual([
      "market_partition has no declaration",
    ]);
  });

  it("CF-MARKETS-4 a function body that returns 'default' as a partition is named; the registry's own reader is not", () => {
    const planted = new Map([
      ["bad_partition", "DECLARE v_partition text := 'default'; BEGIN RETURN v_partition; END"],
      ["worse_partition", "SELECT 'default' AS file_partition"],
      [
        "market_partition",
        "SELECT m.storage_partition FROM public.markets m WHERE m.country_code = p_country",
      ],
      ["unrelated", "SELECT 'default' AS label, 1 AS rank"],
    ]);
    expect(bodyPartitionLiterals(planted)).toEqual(["bad_partition", "worse_partition"]);
  });

  it("CF-MARKETS-5 the source tree: the files outside src/server/media/ name no partition by literal", () => {
    expect(sourcePartitionLiterals(process.cwd())).toEqual([]);
  });
});
