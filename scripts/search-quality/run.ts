/**
 * DEC-918 (cursor-s5-b contract 5) — the runner.
 *   bun scripts/search-quality/run.ts --sql      prints one transaction for psql: the frozen ads as listings of a
 *                                                scratch market, each search asked of search_page, then ROLLBACK
 *   bun scripts/search-quality/run.ts --judge F  judges the answers psql printed into F; exits 1 below a mark
 * Run on a temporary backend only (the smoke lane, bun run db:proof), never on a hosted database.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { judge, readFiles, report, type Ad, type Answer, type Search } from "./judge";

const HERE = dirname(fileURLToPath(import.meta.url));
const file = (name: string) => readFileSync(join(HERE, name), "utf8");

type Option = { value: string; en: string; am: string; aliases: string[] };
type Catalogue = {
  categories: {
    path: string;
    en: string;
    am: string;
    om: string | null;
    posts: boolean;
    properties: string[];
  }[];
  properties: Record<string, { en: string; am: string; type: string; options: Option[] }>;
};

/** A stable uuid for a name of the test. */
const id = (name: string) => {
  const hex = createHash("sha256").update(`search-quality:${name}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
};
const text = (value: string | null) =>
  value === null ? "NULL" : `'${value.replaceAll("'", "''")}'`;
const json = (value: unknown) => `${text(JSON.stringify(value))}::jsonb`;
const slugOf = (path: string) => path.split("/").at(-1) ?? path;
const row = (...cells: (string | number | boolean)[]) => `(${cells.join(", ")})`;

const MARKET = "XZ";
const CURRENCY = "XTS";

function catalogueSql({ categories, properties }: Catalogue): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const [key, p] of Object.entries(properties)) {
    const options = p.options.map((o) => ({
      value: o.value,
      label_en: o.en,
      label_am: o.am,
      aliases: o.aliases,
    }));
    out.push(
      `INSERT INTO public.attributes (id, attr_key, name_en, name_am, attr_type, options) VALUES ${row(text(id(`property:${key}`)), text(`sq-${key}`), text(p.en), text(p.am), text(p.type), json(options))};`,
    );
  }
  for (const c of categories) {
    const slug = slugOf(c.path);
    if (seen.has(slug)) continue;
    seen.add(slug);
    const self = text(id(`category:${slug}`));
    const parent = c.path.includes("/")
      ? text(id(`category:${c.path.split("/").at(-2) ?? ""}`))
      : "NULL";
    out.push(
      `INSERT INTO public.categories (id, name_en, name_am, slug, is_active, allow_listings, display_order) VALUES ${row(self, text(c.en), text(c.am), text(`sq-${slug}`), true, c.posts, 9999)};`,
      `INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES ${row(parent, self, 9999)};`,
    );
    if (c.om !== null) {
      out.push(
        `INSERT INTO public.entity_translations (entity_type, entity_id, field, lang_code, value, status) VALUES ${row("'category'", self, "'name'", "'om'", text(c.om), "'approved'")} ON CONFLICT (entity_type, entity_id, field, lang_code) DO UPDATE SET value = excluded.value, status = 'approved';`,
      );
    }
    c.properties.forEach((key, at) => {
      out.push(
        `INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, display_order) VALUES ${row(self, text(id(`property:${key}`)), true, at + 1)};`,
      );
    });
  }
  return out;
}

function adSql(ad: Ad, at: number): string[] {
  const self = text(id(ad.id));
  const drafted = ad.status === "draft";
  const published = drafted ? "NULL" : `now() - interval '${at + 1} minutes'`;
  const expires = `now() ${ad.status === "expired" ? "- interval '1 day'" : "+ interval '10 days'"}`;
  const answers = Object.fromEntries(Object.entries(ad.answers).map(([k, v]) => [`sq-${k}`, v]));
  return [
    `INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at, published_first_at, expires_at, price_mode, price_amount, price_currency, price_period, attributes, tier) VALUES ${row(self, text(id("seller")), text(id(`category:${slugOf(ad.category)}`)), text(id("city")), text(ad.title), text(ad.description), text(MARKET), text(ad.status), published, published, expires, "'fixed'", ad.price.amount, text(CURRENCY), "'once'", json(answers), text(ad.level))};`,
    ...Object.entries(ad.translations ?? {}).map(
      ([lang, t]) =>
        `INSERT INTO public.listing_translations (listing_id, language, fingerprint, title, description, checked) VALUES ${row(self, text(lang), text(createHash("sha256").update(t.title).digest("hex")), text(t.title), text(t.description), true)};`,
    ),
  ];
}

export function sqlOf(ads: Ad[], searches: Search[], catalogue: Catalogue): string {
  const user = text(id("seller"));
  const [region, city] = [text(id("region")), text(id("city"))];
  const asked = searches.map((s) => row(text(s.id), text(s.q))).join(", ");
  return [
    "\\set ON_ERROR_STOP 1",
    "BEGIN;",
    "SET LOCAL request.jwt.claims = '{}';",
    // The probes read three languages; the switch is this transaction's alone.
    "UPDATE public.languages SET enabled_public = true WHERE code = 'om';",
    `INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES (${user}, 'search-quality@example.invalid', '{}', 'authenticated', 'authenticated', now(), now());`,
    `INSERT INTO public.currencies (code, name_en, minor_units, display_order) VALUES ('${CURRENCY}', 'search-quality', 2, 901);`,
    `INSERT INTO public.countries (code, name_en, is_active, currency_code) VALUES ('${MARKET}', 'search-quality', true, '${CURRENCY}');`,
    `INSERT INTO public.markets (country_code, status) VALUES ('${MARKET}', 'open') ON CONFLICT DO NOTHING;`,
    `UPDATE public.locations SET is_active = true WHERE country_code = '${MARKET}' AND level = 'country';`,
    `INSERT INTO public.locations (id, level, country_code, name_en, slug, is_active, parent_id) SELECT ${region}, 'region', '${MARKET}', 'search-quality region', 'sq-r', true, l.id FROM public.locations l WHERE l.country_code = '${MARKET}' AND l.level = 'country';`,
    `INSERT INTO public.locations (id, level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng) VALUES (${city}, 'city', '${MARKET}', 'search-quality city', 'sq-c', true, ${region}, 9, 38);`,
    "INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES ('sq_reach', 'reach', 'sq', 30, true, true, false, 9001);",
    `INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES ('${MARKET}', 5000, 'sq_reach');`,
    ...catalogueSql(catalogue),
    "DO $$ BEGIN PERFORM public.catalog_find_refresh(true); END $$;",
    ...ads.flatMap(adSql),
    "DO $$ BEGIN PERFORM public.search_terms_rebuild(); END $$;",
    // Asked where the ads stand, and nowhere wider: no ad of the database takes part.
    `SELECT q.id || chr(9) || (public.search_page(q.words, NULL, ${city}, '{"here":true}', NULL, 10) - 'levels')::text FROM (VALUES ${asked}) AS q(id, words);`,
    "ROLLBACK;",
    "",
  ].join("\n");
}

/** psql's lines back to answers; an ad the corpus does not hold keeps its uuid, so it is never mistaken. */
export function answersOf(lines: string, ads: Ad[]): Map<string, Answer> {
  const names = new Map(ads.map((ad) => [id(ad.id), ad.id]));
  const answers = new Map<string, Answer>();
  for (const line of lines.split("\n")) {
    const tab = line.indexOf("\t");
    if (tab < 0) continue;
    const page = JSON.parse(line.slice(tab + 1)) as {
      cards: { id: string }[];
      usedQuery: string;
      relaxed: boolean;
    };
    answers.set(line.slice(0, tab), {
      ads: page.cards.map((card) => names.get(card.id) ?? card.id),
      usedQuery: page.usedQuery,
      relaxed: page.relaxed,
    });
  }
  return answers;
}

if (import.meta.main) {
  const { ads, searches } = readFiles(file("corpus.jsonl"), file("set.jsonl"));
  const [mode, path] = process.argv.slice(2);
  if (mode === "--sql") {
    process.stdout.write(sqlOf(ads, searches, JSON.parse(file("catalogue.json")) as Catalogue));
  } else if (mode === "--judge" && path !== undefined) {
    const verdict = judge(searches, answersOf(readFileSync(path, "utf8"), ads));
    console.log(report(verdict).join("\n"));
    if (verdict.failures.length > 0) process.exit(1);
  } else {
    console.error("usage: run.ts --sql | --judge <file>");
    process.exit(2);
  }
}
