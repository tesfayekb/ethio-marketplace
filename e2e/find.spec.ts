import { createHash } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";

import { expect, test } from "./fixtures";
import { scratchCountryCode } from "./helpers/countries";
import { seedListingRow } from "./helpers/listing-seed";
import { destroyLocation, scratchSlug, seedScratchChain } from "./helpers/locations";
import {
  RUN,
  destroyCategoryBranch,
  leaseSeller,
  rand,
  seedCategoryBranch,
} from "./helpers/posting";
import { inOneWindow } from "./helpers/rate-window";
import { adminClient } from "./helpers/users";

/**
 * Cursor stage 5 (C5A, contract 11) — THE FIND ENGINE THROUGH ITS ROUTES (FND-1..FND-10), signed
 * out, on scratch ads in a scratch category with scratch filterable properties. Each test's finds
 * meter on its own address (`x-e2e-catalog-find-key`); afterEach removes that address's counter and
 * the test's rows.
 */

type Card = { id: string; categoryId: string };
type FindBody = {
  cards?: Card[];
  ladder?: string[];
  next?: string | null;
  find?: { sort: string; here: boolean; f: Array<Record<string, unknown>> };
  count?: number | null;
  capped?: boolean;
  error?: string;
};

type Property = { key: string; type: "single_select" | "boolean" | "number" };

const PLAIN_CACHE = "public, max-age=60, stale-while-revalidate=300";

const addressKeyOf = (tag: string) => createHash("sha256").update(`e2e:${tag}`).digest("hex");

test.describe("FIND ROUTES", () => {
  const regions: string[] = [];
  const branches: string[][] = [];
  const properties: string[] = [];
  const currencies: string[] = [];
  const addresses: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    // the branch's listings go with it, then the properties (their links went with the categories)
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
    for (const key of properties.splice(0)) {
      const removed = await db.from("attributes").delete().eq("attr_key", key);
      expect(removed.error, "FND property cleanup").toBeNull();
    }
    for (const code of currencies.splice(0)) {
      const removed = await db.from("currencies").delete().eq("code", code);
      expect(removed.error, "FND currency cleanup").toBeNull();
    }
    for (const slug of regions.splice(0)) await destroyLocation(slug);
    for (const address of addresses.splice(0)) {
      const removed = await db.from("rate_limits").delete().eq("key", address);
      expect(removed.error, "FND counter cleanup").toBeNull();
    }
  });

  /** A scratch leaf with its properties as filters in order, in a scratch city, and a seller. */
  async function scene(types: Property["type"][] = []) {
    const db = adminClient();
    const seller = await leaseSeller();
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug, leaf.slug]);
    const chain = await seedScratchChain("ET");
    regions.push(chain.region.slug);
    const keys: string[] = [];
    for (const [index, type] of types.entries()) {
      // at most 40 characters: the address grammar's word
      const key = `e2e_fnd_${index}_${rand()}`;
      const made = await db
        .from("attributes")
        .insert({
          attr_key: key,
          name_en: key,
          attr_type: type,
          ...(type === "single_select"
            ? { options: ["a", "b", "c"].map((value) => ({ value, label_en: value })) }
            : {}),
        })
        .select("id")
        .single();
      if (made.error || !made.data) throw new Error(`[e2e:fnd] property: ${made.error?.message}`);
      properties.push(key);
      const link = await db.from("category_attribute_links").insert({
        category_id: leaf.id,
        attribute_id: made.data.id,
        is_filterable: true,
        display_order: index + 1,
        filter_rank: index + 1,
      });
      if (link.error) throw new Error(`[e2e:fnd] link: ${link.error.message}`);
      keys.push(key);
    }
    const tag = `e2e-fnd-${rand()}`;
    addresses.push(addressKeyOf(tag));
    return { seller, leaf: leaf.id, chain, keys, tag };
  }

  type Scene = Awaited<ReturnType<typeof scene>>;

  /** A scratch currency whose rate, per reference unit, is applied before any ad is priced in it. */
  async function scratchRate(perUsd: number): Promise<string> {
    const db = adminClient();
    const code = `${await scratchCountryCode()}N`;
    const made = await db
      .from("currencies")
      .insert({ code, name_en: `e2e-find-${RUN}-${code}`, minor_units: 2 });
    if (made.error) throw new Error(`[e2e:fnd] currency: ${made.error.message}`);
    currencies.push(code);
    const stored = await db.rpc("fx_store", {
      p_day: new Date().toISOString().slice(0, 10),
      p_rates: { [code]: perUsd },
    });
    if (stored.error) throw new Error(`[e2e:fnd] fx_store: ${stored.error.message}`);
    const applied = await db.rpc("fx_apply", { p_only: [code] });
    if (applied.error) throw new Error(`[e2e:fnd] fx_apply: ${applied.error.message}`);
    return code;
  }

  let minute = 0;

  /** One ad of the scene, published a minute earlier than the one before. */
  async function ad(
    seed: Scene,
    fields: {
      attributes?: Record<string, unknown>;
      amount?: number;
      currency?: string;
      status?: string;
      tier?: string;
      place?: string;
    } = {},
  ): Promise<string> {
    minute += 1;
    const status = fields.status ?? "active";
    const row = await seedListingRow(
      {
        category_id: seed.leaf,
        seller_id: seed.seller.id,
        location_id: fields.place ?? seed.chain.city.id,
        home_country_code: "ET",
        title: `e2e-find-${RUN}-${rand()}`,
        description: "e2e scratch listing for the find routes",
        status,
        published_at:
          status === "draft" ? null : new Date(Date.now() - minute * 60_000).toISOString(),
        price_mode: "fixed",
        price_amount: fields.amount ?? 10,
        price_currency: fields.currency ?? "USD",
        attributes: fields.attributes ?? {},
        ...(fields.tier === undefined ? {} : { tier: fields.tier }),
      },
      { tag: "fnd", beyondFreeSlots: "level" },
    );
    return row.id;
  }

  async function ask(
    request: APIRequestContext,
    seed: Scene,
    path: "/api/feed" | "/api/feed/count",
    params: Record<string, string>,
  ) {
    const query = new URLSearchParams({
      category: seed.leaf,
      place: seed.chain.city.id,
      ...params,
    });
    const response = await request.get(`${path}?${query.toString()}`, {
      headers: { "x-e2e-catalog-find-key": seed.tag },
    });
    return {
      status: response.status(),
      cacheControl: response.headers()["cache-control"] ?? "",
      body: (await response.json()) as FindBody,
    };
  }

  const idsOf = (body: FindBody) => (body.cards ?? []).map((card) => card.id);

  test("FND-1 a list filter answers only the matching ads and echoes the normalised description", async ({
    request,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    const first = await ad(seed, { attributes: { [pick]: "a" } });
    await ad(seed, { attributes: { [pick]: "b" } });
    const third = await ad(seed, { attributes: { [pick]: "a" } });
    await ad(seed);
    const r = await ask(request, seed, "/api/feed", { f: `${pick}:a` });
    expect(r.status).toBe(200);
    expect(idsOf(r.body).sort()).toEqual([first, third].sort());
    expect(r.body.find).toEqual({ sort: "best", here: false, f: [{ k: pick, v: "a" }] });
  });

  test("FND-2 two properties and a number range with the lowest side only all hold at once", async ({
    request,
  }) => {
    const seed = await scene(["single_select", "boolean", "number"]);
    const [pick = "", flag = "", size = ""] = seed.keys;
    const answers = (a: string, b: boolean, n: number) => ({ [pick]: a, [flag]: b, [size]: n });
    const match = await ad(seed, { attributes: answers("a", true, 50) });
    await ad(seed, { attributes: answers("a", false, 50) });
    await ad(seed, { attributes: answers("a", true, 5) });
    await ad(seed, { attributes: answers("b", true, 50) });
    const r = await ask(request, seed, "/api/feed", { f: `${pick}:a;${flag}:yes;${size}:10..` });
    expect(r.status).toBe(200);
    expect(idsOf(r.body)).toEqual([match]);
    expect(r.body.find?.f).toContainEqual({ k: size, min: 10 });
  });

  test("FND-3 a price range in another currency finds a USD ad inside it at the applied rate", async ({
    request,
  }) => {
    const seed = await scene();
    const code = await scratchRate(100);
    const inside = await ad(seed, { amount: 50 });
    await ad(seed, { amount: 500 });
    const priced = await ad(seed, { amount: 5000, currency: code });
    await ad(seed, { amount: 20000, currency: code });
    // 4000 to 6000 of the scratch currency is 40 to 60 of the reference currency
    const r = await ask(request, seed, "/api/feed", { pmin: "4000", pmax: "6000", cur: code });
    expect(r.status).toBe(200);
    expect(idsOf(r.body).sort()).toEqual([inside, priced].sort());
  });

  test("FND-4 price_asc across two currencies reads to the end with no repeat and no boost", async ({
    request,
  }) => {
    const seed = await scene();
    const code = await scratchRate(100);
    const ten = await ad(seed, { amount: 10 });
    const twenty = await ad(seed, { amount: 2000, currency: code });
    const thirty = await ad(seed, { amount: 30 });
    const forty = await ad(seed, { amount: 4000, currency: code, tier: "premium" });
    const five = await ad(seed, { amount: 5 });
    const seen: string[] = [];
    let after: string | undefined;
    for (let call = 0; call < 10; call += 1) {
      const r = await ask(request, seed, "/api/feed", {
        sort: "price_asc",
        size: "2",
        ...(after === undefined ? {} : { after }),
      });
      expect(r.status).toBe(200);
      seen.push(...idsOf(r.body));
      if (!r.body.next) break;
      after = r.body.next;
    }
    expect(seen).toEqual([five, ten, twenty, thirty, forty]);
  });

  test("FND-5 here=1 answers the chosen place alone, one ladder step", async ({ request }) => {
    const seed = await scene();
    const slug = scratchSlug("fnd-city");
    const other = await adminClient()
      .from("locations")
      .insert({
        parent_id: seed.chain.region.id,
        level: "city",
        country_code: "ET",
        slug,
        name_en: slug,
        is_active: true,
        source: "admin",
        center_lat: 9.04,
        center_lng: 38.75,
      })
      .select("id")
      .single();
    if (other.error || !other.data) throw new Error(`[e2e:fnd] city: ${other.error?.message}`);
    const near = await ad(seed);
    const far = await ad(seed, { place: other.data.id });
    const wide = await ask(request, seed, "/api/feed", { sort: "new" });
    expect(wide.status).toBe(200);
    expect(idsOf(wide.body)).toEqual([near, far]);
    expect(wide.body.ladder).toContain(seed.chain.region.id);
    const here = await ask(request, seed, "/api/feed", { here: "1" });
    expect(here.status).toBe(200);
    expect(idsOf(here.body)).toEqual([near]);
    expect(here.body.ladder).toEqual([seed.chain.city.id]);
  });

  test("FND-6 a filter that matches nothing answers no card and a count of 0", async ({
    request,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    await ad(seed, { attributes: { [pick]: "a" } });
    const page = await ask(request, seed, "/api/feed", { f: `${pick}:c` });
    expect(page.status).toBe(200);
    expect(page.body.cards).toEqual([]);
    const count = await ask(request, seed, "/api/feed/count", { f: `${pick}:c` });
    expect(count.status).toBe(200);
    expect(count.body).toMatchObject({ count: 0, capped: false });
  });

  test("FND-7 a key the category does not have answers 400 unknownFilter", async ({ request }) => {
    const seed = await scene(["single_select"]);
    const r = await ask(request, seed, "/api/feed", { f: `e2e_fnd_none_${rand()}:a` });
    expect(r.status).toBe(400);
    expect(r.body.error).toBe("unknownFilter");
    expect(r.cacheControl).toBe("no-store");
  });

  test("FND-8 a plain request answers feed_page's keys, no find, and today's cache header", async ({
    request,
  }) => {
    const seed = await scene();
    const only = await ad(seed);
    const r = await ask(request, seed, "/api/feed", {});
    expect(r.status).toBe(200);
    expect(Object.keys(r.body).sort()).toEqual(["cards", "ladder", "levels", "next", "steps"]);
    expect(idsOf(r.body)).toEqual([only]);
    expect(r.cacheControl).toBe(PLAIN_CACHE);
  });

  test("FND-9 a draft, a removed and a screening ad are in no answer and no count", async ({
    request,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    const attributes = { [pick]: "a" };
    const live = await ad(seed, { attributes });
    for (const status of ["draft", "removed", "screening"]) await ad(seed, { attributes, status });
    for (const params of [{ f: `${pick}:a` }, { sort: "new" }] as Record<string, string>[]) {
      const page = await ask(request, seed, "/api/feed", params);
      expect(page.status, JSON.stringify(params)).toBe(200);
      expect(idsOf(page.body), JSON.stringify(params)).toEqual([live]);
      const count = await ask(request, seed, "/api/feed/count", params);
      expect(count.body.count, JSON.stringify(params)).toBe(1);
    }
  });

  test("FND-10 past the address's findAddress limit a find answers 429 rateLimited with no card", async ({
    request,
  }) => {
    const seed = await scene();
    await ad(seed);
    await inOneWindow(3600, 20_000, "FND-10");
    const hour = 3_600_000;
    const counter = await adminClient()
      .from("rate_limits")
      .upsert(
        {
          key: addressKeyOf(seed.tag),
          action: "find:address",
          window_start: new Date(Math.floor(Date.now() / hour) * hour).toISOString(),
          // far past any configured limit; only this test's own address
          count: 1_000_000,
        },
        { onConflict: "key,action,window_start" },
      );
    expect(counter.error, "FND-10: the counter could not be set").toBeNull();
    const r = await ask(request, seed, "/api/feed", { sort: "new" });
    expect(r.status).toBe(429);
    expect(r.body.error).toBe("rateLimited");
    expect(r.body.cards).toBeUndefined();
  });
});
