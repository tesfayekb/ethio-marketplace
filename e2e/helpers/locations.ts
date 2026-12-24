import { type Locator, type Page } from "@playwright/test";

import { expect } from "../fixtures";
import { isCardTwin } from "./layout";
import { assertNoStringifiedLeak, settled } from "./ui";
import { isUserAssigned, readAnchor, scratchCountryCode, seedCountry } from "./countries";
import { likePrefix, SCRATCH_PREFIXES } from "./scratch";
import { adminClient } from "./users";
import { chunkByLength } from "./chunk-by-length";
import { deadlineFetch } from "./deadline-fetch";
import { errorText } from "../../src/lib/error-text";

/**
 * LOCATIONS ERA L2a — SHARED LOCATIONS-CONSOLE HELPERS.
 *
 * Mirrors e2e/helpers/categories.ts 1:1 (B3): twin-aware locators, the fixture
 * law (scratch slug → destroyLocation, child-first), DB truth through the
 * service client (J4) and a dump on every failure path.
 *
 * IDENTITY (J1) — every scratch row's SLUG starts `e2e-` and carries run ×
 * job (E2E_SHARD) × worker × tag, and its NAME carries the `E2E-Scratch-`
 * prefix the reaper and the human eye both read. The console's row key is the
 * SLASH PATH of slugs, because a slug is only unique among its siblings.
 */

export const RUN = process.env["E2E_SHARD"] ?? "local";

export function rand() {
  return Math.random().toString(36).slice(2, 8);
}

/** A scratch slug: `e2e-loc-<run>-<worker>-<tag>-<rand>` (J1). */
export function scratchSlug(tag: string) {
  const worker = process.env["TEST_WORKER_INDEX"] ?? "0";
  return `${SCRATCH_PREFIXES.location}${RUN}-${worker}-${tag}-${rand()}`
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
}

/**
 * The name the console types. The door derives the slug from the name, and the
 * derivation is the identity map on `[a-z0-9-]`, so a lower-cased scratch slug
 * used AS the name keeps the fixture namespaced without guessing the server.
 * `E2E-Scratch-` is prepended only where a test needs the human-readable form;
 * the reaper's predicate is the SLUG prefix (DEC-062 delta, L2a).
 */
export function scratchName(tag: string) {
  return scratchSlug(tag);
}

/** The Tree tab's twin boundary: the roster keeps cards through `lg`. */
export const TWIN_BOUNDARY = 1024;

export function surface(page: Page): Locator {
  return isCardTwin(page, TWIN_BOUNDARY)
    ? page.getByTestId("data-table-cards")
    : page.getByRole("table");
}

/** The console's row id is the slash key with `/` → `__`. */
export function keyTestId(key: string) {
  return key.replace(/\//g, "__");
}

export function locationRow(page: Page, key: string): Locator {
  const id = `location-${keyTestId(key)}`;
  return surface(page).getByTestId(isCardTwin(page, TWIN_BOUNDARY) ? `${id}-card` : id);
}

/** The actions REGION differs per twin: card sibling vs table cell. */
export function actionsOf(page: Page, key: string): Locator {
  const id = `location-${keyTestId(key)}`;
  return surface(page).getByTestId(
    isCardTwin(page, TWIN_BOUNDARY) ? `${id}-actions` : `${id}-actions-cell`,
  );
}

/**
 * Bundle 11 B1 — the row's Edit icon (RowActions); the editor's verb bar still
 * carries every verb, so `verb()` below still reaches them.
 */
export function editButton(page: Page, key: string): Locator {
  return actionsOf(page, key).getByTestId(`location-actions-${keyTestId(key)}-edit`);
}

/** Bundle 11 B1 — the row's red Delete icon (RowActions). */
export function deleteButton(page: Page, key: string): Locator {
  return actionsOf(page, key).getByTestId(`location-actions-${keyTestId(key)}-delete`);
}

/** Bundle 11 B1 — opens the row's three-dots menu and picks an item. */
export async function rowMenu(page: Page, key: string, item: string) {
  const id = `location-actions-${keyTestId(key)}`;
  await actionsOf(page, key).getByTestId(`${id}-more`).click();
  await page.getByTestId(`${id}-more-${item}`).click();
}

/** A verb of the OPEN editor's bar — exactly one match per name (J5). */
export function verb(page: Page, name: string): Locator {
  return page.getByTestId("location-verb-bar").getByTestId(`location-verb-${name}`);
}

export async function dialogDump(page: Page, label: string): Promise<string> {
  const open = await page.evaluate(() =>
    [...document.querySelectorAll('[data-testid$="-dialog"],[data-testid="location-editor"]')].map(
      (node) => ({
        testid: node.getAttribute("data-testid"),
        openedBy: node.getAttribute("data-opened-by"),
      }),
    ),
  );
  const rendered =
    open.length === 0
      ? "none"
      : open.map((entry) => `${entry.testid} opened-by=${entry.openedBy ?? "?"}`).join(" | ");
  return `[dialog-dump ${label}] open dialogs: ${rendered}`;
}

/**
 * L2b-C1 — THE PICKER OPENS ON "ALL COUNTRIES". A test about ONE market's tree
 * therefore names its market first; the default itself is asserted by LT-13.
 */
export async function selectMarket(page: Page, code: string) {
  const picker = page.getByTestId("location-country-filter");
  await expect(picker).toBeVisible({ timeout: 20000 });
  await picker.selectOption(code);
}

/** SEARCH IS THE ANCHOR — never page position (the categories precedent). */
export async function findRow(page: Page, key: string, needle?: string): Promise<Locator> {
  const leaf = key.split("/").slice(-1)[0] ?? key;
  await page.getByTestId("location-search").fill(needle ?? leaf);
  const row = locationRow(page, key);
  try {
    await expect(row).toBeVisible({ timeout: 20000 });
  } catch (error) {
    throw new Error(`${errorText(error)}\n${await dialogDump(page, `findRow(${key})`)}`);
  }
  await assertNoStringifiedLeak(page, `findRow(${key})`);
  return row;
}

/** Opens a row's EDITOR — the one surface every verb hangs off (CT-8 mirror). */
export async function openEditor(page: Page, key: string) {
  await editButton(page, key).click();
  try {
    await expect(page.getByTestId("location-editor")).toBeVisible({ timeout: 20000 });
  } catch (error) {
    throw new Error(`${errorText(error)}\n${await dialogDump(page, `openEditor(${key})`)}`);
  }
  await settled(page);
}

/** Opens the editor of `key` and clicks one of its verbs. */
export async function openVerb(page: Page, key: string, name: string, needle?: string) {
  await findRow(page, key, needle);
  await openEditor(page, key);
  await verb(page, name).click();
}

/**
 * R-LT13 — DB TRUTH for the all-countries roster: how many ACTIVE places the
 * roster renders and which markets they belong to. LT-13 reads the spanning
 * claim from here rather than from page-1 presence, which the door's
 * country-code order and another run's fixtures both move (J4/J6).
 *
 * Market ANCHORS (level `country`) are excluded, because the roster hides them:
 * the count must be the rendered set, not the table.
 */
export async function activeRosterSpan(): Promise<{ total: number; countries: string[] }> {
  const { data, error } = await adminClient()
    .from("locations")
    .select("country_code")
    .eq("is_active", true)
    .neq("level", "country");
  if (error) throw new Error(`[e2e:l2b] counting active places failed: ${error.message}`);
  const rows = data ?? [];
  return {
    total: rows.length,
    countries: [...new Set(rows.map((row) => row.country_code))].sort(),
  };
}

/**
 * L2a-R / LT-11 — THE OPEN MARKETS, from DB TRUTH (J4/J6).
 *
 * A test may never name a market by hand and may never pick one by POSITION in
 * the console's select: the roster's order is `is_active DESC, name_en, code`, so
 * another run's scratch market can sit at any index and the index that used to be
 * "a different market" can be the SELECTED one. The set is therefore read through
 * the service client and a market is chosen by VALUE.
 */
export async function openMarketCodes(options: { realOnly?: boolean } = {}): Promise<string[]> {
  const { data, error } = await adminClient()
    .from("countries")
    .select("code")
    .eq("is_active", true);
  if (error) throw new Error(`[e2e:l2a] reading the open markets failed: ${error.message}`);
  const codes = (data ?? []).map((row) => row.code).sort();
  // INC-551 — `realOnly` leaves out other tests' scratch markets (user-assigned
  // codes): one is open only for a moment, may have no anchor yet and is reaped
  // by its own test, so a test that needs "another market" for its whole run
  // picks a real one (G28: never a row another test's fixture can crowd).
  return options.realOnly === true ? codes.filter((code) => !isUserAssigned(code)) : codes;
}

/** DB truth (J4): the scratch location row read through the service client. */
export async function readLocation(slug: string) {
  const { data, error } = await adminClient()
    .from("locations")
    .select(
      "id, parent_id, level, country_code, region_id, city_id, slug, name_en, iso_3166_2, aliases, display_order, center_lat, center_lng, is_active, source",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`[e2e:l2a] reading ${slug} failed: ${error.message}`);
  return data;
}

/** DB truth (J4): the entity translations of a location row. */
export async function readLocationTranslations(locationId: string) {
  const { data, error } = await adminClient()
    .from("entity_translations")
    .select("field, lang_code, value, status")
    .eq("entity_type", "location")
    .eq("entity_id", locationId);
  if (error) throw new Error(`[e2e:l2a] reading translations failed: ${error.message}`);
  return data ?? [];
}

/**
 * Destroys a scratch row CHILD-FIRST, translations before rows, so a nested
 * chain never fails on its own descendants. Only ever called on `e2e-` slugs.
 */
export async function destroyLocation(slug: string) {
  if (!slug.startsWith(SCRATCH_PREFIXES.dash)) {
    throw new Error(`[e2e:l2a] refusing to destroy ${slug}`);
  }
  const supabase = adminClient();
  const row = await readLocation(slug);
  if (!row) return;

  const descendants: string[] = [];
  let frontier = [row.id];
  for (let depth = 0; depth < 4 && frontier.length > 0; depth += 1) {
    const next: string[] = [];
    for (const parentBatch of chunkByLength(frontier)) {
      const { data, error } = await supabase
        .from("locations")
        .select("id")
        .in("parent_id", parentBatch);
      if (error) throw new Error(`[e2e:reap] descendants of ${slug} failed: ${error.message}`);
      next.push(...(data ?? []).map((child) => child.id));
    }
    frontier = next;
    descendants.push(...frontier);
  }
  // Deepest first: the ancestry guard refuses a parent while a child stands.
  for (const id of [...descendants.reverse(), row.id]) {
    const translations = await supabase
      .from("entity_translations")
      .delete()
      .eq("entity_type", "location")
      .eq("entity_id", id);
    if (translations.error) {
      throw new Error(`[e2e:reap] translations of ${id} failed: ${translations.error.message}`);
    }
    const deleted = await supabase.from("locations").delete().eq("id", id);
    if (deleted.error)
      throw new Error(`[e2e:reap] location ${id} failed: ${deleted.error.message}`);
  }
}

/**
 * An ACTIVE seeded region of a market, to parent scratch rows onto — a real
 * reference row, read never written (J3).
 */
export async function regionUnder(countryCode: string) {
  const { data, error } = await adminClient()
    .from("locations")
    .select("id, slug, name_en")
    .eq("country_code", countryCode)
    .eq("level", "region")
    .eq("is_active", true)
    .not("slug", "like", likePrefix(SCRATCH_PREFIXES.dash))
    .order("display_order")
    // INC-379: a tie on display_order must not make the pick vary by run.
    .order("slug")
    .limit(1)
    .maybeSingle();
  if (error || !data) {
    throw new Error(`[e2e:l2a] no active region in ${countryCode}: ${error?.message ?? "no row"}`);
  }
  return data;
}

/** The rendered key of one stable region; country anchors themselves stay hidden. */
export async function regionKeyUnder(countryCode: string) {
  const [anchor, region] = await Promise.all([anchorOf(countryCode), regionUnder(countryCode)]);
  return `${anchor.slug}/${region.slug}`;
}

/** The market anchor row (level `country`) of a market. */
export async function anchorOf(countryCode: string) {
  const { data, error } = await adminClient()
    .from("locations")
    .select("id, slug, name_en")
    .eq("country_code", countryCode)
    .eq("level", "country")
    .maybeSingle();
  if (error || !data) {
    throw new Error(`[e2e:l2a] no anchor in ${countryCode}: ${error?.message ?? "no row"}`);
  }
  return data;
}

/** The public tree's version, so a poll waits on a CHANGE, never on a clock. */
export async function treeVersion(page: Page, countryCode: string): Promise<string | null> {
  const response = await page.request.get(`/api/locations/${countryCode}`);
  if (!response.ok()) return null;
  const body = (await response.json()) as { version?: string };
  return body.version ?? null;
}

/** The public tree's slugs, in the route's own order. */
export async function treeSlugs(page: Page, countryCode: string): Promise<string[]> {
  const response = await page.request.get(`/api/locations/${countryCode}`);
  if (!response.ok()) return [];
  const body = (await response.json()) as { nodes?: { slug: string }[] };
  return (body.nodes ?? []).map((node) => node.slug);
}

/**
 * L4b — AN ACTIVE SCRATCH CHAIN region → city → sub-city under a market, so the
 * shell's cascade has a FOURTH step to render (J1: `e2e-` slugs, run × worker ×
 * tag; J3: no reference row is written). Delete with `destroyLocation(region)`,
 * which is already child-first.
 */
export async function seedScratchChain(countryCode: string) {
  const supabase = adminClient();
  const anchor = await anchorOf(countryCode);
  // A city and a sub-city carry coordinates or the trigger refuses
  // `missingCoordinates` — the fixture obeys the same door as the console.
  const insert = async (level: string, parentId: string, tag: string) => {
    const slug = scratchSlug(tag);
    const needsPoint = level === "city" || level === "sub_city";
    const { data, error } = await supabase
      .from("locations")
      .insert({
        parent_id: parentId,
        level,
        country_code: countryCode,
        slug,
        name_en: slug,
        is_active: true,
        source: "admin",
        center_lat: needsPoint ? 9.03 : null,
        center_lng: needsPoint ? 38.74 : null,
      })
      .select("id, slug, name_en")
      .single();
    if (error || !data) {
      throw new Error(`[e2e:l4b] seeding ${level} failed: ${error?.message ?? "no row"}`);
    }
    return data;
  };
  const region = await insert("region", anchor.id, "ls-region");
  const city = await insert("city", region.id, "ls-city");
  const subCity = await insert("sub_city", city.id, "ls-sub");
  return { anchor, region, city, subCity };
}

/**
 * L4b-2 — A SCRATCH REGION + CITY shaped for the GUESS: the region carries an
 * `iso_3166_2` code of its own and the city carries a CENTRE and a letters-only
 * name, so the geometry, region-code and city-name branches each have a target
 * that is a scratch row and never a reference row (J3). Delete with
 * `destroyLocation(region.slug)`, which is already child-first.
 *
 * `regionCode` is a scratch code (never a real ISO subdivision) and `cityName`
 * is letters and spaces only, because the judge validates `cf-ipcity` as a name.
 */
export async function seedGuessFixture(countryCode: string, point: { lat: number; lng: number }) {
  const supabase = adminClient();
  // INC-428 class rule: this fixture owns a fixed slot (a map point). Clear
  // scratch cities left at exactly this point by a cancelled run (> 10 min
  // old), child first through destroyLocation of their scratch region.
  const staleCutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const stale = await supabase
    .from("locations")
    .select("slug, parent_id")
    .like("slug", likePrefix(SCRATCH_PREFIXES.dash))
    .eq("country_code", countryCode)
    .eq("center_lat", point.lat)
    .eq("center_lng", point.lng)
    .lt("created_at", staleCutoff);
  if (stale.error) throw new Error(`[e2e:l4b2] stale read failed: ${stale.error.message}`);
  for (const row of stale.data ?? []) {
    const parent = row.parent_id
      ? await supabase.from("locations").select("slug").eq("id", row.parent_id).maybeSingle()
      : null;
    if (parent?.error)
      throw new Error(`[e2e:l4b2] stale parent read failed: ${parent.error.message}`);
    const parentSlug = parent?.data?.slug;
    await destroyLocation(parentSlug?.startsWith(SCRATCH_PREFIXES.dash) ? parentSlug : row.slug);
  }
  const anchor = await anchorOf(countryCode);
  const regionSlug = scratchSlug("gs-region");
  const citySlug = scratchSlug("gs-city");
  const suffix = rand().replace(/[^a-z]/g, "") + "qx";
  // LS-7 (bundle 11 B3) — the code is unique across every live scratch region
  // (locations_iso_3166_2_unique); two random letters (676 values) collided with
  // another run's region. "Z" plus five letters or digits (36^5) cannot, and the
  // guess judge takes up to eight of [A-Za-z0-9-] (src/server/geo/guess.ts).
  const regionCode = `Z${rand()
    .replace(/[^a-z0-9]/gi, "")
    .slice(0, 5)
    .toUpperCase()
    .padEnd(5, "9")}`;
  const cityName = `Escratch Guess City ${suffix}`;

  const { data: region, error: regionError } = await supabase
    .from("locations")
    .insert({
      parent_id: anchor.id,
      level: "region",
      country_code: countryCode,
      slug: regionSlug,
      name_en: regionSlug,
      iso_3166_2: `${countryCode.toUpperCase()}-${regionCode}`,
      is_active: true,
      source: "admin",
    })
    .select("id, slug, name_en, iso_3166_2")
    .single();
  if (regionError || !region) {
    throw new Error(`[e2e:l4b2] seeding region failed: ${regionError?.message ?? "no row"}`);
  }

  const { data: city, error: cityError } = await supabase
    .from("locations")
    .insert({
      parent_id: region.id,
      level: "city",
      country_code: countryCode,
      slug: citySlug,
      name_en: cityName,
      is_active: true,
      source: "admin",
      center_lat: point.lat,
      center_lng: point.lng,
    })
    .select("id, slug, name_en, center_lat, center_lng")
    .single();
  if (cityError || !city) {
    await destroyLocation(regionSlug);
    throw new Error(`[e2e:l4b2] seeding city failed: ${cityError?.message ?? "no row"}`);
  }

  return { anchor, region, city, regionCode, cityName };
}

/**
 * The public tree route keeps a 15 s in-process cache, so a freshly seeded row
 * is invisible for up to that long. Seed-before-navigate (J7) therefore means
 * waiting on the ROUTE, never on a clock.
 *
 * INC-218 — EVERY WAIT IS BOUNDED AND NAMED, and the bound is 20 s: the cache
 * window is 15 s, so a longer poll only lets a test's waits sum past its own
 * budget and turn a real failure into an unnamed test timeout. The message
 * carries what was wanted AND what the route actually returned.
 */
export async function waitForTreeSlug(page: Page, countryCode: string, slug: string) {
  let seen: string[] = [];
  await expect
    .poll(
      async () => {
        seen = await treeSlugs(page, countryCode);
        return seen;
      },
      {
        timeout: 20_000,
        intervals: [1000],
        message: `the ${countryCode} tree never carried ${slug} within 20 s`,
      },
    )
    .toContain(slug);
}

/**
 * INC-235 — THE SERVED TREE, READ FROM NODE AND NEVER FROM THE BROWSER.
 *
 * `treeSlugs` goes through `page.request`, which shares the context's cache: a
 * poll there can hand the app a stale answer it then reuses. This reader is a
 * plain node fetch with `cache: "no-store"`, so waiting on it proves the ROUTE
 * serves the market without priming anything the picker will read (J7).
 */
export async function readServedTree(countryCode: string): Promise<{
  status: number;
  slugs: string[];
  codes: string[];
}> {
  const base = process.env["E2E_BASE_URL"] ?? "http://127.0.0.1:4173";
  try {
    const response = await deadlineFetch(`${base}/api/locations/${countryCode}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
    });
    if (!response.ok) return { status: response.status, slugs: [], codes: [] };
    const body = (await response.json()) as {
      nodes?: { slug?: string; country_code?: string }[];
    };
    const nodes = body.nodes ?? [];
    return {
      status: response.status,
      slugs: nodes.map((node) => node.slug ?? "").filter((slug) => slug !== ""),
      codes: [...new Set(nodes.map((node) => node.country_code ?? "").filter((c) => c !== ""))],
    };
  } catch (cause) {
    return { status: 0, slugs: [], codes: [`fetch failed: ${errorText(cause)}`] };
  }
}

/**
 * INC-283 — THE SERVED NODES WITH THEIR IDENTITY, from the same no-store node
 * fetch as readServedTree, so a test can pick a curated row by id/parent/slug
 * instead of by menu position. Throws by name when the route does not answer.
 */
export async function readServedNodes(countryCode: string): Promise<
  {
    id: string;
    parent_id: string | null;
    level: string;
    slug: string;
    name_en: string | null;
  }[]
> {
  const base = process.env["E2E_BASE_URL"] ?? "http://127.0.0.1:4173";
  const response = await deadlineFetch(`${base}/api/locations/${countryCode}`, {
    cache: "no-store",
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`INC-283: /api/locations/${countryCode} answered ${response.status}`);
  }
  const body = (await response.json()) as {
    nodes?: {
      id: string;
      parent_id: string | null;
      level: string;
      slug: string;
      name_en: string | null;
    }[];
  };
  return (body.nodes ?? []).map((n) => ({
    id: n.id,
    parent_id: n.parent_id,
    level: n.level,
    slug: n.slug,
    name_en: n.name_en,
  }));
}

/**
 * INC-235 — WAIT FOR THE ROUTE TO SERVE THE MARKET before the where step opens.
 * Bounded at 20 s like every other tree wait (the cache window is 15 s) and the
 * refusal names what the route did return, never a bare timeout.
 * Called only where the test's outcome reads output built from the served tree (INC-797, turn 15h); a test that only renders a page showing places does not wait.
 */
export async function waitForServedTree(countryCode: string, slug: string) {
  let seen: { status: number; slugs: string[] } = { status: 0, slugs: [] };
  await expect
    .poll(
      async () => {
        seen = await readServedTree(countryCode);
        return seen.slugs;
      },
      {
        timeout: 20_000,
        intervals: [1000],
        message: `INC-235: /api/locations/${countryCode} never served ${slug} within 20 s`,
      },
    )
    .toContain(slug);
  return seen;
}

/** DB truth (J4): which market a node belongs to — LS-11's identity check. */
export async function readLocationById(id: string) {
  const { data, error } = await adminClient()
    .from("locations")
    .select("id, slug, level, country_code, parent_id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`[e2e:l4b3] reading node ${id} failed: ${error.message}`);
  return data;
}

/**
 * The open-markets route keeps the same 15 s in-process cache as the tree, so a
 * freshly opened scratch market is invisible for up to that long. Seed before
 * navigate (J7) therefore means waiting on the ROUTE, never on a clock.
 *
 * INC-218 — bounded at 20 s and named, for the same reason as the tree wait.
 * INC-218 step 3: LS-11 passes OPEN_MARKET_LS11_MS — the route's 15 s server
 * TTL (a seed is invisible until the cached entry ages out; 20 repeats measured
 * up to 15.3 s) + a 20 s allowance for a slow get_open_countries read.
 *
 * INC-1244 — A WAIT KEYED ON A VALUE A REPETITION REUSES. The scratch code is drawn from a small
 * pool, so a repetition can draw the code the one before it used; the held list (15 s) still
 * carries that code for the market the previous repetition destroyed, under the previous name.
 * A test that then reads the market's NAME on a page must wait for THIS market: pass
 * `{ anchorId }` (the seeded market's anchor place, `seedSingleOptionMarket().anchor.id`, a new
 * row every seed) and the wait ends only when the list carries the code with that anchor. The
 * default is the code alone, as before.
 */
export const OPEN_MARKET_LS11_MS = 35_000;

export async function waitForOpenMarket(
  page: Page,
  code: string,
  timeoutMs = 20_000,
  options: { anchorId?: string } = {},
) {
  await expect
    .poll(
      async () => {
        // A test poll must never PRIME the browser cache with a stale answer the
        // app would then reuse (the route answers `max-age=300`), so the poll
        // revalidates: the cached entry is refreshed, not merely read.
        const response = await page.request.get("/api/locations", {
          headers: { "cache-control": "no-cache" },
        });
        if (!response.ok()) return [];
        const body = (await response.json()) as {
          countries?: { code: string; anchor_id?: string | null }[];
        };
        return (body.countries ?? [])
          .filter((row) => options.anchorId === undefined || row.anchor_id === options.anchorId)
          .map((row) => row.code);
      },
      {
        timeout: timeoutMs,
        intervals: [1000],
        message:
          (timeoutMs === 20_000
            ? `the open-market list never carried ${code} within 20 s`
            : `the open-market list never carried ${code} within ${timeoutMs / 1000} s (15 s server TTL + 20 s read allowance)`) +
          (options.anchorId === undefined ? "" : ` with anchor ${options.anchorId}`),
      },
    )
    .toContain(code);
}

/**
 * L4b-3 — A SCRATCH MARKET WITH EXACTLY ONE REGION AND ONE CITY, so the
 * auto-select law has a market whose every level is a single option. The market
 * is OPENED for the test (its own country row plus its anchor) and destroyed —
 * closed and deleted — by `destroyCountry(code)` in `finally`.
 *
 * J1/J3: the code comes from the ISO user-assigned ranges and the names are
 * `e2e-loc-…` scratch slugs, so nothing a real market cares about is touched.
 */
export async function seedSingleOptionMarket() {
  const supabase = adminClient();
  // The user-assigned code space is small and two markets are seeded per test in
  // parallel projects, so a collision on `countries_pkey` is expected and RETRIED
  // rather than failing the test (J1 — the fixture must be namespaced AND unique).
  let code = "";
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const candidate = await scratchCountryCode();
    try {
      await seedCountry(candidate);
      code = candidate;
      break;
    } catch (error) {
      const message = errorText(error);
      if (!message.includes("countries_pkey")) throw error;
    }
  }
  if (code === "") throw new Error("[e2e:l4b3] no free user-assigned country code after 12 tries");
  const anchor = await readAnchor(code);
  if (!anchor) throw new Error(`[e2e:l4b3] ${code} was seeded without an anchor place`);

  const place = async (level: string, parentId: string, tag: string) => {
    const slug = scratchSlug(tag);
    const needsPoint = level === "city" || level === "sub_city";
    const { data, error } = await supabase
      .from("locations")
      .insert({
        parent_id: parentId,
        level,
        country_code: code,
        slug,
        name_en: slug,
        is_active: true,
        source: "admin",
        center_lat: needsPoint ? 9.03 : null,
        center_lng: needsPoint ? 38.74 : null,
      })
      .select("id, slug, name_en, level")
      .single();
    if (error || !data) {
      throw new Error(`[e2e:l4b3] seeding ${level} in ${code} failed: ${error?.message ?? "none"}`);
    }
    return data;
  };

  // The anchor is born INACTIVE (trigger countries_anchor_on_insert); the tree
  // read requires an ACTIVE anchor and an ACTIVE country, so both are opened.
  const openAnchor = await supabase
    .from("locations")
    .update({ is_active: true })
    .eq("id", anchor.id);
  if (openAnchor.error) {
    throw new Error(`[e2e:l4b3] opening the anchor of ${code} failed: ${openAnchor.error.message}`);
  }
  const region = await place("region", anchor.id, "l4b3-region");
  const city = await place("city", region.id, "l4b3-city");
  const openCountry = await supabase.from("countries").update({ is_active: true }).eq("code", code);
  if (openCountry.error) {
    throw new Error(`[e2e:l4b3] opening ${code} failed: ${openCountry.error.message}`);
  }

  /** LS-13 — a SECOND city turns the single option back into a choice. */
  const addCity = async () => await place("city", region.id, "l4b3-city2");

  return { code, anchor, region, city, addCity };
}
