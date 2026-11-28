import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { en } from "../src/i18n/locales/en";
import { adminClient, createUser } from "./helpers/users";
import { seedListingRow, seedListingRows, updateListingRow } from "./helpers/listing-seed";
import {
  anchorOf,
  destroyLocation,
  scratchSlug,
  seedScratchChain,
  waitForTreeSlug,
} from "./helpers/locations";
import {
  destroyCategoryBranch,
  destroyListingsOf,
  leaseSeller,
  rand,
  RUN,
  scratchCategorySlug,
  seedCategoryBranch,
} from "./helpers/posting";
import { scratchPictures } from "./helpers/photos";
import { readStoredSession } from "./helpers/session";
import { expectPicturesFit } from "./helpers/pictures";
import {
  authFields,
  fillUntilStable,
  gotoReady,
  signedInMarker,
  signInMarker,
  signInViaSession,
  signOutViaUi,
  waitForHydration,
} from "./helpers/ui";

/**
 * Bundle 10 E3b — THE LISTINGS PAGES (FS-1..FS-6): the home and category pages
 * read /api/feed a page at a time, in D108's order, widening beyond the chosen
 * place with the wider place named. Scratch rows only; cleanup in afterEach (J3).
 * FS-8..FS-10 and the additions to FS-3/FS-4 — D119, the invite card. FS-11 —
 * INC-532, the place kept across a sign-out. FS-12 — D123, three a row on a phone.
 * FS-13 and the headings of FS-3/FS-4/FS-11 — D125: "in" the chosen place (INC-534).
 * FS-14 and the headings of FS-3/FS-4/FS-13 — D127: "in" at every level, each wider
 * place by its own name, and "All listings" with no place chosen; never "near".
 */

type Tier = "premium" | "featured" | "regular";

test.describe("FEED SCREENS", () => {
  const sellers: string[] = [];
  const regions: string[] = [];
  const branches: string[][] = [];
  const pictures = scratchPictures();

  test.afterEach(async () => {
    await pictures.cleanup();
    for (const sellerId of sellers.splice(0)) await destroyListingsOf(sellerId);
    for (const slug of regions.splice(0)) await destroyLocation(slug);
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
  });

  async function seller() {
    const user = await leaseSeller();
    sellers.push(user.id);
    return user;
  }

  async function branch(options: { parentImageUrl?: string } = {}) {
    const { parent, leaf } = await seedCategoryBranch(options);
    const slugs = [parent.slug, leaf.slug];
    branches.push(slugs);
    return { parent, leaf, slugs };
  }

  async function chain() {
    const c = await seedScratchChain("ET");
    regions.push(c.region.slug);
    return c;
  }

  async function addLeaf(parentId: string, slugs: string[]) {
    const slug = scratchCategorySlug();
    const supabase = adminClient();
    const { data, error } = await supabase
      .from("categories")
      .insert({
        slug,
        name_en: slug,
        is_active: true,
        allow_listings: true,
        is_catchall: false,
        display_order: 9102,
      })
      .select("id, slug")
      .single();
    if (error || !data) throw new Error(`[e2e:fs] seeding a leaf failed: ${error?.message}`);
    slugs.push(data.slug as string);
    const { error: pointerError } = await supabase
      .from("category_tree_pointers")
      .insert({ parent_id: parentId, child_id: data.id, display_order: 2 });
    if (pointerError) throw new Error(`[e2e:fs] linking a leaf failed: ${pointerError.message}`);
    return { id: data.id as string, slug: data.slug as string };
  }

  function row(categoryId: string, sellerId: string, placeId: string, tier: Tier, ago: number) {
    return {
      category_id: categoryId,
      seller_id: sellerId,
      location_id: placeId,
      home_country_code: "ET",
      title: `e2e-feed-${RUN}-${rand()}`,
      description: "e2e scratch listing for the feed screens",
      status: "active",
      tier,
      published_at: new Date(Date.now() - ago * 60_000).toISOString(),
    };
  }

  async function addListing(
    categoryId: string,
    sellerId: string,
    placeId: string,
    tier: Tier,
    minutesAgo: number,
  ): Promise<string> {
    // D318 (ruling 13) — the feed's subject is the cards' order and place, never who posted
    // them: a regular ad beyond a seller's free slots belongs to another scratch seller
    // (FS-2, FS-3, FS-9, FS-15, FS-17); the seeder refuses a fourth on one seller here.
    const data = await seedListingRow(row(categoryId, sellerId, placeId, tier, minutesAgo), {
      tag: "fs",
    });
    return data.id;
  }

  async function cardIds(page: Page): Promise<string[]> {
    return page
      .locator('[data-testid="listing-card"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-listing") ?? ""));
  }

  function watchFeed(page: Page): string[] {
    const calls: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).pathname === "/api/feed") calls.push(request.url());
    });
    return calls;
  }

  test("FS-1 a subcategory shows its own listings; its parent shows the whole branch", async ({
    page,
  }) => {
    const user = await seller();
    const { parent, leaf: l1, slugs } = await branch();
    const l2 = await addLeaf(parent.id, slugs);
    const c = await chain();
    const a = await addListing(l1.id, user.id, c.city.id, "regular", 5);
    const b = await addListing(l2.id, user.id, c.city.id, "regular", 10);

    await gotoReady(page, `/c/${l1.slug}`);
    await expect.poll(() => cardIds(page)).toEqual([a]);
    await expect(page.getByTestId("breadcrumb-category-parent")).toHaveText(parent.slug);
    await expect(page.getByTestId("breadcrumb-category")).toHaveText(l1.slug);

    await page.getByTestId("breadcrumb-category-parent").click();
    await expect(page).toHaveURL(new RegExp(`/c/${parent.slug}$`));
    await expect.poll(() => cardIds(page)).toEqual([a, b]);

    await gotoReady(page, `/c/${l2.slug}`);
    await expect.poll(() => cardIds(page)).toEqual([b]);
  });

  test("FS-2 20 per page in D108's order; the next page loads only when the end comes into view", async ({
    page,
  }) => {
    const user = await seller();
    const { leaf } = await branch();
    const c = await chain();
    const tiers: Tier[] = Array.from({ length: 25 }, (_, i) =>
      i < 2 ? "premium" : i < 5 ? "featured" : "regular",
    );
    // D318 — the twenty regular ads are spread three to a seller (the market's free
    // slots); the premium and featured ones are the leased seller's, the rest belong to
    // six fresh accounts (DEC-174: a test leases at most two pooled accounts; a fresh
    // account is minted, its listings destroyed with the others', itself at teardown).
    const posters = [user];
    for (let i = 0; i < 6; i += 1) {
      const fresh = await createUser({ confirmed: true });
      sellers.push(fresh.id);
      posters.push(fresh);
    }
    // Built in the expected order: tier first (premium, featured, regular), then newest.
    const rows = tiers.map((tier, i) =>
      row(leaf.id, posters[i < 5 ? 0 : Math.floor((i - 5) / 3)]?.id ?? "", c.city.id, tier, i + 1),
    );
    const data = await seedListingRows(rows, { tag: "fs", select: "title" });
    const idOf = new Map(data.map((r) => [r["title"] as string, r.id]));
    const expected = rows.map((r) => idOf.get(r.title) ?? "");

    const calls = watchFeed(page);
    await gotoReady(page, `/c/${leaf.slug}`);
    await expect.poll(() => cardIds(page)).toEqual(expected.slice(0, 20));
    expect(calls.filter((u) => new URL(u).searchParams.has("after"))).toEqual([]);
    // D215 — a next page is to come: the invitation waits for the end of the list.
    await expect(page.getByTestId("feed-invite")).toHaveCount(0);

    await page.getByTestId("feed-more").scrollIntoViewIfNeeded();
    await expect.poll(() => cardIds(page)).toEqual(expected);
    await expect(page.getByTestId("feed-more")).toHaveCount(0);
    expect(calls.filter((u) => new URL(u).searchParams.has("after"))).toHaveLength(1);
    // D215 — the list is complete: one invitation, the last item of the last list.
    const invite = page.getByTestId("feed-invite");
    await expect(invite).toHaveCount(1);
    await expect(invite).toHaveAttribute("data-at", "end");
    const lastItem = await page
      .locator('[data-testid="feed-section"]')
      .last()
      .locator("ul > li > *")
      .evaluateAll((els) => els[els.length - 1]?.getAttribute("data-testid") ?? "");
    expect(lastItem).toBe("feed-invite");
    await expect(invite.getByTestId("feed-invite-text")).toHaveText(
      en["feed.invite.noneCategoryMore"].replace("{category}", leaf.slug),
    );
    const href = await invite.getByTestId("feed-invite-post").getAttribute("href");
    expect(href, "the invitation has no address").not.toBeNull();
    const search = new URL(href!, "http://local.test").searchParams;
    expect(search.get("category")).toBe(leaf.id);
    expect(search.has("place")).toBe(false);
  });

  async function areaFixture(page: Page) {
    const user = await seller();
    const { leaf } = await branch();
    const a = await chain();
    const subSlug = scratchSlug("fs-sub");
    const { error } = await adminClient().from("locations").insert({
      parent_id: a.city.id,
      level: "sub_city",
      country_code: "ET",
      slug: subSlug,
      name_en: subSlug,
      is_active: true,
      source: "admin",
      center_lat: 9.03,
      center_lng: 38.74,
    });
    if (error) throw new Error(`[e2e:fs] seeding the second sub-city failed: ${error.message}`);
    const b = await chain();
    const country = (await anchorOf("ET")).name_en as string;
    return { user, leaf, a, b, subSlug, country };
  }

  async function openArea(page: Page, fx: Awaited<ReturnType<typeof areaFixture>>, base: string) {
    await waitForTreeSlug(page, "ET", fx.subSlug);
    await page
      .context()
      .addCookies([{ name: "ethio_area", value: `ET:${fx.a.city.id}`, url: base }]);
    await gotoReady(page, `/c/${fx.leaf.slug}`);
  }

  function sectionIds(page: Page, step: number) {
    return page
      .locator(`[data-testid="feed-section"][data-step="${step}"] [data-testid="listing-card"]`)
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-listing") ?? ""));
  }

  /** D119 — the chosen place's invitation (section 1 only). */
  function inviteOf(page: Page) {
    return page.locator('[data-testid="feed-section"][data-step="1"] [data-testid="feed-invite"]');
  }

  /** D119 — what a section's row holds, in order: listing cards and the invitation. */
  function rowOrder(page: Page, step: number) {
    return page
      .locator(`[data-testid="feed-section"][data-step="${step}"] ul > li > *`)
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-testid") ?? ""));
  }

  /** D119 — the invitation's address: /post, and its search parameters. */
  async function inviteSearch(link: Locator) {
    const href = await link.getAttribute("href");
    expect(href, "the invitation has no address").not.toBeNull();
    const url = new URL(href!, "http://local.test");
    expect(url.pathname).toBe("/post");
    return url.searchParams;
  }

  test("FS-3 the page reaches beyond the chosen place, heads the wider listings in their own place, and invites in the chosen one", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    // D318 — the chosen place's two are the fixture seller's; the wider place's three
    // are another scratch seller's (five regular ads exceed one seller's free slots).
    const wider = await seller();
    const a1 = await addListing(fx.leaf.id, fx.user.id, fx.a.city.id, "regular", 1);
    const a2 = await addListing(fx.leaf.id, fx.user.id, fx.a.city.id, "regular", 2);
    const b3 = await addListing(fx.leaf.id, wider.id, fx.b.city.id, "regular", 3);
    const b4 = await addListing(fx.leaf.id, wider.id, fx.b.city.id, "regular", 4);
    const b5 = await addListing(fx.leaf.id, wider.id, fx.b.city.id, "regular", 5);
    await openArea(page, fx, baseURL!);

    // D125/D127 — the chosen place's own listings are "in" it; the wider ones "in" the country.
    await expect(page.locator("main h1")).toHaveText(
      en["feed.headingIn"].replace("{location}", fx.a.city.name_en as string),
    );
    await expect.poll(() => sectionIds(page, 1)).toEqual([a1, a2]);
    await expect(
      page.locator('[data-testid="feed-section"][data-step="1"] [data-testid="feed-step-label"]'),
    ).toHaveCount(0);
    await expect(page.getByTestId("feed-step-label")).toHaveCount(1);
    await expect(
      page.locator('[data-testid="feed-section"][data-step="3"] [data-testid="feed-step-label"]'),
    ).toHaveText(en["feed.headingIn"].replace("{location}", fx.country));
    await expect.poll(() => sectionIds(page, 3)).toEqual([b3, b4, b5]);
    // D119 — the chosen place's row ends with its invitation; the wider row has none.
    await expect
      .poll(() => rowOrder(page, 1))
      .toEqual(["listing-card", "listing-card", "feed-invite"]);
    // Bundle 11 V2b (the operator, 2026-10-11) — every card on the page is one
    // size: the chosen place's row (two listings and the invitation) and the
    // wider place's row alike.
    const heights = await page
      .locator('[data-testid="feed-section"] ul > li > *')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(
      Math.max(...heights) - Math.min(...heights),
      `FS-3: the cards differ in height (${heights.map(Math.round).join(", ")})`,
    ).toBeLessThanOrEqual(1);
    await expect(inviteOf(page).getByTestId("feed-invite-text")).toHaveText(
      // The place has ads, so not "Be the first" (the operator, 2026-10-10).
      en["feed.invite.placeCategoryMore"]
        .replace("{category}", fx.leaf.slug)
        .replace("{place}", fx.a.city.name_en as string),
    );
    const params = await inviteSearch(inviteOf(page).getByTestId("feed-invite-post"));
    expect(params.get("category")).toBe(fx.leaf.id);
    expect(params.get("place")).toBe(fx.a.city.id);
    await expect(
      page.locator('[data-testid="feed-section"][data-step="3"] [data-testid="feed-invite"]'),
    ).toHaveCount(0);
    await expect(page.getByTestId("feed-step-none")).toHaveCount(0);
  });

  test("FS-4 nothing in the chosen place: the invitation first, then the wider place", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    const b3 = await addListing(fx.leaf.id, fx.user.id, fx.b.city.id, "regular", 3);
    const b4 = await addListing(fx.leaf.id, fx.user.id, fx.b.city.id, "regular", 4);
    const b5 = await addListing(fx.leaf.id, fx.user.id, fx.b.city.id, "regular", 5);
    await openArea(page, fx, baseURL!);

    await expect.poll(() => sectionIds(page, 3)).toEqual([b3, b4, b5]);
    // D119 — the invitation leads, alone in the chosen place's row, and replaces the note.
    await expect.poll(() => rowOrder(page, 1)).toEqual(["feed-invite"]);
    expect(
      await page
        .locator('[data-testid="feed-section"]')
        .evaluateAll((els) => els.map((el) => el.getAttribute("data-step"))),
    ).toEqual(["1", "3"]);
    await expect(page.getByTestId("feed-step-none")).toHaveCount(0);
    await expect(
      page.locator('[data-testid="feed-section"][data-step="3"] [data-testid="feed-step-label"]'),
    ).toHaveText(en["feed.headingIn"].replace("{location}", fx.country));
  });

  test("FS-5 an address nobody has shows not found and asks the feed nothing", async ({ page }) => {
    const calls = watchFeed(page);
    await gotoReady(page, `/c/e2e-none-${rand()}`);
    const unknown = page.getByTestId("feed-category-unknown");
    await expect(unknown).toBeVisible();
    await expect(unknown).toContainText(en["error.pageNotFound"]);
    await expect(unknown).toContainText(en["error.pageNotFoundBody"]);
    await expect(page.getByTestId("feed-empty")).toHaveCount(0);
    await expect(page.getByTestId("feed-invite")).toHaveCount(0);
    expect(calls).toEqual([]);
  });

  test("FS-6 a failed read is shown, and Retry recovers", async ({ page, baseURL }) => {
    const user = await seller();
    const { leaf } = await branch();
    const c = await chain();
    const id = await addListing(leaf.id, user.id, c.city.id, "regular", 1);
    // D234 S5 — the browser's own feed read is what fails here: the server's first page is off.
    await page.context().addCookies([{ name: "e2e_first_screen", value: "off", url: baseURL }]);
    let n = 0;
    await page.route("**/api/feed*", async (route) => {
      n += 1;
      if (n === 1) {
        await route.fulfill({
          status: 502,
          contentType: "application/json",
          body: '{"error":"internal error"}',
        });
      } else if (n === 2) {
        await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
      } else {
        await route.continue();
      }
    });

    await gotoReady(page, `/c/${leaf.slug}`);
    await expect(page.getByTestId("feed-error")).toBeVisible();
    await expect(page.getByTestId("feed-error")).toContainText(en["feed.errorTitle"]);
    await page.getByTestId("feed-retry").click();
    await expect.poll(() => n).toBe(2);
    await expect(page.getByTestId("feed-error")).toBeVisible();
    await page.getByTestId("feed-retry").click();
    await expect(page.locator(`[data-testid="listing-card"][data-listing="${id}"]`)).toBeVisible();
    await expect(page.getByTestId("feed-error")).toHaveCount(0);
  });

  test(
    "FS-7 a card without a photo draws the nearest category picture, else the placeholder",
    {
      tag: "@webkit",
    },
    async ({ page }) => {
      // INC-1121 — real pictures of two shapes: a square and the cutter's 4:3 card.
      const square = await pictures.categoryPicture("square");
      const card = await pictures.categoryPicture("card");
      const user = await seller();
      const pictured = await branch({ parentImageUrl: square });
      const carded = await branch({ parentImageUrl: card });
      const bare = await branch();
      const c = await chain();
      const a = await addListing(pictured.leaf.id, user.id, c.city.id, "regular", 1);
      const b = await addListing(bare.leaf.id, user.id, c.city.id, "regular", 2);
      const d = await addListing(carded.leaf.id, user.id, c.city.id, "regular", 3);

      for (const [leaf, id, picture] of [
        [pictured.leaf.slug, a, square],
        [carded.leaf.slug, d, card],
      ] as const) {
        await gotoReady(page, `/c/${leaf}`);
        const box = page.locator(
          `[data-testid="listing-card"][data-listing="${id}"] [data-testid="listing-card-picture"]`,
        );
        await expect(
          box,
          "FS-7: the leaf's card did not draw its folder's picture",
        ).toHaveAttribute("data-picture", "category", { timeout: 20_000 });
        await expect(box.locator("img")).toHaveAttribute("src", picture);
        await expectPicturesFit(page, box);
      }

      await gotoReady(page, `/c/${bare.leaf.slug}`);
      const boxB = page.locator(
        `[data-testid="listing-card"][data-listing="${b}"] [data-testid="listing-card-picture"]`,
      );
      await expect(boxB).toBeVisible({ timeout: 20_000 });
      await expect(boxB).toHaveAttribute("data-picture", "none");
      await expect(boxB.locator("img")).toHaveCount(0);
    },
  );

  test("FS-8 the home page invites in the chosen place, naming the place alone", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    const a1 = await addListing(fx.leaf.id, fx.user.id, fx.a.city.id, "regular", 1);
    const a2 = await addListing(fx.leaf.id, fx.user.id, fx.a.city.id, "regular", 2);
    await waitForTreeSlug(page, "ET", fx.subSlug);
    await page
      .context()
      .addCookies([{ name: "ethio_area", value: `ET:${fx.a.city.id}`, url: baseURL! }]);
    await gotoReady(page, "/");

    await expect.poll(() => sectionIds(page, 1)).toEqual([a1, a2]);
    await expect
      .poll(() => rowOrder(page, 1))
      .toEqual(["listing-card", "listing-card", "feed-invite"]);
    await expect(inviteOf(page).getByTestId("feed-invite-text")).toHaveText(
      en["feed.invite.placeMore"].replace("{place}", fx.a.city.name_en as string),
    );
    const params = await inviteSearch(inviteOf(page).getByTestId("feed-invite-post"));
    expect(params.get("place")).toBe(fx.a.city.id);
    expect(params.has("category")).toBe(false);
  });

  test("FS-9 four listings in the chosen place: no card after them until the list ends, then one at its end (D215)", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    // D318 — four regular ads in one place: three the fixture seller's, the fourth another's.
    const fourth = await seller();
    for (const minutes of [1, 2, 3, 4])
      await addListing(
        fx.leaf.id,
        minutes < 4 ? fx.user.id : fourth.id,
        fx.a.city.id,
        "regular",
        minutes,
      );
    await openArea(page, fx, baseURL!);

    await expect
      .poll(() => rowOrder(page, 1))
      .toEqual(["listing-card", "listing-card", "listing-card", "listing-card", "feed-invite"]);
    const invite = page.getByTestId("feed-invite");
    await expect(invite).toHaveCount(1);
    await expect(invite).toHaveAttribute("data-at", "end");
    await expect(invite.getByTestId("feed-invite-text")).toHaveText(
      en["feed.invite.placeCategoryMore"]
        .replace("{category}", fx.leaf.slug)
        .replace("{place}", fx.a.city.name_en as string),
    );
    const params = await inviteSearch(invite.getByTestId("feed-invite-post"));
    expect(params.get("category")).toBe(fx.leaf.id);
    expect(params.get("place")).toBe(fx.a.city.id);
  });

  test("FS-10 nothing anywhere: the invitation card comes first, with the category and the place", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    await openArea(page, fx, baseURL!);

    // The operator's walk, 2026-10-09: the gold card, never the old empty box.
    await expect.poll(() => rowOrder(page, 1), { timeout: 20_000 }).toEqual(["feed-invite"]);
    await expect(inviteOf(page).getByTestId("feed-invite-text")).toHaveText(
      en["feed.invite.placeCategory"]
        .replace("{category}", fx.leaf.slug)
        .replace("{place}", fx.a.city.name_en as string),
    );
    const params = await inviteSearch(inviteOf(page).getByTestId("feed-invite-post"));
    expect(params.get("category")).toBe(fx.leaf.id);
    expect(params.get("place")).toBe(fx.a.city.id);
    await expect(page.getByTestId("feed-empty")).toHaveCount(0);
  });

  /**
   * FS-11 — INC-532 (the operator's walk, 2026-10-10): signing out keeps the
   * place this browser chose. The saved area is the visitor's own, so the same
   * browser shows the same place signed in and signed out — with no reload.
   */
  test("FS-11 signing out keeps the place this browser chose (INC-532)", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    await waitForTreeSlug(page, "ET", fx.subSlug);
    await page
      .context()
      .addCookies([{ name: "ethio_area", value: `ET:${fx.a.city.id}`, url: baseURL! }]);
    await signInViaSession(page, fx.user.email, fx.user.password);
    const heading = en["feed.headingIn"].replace("{location}", fx.a.city.name_en as string);
    await expect(page.locator("main h1")).toHaveText(heading, { timeout: 20_000 });

    await signOutViaUi(page);
    await expect(
      page.locator("main h1"),
      "INC-532: the sign-out dropped the chosen place",
    ).toHaveText(heading, { timeout: 20_000 });
  });

  /**
   * An awake tab hears another tab empty the stored session and ends its own the way a 401 does
   * (INC-1274's removal path): a hard reset to Home with "Session expired". The person's way back
   * is the listings page's Sign in, which carries that page as `return`.
   */
  test("FS-19 a sign-in ended in another tab lands the listings page on Home with the notice; the listings page's Sign in brings the person back to it; an idle sign-out lands on Home too uf:S1.21", async ({
    page,
    context,
  }) => {
    const user = await seller();
    const { leaf } = await branch();
    const path = `/c/${leaf.slug}`;
    await signInViaSession(page, user.email, user.password);
    await gotoReady(page, path);

    const other = await context.newPage();
    await gotoReady(other, "/");
    await signOutViaUi(other);
    // The shell hides the account when the sign-out starts; the stored session goes when it ends.
    await expect
      .poll(async () => (await readStoredSession(other)) === null, {
        message: "the other tab's sign-out left a stored session",
      })
      .toBe(true);
    await other.close();

    await expect(page.getByTestId("session-notice")).toContainText(en["session.expired"], {
      timeout: 20_000,
    });
    await page.waitForURL((url) => url.pathname === "/", { timeout: 15_000 });
    await expect(signInMarker(page)).toBeVisible();

    await gotoReady(page, path);
    const signIn = signInMarker(page);
    await expect(signIn).toHaveAttribute(
      "href",
      `/auth?${new URLSearchParams({ return: path }).toString()}`,
    );
    await signIn.click();
    await page.waitForURL((url) => url.pathname === "/auth", { timeout: 15_000 });
    await waitForHydration(page);
    const { email, password, submit } = authFields(page);
    await expect(email).toBeEditable({ timeout: 15_000 });
    await fillUntilStable(email, user.email, "email");
    await fillUntilStable(password, user.password, "password");
    await submit.click();
    await page.waitForURL((url) => url.pathname === path, { timeout: 20_000 });
    await expect(signedInMarker(page)).toBeVisible();

    // An expiry by the session policy is a hard reset: it lands on Home, wherever the person was.
    await page.addInitScript(
      (policy) => {
        Object.assign(window, { __ethioSessionPolicy: policy });
      },
      { idleMs: 4000, warnMs: 2500, absoluteMs: 600_000 },
    );
    await gotoReady(page, path);
    await expect(page.getByTestId("session-notice")).toContainText(en["session.signedOutIdle"], {
      timeout: 20_000,
    });
    expect(new URL(page.url()).pathname).toBe("/");
    await expect(signInMarker(page)).toBeVisible();
  });

  test("FS-16 listing cards lift without a border in both themes", async ({ page, baseURL }) => {
    if (!baseURL) throw new Error("FS-16: missing base URL");
    const fx = await areaFixture(page);
    const id = await addListing(fx.leaf.id, fx.user.id, fx.a.city.id, "regular", 1);
    await openArea(page, fx, baseURL);
    const card = page.locator(`[data-testid="listing-card"][data-listing="${id}"]`);
    await expect(card).toBeVisible();
    await expect(card).toHaveCSS("border-top-width", "0px");
    // Turn SAGE-S0 (spec § Radii) — 12 px at 3 a row, 14 px at 4, 20 px at 5 (768 / 1024 px).
    const width = page.viewportSize()?.width ?? 0;
    const corner = width >= 1024 ? "20px" : width >= 768 ? "14px" : "12px";
    await expect(card).toHaveCSS("border-top-left-radius", corner);
    await expect(card).not.toHaveCSS("box-shadow", "none");
    // The framed child owns the invitation's intentional gold outline.
    await expect(inviteOf(page).locator(":scope > div")).toHaveCSS("border-top-width", "2px");
    const before = await page.getAttribute("html", "data-mode");
    await page.getByTestId("theme-toggle").click();
    await expect.poll(() => page.getAttribute("html", "data-mode")).not.toBe(before);
    await expect(card).not.toHaveCSS("box-shadow", "none");
  });

  /**
   * FS-12 — D123 (the operator, 2026-10-10): on a phone three cards share a row,
   * and the invitation is one of them, the size of a card.
   */
  test("FS-12 on a phone three cards share a row and the invitation is the size of a card (D123)", async ({
    page,
    baseURL,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 640, "phones only");
    const fx = await areaFixture(page);
    const a1 = await addListing(fx.leaf.id, fx.user.id, fx.a.city.id, "regular", 1);
    await openArea(page, fx, baseURL!);

    await expect.poll(() => sectionIds(page, 1)).toEqual([a1]);
    const row = await page.locator('[data-testid="feed-section"][data-step="1"] ul').boundingBox();
    const card = await page
      .locator(`[data-testid="listing-card"][data-listing="${a1}"]`)
      .boundingBox();
    const invite = await inviteOf(page).boundingBox();
    expect(row && card && invite, "FS-12: a box was not drawn").toBeTruthy();
    expect(card!.width, "FS-12: a card is wider than a third of the row").toBeLessThan(
      row!.width / 3 + 1,
    );
    expect(
      Math.abs(invite!.width - card!.width),
      "FS-12: the invitation is not the size of a card",
    ).toBeLessThanOrEqual(1);
    // Bundle 11 V2b (the operator, 2026-10-11) — nor taller or shorter.
    expect(
      Math.abs(invite!.height - card!.height),
      "FS-12: the invitation is not the height of a card",
    ).toBeLessThanOrEqual(1);
  });

  /**
   * FS-13 — D127 (the operator, 2026-10-10; it replaced D125's one "near" heading):
   * the chosen place's own listings are "in" it; each wider place of its country —
   * another city of its region, then another region — is headed "in" that place.
   */
  test("FS-13 each wider place is headed in its own name: the region, then the country (D127)", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    const citySlug = scratchSlug("fs-city");
    const { data, error } = await adminClient()
      .from("locations")
      .insert({
        parent_id: fx.a.region.id,
        level: "city",
        country_code: "ET",
        slug: citySlug,
        name_en: citySlug,
        is_active: true,
        source: "admin",
        center_lat: 9.03,
        center_lng: 38.74,
      })
      .select("id")
      .single();
    if (error || !data)
      throw new Error(`[e2e:fs] seeding the second city failed: ${error?.message}`);
    const a1 = await addListing(fx.leaf.id, fx.user.id, fx.a.city.id, "regular", 1);
    const r2 = await addListing(fx.leaf.id, fx.user.id, data.id as string, "regular", 2);
    const b3 = await addListing(fx.leaf.id, fx.user.id, fx.b.city.id, "regular", 3);
    await openArea(page, fx, baseURL!);

    const city = fx.a.city.name_en as string;
    await expect(page.locator("main h1")).toHaveText(
      en["feed.headingIn"].replace("{location}", city),
    );
    await expect.poll(() => sectionIds(page, 1)).toEqual([a1]);
    await expect.poll(() => sectionIds(page, 2)).toEqual([r2]);
    await expect.poll(() => sectionIds(page, 3)).toEqual([b3]);
    await expect(page.getByTestId("feed-step-label")).toHaveCount(2);
    await expect(
      page.locator('[data-testid="feed-section"][data-step="2"] [data-testid="feed-step-label"]'),
    ).toHaveText(en["feed.headingIn"].replace("{location}", fx.a.region.name_en as string));
    await expect(
      page.locator('[data-testid="feed-section"][data-step="3"] [data-testid="feed-step-label"]'),
    ).toHaveText(en["feed.headingIn"].replace("{location}", fx.country));
  });

  /**
   * FS-14 — D127 (the operator, 2026-10-10): with no place chosen the page is the
   * everywhere feed, so it is headed "All listings" — never "near you".
   */
  test("FS-14 with no place chosen the page is headed All listings (D127)", async ({ page }) => {
    const user = await seller();
    const { leaf } = await branch();
    const c = await chain();
    const a = await addListing(leaf.id, user.id, c.city.id, "regular", 1);

    await gotoReady(page, `/c/${leaf.slug}`);
    await expect.poll(() => cardIds(page)).toEqual([a]);
    await expect(page.locator("main h1")).toHaveText(en["nav.allListings"]);
    await expect(page.getByTestId("feed-step-label")).toHaveCount(0);
  });

  /** D215 — the testids of the page's last list, in order. */
  function lastListOrder(page: Page) {
    return page
      .locator('[data-testid="feed-section"]')
      .last()
      .locator("ul > li > *")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-testid") ?? ""));
  }

  test("FS-17 a complete list across places ends with the one invitation (D215)", async ({
    page,
    baseURL,
  }) => {
    const fx = await areaFixture(page);
    // D318 — six regular ads: the chosen place's first three are the fixture seller's,
    // its fourth and the wider place's two another scratch seller's.
    const more = await seller();
    for (const minutes of [1, 2, 3, 4])
      await addListing(
        fx.leaf.id,
        minutes < 4 ? fx.user.id : more.id,
        fx.a.city.id,
        "regular",
        minutes,
      );
    for (const minutes of [5, 6])
      await addListing(fx.leaf.id, more.id, fx.b.city.id, "regular", minutes);
    await openArea(page, fx, baseURL!);

    await expect
      .poll(() => rowOrder(page, 3))
      .toEqual(["listing-card", "listing-card", "feed-invite"]);
    expect(await rowOrder(page, 1)).toEqual([
      "listing-card",
      "listing-card",
      "listing-card",
      "listing-card",
    ]);
    const invite = page.getByTestId("feed-invite");
    await expect(invite).toHaveCount(1);
    await expect(invite).toHaveAttribute("data-at", "end");
    await expect(invite.getByTestId("feed-invite-text")).toHaveText(
      en["feed.invite.placeCategoryMore"]
        .replace("{category}", fx.leaf.slug)
        .replace("{place}", fx.a.city.name_en as string),
    );
    const params = await inviteSearch(invite.getByTestId("feed-invite-post"));
    expect(params.get("category")).toBe(fx.leaf.id);
    expect(params.get("place")).toBe(fx.a.city.id);
  });

  test("FS-18 with no place chosen the complete list ends with the invitation, naming no place (D215)", async ({
    page,
  }) => {
    const user = await seller();
    const { leaf } = await branch();
    const c = await chain();
    const a = await addListing(leaf.id, user.id, c.city.id, "regular", 1);
    const b = await addListing(leaf.id, user.id, c.city.id, "regular", 2);

    await gotoReady(page, `/c/${leaf.slug}`);
    await expect.poll(() => cardIds(page)).toEqual([a, b]);
    await expect
      .poll(() => lastListOrder(page))
      .toEqual(["listing-card", "listing-card", "feed-invite"]);
    const invite = page.getByTestId("feed-invite");
    await expect(invite).toHaveCount(1);
    await expect(invite).toHaveAttribute("data-at", "end");
    await expect(invite.getByTestId("feed-invite-text")).toHaveText(
      en["feed.invite.noneCategoryMore"].replace("{category}", leaf.slug),
    );
    const params = await inviteSearch(invite.getByTestId("feed-invite-post"));
    expect(params.get("category")).toBe(leaf.id);
    expect(params.has("place")).toBe(false);
    await expect(page.locator("main h1")).toHaveText(en["nav.allListings"]);
  });

  test(
    "FS-15 the card's ribbon and the old price (D173, D175 1, D180)",
    {
      tag: "@webkit",
    },
    async ({ page }) => {
      const user = await seller();
      const { leaf } = await branch();
      const c = await chain();
      const n = await addListing(leaf.id, user.id, c.city.id, "regular", 5);
      const r = await addListing(leaf.id, user.id, c.city.id, "regular", 10);
      const p = await addListing(leaf.id, user.id, c.city.id, "regular", 15);
      // D318 — the fourth regular ad (sold below) is another scratch seller's.
      const s = await addListing(leaf.id, (await seller()).id, c.city.id, "regular", 20);
      const update = async (id: string, patch: Record<string, unknown>) => {
        await updateListingRow(id, patch, { tag: "fs" });
      };
      await update(r, { reserved_at: new Date().toISOString() });
      await update(p, { price_mode: "fixed", price_amount: 900, price_currency: "ETB" });
      await update(p, {
        price_was: 1000,
        price_drop_at: new Date(Date.now() - 86_400_000).toISOString(),
      });
      await update(s, { status: "sold" });
      // INC-1121 — a photo of each shape: portrait, landscape, square.
      await pictures.seedShapedPhoto(r, "portrait");
      await pictures.seedShapedPhoto(p, "landscape");
      await pictures.seedShapedPhoto(s, "square");

      await gotoReady(page, `/c/${leaf.slug}`);
      await expect.poll(async () => (await cardIds(page)).length).toBe(4);
      const ids = await cardIds(page);
      expect(ids[ids.length - 1]).toBe(s);

      const card = (id: string) =>
        page.locator(`[data-testid="listing-card"][data-listing="${id}"]`);
      await expect(card(r).getByTestId("listing-ribbon-text")).toHaveText(en["feed.reserved"]);
      await expect(card(p).getByTestId("listing-ribbon-text")).toHaveText(en["feed.priceReduced"]);
      const was = card(p).getByTestId("listing-card-price-was");
      await expect(was.locator("s")).not.toHaveText("");
      await expect(was.locator(".sr-only")).toHaveText(/^Was /);
      await expect(card(s).getByTestId("listing-ribbon-text")).toHaveText(en["feed.ribbon.sold"]);
      await expect(card(s).getByTestId("listing-card-price-was")).toHaveCount(0);
      await expect(card(n).getByTestId("listing-ribbon")).toHaveCount(0);
      for (const id of [r, p, s]) {
        const picture = card(id).getByTestId("listing-card-picture");
        await expect(picture).toHaveAttribute("data-picture", "photo");
        const image = picture.locator("img");
        await expect(image).toBeVisible();
        await expect(image).toHaveCSS("object-fit", "cover");
        await expectPicturesFit(page, picture);
      }
    },
  );
});
