import { createHash } from "node:crypto";
import type { Page } from "@playwright/test";

import { FIND_NAMES, parseFind } from "../../src/features/feed/find-spec";
import { expect } from "../fixtures";
import { seedListingRow } from "./listing-seed";
import { destroyLocation, seedScratchChain, waitForTreeSlug } from "./locations";
import { RUN, destroyCategoryBranch, leaseSeller, rand, seedCategoryBranch } from "./posting";
import { inOneWindow } from "./rate-window";
import { SCRATCH_PREFIXES } from "./scratch";
import { gotoReady } from "./ui";
import { adminClient } from "./users";

/**
 * Stage 5 (C5T) — A LIST TO FIND THINGS IN: a scratch category with its own filterable properties,
 * a scratch place, a leased seller and ads of the test's own, for a test that presses the find bar on
 * the category's page. The page's finds meter on the scene's own address (`x-e2e-catalog-find-key`),
 * so no test spends another's. `cleanup` is the caller's afterEach.
 */
export type FindProperty = "single_select" | "boolean" | "number";

const addressKeyOf = (tag: string) => createHash("sha256").update(`e2e:${tag}`).digest("hex");

export function findFixtures() {
  const regions: string[] = [];
  const branches: string[][] = [];
  const properties: string[] = [];
  const addresses: string[] = [];

  async function cleanup() {
    const db = adminClient();
    // the branch's ads go with it, then the properties (their links went with the categories)
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
    for (const key of properties.splice(0)) {
      const removed = await db.from("attributes").delete().eq("attr_key", key);
      expect(removed.error, "find scene: property cleanup").toBeNull();
    }
    for (const slug of regions.splice(0)) await destroyLocation(slug);
    for (const address of addresses.splice(0)) {
      const removed = await db.from("rate_limits").delete().eq("key", address);
      expect(removed.error, "find scene: counter cleanup").toBeNull();
    }
  }

  /** A scratch leaf with its properties as filters in order, in a scratch city, and a seller. */
  async function scene(types: readonly FindProperty[] = []) {
    const db = adminClient();
    const seller = await leaseSeller();
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug, leaf.slug]);
    const chain = await seedScratchChain("ET");
    regions.push(chain.region.slug);
    const keys: string[] = [];
    for (const [index, type] of types.entries()) {
      // at most 40 characters: the address grammar's word
      const key = `${SCRATCH_PREFIXES.underscore}fnb_${index}_${rand()}`;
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
      if (made.error || !made.data) throw new Error(`[e2e:find] property: ${made.error?.message}`);
      properties.push(key);
      const link = await db.from("category_attribute_links").insert({
        category_id: leaf.id,
        attribute_id: made.data.id,
        is_filterable: true,
        display_order: index + 1,
        filter_rank: index + 1,
      });
      if (link.error) throw new Error(`[e2e:find] link: ${link.error.message}`);
      keys.push(key);
    }
    const tag = `${SCRATCH_PREFIXES.dash}find-${rand()}`;
    addresses.push(addressKeyOf(tag));
    return { seller, leaf: leaf.id, slug: leaf.slug, chain, keys, tag };
  }

  let minute = 0;

  /** One ad of the scene, published a minute earlier than the one before. */
  async function ad(
    seed: FindScene,
    fields: { attributes?: Record<string, unknown>; place?: string } = {},
  ): Promise<string> {
    minute += 1;
    const row = await seedListingRow(
      {
        category_id: seed.leaf,
        seller_id: seed.seller.id,
        location_id: fields.place ?? seed.chain.city.id,
        home_country_code: "ET",
        title: `${SCRATCH_PREFIXES.dash}find-${RUN}-${rand()}`,
        description: "e2e scratch listing for the find bar",
        status: "active",
        published_at: new Date(Date.now() - minute * 60_000).toISOString(),
        price_mode: "fixed",
        price_amount: 10,
        price_currency: "USD",
        attributes: fields.attributes ?? {},
      },
      { tag: "fnb", beyondFreeSlots: "level" },
    );
    return row.id;
  }

  return { scene, ad, cleanup };
}

export type FindScene = Awaited<ReturnType<ReturnType<typeof findFixtures>["scene"]>>;

/** The page's finds metered on the scene's own address. */
export async function meterFinds(page: Page, seed: FindScene): Promise<void> {
  await page.route("**/api/feed**", (route) =>
    route.continue({
      headers: { ...route.request().headers(), "x-e2e-catalog-find-key": seed.tag },
    }),
  );
}

/** The scene's address past its hourly finds: the next find from it is refused `rateLimited`. */
export async function spendFinds(seed: FindScene, test: string): Promise<void> {
  await inOneWindow(3600, 20_000, test);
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
  expect(counter.error, `${test}: the counter could not be set`).toBeNull();
}

/**
 * The scene's list page, with `query` (a find's address) when it is given. A word the page would drop
 * in silence is refused here (INC-2033: `max` for `pmax`), unless the test is about such a word (`odd`).
 */
export async function openFindList(
  page: Page,
  seed: FindScene,
  query = "",
  { odd = false }: { odd?: boolean } = {},
): Promise<void> {
  const asked = Object.fromEntries(new URLSearchParams(query));
  const unread = [
    ...Object.keys(asked).filter((name) => !FIND_NAMES.includes(name)),
    ...parseFind(asked).dropped,
  ];
  if (!odd && unread.length > 0)
    throw new Error(`[e2e:find] the list does not read this address: ${unread.join(", ")}`);
  await gotoReady(page, `/c/${seed.slug}${query === "" ? "" : `?${query}`}`);
}

/** The visitor's chosen place, as the location row keeps it, once the served tree holds it. */
export async function chooseFindPlace(
  page: Page,
  seed: FindScene,
  placeId: string,
  url: string | undefined,
): Promise<void> {
  if (url === undefined) throw new Error("[e2e:find] the project has no baseURL");
  await waitForTreeSlug(page, "ET", seed.chain.subCity.slug);
  await page.context().addCookies([{ name: "ethio_area", value: `ET:${placeId}`, url }]);
}
