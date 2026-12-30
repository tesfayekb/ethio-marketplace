import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { en } from "../src/i18n/locales/en";
import { failRead } from "./helpers/failing-read";
import { chooseInList } from "./helpers/filters";
import {
  chooseFindPlace,
  findFixtures,
  meterFinds,
  openFindList,
  spendFinds,
} from "./helpers/find-scene";
import { rand } from "./helpers/posting";
import { gotoReady, settled } from "./helpers/ui";
import { adminClient } from "./helpers/users";

/**
 * Stage 5 (C5T, DEC-948) — THE FIND BAR AS A BUYER PRESSES IT (FNB-1..FNB-7), signed out, on a
 * scratch category's own page: its two buttons, the panel, the chips, and every state a find's list
 * can say. The routes and the engine are find.spec.ts's; a currency chosen in the panel is there too
 * (FND-13). Each title names the rows of the user-facing list it answers.
 */
test.describe("FIND BAR", () => {
  const { scene, ad, cleanup } = findFixtures();
  test.afterEach(cleanup);

  const shown = (page: Page) =>
    page
      .getByTestId("listing-card")
      .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-listing") ?? ""));

  const FIND_READS = ["/api/feed/filters", "/api/feed/count", "/api/rates"];

  /** What the page asked for of a find, by path, from now on. */
  function watchFindReads(page: Page): string[] {
    const asked: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (FIND_READS.includes(pathname)) asked.push(pathname);
    });
    return asked;
  }

  const addressOf = (page: Page) => new URL(page.url()).searchParams;
  const panelOf = (page: Page) => page.getByTestId("find-filter-sheet-panel");
  const sorted = (ids: string[]) => [...ids].sort();
  const shownSet = async (page: Page) => sorted(await shown(page));

  test("FNB-1 a plain list draws its two buttons and asks for nothing of a find; the first press of Filters reads the filters and opens the panel; Show writes the filter, counts it on the button and says how many ads match; an unknown category has no bar uf:S1.23 uf:S1.27 uf:S1.39 uf:S1.40", async ({
    page,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    const matching = [
      await ad(seed, { attributes: { [pick]: "a" } }),
      await ad(seed, { attributes: { [pick]: "a" } }),
    ];
    const other = await ad(seed, { attributes: { [pick]: "b" } });
    const asked = watchFindReads(page);
    await meterFinds(page, seed);
    await openFindList(page, seed);
    await expect.poll(() => shownSet(page)).toEqual(sorted([...matching, other]));
    await expect(page.getByTestId("find-filters")).toBeVisible();
    await expect(page.getByTestId("find-sort")).toBeVisible();
    await expect(page.getByTestId("find-filters-count")).toHaveCount(0);
    await expect(page.getByTestId("find-count")).toHaveCount(0);
    expect(asked, "FNB-1: a plain list asked for a part of a find").toEqual([]);

    await page.getByTestId("find-filters").click();
    await expect(panelOf(page)).toBeVisible();
    await expect(panelOf(page).getByTestId(`find-f-${pick}`)).toBeVisible();
    expect(asked).toContain("/api/feed/filters");
    await chooseInList(page, `find-f-${pick}`, "a");
    await page.getByTestId("find-filter-sheet-show").click();
    await expect(panelOf(page)).toHaveCount(0);
    await expect.poll(() => shownSet(page)).toEqual(sorted(matching));
    expect(addressOf(page).get("f")).toBe(`${pick}:a`);
    await expect(page.getByTestId("find-filters-count")).toHaveText("1");
    await expect(page.getByTestId("find-count")).toContainText(String(matching.length));

    await gotoReady(page, `/c/e2e-none-${rand()}`);
    await expect(page.getByTestId("feed-category-unknown")).toBeVisible();
    await expect(page.getByTestId("feed-find")).toHaveCount(0);
  });

  test("FNB-2 with a place chosen the panel's first row keeps the list to it; the chip that says so comes first and is counted; each chip's remove and Clear all write the address, and the order and the place stay uf:S1.25 uf:S1.35 uf:S1.41", async ({
    page,
    baseURL,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    const { subCity } = seed.chain;
    const near = await ad(seed, { place: subCity.id, attributes: { [pick]: "a" } });
    const nearOther = await ad(seed, { place: subCity.id, attributes: { [pick]: "b" } });
    const wider = await ad(seed, { attributes: { [pick]: "a" } });
    await chooseFindPlace(page, seed, subCity.id, baseURL);
    await meterFinds(page, seed);
    await openFindList(page, seed, "sort=new");
    await expect.poll(() => shownSet(page)).toEqual(sorted([near, nearOther, wider]));

    await page.getByTestId("find-filters").click();
    const first = panelOf(page).locator("[data-filter-rows] > :first-child");
    await expect(first).toContainText(subCity.name_en);
    const here = first.getByTestId("find-area-here");
    await here.click();
    await expect(here).toHaveAttribute("aria-checked", "true");
    await chooseInList(page, `find-f-${pick}`, "a");
    await page.getByTestId("find-filter-sheet-show").click();
    await expect.poll(() => shown(page)).toEqual([near]);
    expect(addressOf(page).get("here")).toBe("1");
    const chips = page
      .getByTestId("find-chips")
      .locator('[data-testid^="find-chips-chip-"]:not([data-testid$="-remove"])');
    await expect
      .poll(() =>
        chips.evaluateAll((drawn) => drawn.map((chip) => chip.getAttribute("data-testid"))),
      )
      .toEqual(["find-chips-chip-here", `find-chips-chip-${pick}`]);
    await expect(page.getByTestId("find-chips-chip-here")).toContainText(subCity.name_en);
    await expect(page.getByTestId("find-filters-count")).toHaveText("2");
    await expect(page.getByTestId("find-count")).toContainText(subCity.name_en);

    await page.getByTestId("find-chips-chip-here-remove").click();
    await expect.poll(() => shownSet(page)).toEqual(sorted([near, wider]));
    expect(addressOf(page).has("here")).toBe(false);
    // INC-2012 — the list reaches past the chosen place, so its number is not said of that place
    await expect(page.getByTestId("find-count")).toContainText("2");
    await expect(page.getByTestId("find-count")).not.toContainText(subCity.name_en);
    expect(addressOf(page).get("f")).toBe(`${pick}:a`);
    await expect(page.getByTestId("find-filters-count")).toHaveText("1");

    // the property's own chip: its remove writes one history entry, so one Back brings the filter again
    await page.getByTestId(`find-chips-chip-${pick}-remove`).click();
    await expect.poll(() => shownSet(page)).toEqual(sorted([near, nearOther, wider]));
    expect(addressOf(page).has("f")).toBe(false);
    await expect(page.getByTestId("find-filters-count")).toHaveCount(0);
    await page.goBack();
    await expect.poll(() => shownSet(page)).toEqual(sorted([near, wider]));
    expect(addressOf(page).get("f")).toBe(`${pick}:a`);

    await page.getByTestId("find-chips-clear").click();
    await expect.poll(() => shownSet(page)).toEqual(sorted([near, nearOther, wider]));
    await expect(page.getByTestId("find-chips")).toHaveCount(0);
    expect(addressOf(page).has("f")).toBe(false);
    expect(addressOf(page).get("sort"), "Clear all keeps the order").toBe("new");
    await expect(page.getByTestId("feed-heading")).toContainText(subCity.name_en);
  });

  test("FNB-3 filters that match nothing say so with no invitation; Fewer filters takes the last one out, Clear all takes them all, and Change area leads to the place picker uf:S1.28", async ({
    page,
    baseURL,
  }) => {
    const seed = await scene(["single_select", "boolean"]);
    const [pick = "", flag = ""] = seed.keys;
    const one = await ad(seed, { attributes: { [pick]: "a", [flag]: false } });
    const two = await ad(seed, { attributes: { [pick]: "b", [flag]: false } });
    await chooseFindPlace(page, seed, seed.chain.city.id, baseURL);
    // the address writes the filters by key, so the last one is the yes/no
    await meterFinds(page, seed);
    await openFindList(page, seed, `f=${pick}:a;${flag}:yes`);
    const none = page.getByTestId("find-none");
    await expect(none).toBeVisible();
    // the scratch city holds one sub-city, so the shell's place is the sub-city (auto-select law)
    await expect(none).toContainText(seed.chain.subCity.name_en);
    await expect(page.getByTestId("feed-invite")).toHaveCount(0);
    await expect(page.getByTestId("listing-card")).toHaveCount(0);

    await page.getByTestId("find-remove-last").click();
    await expect.poll(() => addressOf(page).get("f")).toBe(`${pick}:a`);
    await expect.poll(() => shown(page)).toEqual([one]);
    await page.goBack();
    await expect(none).toBeVisible();

    await page.getByTestId("find-change-area").click();
    await expect(page.getByTestId("location-level-country")).toBeFocused();

    await page.getByTestId("find-clear-all").click();
    await expect.poll(() => shownSet(page)).toEqual(sorted([one, two]));
    expect(addressOf(page).has("f")).toBe(false);
  });

  test("FNB-4 a filtered list whose read fails, and one refused for too many requests, each offer Clear filters, which brings the plain list; a failed read of the filters says so, the bar still works, and Retry fills the panel uf:S1.29 uf:S1.30 uf:S1.33", async ({
    page,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    const all = sorted([
      await ad(seed, { attributes: { [pick]: "a" } }),
      await ad(seed, { attributes: { [pick]: "b" } }),
    ]);
    const filtered = `/c/${seed.slug}?f=${pick}:a`;
    await meterFinds(page, seed);
    const list = await failRead(page, "/api/feed");
    const filters = await failRead(page, "/api/feed/filters");

    await gotoReady(page, filtered);
    await expect(page.getByTestId("feed-error")).toHaveAttribute("data-failure-reason", "server");
    await expect(page.getByTestId("find-read-failed")).toBeVisible();
    list.on = false;
    await page.getByTestId("find-clear").click();
    await expect.poll(() => shownSet(page)).toEqual(all);
    expect(addressOf(page).has("f")).toBe(false);

    // the filters' read is still down: the bar works, and the panel holds what needs no read
    await page.getByTestId("find-sort").click();
    await page.getByTestId("find-sort-sheet-choice-new").click();
    await expect.poll(() => addressOf(page).get("sort")).toBe("new");
    await page.getByTestId("find-filters").click();
    await expect(panelOf(page).getByTestId("find-photos")).toBeVisible();
    await expect(panelOf(page).getByTestId(`find-f-${pick}`)).toHaveCount(0);
    await page.getByTestId("find-filter-sheet-close").click();
    await expect(panelOf(page)).toHaveCount(0);
    filters.on = false;
    await page.getByTestId("find-read-failed-retry").click();
    await expect(page.getByTestId("find-read-failed")).toHaveCount(0);
    await page.getByTestId("find-filters").click();
    await expect(panelOf(page).getByTestId(`find-f-${pick}`)).toBeVisible();

    await spendFinds(seed, "FNB-4");
    await gotoReady(page, filtered);
    await expect(page.getByTestId("feed-error")).toHaveAttribute(
      "data-failure-reason",
      "rateLimited",
    );
    await page.getByTestId("find-clear").click();
    await expect.poll(() => shownSet(page)).toEqual(all);
  });

  test("FNB-5 a filter in a link that no longer reads is taken out of the address once and said; a reload, and Back from an ad, bring the find back; an ad the find leaves out is never drawn uf:S1.26 uf:S1.37", async ({
    page,
  }) => {
    const seed = await scene(["single_select"]);
    const pick = seed.keys[0] ?? "";
    const wanted = await ad(seed, { attributes: { [pick]: "a" } });
    const left = await ad(seed, { attributes: { [pick]: "b" } });
    // every ad the list ever draws, from each page load's first paint on
    await page.addInitScript(() => {
      const drawn = new Set<string>();
      new MutationObserver(() => {
        const before = drawn.size;
        for (const card of document.querySelectorAll(
          '[data-testid="feed-container"] [data-testid="listing-card"]',
        ))
          drawn.add(card.getAttribute("data-listing") ?? "");
        if (drawn.size > before) sessionStorage.setItem("e2e-drawn", [...drawn].join(" "));
      }).observe(document, { childList: true, subtree: true });
    });
    const everDrawn = () => page.evaluate(() => sessionStorage.getItem("e2e-drawn"));

    await meterFinds(page, seed);
    await openFindList(page, seed, `f=${pick}:a;NOT-A-FILTER&utm_source=e2e`, { odd: true });
    await expect(page.getByTestId("find-dropped")).toBeVisible();
    await expect.poll(() => addressOf(page).get("f")).toBe(`${pick}:a`);
    expect(addressOf(page).get("utm_source"), "a parameter that is no find's stays").toBe("e2e");
    await expect.poll(() => shown(page)).toEqual([wanted]);
    expect(await everDrawn()).toBe(wanted);

    await page.reload();
    await expect.poll(() => shown(page)).toEqual([wanted]);
    await expect(page.getByTestId(`find-chips-chip-${pick}`)).toBeVisible();
    await expect(page.getByTestId("find-dropped")).toHaveCount(0);

    await page.getByTestId("listing-card-link").click();
    await expect(page.getByTestId("ad-page")).toBeVisible();
    await page.goBack();
    await expect.poll(() => shown(page)).toEqual([wanted]);
    await expect(page.getByTestId(`find-chips-chip-${pick}`)).toBeVisible();
    expect(await everDrawn(), `FNB-5: the list drew ${left}`).toBe(wanted);
  });

  test("FNB-6 a category with no filter of its own offers the price and With photos only; a count with no number leaves the button's plain words and Show still works uf:S1.36 uf:S1.38", async ({
    page,
    baseURL,
  }) => {
    const seed = await scene();
    await ad(seed);
    await chooseFindPlace(page, seed, seed.chain.city.id, baseURL);
    await meterFinds(page, seed);
    // the route's own answer when the count is not worth waiting for (find_count's null)
    await page.route(
      (url) => url.pathname === "/api/feed/count",
      (route) => route.fulfill({ json: { count: null, capped: false, place: null } }),
    );
    await gotoReady(page, `/c/${seed.slug}`);
    await page.getByTestId("find-filters").click();
    const panel = panelOf(page);
    await expect(panel.getByTestId("find-price-currency")).toBeVisible();
    await expect(panel.getByTestId("find-photos")).toBeVisible();
    await expect(panel.locator('[data-testid^="find-f-"]')).toHaveCount(0);

    await panel.getByTestId("find-photos").click();
    const show = page.getByTestId("find-filter-sheet-show");
    await expect(show).not.toHaveAttribute("aria-busy", "true");
    await expect(show).toHaveText(en["find.show.plain"]);
    await show.click();
    await expect(panel).toHaveCount(0);
    await expect.poll(() => addressOf(page).get("photos")).toBe("1");
    await expect(page.getByTestId("find-none")).toBeVisible();
    await expect(page.getByTestId("find-count")).toHaveCount(0);
  });

  test("FNB-7 the area line names the place under a find and stands on no plain list, touched or not; at 360 px the panel shows every row's name whole uf:S1.34 uf:S1.42", async ({
    page,
    baseURL,
  }) => {
    const seed = await scene(["single_select", "boolean"]);
    await ad(seed);
    const long = "How the seller describes the condition of this item in their own words";
    const named = await adminClient()
      .from("attributes")
      .update({ name_en: long })
      .eq("attr_key", seed.keys[0] ?? "");
    expect(named.error, "FNB-7: the long name").toBeNull();
    await page.setViewportSize({ width: 360, height: 780 });
    await chooseFindPlace(page, seed, seed.chain.city.id, baseURL);
    await meterFinds(page, seed);
    await openFindList(page, seed);
    const line = page.getByTestId("find-area-line");
    await expect(line).toHaveCount(0);
    await page.getByTestId("find-filters").click();
    const names = panelOf(page).locator("[data-filter-rows] label");
    await expect(names.filter({ hasText: long })).toBeVisible();
    await settled(page);
    const cut = await names.evaluateAll((labels) =>
      labels
        .filter((label) => label.scrollWidth > label.clientWidth)
        .map((label) => label.textContent ?? ""),
    );
    expect(cut, "FNB-7: a row's name is cut").toEqual([]);
    await page.getByTestId("find-filter-sheet-close").click();
    await expect(panelOf(page)).toHaveCount(0);
    await expect(line, "a touched button draws no area line").toHaveCount(0);

    await gotoReady(page, `/c/${seed.slug}?sort=new`);
    await expect(line).toContainText(seed.chain.subCity.name_en);
  });
});
