import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "./kit";
import {
  CLASSES,
  columnProblems,
  countryColumns,
  isCountryColumn,
  marketColumnFindings,
  readLines,
} from "./market-columns";
import { replayDdl } from "./schema-state";

/**
 * Cursor bundle C2b, Part B — A PER-MARKET ROW NAMES A MARKET. Every country column of a public table
 * is classed; a market column references markets and carries the row check. Each rule is proven on a
 * planted bypass through the same functions.
 */

const SQL = [
  "CREATE TABLE public.markets (country_code char(2) PRIMARY KEY);",
  "CREATE TABLE public.package_prices (id int, country_code char(2) NULL REFERENCES public.markets(country_code));",
  "CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.package_prices FOR EACH ROW EXECUTE FUNCTION public.market_row_check('country_code');",
  "CREATE TABLE public.listings (home_country_code char(2) NOT NULL);",
].join("\n");
const LINES = [
  "markets.country_code | reference | the registry's key",
  "package_prices.country_code | market | a setting of one market",
  "listings.home_country_code | residency | where the ad's data lives",
].join("\n");
const state = (sql: string) => replayDdl([{ file: "x.sql", sql }]);
const problems = (sql: string, lines: string, references = ["package_prices.country_code"]) =>
  columnProblems(state(sql), readLines(lines), new Set(references));

describe("a per-market row names a market (Cursor bundle C2b, Part B)", () => {
  it(
    "CF-MARKET-COLUMNS-1 the tree: every country column is classed, every market column references markets and carries the row check",
    () => {
      expect(
        marketColumnFindings(
          process.cwd(),
          join(process.cwd(), "scripts/conformance/market-columns.txt"),
        ),
      ).toEqual([]);
      expect(CLASSES).toEqual(["market", "residency", "reference"]);
    },
    TREE_SCAN_MS,
  );

  it("CF-MARKET-COLUMNS-2 a new table with a country column and no line is named", () => {
    expect(problems(SQL, LINES)).toEqual([]);
    expect(countryColumns(state(SQL))).toEqual([
      "listings.home_country_code",
      "markets.country_code",
      "package_prices.country_code",
    ]);
    const planted = `${SQL}\nCREATE TABLE public.offers (id int, country_code char(2));`;
    expect(problems(planted, LINES)).toEqual([
      "offers.country_code is a country column with no line in market-columns.txt",
    ]);
    const scoped = `${SQL}\nALTER TABLE public.listings ADD COLUMN scope_country char(2);`;
    expect(problems(scoped, LINES)).toEqual([
      "listings.scope_country is a country column with no line in market-columns.txt",
    ]);
    expect(isCountryColumn("country")).toBe(false);
    expect(isCountryColumn("country_codes")).toBe(false);
  });

  it("CF-MARKET-COLUMNS-3 a line for a missing column, a wrong class or a repeated key is named", () => {
    expect(problems(SQL, `${LINES}\ngone.country_code | market | x`)).toEqual([
      "gone.country_code is classed but is no country column",
    ]);
    expect(problems(SQL, LINES.replace("| residency |", "| elsewhere |"))).toEqual([
      "listings.home_country_code has the class elsewhere, not one of market, residency, reference",
    ]);
    expect(problems(SQL, `${LINES}\nlistings.home_country_code | residency | again`)).toEqual([
      "market-columns.txt:4 names listings.home_country_code twice",
    ]);
    expect(() => readLines("listings.home_country_code | residency")).toThrow(
      "three non-empty cells",
    );
  });

  it("CF-MARKET-COLUMNS-4 a market column that references no market, or carries no row check, is named", () => {
    expect(problems(SQL, LINES, [])).toEqual([
      "package_prices.country_code is a market column and does not reference markets",
    ]);
    const bare = SQL.split("\n")
      .filter((line) => !line.startsWith("CREATE TRIGGER"))
      .join("\n");
    expect(problems(bare, LINES)).toEqual([
      "package_prices.country_code is a market column and carries no market_row_check trigger",
    ]);
    const other = SQL.replace("UPDATE OF country_code", "UPDATE OF id");
    expect(problems(other, LINES)).toEqual([
      "package_prices.country_code is a market column and carries no market_row_check trigger",
    ]);
  });
});
