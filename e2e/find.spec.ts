import { createHash } from "node:crypto";
import type { APIRequestContext, Page } from "@playwright/test";

import { en } from "../src/i18n/locales/en";
import { expect, test } from "./fixtures";
import { destroyCurrency, seedCurrency } from "./helpers/currencies";
import { chooseInList, openSelectList } from "./helpers/filters";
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
import { gotoReady } from "./helpers/ui";
import { adminClient } from "./helpers/users";

/**
 * Cursor stage 5 (C5A, contract 11) — THE FIND ENGINE THROUGH ITS ROUTES (FND-1..FND-10), signed
 * out, on scratch ads in a scratch category with scratch filterable properties. Each test's finds
 * meter on its own address (`x-e2e-catalog-find-key`); afterEach removes that address's counter and
 * the test's rows. FND-11 to FND-13 and FND-16 open the Filters panel and the Sort sheet on the category's
 * own page (L5G, INC-1936, INC-1938; L5H, DEC-944): what a buyer presses, not what a route answers.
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
    // through the helper, which also gives the code back for the next draw
    for (const code of currencies.splice(0)) await destroyCurrency(code);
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
    return { seller, leaf: leaf.id, slug: leaf.slug, chain, keys, tag };
  }

  type Scene = Awaited<ReturnType<typeof scene>>;

  /** A scratch currency whose rate, per reference unit, is applied before any ad is priced in it. */
  async function scratchRate(perUsd?: number): Promise<string> {
    const code = await seedCurrency(perUsd);
    currencies.push(code);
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

  test("FND-3 a currency keeps the ads priced in it, alone or with an amount read in it; an amount with no currency compares every ad at the applied rate", async ({
    request,
  }) => {
    const seed = await scene();
    const code = await scratchRate(100);
    const inside = await ad(seed, { amount: 50 });
    await ad(seed, { amount: 5000 });
    const priced = await ad(seed, { amount: 5000, currency: code });
    const dear = await ad(seed, { amount: 20000, currency: code });
    for (const [params, expected] of [
      [{ cur: code }, [priced, dear]],
      // the USD ad of 5000 has the amount and not the currency
      [{ pmin: "4000", pmax: "6000", cur: code }, [priced]],
      // 5000 of the scratch currency is 50 of the reference currency
      [{ pmin: "40", pmax: "60" }, [inside, priced]],
    ] as const) {
      const r = await ask(request, seed, "/api/feed", params);
      expect(r.status, JSON.stringify(params)).toBe(200);
      expect(idsOf(r.body).sort(), JSON.stringify(params)).toEqual([...expected].sort());
    }
  });

  test("FND-14 an amount read in one currency is asked of every ad at the applied rates; a currency with no rate says so, and an amount in none is refused", async ({
    request,
  }) => {
    const seed = await scene();
    const code = await scratchRate(100);
    const bare = await scratchRate();
    const inside = await ad(seed, { amount: 50 });
    await ad(seed, { amount: 5000 });
    const priced = await ad(seed, { amount: 5000, currency: code });
    await ad(seed, { amount: 20000, currency: code });
    // 4000 to 6000 of the scratch currency are 40 to 60 of the reference currency
    const range = { pmin: "4000", pmax: "6000", pany: "1" };
    const found = await ask(request, seed, "/api/feed", { ...range, cur: code });
    expect([found.status, idsOf(found.body).sort()]).toEqual([200, [inside, priced].sort()]);
    const counted = await ask(request, seed, "/api/feed/count", { ...range, cur: code });
    expect(counted.body.count).toBe(2);
    const none = await ask(request, seed, "/api/feed", { ...range, cur: bare });
    expect([none.status, none.body.error]).toEqual([409, "noRate"]);
    const unnamed = await ask(request, seed, "/api/feed", range);
    expect([unnamed.status, unnamed.body.error]).toEqual([400, "badFind"]);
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

  test("FND-15 a category of three filters offers Compare in the category tree, one of two does not, and a category's own word goes before both (DEC-949)", async ({
    request,
  }) => {
    const three = await scene(["boolean", "boolean", "number"]);
    const two = await scene(["boolean", "number"]);
    const offered = async () => {
      const answer = await request.get("/api/categories/tree");
      expect(answer.status()).toBe(200);
      const tree = (await answer.json()) as { nodes: { id: string; compare?: true }[] };
      return [three.leaf, two.leaf].map(
        (id) => tree.nodes.find((node) => node.id === id)?.compare ?? false,
      );
    };
    expect(await offered()).toEqual([true, false]);
    const db = adminClient();
    for (const [id, word] of [
      [three.leaf, "no_compare"],
      [two.leaf, "compare"],
    ] as const) {
      const set = await db
        .from("categories")
        .update({ capabilities: [word], updated_at: new Date().toISOString() })
        .eq("id", id);
      expect(set.error).toBeNull();
    }
    expect(await offered()).toEqual([false, true]);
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

  /**
   * The scene's leaf with three filters as the posting form asks them: a make of three answers, a
   * model that hangs under it, and a number the form asks for the first make alone.
   */
  async function dependentFilters(seed: Scene) {
    const db = adminClient();
    const make = `e2e_fnd_make_${rand()}`;
    const model = `e2e_fnd_model_${rand()}`;
    const size = `e2e_fnd_size_${rand()}`;
    const property = async (row: Record<string, unknown>, rank: number, when?: object) => {
      const made = await db
        .from("attributes")
        .insert({ name_en: row["attr_key"], ...row } as never)
        .select("id")
        .single<{ id: string }>();
      if (made.error || !made.data) throw new Error(`[e2e:fnd] property: ${made.error?.message}`);
      properties.unshift(String(row["attr_key"]));
      const link = await db.from("category_attribute_links").insert({
        category_id: seed.leaf,
        attribute_id: made.data.id,
        is_filterable: true,
        display_order: rank,
        filter_rank: rank,
        ...(when === undefined ? {} : { visible_when: when }),
      } as never);
      if (link.error) throw new Error(`[e2e:fnd] link: ${link.error.message}`);
      return made.data.id;
    };
    const makeId = await property(
      {
        attr_key: make,
        attr_type: "single_select",
        options: ["m1", "m2", "m3"].map((value) => ({ value, label_en: value })),
      },
      1,
    );
    await property(
      {
        attr_key: model,
        attr_type: "single_select",
        depends_on: makeId,
        options: [
          { value: "x1", label_en: "x1", parent: "m1" },
          { value: "x2", label_en: "x2", parent: "m2" },
        ],
      },
      2,
    );
    await property({ attr_key: size, attr_type: "number" }, 3, { key: make, in: ["m1"] });
    return { make, model, size };
  }

  /** The leaf's list page, its finds metered on the scene's own address; `find` is asked by its address. */
  async function openList(page: Page, seed: Scene, find: Record<string, string> = {}) {
    await page.route("**/api/feed**", (route) =>
      route.continue({
        headers: { ...route.request().headers(), "x-e2e-catalog-find-key": seed.tag },
      }),
    );
    const asked = new URLSearchParams(find).toString();
    await gotoReady(page, `/c/${seed.slug}${asked === "" ? "" : `?${asked}`}`);
  }
  const shown = (page: Page) =>
    page
      .getByTestId("listing-card")
      .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-listing") ?? ""));

  test("FND-11 on the page a make brings its models alone and the question asked for it; Show narrows the list, a reload keeps it, and the make's chip takes its model along", async ({
    page,
  }) => {
    const seed = await scene();
    const { make, model, size } = await dependentFilters(seed);
    const wanted = await ad(seed, { attributes: { [make]: "m1", [model]: "x1", [size]: 5 } });
    const other = await ad(seed, { attributes: { [make]: "m2", [model]: "x2" } });
    await openList(page, seed);
    await expect.poll(async () => (await shown(page)).sort()).toEqual([wanted, other].sort());

    await page.getByTestId("find-filters").click();
    const panel = page.getByTestId("find-filter-sheet-panel");
    await expect(panel.getByTestId(`find-f-${make}`)).toBeVisible();
    // before a make is chosen neither the models nor the question asked for one make are there
    await expect(panel.getByTestId(`find-f-${model}`)).toHaveCount(0);
    await expect(panel.getByTestId(`find-f-${size}`)).toHaveCount(0);

    await chooseInList(page, `find-f-${make}`, "m1");
    await expect(panel.getByTestId(`find-f-${size}`)).toBeVisible();
    await openSelectList(page, `find-f-${model}`);
    await expect(page.getByTestId(`find-f-${model}-x1`)).toBeVisible();
    await expect(page.getByTestId(`find-f-${model}-x2`)).toHaveCount(0);
    await page.getByTestId(`find-f-${model}-x1`).click();
    await page.getByTestId("find-filter-sheet-show").click();
    await expect(panel).toHaveCount(0);
    await expect.poll(() => shown(page)).toEqual([wanted]);

    await page.reload();
    await expect.poll(() => shown(page)).toEqual([wanted]);
    await expect(page.getByTestId(`find-chips-chip-${model}`)).toBeVisible();
    await page.getByTestId(`find-chips-chip-${make}-remove`).click();
    await expect.poll(async () => (await shown(page)).sort()).toEqual([wanted, other].sort());
    await expect(page.getByTestId(`find-chips-chip-${model}`)).toHaveCount(0);
    expect(new URL(page.url()).searchParams.has("f")).toBe(false);
  });

  test("FND-12 on the page the Sort sheet orders the list by price both ways, and Reset empties the panel's choices before Show", async ({
    page,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    const dear = await ad(seed, { amount: 30, attributes: { [pick]: "a" } });
    const cheap = await ad(seed, { amount: 10, attributes: { [pick]: "b" } });
    await openList(page, seed);
    for (const [order, expected] of [
      ["price_asc", [cheap, dear]],
      ["price_desc", [dear, cheap]],
    ] as const) {
      await page.getByTestId("find-sort").click();
      await page.getByTestId(`find-sort-sheet-choice-${order}`).click();
      await expect(page.getByTestId("find-sort-sheet-panel")).toHaveCount(0);
      await expect.poll(() => shown(page), `FND-12 ${order}`).toEqual(expected);
      expect(new URL(page.url()).searchParams.get("sort")).toBe(order);
    }
    await page.getByTestId("find-filters").click();
    await chooseInList(page, `find-f-${pick}`, "a");
    await page.getByTestId("find-filter-sheet-reset").click();
    await page.getByTestId("find-filter-sheet-show").click();
    await expect(page.getByTestId("find-filter-sheet-panel")).toHaveCount(0);
    expect(new URL(page.url()).searchParams.has("f")).toBe(false);
    await expect.poll(() => shown(page)).toEqual([dear, cheap]);
  });

  test("FND-13 on the page the price starts from every currency; a currency chosen keeps the ads priced in it, an amount narrows them, a reload keeps both, and the chip goes back to every currency uf:S1.31 uf:S1.32", async ({
    page,
  }) => {
    const seed = await scene();
    const low = await ad(seed, { amount: 20 });
    const high = await ad(seed, { amount: 90 });
    const other = await ad(seed, { amount: 20, currency: "ETB" });
    const all = [low, high, other].sort();
    await openList(page, seed);
    await expect.poll(async () => (await shown(page)).sort()).toEqual(all);

    await page.getByTestId("find-filters").click();
    const panel = page.getByTestId("find-filter-sheet-panel");
    // every currency is chosen at the start, its amounts beside the rate's note
    await expect(panel.getByTestId("find-price-any")).toBeVisible();
    await expect(panel.getByTestId("find-price-max")).toBeVisible();
    await openSelectList(page, "find-price-currency");
    await expect(page.getByTestId("find-price-currency-all")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await chooseInList(page, "find-price-currency", "USD");
    await page.getByTestId("find-filter-sheet-show").click();
    await expect(panel).toHaveCount(0);
    await expect.poll(async () => (await shown(page)).sort()).toEqual([low, high].sort());
    expect(new URL(page.url()).searchParams.get("cur")).toBe("USD");

    await page.getByTestId("find-filters").click();
    await panel.getByTestId("find-price-max").fill("50");
    await page.getByTestId("find-filter-sheet-show").click();
    await expect.poll(() => shown(page)).toEqual([low]);
    await page.reload();
    await expect.poll(() => shown(page)).toEqual([low]);
    await page.getByTestId("find-chips-chip-price-remove").click();
    await expect.poll(async () => (await shown(page)).sort()).toEqual(all);
    expect(new URL(page.url()).searchParams.has("cur")).toBe(false);
  });

  test("FND-16 on the page an amount with every currency chosen lists the ads priced in any of them at the applied rates; it is narrowed in the panel, kept by a reload and left by its chip uf:S1.31 uf:S1.32", async ({
    page,
  }) => {
    const seed = await scene();
    const code = await scratchRate(100);
    const cheap = await ad(seed, { amount: 10 });
    const near = await ad(seed, { amount: 4000, currency: code });
    const dear = await ad(seed, { amount: 90000, currency: code });
    const all = [cheap, near, dear].sort();
    // 5000 of the scratch currency are 50 of the reference currency
    await openList(page, seed, { pmax: "5000", cur: code, pany: "1" });
    await expect.poll(async () => (await shown(page)).sort()).toEqual([cheap, near].sort());
    await expect(page.getByTestId("find-chips-chip-price")).toContainText(`5,000 ${code}`);

    await page.getByTestId("find-filters").click();
    const panel = page.getByTestId("find-filter-sheet-panel");
    await expect(panel.getByTestId("find-price-currency")).toHaveText(en["find.currency.all"]);
    await expect(panel.getByTestId("find-price-unit")).toHaveText(code);
    await expect(panel.getByTestId("find-price-any")).toHaveText(en["find.price.anyNote"]);
    await panel.getByTestId("find-price-max").fill("2000");
    await page.getByTestId("find-filter-sheet-show").click();
    await expect.poll(() => shown(page)).toEqual([cheap]);
    expect(new URL(page.url()).searchParams.get("pany")).toBe("1");
    await page.reload();
    await expect.poll(() => shown(page)).toEqual([cheap]);
    await page.getByTestId("find-chips-chip-price-remove").click();
    await expect.poll(async () => (await shown(page)).sort()).toEqual(all);
    expect(new URL(page.url()).searchParams.has("pany")).toBe(false);
  });
});
