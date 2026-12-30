import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  bareScopeReads,
  categoryWalks,
  classFindings,
  classLines,
  entersScope,
  namesScope,
  publicReaders,
  sourceNames,
  type ReaderClass,
} from "./catalogue-readers";
import { readAllowlist, TREE_SCAN_MS, walkFiles } from "./kit";
import { functionTextsOf } from "./migration-reader";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const HERE = join(ROOT, "scripts", "conformance");
const CLASSES_FILE = join(HERE, "catalogue-readers.txt");
const ALLOWLIST = join(HERE, "catalogue-readers-allowlist.txt");

let read: Map<string, string> | undefined;
const tree = (): Map<string, string> =>
  (read ??= functionTextsOf(
    walkFiles([join(ROOT, "supabase", "migrations")], { ext: ["sql"] })
      .sort()
      .map((file) => ({ file, sql: readFileSync(file, "utf8") })),
  ));

/** One planted function per name, each with its body. */
const planted = (bodies: Record<string, string>): Map<string, string> =>
  functionTextsOf(
    Object.entries(bodies).map(([name, body]) => ({
      file: `${name}.sql`,
      sql: `CREATE FUNCTION public.${name}() RETURNS jsonb AS ` + `$f$\n${body}\n$f$;\n`,
    })),
  );

const classed = (lines: Record<string, ReaderClass>): Map<string, ReaderClass> =>
  new Map(Object.entries(lines));

const LINKS = "SELECT id FROM public.category_attribute_links;";

const MANIFEST = join(ROOT, "scripts", "doors", "manifest.txt");
const walks = (): string[] => categoryWalks(tree(), publicReaders(readFileSync(MANIFEST, "utf8")));
const walkKey = (walk: string): string => `walk ${walk.slice(0, walk.indexOf(":"))}`;

/** The allowlist both censuses share: a line is stale unless one of them finds it. */
const allowance = () => {
  const classes = classLines(readFileSync(CLASSES_FILE, "utf8"), CLASSES_FILE);
  const findings = classFindings(tree(), classes);
  const keys = [...findings.unscoped, ...walks().map(walkKey)];
  return readAllowlist(ALLOWLIST, keys);
};

describe("the catalogue by market (cursor wider-market core)", () => {
  it(
    "CF-SCOPE-1 every catalogue reader has a class, a market reader resolves",
    () => {
      const classes = classLines(readFileSync(CLASSES_FILE, "utf8"), CLASSES_FILE);
      const findings = classFindings(tree(), classes);
      expect(findings.unclassed).toEqual([]);
      expect(findings.stale).toEqual([]);
      const allowed = allowance();
      expect(findings.unscoped.filter((fn) => !allowed.has(fn))).toEqual([]);

      // Planted: a reader of the links with no line; a market reader that
      // reads the links directly; a line for a function that is not there.
      expect(classFindings(planted({ loose: LINKS }), classed({}))).toEqual({
        unclassed: ["loose"],
        stale: [],
        unscoped: [],
      });
      expect(
        classFindings(planted({ direct: LINKS }), classed({ direct: "market", gone: "staff" })),
      ).toEqual({ unclassed: [], stale: ["gone"], unscoped: ["direct"] });
      // Through the resolver, or through a function that is itself a market
      // reader: both pass. A call of itself is no resolver.
      expect(
        classFindings(
          planted({
            ranked: `${LINKS} SELECT public.catalog_scope_rank(a, b);`,
            through: `${LINKS} SELECT * FROM public.ranked();`,
            itself: `${LINKS} SELECT public.itself();`,
          }),
          classed({ ranked: "market", through: "market", itself: "market" }),
        ).unscoped,
      ).toEqual(["itself"]);
      expect(() => classLines("a | other | why", "planted")).toThrow("unknown class");
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-SCOPE-3 no public reader walks the catalogue one category at a time",
    () => {
      const allowed = allowance();
      expect(walks().filter((walk) => !allowed.has(walkKey(walk)))).toEqual([]);

      // Planted: a public reader that asks for each category, one that does it
      // through a helper, one that reaches only the held builders and one that
      // is no public reader.
      const bodies = planted({
        direct: "SELECT public.category_in_market(c.id, p) FROM public.categories c;",
        through: "SELECT public.helper(p);",
        helper: "SELECT public.effective_category_links_for(c.id, p) FROM c;",
        held: "SELECT public.category_examples_view_build(p);",
        category_examples_view_build: "SELECT public.category_in_market(c.id, p) FROM c;",
        staff_door: "SELECT public.category_example_question(c.id, p) FROM c;",
      });
      expect(categoryWalks(bodies, ["direct", "through", "held"])).toEqual([
        "direct: category_in_market",
        "through: effective_category_links_for",
      ]);
      const manifest = readFileSync(MANIFEST, "utf8");
      expect(publicReaders(manifest)).toContain("category_examples_view");
      expect(publicReaders(manifest)).not.toContain("category_examples_view_build");
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-SCOPE-2 a scope is read by the resolver alone, src/ names none outside the staff consoles",
    () => {
      expect(bareScopeReads(tree())).toEqual([]);
      expect(sourceNames(ROOT)).toEqual([]);

      // Planted: a function that compares the column itself, a third one that
      // reads it, a bare read of an option's cell, a read through json.
      expect(
        bareScopeReads(
          planted({
            compares: "SELECT 1 FROM public.categories c " + "WHERE c.market_scope -> 'only' ? p;",
            gathers: "v := ARRAY[NEW.market_scope]; " + "PERFORM public.catalog_scope_ok(v[1]);",
            cell: "SELECT o -> 'markets' FROM jsonb_array_elements(options) o;",
            json: "SELECT to_jsonb(c) ->> 'market_scope' FROM c;",
            wrapped:
              "SELECT public.catalog_scope_rank(" + "coalesce(c.market_scope, x), p) FROM c;",
          }),
        ),
      ).toEqual([
        "cell: markets",
        "compares: market_scope",
        "gathers: market_scope",
        "json: market_scope",
        "wrapped: market_scope",
      ]);
      // The resolver's argument, the two own reads and an undo door's write
      // pass; a read in an undo door does not.
      const put =
        "INSERT INTO t (a, market_scope, example_use) VALUES " +
        "(1, NULLIF(r.prev->'market_scope', 'null'::jsonb), 'lead') " +
        "ON CONFLICT DO UPDATE SET market_scope = CASE WHEN r.prev ? " +
        "'market_scope' THEN EXCLUDED.market_scope " +
        "ELSE category_attribute_links.market_scope END;";
      expect(
        bareScopeReads(
          planted({
            handed:
              "SELECT public.catalog_scope_rank(c.market_scope, p), " +
              "public.catalog_scope_rank(o.value -> 'markets', p) " +
              "FROM options;",
            category_scope: "SELECT c.market_scope FROM c;",
            catalog_scope_write: "v := NEW.market_scope;",
            admin_undo_attribute_import: put,
            admin_undo_category_import: `${put} SELECT 1 FROM l WHERE l.market_scope IS NULL;`,
          }),
        ),
      ).toEqual(["admin_undo_category_import: market_scope"]);
      // A writer of the closed list assigns it, lists it in an insert, holds it
      // in a revision and hands it to the text form; a comparison still fails.
      const writes =
        "INSERT INTO public.categories (id, market_scope) VALUES (p, q); " +
        "UPDATE public.categories SET market_scope = q WHERE id = p; " +
        "v := jsonb_build_object('market_scope', c.market_scope); " +
        "t := public.catalog_scope_text(c.market_scope);";
      expect(
        bareScopeReads(
          planted({
            admin_set_category_scope_core: writes,
            other_writer: writes,
          }),
        ),
      ).toEqual(["other_writer: market_scope"]);
      expect(
        bareScopeReads(
          planted({
            admin_set_category_scope_core: `${writes} IF c.market_scope = q THEN x; END IF;`,
          }),
        ),
      ).toEqual(["admin_set_category_scope_core: market_scope"]);
      // Planted sources: a route that selects the column, a reader of the
      // cell, an option type that declares it; a market list is no cell.
      const names = (text: string) => namesScope("planted.ts", text);
      expect(names('from("categories").select("id, market_scope");')).toBe(true);
      expect(names('select("options->markets");')).toBe(true);
      expect(names("const only = option.markets;")).toBe(true);
      expect(names("type O = { label_en: string; markets?: J };")).toBe(true);
      expect(names("const n = markets.markets.length; // market_scope")).toBe(false);
      // The staff consoles enter a scope; a visitor's screen, a route and a namesake do not.
      expect(
        [
          "src/lib/market-scope.ts",
          "src/features/admin/market-scope-field.tsx",
          "src/features/admin-attributes/attributes-service.ts",
          "src/features/posting/wizard.tsx",
          "src/features/administered/a.ts",
          "src/routes/api/categories.tree.ts",
          "src/lib/market-scope-view.ts",
        ].map(entersScope),
      ).toEqual([true, true, true, false, false, false, false]);
    },
    TREE_SCAN_MS,
  );
});
