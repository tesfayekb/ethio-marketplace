import type { Page } from "@playwright/test";

import { en } from "../src/i18n/locales/en";
import { expect, test } from "./fixtures";
import { destroyCountry } from "./helpers/countries";
import {
  OPEN_MARKET_LS11_MS,
  seedSingleOptionMarket,
  waitForOpenMarket,
  waitForTreeSlug,
} from "./helpers/locations";
import {
  destroyListingsOf,
  destroyPostableCategory,
  draftsOf,
  leaseSeller,
  pickCity,
  seedPostableCategory,
  stopPageBeforePurge,
} from "./helpers/posting";
import { gotoReady, signInViaSession } from "./helpers/ui";
import { adminClient } from "./helpers/users";

/**
 * LWM — THE FORM'S LISTS FOLLOW THE COUNTRY POSTED IN (PWM-1, PWM-2). A scratch market is opened,
 * one scratch category is scoped away from it and another stays for every market. No real category,
 * country or scope is written (J3); a scope names the scratch market alone.
 */
test.describe("POSTING WIZARD: the market of the form", () => {
  const sellers: string[] = [];
  const categories: string[] = [];
  const markets: string[] = [];

  test.afterEach(async ({ page }) => {
    await stopPageBeforePurge(page);
    for (const id of sellers.splice(0)) await destroyListingsOf(id);
    for (const slug of categories.splice(0)) await destroyPostableCategory(slug);
    for (const code of markets.splice(0)) await destroyCountry(code);
  });

  /** The scratch market, a category it does not offer, one it does, and a seller at Ethiopia's edge. */
  async function stage(page: Page) {
    const here = await seedSingleOptionMarket();
    markets.push(here.code);
    const hidden = await seedPostableCategory();
    categories.push(hidden.slug);
    const shared = await seedPostableCategory();
    categories.push(shared.slug);
    const scoped = await adminClient()
      .from("categories")
      .update({ market_scope: { except: [here.code] } })
      .eq("id", hidden.id)
      .select("id");
    expect(scoped.error).toBeNull();
    expect(scoped.data).toHaveLength(1);
    const user = await leaseSeller();
    sellers.push(user.id);
    for (const glob of ["**/api/listings/**", "**/api/geo"]) {
      await page.route(glob, async (route) => {
        await route.continue({ headers: { ...route.request().headers(), "cf-ipcountry": "ET" } });
      });
    }
    await waitForOpenMarket(page, here.code, OPEN_MARKET_LS11_MS, { anchorId: here.anchor.id });
    await waitForTreeSlug(page, here.code, here.city.slug);
    await signInViaSession(page, user.email, user.password);
    return { here, hidden, shared, user };
  }

  const hit = (page: Page, id: string) =>
    page.locator(`[data-testid="post-category-hit"][data-category="${id}"]`);

  test("PWM-1 the category step names the country and offers its list; Change moves the list and is kept with the draft", async ({
    page,
    baseURL,
  }) => {
    const { here, hidden, shared, user } = await stage(page);
    await page.context().addCookies([
      {
        name: "ethio_area",
        value: `${here.code}:${here.city.id}:${Date.now()}`,
        url: String(baseURL),
      },
    ]);
    await gotoReady(page, "/post");
    const line = page.getByTestId("post-market-line");
    await expect(line).toContainText(here.anchor.name_en, { timeout: 20_000 });

    const search = page.getByTestId("post-category-search");
    await search.fill(shared.slug);
    await expect(hit(page, shared.id)).toBeVisible({ timeout: 20_000 });
    await search.fill(hidden.slug);
    await expect(page.getByTestId("post-category-nohits")).toBeVisible({ timeout: 20_000 });
    await expect(hit(page, hidden.id)).toHaveCount(0);

    await page.getByTestId("post-market-change").click();
    const choose = page.getByTestId("post-market-choose");
    await expect(choose).toBeFocused();
    await choose.selectOption("ET");
    await expect(line).not.toContainText(here.anchor.name_en);
    await expect(hit(page, hidden.id)).toBeVisible({ timeout: 20_000 });
    await hit(page, hidden.id).click();
    await expect(page.getByTestId("post-step-3")).toBeVisible({ timeout: 20_000 });
    await expect
      .poll(async () => (await draftsOf(user.id)).map((row) => row.category_id))
      .toEqual([hidden.id]);

    // The choice is the draft's: opened again it stands, though the area is still the scratch market.
    const [draft] = await draftsOf(user.id);
    await gotoReady(page, `/post/${String(draft?.id)}`);
    await page.getByTestId("post-category-chip-change").click();
    await expect(line).toBeVisible({ timeout: 20_000 });
    await expect(line).not.toContainText(here.anchor.name_en);
  });

  test("PWM-2 a place in a country that does not offer the category is refused by name, and one press leads to a list that fits", async ({
    page,
  }) => {
    const { here, hidden, shared, user } = await stage(page);
    await gotoReady(page, "/post");
    await page.getByTestId("post-category-search").fill(hidden.slug);
    await expect(hit(page, hidden.id)).toBeVisible({ timeout: 20_000 });
    await hit(page, hidden.id).click();
    await expect(page.getByTestId("post-step-3")).toBeVisible({ timeout: 20_000 });
    const [draft] = await draftsOf(user.id);
    const id = String(draft?.id);
    // The steps between are not this test's subject: the draft opens at its place step.
    const moved = await adminClient()
      .from("listings")
      .update({
        draft_step: 5,
        title: "e2e market title",
        description: "e2e market description",
        price_mode: "free",
      })
      .eq("id", id)
      .eq("seller_id", user.id);
    expect(moved.error).toBeNull();
    await gotoReady(page, `/post/${id}`);
    await expect(page.getByTestId("post-step-6")).toBeVisible({ timeout: 20_000 });
    const market = page.getByTestId("post-where-market");
    await expect(market.locator(`option[value="${here.code}"]`)).toHaveCount(1, {
      timeout: 20_000,
    });
    await market.selectOption(here.code);
    await pickCity(page, here.city);
    await page.getByTestId("post-next").click();

    await expect(page.getByTestId("post-refusal-category")).toHaveText(en["post.refusal.notHere"], {
      timeout: 20_000,
    });
    const fix = page.locator(
      '[data-testid="post-refusal-summary-field"][data-field="category_id"]',
    );
    await expect(fix).toHaveAttribute("data-step", "1");
    await fix.click();
    await expect(page.getByTestId("post-market-line")).toContainText(here.anchor.name_en, {
      timeout: 20_000,
    });
    // The place decides now, so the step offers no other country.
    await expect(page.getByTestId("post-market-change")).toHaveCount(0);
    await page.getByTestId("post-category-search").fill(shared.slug);
    await expect(hit(page, shared.id)).toBeVisible({ timeout: 20_000 });
  });
});
