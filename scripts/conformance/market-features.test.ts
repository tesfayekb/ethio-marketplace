import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { catalogueOf, type Catalogue } from "../doors/catalogue";
import { flaggedPattern } from "../lib/pattern";
import { TREE_SCAN_MS, walkFiles } from "./kit";
import { sqlCodeOf } from "./migration-reader";
import { PLANTED_FILE, plantedCatalogue, plantedFunction } from "./planted-functions";

/**
 * Cursor stage 3 x2 (contract 2) — A MARKET'S SWITCH IS READ THROUGH ITS ONE READER, AND EVERY
 * MARKET HAS EVERY ROW.
 *
 * - CF-MKF-1: no function but the feature's own reads the `state` of `market_features` (a screen
 *   or a door asks `market_feature_on`, which falls back to the row for every other market);
 * - CF-MKF-2: the fill trigger stands on `markets` and on `market_feature_kinds`, so a new market
 *   has every feature and a new feature every market, and no function deletes a row. The rows
 *   themselves were checked by their migration's own proof.
 *
 * No allowlist. It reads each function's newest declaration.
 */
export const FEATURE_FUNCTIONS = [
  "market_feature_on",
  "market_feature_row",
  "market_features_of",
  "market_feature_write",
  "market_features_open",
  "market_features_fill",
];
const READS =
  /\b(?:FROM|JOIN|UPDATE)\s+(?:public\.)?market_features\b(?:\s+(?:AS\s+)?([a-z_]+))?/gi;
const KEYWORDS = /^(?:where|set|join|on|for|order|group|limit|left|inner)$/i;

export function readsSwitch(body: string): boolean {
  const code = sqlCodeOf(body);
  return [...code.matchAll(READS)].some((hit) => {
    const alias = hit[1] !== undefined && !KEYWORDS.test(hit[1]) ? hit[1] : null;
    return alias === null
      ? /(?<![.\w])state\b|\bSELECT\s+\*/i.test(code)
      : flaggedPattern("i")`\\b${alias}\\.(?:state\\b|\\*)`.test(code);
  });
}

export function featureFindings(catalogue: Catalogue): string[] {
  const findings: string[] = [];
  for (const fn of catalogue.functions.values()) {
    if (!FEATURE_FUNCTIONS.includes(fn.name) && readsSwitch(fn.body))
      findings.push(`${fn.name} reads a market's switch past market_feature_on`);
    if (/\bDELETE\s+FROM\s+(?:public\.)?market_features\b/i.test(sqlCodeOf(fn.body)))
      findings.push(`${fn.name} deletes a market's feature row`);
  }
  return findings.sort();
}

/** The tables whose fill trigger stands after every file, in the files' order. */
export function filledTables(files: ReadonlyArray<string>): string[] {
  const standing = new Set<string>();
  const statements =
    /\bDROP\s+TRIGGER\s+(?:IF\s+EXISTS\s+)?market_features_fill\s+ON\s+(?:public\.)?(\w+)|\bCREATE\s+(?:OR\s+REPLACE\s+)?TRIGGER\s+market_features_fill\s+AFTER\s+INSERT\s+ON\s+(?:public\.)?(\w+)/gi;
  for (const sql of files)
    for (const hit of sqlCodeOf(sql).matchAll(statements)) {
      if (hit[1] !== undefined) standing.delete(hit[1]);
      if (hit[2] !== undefined) standing.add(hit[2]);
    }
  return [...standing].sort();
}

const ROOT = process.cwd();
const migrations = () =>
  walkFiles([join(ROOT, "supabase", "migrations")], { ext: ["sql"] }).map((file) => ({
    file: file.slice(ROOT.length + 1),
    sql: readFileSync(file, "utf8"),
  }));
const BOTH = ["market_feature_kinds", "markets"];

describe("a market's features (cursor-stage3-x2)", () => {
  it(
    "CF-MKF-1 no function reads a market's switch but through the feature reader",
    () => {
      expect(featureFindings(catalogueOf(migrations()))).toEqual([]);
      const planted = plantedCatalogue(
        plantedFunction(
          "probe_gate",
          "p_country text",
          "  RETURN (SELECT to_jsonb(f.state = 'on') FROM public.market_features f WHERE f.country_code = p_country);",
          "service",
        ),
      );
      expect(featureFindings(planted)).toEqual([
        "probe_gate reads a market's switch past market_feature_on",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-MKF-2 a new market and a new feature are filled with every row, and no row is deleted",
    () => {
      const files = migrations().map((entry) => entry.sql);
      expect(filledTables(files)).toEqual(BOTH);
      // a market left with a row missing: its trigger gone, or its row deleted
      expect(
        filledTables([...files, "DROP TRIGGER market_features_fill ON public.markets;"]),
      ).toEqual(["market_feature_kinds"]);
      expect(
        featureFindings(
          catalogueOf([
            {
              file: PLANTED_FILE,
              sql: plantedFunction(
                "probe_forget",
                "p_country text",
                "  DELETE FROM public.market_features WHERE country_code = p_country;",
                "service",
              ),
            },
          ]),
        ),
      ).toEqual(["probe_forget deletes a market's feature row"]);
    },
    TREE_SCAN_MS,
  );
});
