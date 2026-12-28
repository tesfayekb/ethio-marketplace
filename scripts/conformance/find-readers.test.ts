import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readAllowlist, TREE_SCAN_MS, walkFiles } from "./kit";
import { functionTextsOf } from "./migration-reader";

/**
 * Cursor stage 5 (C5A, ruling 2 point 4) — THE FIND ENGINE'S ONE READERS, judged over each
 * function's newest text in supabase/migrations/.
 *   FRD-1 the answers table `listing_facets` is read by the engine's own functions alone.
 *   FRD-2 `listing_cards` alone builds a listing card (the key `coverPhotoId`); the owner's and the
 *         saver's lists carry other fields and stand on the allowlist.
 *   FRD-4 the rate tables are read by the rate mechanism alone.
 *   FRD-5 the words of an ad, `listing_search`, are read by the search's own functions alone (C5B).
 */

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ALLOWLIST = join(ROOT, "scripts", "conformance", "find-readers-allowlist.txt");

type Rule = { names: RegExp; members: readonly string[] };

const FACETS: Rule = {
  names: /\blisting_facets\b/,
  members: [
    "find_passes",
    "find_passing",
    "listing_facets_refresh",
    "facet_sizes_rebuild",
    "find_facets_off",
    "find_filter_set",
  ],
};
const WORDS: Rule = {
  names: /\blisting_search\b/,
  members: [
    "listing_search_refresh",
    "find_search_off",
    "find_filter_set",
    "find_passing",
    "search_ids",
    "search_count",
    "search_query",
    "search_terms_rebuild",
    "admin_search_languages",
    "admin_search_prepare",
  ],
};
const CARDS: Rule = { names: /'coverPhotoId'\s*,/, members: ["listing_cards"] };
const RATES: Rule = {
  names: /\bfx_(?:hand_)?rates\b(?!\s*\()/,
  members: [
    "fx_rate",
    "fx_day",
    "fx_apply",
    "fx_store",
    "admin_fx_rates",
    "admin_fx_hand_set",
    "admin_fx_hand_clear",
  ],
};
const APPLIED: Rule = {
  names: /\bfx_applied\b/,
  members: ["find_cmp_price", "fx_apply", "admin_fx_rates", "fx_table"],
};

/** Every function whose newest text holds the rule's name and that is no member of it. */
export function outsiders(texts: ReadonlyMap<string, string>, rule: Rule): string[] {
  return [...texts]
    .filter(([fn, text]) => !rule.members.includes(fn) && rule.names.test(text))
    .map(([fn]) => fn)
    .sort();
}

let read: Map<string, string> | undefined;
const tree = (): Map<string, string> =>
  (read ??= functionTextsOf(
    walkFiles([join(ROOT, "supabase", "migrations")], { ext: ["sql"] })
      .sort()
      .map((file) => ({ file, sql: readFileSync(file, "utf8") })),
  ));

const planted = (body: string): Map<string, string> =>
  functionTextsOf([
    {
      file: "001_a.sql",
      sql: `CREATE FUNCTION public.planted_reader() RETURNS jsonb AS $f$\n${body}\n$f$;\n`,
    },
  ]);

describe("the find engine's one readers (cursor-s5-a)", () => {
  it(
    "FRD-1 listing_facets is read by the engine's own functions alone, a planted reader fails",
    () => {
      expect(outsiders(tree(), FACETS)).toEqual([]);
      expect(outsiders(planted("SELECT count(*) FROM public.listing_facets;"), FACETS)).toEqual([
        "planted_reader",
      ]);
      expect(outsiders(planted("SELECT public.listing_facets_refresh(x);"), FACETS)).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "FRD-2 listing_cards alone builds a card, the allowlisted lists aside, a planted builder fails",
    () => {
      const found = outsiders(tree(), CARDS);
      const allowed = readAllowlist(ALLOWLIST, found);
      expect(found.filter((fn) => !allowed.has(fn))).toEqual([]);
      expect(outsiders(planted("SELECT jsonb_build_object('coverPhotoId', 1);"), CARDS)).toEqual([
        "planted_reader",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "FRD-4 the rate tables are read by the rate mechanism alone, a planted reader fails",
    () => {
      expect(outsiders(tree(), RATES)).toEqual([]);
      expect(outsiders(tree(), APPLIED)).toEqual([]);
      expect(outsiders(planted("SELECT per_usd FROM public.fx_hand_rates;"), RATES)).toEqual([
        "planted_reader",
      ]);
      expect(outsiders(planted("SELECT per_usd FROM public.fx_applied;"), APPLIED)).toEqual([
        "planted_reader",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "FRD-5 listing_search is read by the search's own functions alone, a planted reader fails",
    () => {
      expect(outsiders(tree(), WORDS)).toEqual([]);
      expect(outsiders(planted("SELECT s.tsv FROM public.listing_search s;"), WORDS)).toEqual([
        "planted_reader",
      ]);
      expect(outsiders(planted("SELECT public.listing_search_refresh(x);"), WORDS)).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
