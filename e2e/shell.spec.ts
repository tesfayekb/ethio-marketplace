import { readFileSync } from "node:fs";
import { STATE_FILE, type E2EUser } from "./global-setup";
import { type Locator, type Page } from "@playwright/test";
import { expect, test } from "./fixtures";

import { en } from "../src/i18n/locales/en";
import { am } from "../src/i18n/locales/am";
import { signInStaff } from "./helpers/staff-factor";
import {
  expectNoHorizontalOverflow,
  expectSignedIn,
  expectCutFloor,
  gotoReady,
  layoutBoxes,
  describeSwitcher,
  expectActivePanel,
  openPanel,
  openRailScope,
  signIn,
  signInViaSession,
  signedInMarker,
  signOutViaUi,
  settled,
  switchLanguage,
  waitForHydration,
} from "./helpers/ui";
import { ANY_MENU_ROW, anyMenuRows, catalogueRows, slugOfRow } from "./helpers/category-menu";
import {
  destroyLocation,
  readLocationById,
  seedGuessFixture,
  readServedNodes,
  seedScratchChain,
  scratchName,
  seedSingleOptionMarket,
  waitForOpenMarket,
  OPEN_MARKET_LS11_MS,
  waitForTreeSlug,
} from "./helpers/locations";
import { destroyCountry } from "./helpers/countries";
import { destroyCategory, scratchSlug } from "./helpers/categories";
import { adminClient, leaseUser, grantRole } from "./helpers/users";
import { distanceKm } from "../src/lib/geo-distance";
import { restoreAccountLanguages, seedAccountLanguage } from "./helpers/account-language";
import { errorText } from "../src/lib/error-text";

/**
 * Shell smoke — the design foundation.
 * Assertions read from the en catalog; no literals (law D1).
 *
 * Interaction tests navigate with gotoReady(): cold-start SSR serves the
 * chrome before React attaches, and a click on that pre-hydration markup lands
 * on a handler-less element. That is a readiness wait, not a retry.
 */

/** Escape a database-sourced name for use inside a RegExp. */
function escapeRe(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The open markets, straight from the public route (no literal names). */
async function openMarkets(page: Page) {
  const response = await page.request.get("/api/locations");
  expect(response.status(), "the open-markets route did not answer 200").toBe(200);
  const body = (await response.json()) as { countries?: { code: string; name_en: string }[] };
  return body.countries ?? [];
}

async function marketName(page: Page, code: string) {
  const market = (await openMarkets(page)).find((row) => row.code === code);
  expect(market, `${code} is not an open market`).toBeTruthy();
  return market!.name_en;
}

/** Law C2: every real touch target is at least 44px on its short axis. */
async function expectTapTarget(page: Page, locator: ReturnType<Page["getByRole"]>, name: string) {
  // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
  const box = await locator.first().boundingBox();
  expect(box, `${name} has no box`).not.toBeNull();
  expect(box!.height, `${name} height`).toBeGreaterThanOrEqual(44);
}

/**
 * INC-773/INC-784 — a menu row against its strip row under the 1-px rule. A
 * failure carries the gap, both rows, both scroll containers and every row's
 * height in each list, so a steady sub-2-px offset names its layout state.
 * The rail rows' selector comes from the one menu reader (INC-170's class).
 */
const ROW_PAIR_ROWS = `[data-testid^="strip-category-"], ${ANY_MENU_ROW}, [data-testid="strip-favourite"], [data-testid="rail-favourite"]`;

async function rowPair(menuRow: Locator, stripRow: Locator, what: "y" | "height"): Promise<string> {
  const [menuBox, stripBox] = await Promise.all([menuRow.boundingBox(), stripRow.boundingBox()]);
  if (!menuBox) return "missing menu row";
  if (!stripBox) return "missing strip row";
  const gap = Math.abs(
    (what === "y" ? menuBox.y : menuBox.height) - (what === "y" ? stripBox.y : stripBox.height),
  );
  if (gap <= 1) return "level";
  const describe = (row: Locator) =>
    row.evaluate((el, rowsSelector) => {
      const round = (n: number) => Math.round(n * 100) / 100;
      const rect = el.getBoundingClientRect();
      const container = el.closest('[data-testid="strip-scroll"], [data-testid="rail-scroll"]');
      const containerRect = container?.getBoundingClientRect();
      const rows = container
        ? Array.from(container.querySelectorAll(rowsSelector)).map(
            (rowEl) =>
              `${rowEl.getAttribute("data-testid")}:${round(rowEl.getBoundingClientRect().height)}`,
          )
        : [];
      return {
        testid: el.getAttribute("data-testid"),
        top: round(rect.top),
        height: round(rect.height),
        container:
          container && containerRect
            ? {
                top: round(containerRect.top),
                clientHeight: round((container as HTMLElement).clientHeight),
                scrollTop: round((container as HTMLElement).scrollTop),
              }
            : null,
        rows,
      };
    }, ROW_PAIR_ROWS);
  const [menu, strip] = await Promise.all([describe(menuRow), describe(stripRow)]);
  return JSON.stringify({ what, gap: Math.round(gap * 1000) / 1000, menu, strip });
}

/**
 * RAIL LAW (md+), D252 (Foundations turn R1d-b, G38 — replaces U0i's footer clamp).
 * The aside's top is pinned under the 3.5rem band and its bottom is the viewport's
 * bottom; the footer sits beside it in the middle column. Its inner rail-scroll
 * stays the scroll region.
 * Rects are read with getBoundingClientRect() — boundingBox() would scroll the
 * elements under test into view.
 */
async function railLaw(page: Page) {
  const measured = await page.evaluate(() => {
    const aside = document.querySelector('[data-testid="app-rail"]')!.getBoundingClientRect();
    const footerEl =
      document.querySelector('[data-testid="shell-footer-wrapper"]') ??
      document.querySelector("footer")!;
    const footerTop = footerEl.getBoundingClientRect().top;
    const scroll = document.querySelector(
      '[data-testid="app-rail"] [data-testid="rail-scroll"]',
    ) as HTMLElement | null;
    return {
      top: aside.top,
      bottom: aside.bottom,
      x: aside.x,
      height: aside.height,
      footerTop,
      innerHeight: window.innerHeight,
      overflows: scroll ? scroll.scrollHeight > scroll.clientHeight : false,
    };
  });
  expect(Math.abs(measured.top - 56), "rail top is not pinned at 56").toBeLessThanOrEqual(1);

  // L3 — replaced by D252 (Foundations turn R1d-b, G38): the rail always ends
  // at the viewport's bottom; the footer sits beside it in the middle column.
  await expect
    .poll(
      async () => {
        const again = await page.evaluate(() => {
          const aside = document.querySelector('[data-testid="app-rail"]')!.getBoundingClientRect();
          const footerEl =
            document.querySelector('[data-testid="shell-footer-wrapper"]') ??
            document.querySelector("footer")!;
          return {
            bottom: aside.bottom,
            expected: window.innerHeight,
            footerLeft: footerEl.getBoundingClientRect().left,
          };
        });
        return Math.abs(again.bottom - again.expected);
      },
      { timeout: 3000 },
    )
    .toBeLessThanOrEqual(2);

  return measured;
}

test.describe("app shell", () => {
  const fences: { id: string }[] = [];

  test.afterEach(async () => {
    const supabase = adminClient();
    for (const fence of fences.splice(0)) {
      await supabase.from("categories").delete().eq("id", fence.id);
    }
  });

  test("LB-1 bands and bars lift without hard borders", async ({ page }, testInfo) => {
    await gotoReady(page, "/");
    await expect(page.getByTestId("shell-band")).not.toHaveCSS("box-shadow", "none");
    await expect(page.getByTestId("shell-topbar").locator("header")).toHaveCSS(
      "border-bottom-width",
      "0px",
    );
    const location = page.getByTestId("location-row");
    await expect(location).toHaveCSS("border-bottom-width", "0px");
    await expect(location).not.toHaveCSS("box-shadow", "none");
    if (testInfo.project.name === "desktop-1280") {
      const logo = page.getByTestId("shell-logo-cell");
      await expect(logo).toHaveCSS("border-right-width", "0px");
      await expect(logo).toHaveCSS("border-bottom-width", "0px");
      const rail = page.getByTestId("app-rail");
      await expect(rail).toHaveCSS("border-right-width", "0px");
      await expect(rail).not.toHaveCSS("box-shadow", "none");
    } else {
      const strip = page.getByTestId("rail-strip");
      await expect(strip).toHaveCSS("border-right-width", "0px");
      await expect(strip).not.toHaveCSS("box-shadow", "none");
      const bottom = page.getByTestId("bottom-bar");
      await expect(bottom).toHaveCSS("border-top-width", "0px");
      await expect(bottom).toHaveCSS("border-top-left-radius", "18px"); // Sage §11 (turn SAGE-S1): 18 px, --radius-bar
      await expect(bottom).not.toHaveCSS("box-shadow", "none");
    }
  });

  test("mounts with header, rail slot and footer, logged out", async ({ page }, testInfo) => {
    await page.goto("/");

    // Header: the brand link is present.
    await expect(
      page.getByTestId("shell-band").getByRole("link", { name: en["app.name"], exact: true }),
    ).toBeVisible();

    // Footer: a known column heading.
    await expect(
      page.getByRole("heading", { name: en["footer.sectionLegal"], exact: true }),
    ).toBeVisible();

    // Logged out: a Sign in control, and no panel beyond Marketplace.
    await expect(page.getByRole("link", { name: en["auth.signIn"], exact: true })).toBeVisible();
    await expect(page.getByText(en["panel.myListings"], { exact: true })).toHaveCount(0);
    await expect(page.getByText(en["panel.account"], { exact: true })).toHaveCount(0);
    await expect(page.getByText(en["panel.admin"], { exact: true })).toHaveCount(0);

    // Band 2 is absent entirely for a Marketplace-only visitor.
    await expect(page.getByTestId("panel-tabs")).toHaveCount(0);

    if (testInfo.project.name === "desktop-1280") {
      // Desktop: the rail is persistent.
      await expect(page.getByTestId("app-rail")).toBeVisible();
    }
  });

  test("an empty category shows the invitation alone, never the old box (D215)", async ({
    page,
  }) => {
    /**
     * C2-SETTLE PART C (INC-153) — SCOPED EMPTINESS. The class rule, verbatim:
     * "specs never assume a globally empty table; they scope their emptiness."
     * The fence scope here is a scratch top-level category with zero listings:
     * the feed of /c/<slug> is empty BY CONSTRUCTION, whatever the rest of the
     * table holds. No place is chosen (no ethio_area cookie).
     */
    const fenceSlug = `e2e-feed-empty-${Date.now().toString(36)}`;
    const supabase = adminClient();
    const { data: fence, error: fenceError } = await supabase
      .from("categories")
      .insert({ slug: fenceSlug, name_en: fenceSlug, is_active: true })
      .select("id")
      .single();
    if (fenceError || !fence) {
      throw new Error(`[e2e:shell] seeding the fence category failed: ${fenceError?.message}`);
    }
    fences.push(fence);
    await gotoReady(page, `/c/${fenceSlug}`);
    const container = page.getByTestId("feed-container");
    const invite = container.getByTestId("feed-invite");
    await expect(invite).toBeVisible({ timeout: 20000 });
    await expect(invite).toHaveAttribute("data-at", "alone");
    await expect(container.locator("li")).toHaveCount(1);
    await expect(container.locator("li").getByTestId("feed-invite")).toHaveCount(1);
    await expect(invite.getByTestId("feed-invite-text")).toHaveText(
      en["feed.invite.noneCategory"].replace("{category}", fenceSlug),
    );
    const href = await invite.getByTestId("feed-invite-post").getAttribute("href");
    if (href === null) throw new Error("D215: the invitation's link has no address");
    const search = new URL(href, "http://x").searchParams;
    expect(search.get("category")).toBe(fence.id);
    expect(search.has("place")).toBe(false);
    await expect(page.getByTestId("feed-empty")).toHaveCount(0);
    await expect(page.getByText(en["feed.emptyTitle"], { exact: true })).toHaveCount(0);
  });

  test("language toggle renders Amharic (Ge'ez path)", async ({ page }) => {
    await gotoReady(page, "/");
    // ONE affordance at every width: the same trigger, whose menu shows the
    // current language alongside the others. The trigger carries BOTH labels in
    // the DOM (one per breakpoint) and CSS shows exactly one, so assert the
    // VISIBLE label — the button's concatenated text is not what a user reads.
    const trigger = page.getByTestId("language-switcher");
    const narrow = (page.viewportSize()?.width ?? 0) < 768;
    const shown = page.getByTestId(narrow ? "language-switcher-short" : "language-switcher-full");
    const hidden = page.getByTestId(narrow ? "language-switcher-full" : "language-switcher-short");
    await expect(shown).toBeVisible();
    await expect(hidden).toBeHidden();
    await expect(shown).toHaveText(narrow ? en["language.enShort"] : en["language.english"]);
    await trigger.click();
    await expect(page.getByRole("menuitemradio", { name: en["language.english"] })).toBeVisible();
    await page.getByRole("menuitemradio", { name: en["language.amharic"] }).click();

    const amharicHeading = page.getByRole("heading", { level: 1 });
    await expect(amharicHeading).toBeVisible();
    const text = (await amharicHeading.textContent())?.trim() ?? "";
    expect(text.length).toBeGreaterThan(0);
    // Ge'ez block U+1200–U+137F must actually be rendered.
    expect(/[\u1200-\u137F]/.test(text)).toBe(true);
    await expect(page.locator("html")).toHaveAttribute("lang", "am");
    // The trigger itself now reports the current language.
    await expect(shown).toHaveText(narrow ? en["language.amShort"] : en["language.amharic"]);
  });

  test("the vertical stack is ordered: top bar, breadcrumbs, location row, body", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    const y = async (testId: string) => {
      const box = await page.getByTestId(testId).boundingBox();
      expect(box, `${testId} has no box`).not.toBeNull();
      return box!.y;
    };
    const bar = await y("shell-topbar");
    const location = await y("location-row");
    const crumbs = await y("breadcrumbs");
    const heading = (await page.getByRole("heading", { level: 1 }).boundingBox())!.y;

    expect(bar).toBeLessThan(crumbs);
    expect(crumbs).toBeLessThan(location);
    expect(location).toBeLessThan(heading);
  });

  test("the location row cascades Country -> Region -> City, city selectable", async ({ page }) => {
    await gotoReady(page, "/");
    const row = page.getByTestId("location-row");
    await expect(row).toBeVisible();

    // FIX 3: NOTHING precedes Country — the cascade starts at level 1.
    const levels = page.locator("[data-testid^='location-level-']");
    await expect(levels).toHaveCount(1);
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    await expect(levels.first()).toHaveAttribute("data-testid", "location-level-country");

    // INC-283 — EVERY PICK BY IDENTITY, never by position (G28): the country is
    // market ET by its served name, the region the first curated (non-`e2e-`)
    // served region, the city the first curated served city under that region.
    const country = await marketName(page, "ET");
    const nodes = await readServedNodes("ET");
    const curatedRegion = nodes.find((n) => n.level === "region" && !n.slug.startsWith("e2e-"));
    const curatedCity = curatedRegion
      ? nodes.find(
          (n) =>
            n.level === "city" && n.parent_id === curatedRegion.id && !n.slug.startsWith("e2e-"),
        )
      : undefined;
    if (!curatedRegion?.name_en || !curatedCity?.name_en) {
      throw new Error("INC-283: the served ET tree carries no curated region/city");
    }
    console.log(`INC-283: picks resolved region=${curatedRegion.slug} city=${curatedCity.slug}`);

    const pick = async (testId: string, name: string) => {
      await page.getByTestId(testId).click();
      const options = page.getByRole("menuitemradio");
      // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
      await expect(options.first()).toHaveText(en["location.anyArea"]);
      await page.getByRole("menuitemradio", { name, exact: true }).click();
      await expect(page.getByTestId(testId)).toHaveText(new RegExp(escapeRe(name)));
      return name;
    };

    // Country -> the Region level appears.
    await pick("location-level-country", country);
    await expect(page.getByTestId("location-level-region")).toBeVisible();

    // Region -> the City level appears.
    const region = await pick("location-level-region", curatedRegion.name_en);
    await expect(page.getByTestId("location-level-city")).toBeVisible();

    // City IS selectable, and its selection sticks on its own picker.
    const city = await pick("location-level-city", curatedCity.name_en);

    // No duplicate: each chosen name appears exactly ONCE on its own picker,
    // and no area label is echoed outside the pickers. (A name may legitimately
    // occur at two LEVELS — Addis Ababa is both a region and a city — so the
    // claim is per-picker, not per-row.)
    for (const [testId, name] of [
      ["location-level-country", country],
      ["location-level-region", region],
      ["location-level-city", city],
    ] as const) {
      const occurrences = await page
        .getByTestId(testId)
        .evaluate((el, text) => (el.textContent ?? "").split(text).length - 1, name);
      expect(occurrences, `${name} rendered more than once on ${testId}`).toBe(1);
    }
    const outside = await row.evaluate((el) => {
      const visibleOutside: string[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let text = walker.nextNode();
      while (text !== null) {
        const parent = text.parentElement;
        if (parent !== null && parent.closest("[data-testid^='location-level-']") === null) {
          let displayed = true;
          let cursor: HTMLElement | null = parent;
          while (cursor !== null && cursor !== el) {
            if (getComputedStyle(cursor).display === "none") {
              displayed = false;
              break;
            }
            cursor = cursor.parentElement;
          }
          const value = (text.textContent ?? "").trim();
          if (displayed && value !== "") visibleOutside.push(value);
        }
        text = walker.nextNode();
      }
      return visibleOutside.join(" ");
    });
    const rowLabel =
      (page.viewportSize()?.width ?? 1280) < 768
        ? en["location.rowLabelShort"]
        : en["location.rowLabel"];
    expect(outside, "an area label is echoed outside the pickers").toBe(rowLabel);
  });

  test("breadcrumb segments navigate the category path", async ({ page }) => {
    await gotoReady(page, "/");
    if ((await page.getByTestId("app-rail").count()) === 0) return;
    if (!(await page.getByTestId("app-rail").isVisible())) return;

    // Only the NAVIGATION rows — the rail foot (collapse toggle, sign out)
    // holds buttons too and must not be mistaken for a category (INC-032).
    const rows = page.getByTestId("app-rail").locator("nav").getByRole("button");
    // Row 0 is "All categories"; row 1 is the first real category, if seeded.
    if ((await rows.count()) < 2) return;
    const name = (await rows.nth(1).textContent())!.trim();
    await rows.nth(1).click();

    const crumb = page.getByTestId("breadcrumb-category");
    await expect(crumb).toHaveText(name);

    // Clicking Home walks back up to the unfiltered MARKETPLACE feed: the
    // category filter clears and the Marketplace panel is the active one.
    await page.getByTestId("breadcrumb-home").click();
    await expect(page.getByTestId("breadcrumb-category")).toHaveCount(0);
    await expect(page.getByTestId("breadcrumb-panel")).toHaveCount(0);
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    await expect(page.getByText(en["panel.marketplace"], { exact: true }).first()).toBeVisible();
  });

  test("the marketplace breadcrumb is Home alone — no redundant panel segment", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    const crumbs = page.getByTestId("breadcrumbs");
    await expect(crumbs.getByTestId("breadcrumb-home")).toBeVisible();
    // INC-043: "Home" IS the marketplace, so the Marketplace segment is gone.
    await expect(crumbs.getByTestId("breadcrumb-panel")).toHaveCount(0);
    await expect(crumbs.getByText(en["panel.marketplace"], { exact: true })).toHaveCount(0);
  });

  test("the feed body is centred with equal left and right gutters", async ({ page }) => {
    /**
     * INC-153 SECOND INSTANCE (STAB-H PART B) — SCOPED EMPTINESS. This test
     * measures the EMPTY state's centring, so it may never assume bare "/" is
     * empty. It fences itself exactly like its sibling ("feed renders its
     * empty state"): a scratch top-level category whose feed is empty BY
     * CONSTRUCTION, whatever the listings table holds.
     */
    const fenceSlug = `e2e-feed-gutter-${Date.now().toString(36)}`;
    const supabase = adminClient();
    const { data: fence, error: fenceError } = await supabase
      .from("categories")
      .insert({ slug: fenceSlug, name_en: fenceSlug, is_active: true })
      .select("id")
      .single();
    if (fenceError || !fence) {
      throw new Error(`[e2e:shell] seeding the fence category failed: ${fenceError?.message}`);
    }
    fences.push(fence);
    await gotoReady(page, `/c/${fenceSlug}`);
    const main = page.locator("main#main");
    const container = page.getByTestId("feed-container");
    const invite = page.getByTestId("feed-invite");
    // INC-282 (product) — measure only once the feed's inputs have settled.
    await expect(page.locator('[data-testid="feed-container"][data-ready="1"]')).toBeAttached({
      timeout: 20000,
    });
    await expect(invite).toBeVisible({ timeout: 20000 });
    // Pre-committed rule: once shown, the invitation is not swapped out.
    const shownAt = Date.now();
    await expect
      .poll(
        async () => {
          if ((await invite.count()) === 0) return "detached";
          return Date.now() - shownAt >= 2000 ? "held" : "waiting";
        },
        {
          timeout: 5000,
          intervals: [200],
          message: "INC-282: the invitation detached after it rendered",
        },
      )
      .toBe("held");
    /** INC-282 — a null box names the state instead of throwing a TypeError. */
    const boxOf = async (locator: typeof main, name: string) => {
      await expect(locator).toBeVisible();
      const b = await locator.boundingBox();
      if (!b) throw new Error(`INC-282: ${name} had no box (detached or hidden)`);
      return b;
    };
    const mainBox = await boxOf(main, "main#main");
    const box = await boxOf(container, "feed-container");
    const left = box.x - mainBox.x;
    const right = mainBox.x + mainBox.width - (box.x + box.width);
    expect(Math.abs(left - right), "feed container gutters are unequal").toBeLessThanOrEqual(1);

    // D215 — the invitation stands in the grid's first cell.
    const card = await boxOf(invite, "feed-invite");
    expect(
      Math.abs(card.x - box.x),
      "the invitation is not in the grid's first cell",
    ).toBeLessThanOrEqual(1);
  });

  test("the feed still loads when the market tree cannot be fetched (INC-282)", async ({
    page,
    baseURL,
  }) => {
    // Only the per-market tree fails; the markets list at /api/locations keeps working.
    // a regex: Playwright's glob `?` is a literal question mark, so `??` never matched /api/locations/ET (turn 3b); the markets list at /api/locations stays unmatched.
    await page.route(/\/api\/locations\/[A-Z]{2}$/, (route) => route.abort());
    // INC-282 — with no saved area the E2E runtime has no country (GE-1) and the gate settles before any tree read, so the test proved nothing; the id never resolves — the read is aborted first.
    await page
      .context()
      .addCookies([{ name: "ethio_area", value: `ET:${crypto.randomUUID()}`, url: baseURL! }]);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await gotoReady(page, "/");
    await expect(page.locator('[data-testid="feed-container"][data-ready="1"]')).toBeAttached({
      timeout: 20000,
    });
    const container = page.getByTestId("feed-container");
    await expect
      .poll(
        async () =>
          (await page.getByTestId("feed-invite").isVisible()) ||
          (await container.getByTestId("listing-card").count()) > 0,
        { timeout: 20000, message: "INC-282: neither the invitation nor a listing rendered" },
      )
      .toBe(true);
    expect(errors, "INC-282: the page raised an error").toEqual([]);
  });
  test("the self-drawing spinner renders while the feed loads", async ({ page, baseURL }) => {
    // D234 S5 — the browser's own feed read is what this test holds open: the server's first page is off.
    await page.context().addCookies([{ name: "e2e_first_screen", value: "off", url: baseURL }]);
    // Hold the listings read open so the busy state is observable.
    await page.route("**/api/feed*", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.continue();
    });
    await page.goto("/");
    const spinner = page.getByTestId("spinner");
    await expect(spinner).toBeVisible();
    // Self-drawing, not rotating: the sweeping stroke path is present and no
    // spin animation is applied to the mark.
    await expect(spinner.getByTestId("spinner-draw")).toHaveCount(1);
    const animation = await spinner
      .locator("svg")
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(animation).toBe("none");
  });

  test("FT-1 the footer brand and three link columns fit every width", async ({ page }) => {
    await gotoReady(page, "/");
    const columns = page.getByTestId("footer-columns");
    const brand = columns.getByTestId("footer-brand");
    const navs = columns.locator("nav");
    await expect(navs).toHaveCount(3);
    const widths = await navs.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().width),
    );
    const viewport = page.viewportSize();
    // G38 (D257, R1d-c; was equal tracks at every width): phones keep three equal tracks; from
    // 768 px the blocks are content-sized and evenly spaced (FT-6).
    if ((viewport?.width ?? 0) < 768)
      expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1);
    const group = await columns.boundingBox();
    if (!viewport || !group) throw new Error("FT-1: missing viewport or column group");
    const alignments = await navs.evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).textAlign),
    );
    // D252 (Foundations turn R1d-b, G38) — replaced: from 768 px the footer is the middle
    // column's, so its content centres on that column, not on the viewport.
    const column = await page.getByTestId("shell-footer-wrapper").boundingBox();
    if (!column) throw new Error("FT-1: missing footer column");
    const middle = column.x + column.width / 2;
    if (viewport.width >= 768) {
      await expect(brand).toBeVisible();
      expect(Math.abs(group.x + group.width / 2 - middle)).toBeLessThanOrEqual(2);
      expect(alignments).toHaveLength(3);
      for (const alignment of alignments) expect(["start", "left"]).toContain(alignment);
      const home = await brand.getByTestId("footer-home").boundingBox();
      if (!home) throw new Error("FT-1: missing footer Home target");
      expect(home.height).toBeGreaterThanOrEqual(44);
      const tagline = brand.getByTestId("footer-tagline");
      await expect(tagline).toBeVisible();
      const wordmark = await brand.getByTestId("logo-wordmark").boundingBox();
      const taglineBox = await tagline.boundingBox();
      if (!wordmark || !taglineBox) throw new Error("FT-1: missing wordmark or tagline box");
      expect(
        Math.abs(taglineBox.x + taglineBox.width / 2 - (wordmark.x + wordmark.width / 2)),
      ).toBeLessThanOrEqual(1);
      expect(taglineBox.y).toBeGreaterThanOrEqual(wordmark.y + wordmark.height);
    } else {
      await expect(brand).toBeHidden();
      expect(alignments).toEqual(["center", "center", "center"]);
      const footer = await page.locator("footer").boundingBox();
      if (!footer) throw new Error("FT-1: missing footer");
      if (viewport.width === 360) expect(footer.height).toBeLessThanOrEqual(130);
    }
    // Bundle 22 turn 5 — the © line's text is centred at every width (the operator 2026-10-19).
    const copyrightCentre = await page.getByTestId("footer-copyright").evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = range.getBoundingClientRect();
      return box.x + box.width / 2;
    });
    if (viewport.width >= 768) {
      expect(Math.abs(copyrightCentre - middle)).toBeLessThanOrEqual(2);
    } else {
      const contentCentre = await columns.evaluate((el) => {
        const box = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        const left = box.x + parseFloat(style.paddingLeft);
        const right = box.right - parseFloat(style.paddingRight);
        return (left + right) / 2;
      });
      expect(Math.abs(copyrightCentre - contentCentre)).toBeLessThanOrEqual(2);
    }
    const heights = await navs
      .locator("a, span.inline-flex")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(heights.length).toBeGreaterThan(0);
    for (const height of heights) expect(height).toBeGreaterThanOrEqual(44);
    const rhythms = await navs.evaluateAll((els) =>
      els.map((nav) => {
        const elements = Array.from(nav.querySelectorAll("h2, li > span, li > a"));
        return elements.map((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const box = range.getBoundingClientRect();
          return {
            centre: box.y + box.height / 2,
            growth: element.matches("h2")
              ? 0
              : Math.max(0, element.getBoundingClientRect().height - 44),
          };
        });
      }),
    );
    for (const centres of rhythms) {
      expect(centres.length).toBeGreaterThan(1);
      for (let index = 1; index < centres.length; index += 1) {
        // INC-1528: wrapped rows grow beyond their 44 px target; half of each adjacent
        // row's growth moves its text centre. The one-line rhythm and tolerance stay 28/2.
        const previous = centres[index - 1];
        const current = centres[index];
        if (!previous || !current) throw new Error("FT-1: missing adjacent footer rows");
        const expected = 28 + (previous.growth + current.growth) / 2;
        expect(Math.abs(current.centre - previous.centre - expected)).toBeLessThanOrEqual(2);
      }
    }
    await expect(page.locator("footer")).not.toContainText("How it works");
    // Stage 2 screens, part E (INC-1528): at 360, in English and in Amharic (switched as a
    // person switches it), no row's words sit on the next row's or on the copyright, every
    // link box is at least 44 px, and the footer grows only by its own wrapped lines.
    if (viewport.width !== 360) return;
    const measure = () =>
      page.locator("footer").evaluate((footer) => {
        const textBox = (el: Element) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          return range.getBoundingClientRect();
        };
        const columns = Array.from(footer.querySelectorAll("nav")).map((nav) =>
          Array.from(nav.querySelectorAll("li > a, li > span")).map((el) => ({
            text: textBox(el),
            box: el.getBoundingClientRect().height,
          })),
        );
        const copyright = footer.querySelector('[data-testid="footer-copyright"]');
        if (!copyright) throw new Error("FT-1: missing copyright");
        return {
          columns: columns.map((rows) =>
            rows.map((row) => ({ top: row.text.top, bottom: row.text.bottom, box: row.box })),
          ),
          copyrightTop: textBox(copyright).top,
          footer: footer.getBoundingClientRect().height,
        };
      });
    const judge = (shown: Awaited<ReturnType<typeof measure>>, bar: (line: number) => number) => {
      const rows = shown.columns.flat();
      expect(rows.length).toBeGreaterThan(0);
      const line = Math.min(...rows.map((row) => row.bottom - row.top));
      for (const column of shown.columns) {
        for (let index = 0; index < column.length; index += 1) {
          const row = column[index];
          expect(row.box).toBeGreaterThanOrEqual(44);
          const next = column[index + 1];
          if (next) expect(row.bottom).toBeLessThanOrEqual(next.top);
          expect(row.bottom).toBeLessThanOrEqual(shown.copyrightTop);
        }
      }
      expect(shown.footer).toBeLessThanOrEqual(bar(line));
    };
    judge(await measure(), () => 130);
    await switchLanguage(page, "am");
    await expect(page.getByTestId("footer-why-refused")).toHaveText(am["footer.whyRefused"]);
    const amharic = await measure();
    judge(amharic, (line) =>
      amharic.columns
        .flat()
        .reduce((bar, row) => bar + Math.max(0, row.bottom - row.top - line), 130),
    );
    await switchLanguage(page, "en");
  });

  test("feed grid reflows without clipping and never overflows", async ({ page }) => {
    await page.goto("/");
    await waitForHydration(page);
    await expectNoHorizontalOverflow(page);

    // Data-dependent: staging may hold zero active listings. With cards the
    // grid must reflow per breakpoint; without them the invitation stands in (D215).
    const cards = page.locator("main ul > li");
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    await expect(cards.first()).toBeVisible();

    const grid = page.locator("main ul.grid");
    if ((await grid.count()) > 0) {
      // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
      const columns = await grid
        .first()
        .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
      const width = page.viewportSize()?.width ?? 0;
      // D123 (operator, 2026-10-10): three a row on a phone, four from 640, five from 1024.
      const expected = width < 640 ? 3 : width < 1024 ? 4 : 5;
      expect(columns).toBe(expected);

      // No card may spill past the grid's own box.
      // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
      const clipped = await grid.first().evaluate((el) => {
        const box = el.getBoundingClientRect();
        return Array.from(el.children).filter((c) => {
          const r = c.getBoundingClientRect();
          return r.right > box.right + 1 || r.left < box.left - 1;
        }).length;
      });
      expect(clipped).toBe(0);
    }
  });
});

test.describe("corner-block grid", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 768, "md and up only");

  test("logo cell sits exactly above the rail and beside the top bar", async ({ page }) => {
    await gotoReady(page, "/");

    const box = async (testId: string) => {
      const b = await page.getByTestId(testId).boundingBox();
      expect(b, `${testId} has no box`).not.toBeNull();
      return b!;
    };
    const logo = await box("shell-logo-cell");
    const bar = await box("shell-topbar");
    const rail = await box("app-rail");

    // Logo cell owns the corner: same start edge and width as the rail...
    expect(Math.round(logo.x)).toBe(Math.round(rail.x));
    expect(Math.round(logo.width)).toBe(Math.round(rail.width));
    // ...and the same height/top as the bar it sits next to.
    expect(Math.round(logo.y)).toBe(Math.round(bar.y));
    expect(Math.round(logo.height)).toBe(Math.round(bar.height));
    // The bar starts where the logo cell ends — no gap, no overlap.
    expect(Math.round(bar.x)).toBe(Math.round(logo.x + logo.width));
    // The rail starts where the logo cell ends vertically.
    expect(Math.round(rail.y)).toBe(Math.round(logo.y + logo.height));
  });

  test("the lockup's second line spans the wordmark exactly", async ({ page }) => {
    await gotoReady(page, "/");
    const cell = page.getByTestId("shell-logo-cell");
    const word = await cell.getByTestId("logo-wordmark").boundingBox();
    const sub = await cell.getByTestId("logo-subline").boundingBox();
    expect(word).not.toBeNull();
    expect(sub).not.toBeNull();
    // FIT rule: same start edge, same width (1px tolerance for subpixel layout).
    expect(Math.abs(word!.x - sub!.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(word!.width - sub!.width)).toBeLessThanOrEqual(1);
  });

  test("rail submenus expand and collapse", async ({ page }) => {
    await gotoReady(page, "/");
    const triggers = page.getByTestId("rail-submenu-trigger");
    const count = await triggers.count();
    // Marketplace's rail is flat until category children land; the submenu
    // mechanism is only asserted where a panel actually declares children.
    if (count === 0) return;

    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    const first = triggers.first();
    const expanded = (await first.getAttribute("aria-expanded")) === "true";
    await first.click();
    await expect(first).toHaveAttribute("aria-expanded", expanded ? "false" : "true");
  });

  test("every rail row carries a leading icon on one gutter", async ({ page }) => {
    await gotoReady(page, "/");
    const rail = page.getByTestId("app-rail");
    await expect(rail.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(rail.getByTestId("rail-category-electronics")).toBeVisible();
    const rows = rail.locator("li > a, li > button, li > span[aria-disabled]");
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);

    const starts = new Set<number>();
    for (let i = 0; i < count; i += 1) {
      const row = rows.nth(i);
      // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
      const svg = row.locator("svg").first();
      await expect(svg, `rail row ${i} has no icon`).toHaveCount(1);
      const box = (await svg.boundingBox())!;
      starts.add(Math.round(box.x));
    }
    // Top-level rows share ONE gutter (depth adds padding, but this rail is flat).
    expect(starts.size).toBe(1);
  });

  test("category rows carry DISTINCT icons, not one repeated glyph", async ({ page }) => {
    await gotoReady(page, "/");
    // U0l: category rows are LINKS now (each category is a real URL).
    const rail = page.getByTestId("app-rail");
    await expect(rail.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(rail.getByTestId("rail-category-electronics")).toBeVisible();
    const rows = page.getByTestId("app-rail").locator("nav li > a");
    const count = await rows.count();
    // Needs at least two seeded categories for the claim to mean anything.
    if (count < 2) return;

    const paths = new Set<string>();
    for (let i = 0; i < count; i += 1) {
      // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
      const d = await rows.nth(i).locator("svg").first().innerHTML();
      paths.add(d);
    }
    expect(paths.size, "every category icon is identical").toBeGreaterThan(1);
  });

  test("the rail collapses to icons, shows a tooltip, and remembers the choice", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    const rail = page.getByTestId("app-rail");
    const cell = page.getByTestId("shell-logo-cell");
    const toggle = cell.getByTestId("rail-collapse-toggle");
    const html = page.locator("html");
    await expect(toggle).toBeVisible();
    await expect(page.getByTestId("shell-topbar").getByTestId("rail-collapse-toggle")).toHaveCount(
      0,
    );
    await expect(rail.getByTestId("rail-collapse-toggle")).toHaveCount(0);
    const toggleBox = await toggle.boundingBox();
    const logoBox = await cell
      .getByRole("link", { name: en["app.name"], exact: true })
      .boundingBox();
    if (!toggleBox || !logoBox) throw new Error("corner controls have no bounds");
    expect(toggleBox.x).toBeLessThan(logoBox.x);
    await expect(html).toHaveAttribute("data-rail", "expanded");
    const electronics = rail.getByTestId("rail-category-electronics");
    const electronicsName = electronics.locator("[data-cut]");
    await expect(electronicsName).toBeVisible();
    const wide = await rail.boundingBox();
    if (!wide) throw new Error("expanded rail has no bounds");
    await toggle.click();
    await expect(html).toHaveAttribute("data-rail", "collapsed");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(electronicsName).toBeHidden();
    const narrow = await rail.boundingBox();
    if (!narrow) throw new Error("folded rail has no bounds");
    expect(narrow.width).toBeLessThan(wide.width);
    expect(Math.abs(narrow.width - 64)).toBeLessThanOrEqual(1);
    await expect(electronics.locator("svg").nth(0)).toBeVisible();
    const electronicsLabel = await electronics.getAttribute("aria-label");
    if (electronicsLabel === null) throw new Error("the Electronics row has no aria-label");
    // DEC-288 — a folded row with sub-items opens its side panel, headed by its name.
    await electronics.hover();
    const tip = page.getByTestId("submenu-header");
    await expect(tip).toBeVisible();
    await expect(tip).toContainText(electronicsLabel);
    await page.reload();
    await waitForHydration(page);
    await expect(html).toHaveAttribute("data-rail", "collapsed");
    const reloaded = await rail.boundingBox();
    if (!reloaded) throw new Error("reloaded rail has no bounds");
    expect(reloaded.width).toBe(narrow.width);
    await toggle.click();
    await expect(html).toHaveAttribute("data-rail", "expanded");
    await expect(electronicsName).toBeVisible();
  });

  test("exactly one collapse toggle, and the wordmark moves into the bar when collapsed", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    const html = page.locator("html");
    const bar = page.getByTestId("shell-topbar");
    const toggle = page.getByTestId("rail-collapse-toggle");
    await expect(toggle).toHaveCount(1);
    await expect(page.getByRole("button", { name: en["shell.openMenu"] })).toBeHidden();
    await expect(html).toHaveAttribute("data-rail", "expanded");
    await expect(page.getByTestId("shell-logo-cell").getByTestId("logo-wordmark")).toBeVisible();
    await expect(bar.getByTestId("topbar-wordmark")).toBeHidden();
    await toggle.click();
    await expect(html).toHaveAttribute("data-rail", "collapsed");
    await expect(page.getByTestId("shell-logo-cell").getByTestId("logo-wordmark")).toBeHidden();
    const word = bar.getByTestId("topbar-wordmark");
    await expect(word).toBeVisible();
    await expect(word.getByTestId("logo-subline")).toBeVisible();
    await expect(word.locator("svg")).toBeVisible();
    const toggleBox = await toggle.boundingBox();
    const wordBox = await word.boundingBox();
    const searchBox = await page.getByTestId("search-inline").boundingBox();
    const langBox = await page.getByTestId("language-switcher").boundingBox();
    if (!toggleBox || !wordBox || !searchBox || !langBox)
      throw new Error("band controls have no bounds");
    expect(toggleBox.x).toBeLessThan(wordBox.x);
    expect(wordBox.x).toBeLessThan(searchBox.x);
    expect(searchBox.x + searchBox.width).toBeLessThanOrEqual(langBox.x);
  });

  test("the rail sign-out is absent for a logged-out visitor", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByTestId("rail-sign-out")).toHaveCount(0);
  });
});

test.describe("tablet chrome (md = 768px)", () => {
  // The new full-controls threshold. Run once; the viewport is overridden here
  // rather than adding a third project.
  test.use({ viewport: { width: 768, height: 1024 } });

  test("tablets get the persistent rail and the FULL controls", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280", "run once");
    await gotoReady(page, "/");
    const rail = page.getByTestId("app-rail");
    const cell = page.getByTestId("shell-logo-cell");
    const toggle = cell.getByTestId("rail-collapse-toggle");
    await expect(rail).toBeVisible();
    await expect(page.getByRole("button", { name: en["shell.openMenu"] })).toBeHidden();
    await expect(toggle).toBeVisible();
    for (const state of ["open", "folded", "reloaded", "open-again"]) {
      if (state === "folded" || state === "open-again") await toggle.click();
      if (state === "reloaded") {
        await page.reload();
        await waitForHydration(page);
      }
      const expectedWidth = state === "folded" || state === "reloaded" ? 64 : 224;
      for (const element of [rail, cell]) {
        const box = await element.boundingBox();
        if (!box) throw new Error("tablet rail/corner has no bounds");
        expect(Math.abs(box.width - expectedWidth)).toBeLessThanOrEqual(1);
      }
      await expect(page.getByTestId("search-inline-input")).toBeVisible();
      await expect(page.getByTestId("search-toggle")).toBeHidden();
      const fullLabel = page.getByTestId("language-switcher-full");
      await expect(fullLabel).toBeVisible();
      await expect(fullLabel).toHaveText(en["language.english"]);
      await expect(page.getByTestId("language-switcher-short")).toBeHidden();
      await expect(page.getByRole("link", { name: en["auth.signIn"], exact: true })).toBeVisible();
      const searchBox = await page.getByTestId("search-inline").boundingBox();
      const langBox = await page.getByTestId("language-switcher").boundingBox();
      if (!searchBox || !langBox) throw new Error("tablet controls have no bounds");
      expect(searchBox.x + searchBox.width).toBeLessThanOrEqual(langBox.x);
      expect(langBox.width).toBeGreaterThan(40);
      await expectNoHorizontalOverflow(page);
    }
  });

  test("the top bar is ONE band: logo-cell height AND background, location row separate", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280", "run once");
    await gotoReady(page, "/");
    const logo = (await page.getByTestId("shell-logo-cell").boundingBox())!;
    const bar = (await page.getByTestId("shell-topbar").boundingBox())!;
    expect(Math.round(bar.y)).toBe(Math.round(logo.y));
    expect(Math.round(bar.height)).toBe(Math.round(logo.height));

    // Same surface, no two-tone split: the band cell AND the header inside it
    // paint the logo cell's background.
    const bg = (testId: string) =>
      page.evaluate(
        (id) => getComputedStyle(document.querySelector(`[data-testid="${id}"]`)!).backgroundColor,
        testId,
      );
    const cellBg = await bg("shell-logo-cell");
    expect(await bg("shell-topbar")).toBe(cellBg);
    const headerBg = await page.evaluate(
      () =>
        getComputedStyle(document.querySelector('[data-testid="shell-topbar"] header')!)
          .backgroundColor,
    );
    expect(headerBg).toBe(cellBg);

    // The location picker is its OWN band, strictly below the bar.
    const loc = (await page.getByTestId("location-row").boundingBox())!;
    expect(loc.y).toBeGreaterThanOrEqual(bar.y + bar.height);
  });
});

test.describe("dark mode", () => {
  test("the toggle flips the mode and the surfaces actually change", async ({ page }) => {
    await gotoReady(page, "/");
    const html = page.locator("html");
    const before = await html.getAttribute("data-mode");
    const bgBefore = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

    await page.getByRole("button", { name: en["shell.themeToggle"] }).click();

    const after = before === "dark" ? "light" : "dark";
    await expect(html).toHaveAttribute("data-mode", after);
    const bgAfter = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bgAfter).not.toBe(bgBefore);

    // The choice must survive a reload with NO flash: the pre-paint script
    // has already applied it by the time the first frame exists.
    await page.reload();
    await expect(html).toHaveAttribute("data-mode", after);
  });
});

async function poolSignIn(page: Page) {
  const user = JSON.parse(readFileSync(STATE_FILE, "utf8")) as E2EUser;
  await signInViaSession(page, user.email, user.password);
}

async function barItems(page: Page) {
  return page
    .getByTestId("bottom-bar")
    .locator(":scope > *")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-testid")));
}

async function bottomOf(page: Page, testid: string) {
  const box = await page.getByTestId(testid).boundingBox();
  if (!box) throw new Error(`no box for ${testid}`);
  return box.y + box.height;
}

test.describe("mobile chrome", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) > 400, "mobile-360 only");

  test("the bar's current item carries the pill, light then dark (C2h.3)", async ({ page }) => {
    await poolSignIn(page);
    await gotoReady(page, "/account");
    const account = page.getByTestId("bottom-bar-account");
    const home = page.getByTestId("bottom-bar-home");
    const check = async () => {
      await expect(account.getByTestId("bottom-bar-pill")).toHaveCount(1);
      await expect(home.getByTestId("bottom-bar-pill")).toHaveCount(0);
      const weight = await account
        .locator("[data-cut]")
        .evaluate((el) => Number(getComputedStyle(el).fontWeight));
      expect(weight).toBeGreaterThanOrEqual(600);
    };
    await check();
    const html = page.locator("html");
    const before = await html.getAttribute("data-mode");
    await page.getByRole("button", { name: en["shell.themeToggle"] }).click();
    await expect(html).toHaveAttribute("data-mode", before === "dark" ? "light" : "dark");
    await check();
  });

  test("the strip sits under the fixed bar", async ({ page }) => {
    await gotoReady(page, "/");
    const strip = page.getByTestId("rail-strip");
    await expect(strip).toBeVisible();
    const box = await strip.boundingBox();
    const header = await page.getByTestId("shell-topbar").locator("header").boundingBox();
    if (!box || !header) throw new Error("Missing strip or header box");
    expect(Math.abs(box.width - 48)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.y - header.y - header.height)).toBeLessThanOrEqual(1);
    const menu = page
      .getByTestId("shell-topbar")
      .getByRole("button", { name: en["shell.openMenu"] });
    await expect(menu).toBeVisible();
    const control = await menu.boundingBox();
    if (!control) throw new Error("Missing menu control");
    expect(Math.abs(control.x + control.width - box.x - box.width)).toBeLessThanOrEqual(1);
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByTestId("strip-category-skeleton")).toHaveCount(0);
    for (const id of ["strip-category-all", "strip-post-entry", "strip-sign-out"]) {
      await expect(page.getByTestId(id)).toHaveCount(0);
    }
    // G38 (D255, R1d-c; was the whole strip aria-hidden): the painted rows stay aria-hidden
    // (D205); the strip's one control, the back item, sits outside them at a sub-level only.
    await expect(page.getByTestId("strip-scroll")).toHaveAttribute("aria-hidden", "true");
    await expect(page.getByTestId("strip-back")).toHaveCount(0);
    await expect(strip.getByRole("link", { includeHidden: true })).toHaveCount(0);
    await expect(strip.getByTestId("strip-category-skeleton")).toHaveCount(0);
    await expect(strip.getByTestId("strip-category-electronics")).toBeVisible();
    const scroll = page.getByTestId("strip-scroll");
    const capacity = await scroll.evaluate((el) => ({
      height: el.clientHeight,
      overflow: el.scrollHeight - el.clientHeight,
      rows: el.querySelectorAll("li > span").length,
      gap: parseFloat(getComputedStyle(el.querySelector("ul") ?? el).rowGap) || 0,
    }));
    const minimum = capacity.rows * 32 + Math.max(0, capacity.rows - 1) * capacity.gap;
    if (minimum <= capacity.height) {
      expect(capacity.overflow).toBeLessThanOrEqual(1);
    } else {
      expect(capacity.overflow).toBeGreaterThan(0);
    }
    const rows = await scroll
      .locator("li > span")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(rows.length).toBeGreaterThan(0);
    for (const height of rows) {
      expect(height).toBeGreaterThanOrEqual(31);
      expect(height).toBeLessThanOrEqual(41); // INC-1010: phones stay 32–40 px (DEC-288)
    }
  });

  // RL-1 (INC-755) — the phone rail fills when its rows fit and scrolls when
  // they do not; no row is ever shorter than 32 px or overlaps another. Phones
  // only, the way the strip tests skip from 768 px up.
  test("RL-1 the phone rail fills when its rows fit and scrolls when they do not, never overlapping", async ({
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 768, "phones only");
    await page.setViewportSize({ width: 360, height: 640 });
    const admin = await leaseUser();
    await grantRole(admin.id, "admin");
    await signInStaff(page, admin);
    await gotoReady(page, "/admin");

    type RowRect = { top: number; bottom: number; height: number; id: string };
    const rowsOf = (box: Locator) =>
      box.evaluate((el) =>
        Array.from(el.querySelectorAll("li"))
          .map((li) => li.firstElementChild)
          .filter((child): child is Element => child !== null)
          .map((child) => {
            const rect = child.getBoundingClientRect();
            return {
              top: rect.top,
              bottom: rect.bottom,
              height: rect.height,
              id: child.getAttribute("data-testid") ?? child.tagName,
            };
          })
          .filter((rect) => rect.height > 0),
      );
    const checkVariant = async (box: Locator, panel: string, variant: string) => {
      const rows: RowRect[] = await rowsOf(box);
      expect(rows.length, `${panel} ${variant}: no rows`).toBeGreaterThan(0);
      for (const row of rows) {
        expect(
          row.height,
          `${panel} ${variant}: ${row.id} shorter than 31 px`,
        ).toBeGreaterThanOrEqual(31);
        expect(row.height, `${panel} ${variant}: ${row.id} taller than 41 px`).toBeLessThanOrEqual(
          41,
        );
      }
      for (let i = 1; i < rows.length; i += 1) {
        expect(
          rows[i].top,
          `${panel} ${variant}: ${rows[i].id} starts above ${rows[i - 1].id}'s bottom`,
        ).toBeGreaterThanOrEqual(rows[i - 1].bottom - 1);
      }
      const metrics = await box.evaluate((el) => ({
        client: el.clientHeight,
        scroll: el.scrollHeight,
        gap: parseFloat(getComputedStyle(el.querySelector("ul") ?? el).rowGap) || 0,
      }));
      // The capacity arithmetic picks the branch for every panel: the scroll
      // proof applies only when the rows do not fit (rows at their 32 px floor).
      const minimum = rows.length * 32 + Math.max(0, rows.length - 1) * metrics.gap;
      if (minimum <= metrics.client) {
        expect(
          metrics.scroll - metrics.client,
          `${panel} ${variant}: the rows fit yet the box scrolls`,
        ).toBeLessThanOrEqual(1);
        return "fits";
      }
      expect(
        metrics.scroll,
        `${panel} ${variant}: the rows do not fit yet the box does not scroll`,
      ).toBeGreaterThan(metrics.client);
      await box.evaluate((el) => {
        el.scrollTop = el.scrollHeight;
      });
      const last = (await rowsOf(box)).at(-1);
      const after = await box.evaluate((el) => el.getBoundingClientRect());
      if (!last) throw new Error(`${panel} ${variant}: no last row after scrolling to the end`);
      expect(
        last.bottom,
        `${panel} ${variant}: ${last.id} hangs below the box's bottom`,
      ).toBeLessThanOrEqual(after.bottom + 1);
      expect(
        last.top,
        `${panel} ${variant}: ${last.id} sits above the box's top`,
      ).toBeGreaterThanOrEqual(after.top - 1);
      return "scrolls";
    };

    const strip = page.getByTestId("strip-scroll");
    await expect(strip.locator("li")).not.toHaveCount(0, { timeout: 20_000 });
    await checkVariant(strip, "Admin", "strip");
    await page
      .getByTestId("shell-topbar")
      .getByRole("button", { name: en["shell.openMenu"] })
      .click();
    const menu = page.getByTestId("rail-menu").getByTestId("rail-scroll");
    await expect(menu).toBeVisible();
    await checkVariant(menu, "Admin", "menu");
    // D238 — the phone menu has no ×: ☰ closes it.
    await page
      .getByTestId("shell-topbar")
      .getByRole("button", { name: en["shell.closeMenu"] })
      .click();
    await expect(menu).toBeHidden();

    // INC-759: prove scrolling where the Admin strip is one row's floor short.
    const n = (await rowsOf(strip)).length;
    const capacity = await strip.evaluate((el) => ({
      client: el.clientHeight,
      gap: parseFloat(getComputedStyle(el.querySelector("ul") ?? el).rowGap) || 0,
    }));
    const chrome = 640 - capacity.client;
    const minimum = n * 32 + Math.max(0, n - 1) * capacity.gap;
    const height = chrome + Math.floor(minimum) - 32;
    await page.setViewportSize({ width: 360, height });
    await expect.poll(() => strip.evaluate((el) => el.clientHeight)).not.toBe(capacity.client);
    const clientHeight = await strip.evaluate((el) => el.clientHeight);
    expect(
      minimum,
      `Admin strip at 360×${height}: its rows must not fit — this step proves the scroll branch`,
    ).toBeGreaterThan(clientHeight);
    expect(await checkVariant(strip, "Admin", `strip at 360×${height}`)).toBe("scrolls");
    await page.setViewportSize({ width: 360, height: 640 });

    await page.getByTestId("bottom-bar-account").click();
    await expect(strip.locator("li")).not.toHaveCount(0, { timeout: 20_000 });
    await checkVariant(strip, "Account", "strip");
    await page
      .getByTestId("shell-topbar")
      .getByRole("button", { name: en["shell.openMenu"] })
      .click();
    await expect(menu).toBeVisible();
    await checkVariant(menu, "Account", "menu");
    await page
      .getByTestId("shell-topbar")
      .getByRole("button", { name: en["shell.closeMenu"] })
      .click();
    await expect(menu).toBeHidden();
  });

  test("RM-1 a tap on the strip opens the menu; the row under the finger opens the category", async ({
    page,
  }) => {
    // The catalogue is read only; this branch has subcategories at every width.
    const category = { slug: "electronics" };
    await gotoReady(page, "/");
    await expect(page.getByTestId("rail-strip").getByTestId("strip-category-skeleton")).toHaveCount(
      0,
    );
    await expect(
      page.getByTestId("rail-strip").getByTestId("strip-category-electronics"),
    ).toBeVisible();
    const row = page.getByTestId(`strip-category-${category.slug}`);
    await expect(row).toBeVisible();
    const originalUrl = page.url();
    const rowBox = await row.boundingBox();
    if (!rowBox) throw new Error("Missing strip category bounds");
    const tap = { x: rowBox.x + rowBox.width / 2, y: rowBox.y + rowBox.height / 2 };
    await row.click();
    await expect(page).toHaveURL(originalUrl);
    const menu = page.getByTestId("rail-menu");
    await expect(menu).toBeVisible();
    await settled(page);
    await expect(menu.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(menu.getByTestId("rail-category-electronics")).toBeVisible();
    const menuRow = menu.getByTestId(`rail-category-${category.slug}`);
    await expect(menuRow).toBeVisible();
    await expect
      .poll(() => rowPair(menuRow, row, "y"), {
        message: "RM-1 the menu row level with the strip row",
      })
      .toBe("level");
    await expect
      .poll(() => rowPair(menuRow, row, "height"), {
        message: "RM-1 the menu row as tall as the strip row",
      })
      .toBe("level");
    await page.mouse.click(tap.x, tap.y);
    await expect(page).toHaveURL(new RegExp(`/c/${category.slug}$`));
    // G38 (D255, R1d-c; was the strip's Electronics row marked): the strip follows the menu
    // to Electronics' level, its back item at the top.
    await expect(page.getByTestId("strip-back")).toBeVisible();
    await expect(page.getByTestId("strip-category-audio-sound")).toBeVisible();
    await expect(menu).toBeVisible();
    await expect(menu.getByTestId("rail-category-electronics")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await menu.getByTestId("rail-category-audio-sound").click();
    await expect(page).toHaveURL(/\/c\/audio-sound$/);
    await expect(menu).toBeHidden();
    // D246 (R1c; G38, replaces "reopens at the main list"): the leaf's level, the leaf marked.
    const reopened = await openRailScope(page);
    await expect(reopened.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(reopened.getByTestId("rail-menu-back")).toHaveText(en["shell.mainMenu"]);
    await expect(reopened.getByTestId("rail-category-audio-sound")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await page.keyboard.press("Escape");
  });

  test("the bar and the band stay while the page scrolls", async ({ page }) => {
    await gotoReady(page, "/dev/tall");
    const strip = page.getByTestId("rail-strip");
    const before = await strip.boundingBox();
    if (!before) throw new Error("Missing strip box");
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect
      .poll(() => page.evaluate(() => Math.round(document.scrollingElement?.scrollTop ?? 0)))
      .toBe(600);
    const bar = await page.getByTestId("shell-topbar").locator("header").boundingBox();
    const band = await page.getByTestId("shell-subband").boundingBox();
    const after = await strip.boundingBox();
    if (!bar || !band || !after) throw new Error("Missing fixed chrome box");
    expect(Math.abs(bar.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(band.y - bar.y - bar.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
  });

  test("Sign out is in the account menu at the top right @private-identity", async ({ page }) => {
    const user = await leaseUser();
    await signInViaSession(page, user.email, user.password);
    await gotoReady(page, "/account");
    const topbar = page.getByTestId("shell-topbar");
    const menu = topbar.getByTestId("account-menu");
    await expect(menu).toBeVisible();
    await menu.click();
    await expect(page.getByTestId("account-menu-identity")).toBeVisible();
    await expect(page.getByTestId("account-menu-sign-out")).toBeVisible();
    await page.getByTestId("account-menu-sign-out").click();
    await expect(page.getByTestId("bottom-bar-sign-in")).toBeVisible();
    await expect(page.getByTestId("bottom-bar-account")).toHaveCount(0);
    await expect(page.getByTestId("account-menu")).toHaveCount(0);
    await expect(page.getByTestId("account-sign-out")).toHaveCount(0);
  });

  test("the menu opens in place", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByTestId("app-rail")).toBeHidden();

    const menu = await openRailScope(page);
    await settled(page);
    const menuBox = await menu.boundingBox();
    if (!menuBox) throw new Error("Missing opened menu box");
    expect(Math.abs(menuBox.width - 256)).toBeLessThanOrEqual(1);
    expect(Math.abs(menuBox.x)).toBeLessThanOrEqual(1);

    // INC-528 — other tests' scratch categories (slugs "e2e-…") come and go in
    // the rail while this test runs; the anchor is a real category.
    await expect(menu.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(menu.getByTestId("rail-category-electronics")).toBeVisible();
    const realRows = catalogueRows(menu);
    // eslint-disable-next-line no-restricted-syntax -- C2f.4: menu-only scope has one viewport instance; the first category is the geometry anchor
    const row = realRows.first();
    const testid = await row.getAttribute("data-testid");
    if (!testid) throw new Error("Missing first menu category test id");
    const slug = slugOfRow(testid);
    const stripRow = page.getByTestId(`strip-category-${slug}`);
    const rowBox = await row.boundingBox();
    if (!rowBox) throw new Error("Missing first menu row bounds");
    await expect
      .poll(() => rowPair(row, stripRow, "y"), {
        message: "the menu opens in place: the first row level with its strip row",
      })
      .toBe("level");
    await expect
      .poll(() => rowPair(row, stripRow, "height"), {
        message: "the menu opens in place: the first row as tall as its strip row",
      })
      .toBe("level");
    expect(rowBox.height).toBeGreaterThanOrEqual(31);
    expect(rowBox.height).toBeLessThanOrEqual(41); // INC-1010: phones stay 32–40 px (DEC-288)
    const iconBox = await row.locator(":scope > span:first-child > svg").boundingBox();
    const nameBox = await row.locator("[data-cut]").boundingBox();
    if (!iconBox || !nameBox) throw new Error("Missing menu row icon or name");
    expect(
      Math.abs(iconBox.y + iconBox.height / 2 - (nameBox.y + nameBox.height / 2)),
    ).toBeLessThanOrEqual(2);
    await expect(row.locator("[data-cut]")).toBeVisible();
    await expect(menu.getByTestId("rail-category-all")).toHaveCount(0);
    await expect(menu.getByTestId("post-entry")).toHaveCount(0);
    await expect(menu.getByTestId("panel-header-title")).toHaveCount(0);
    await expect(menu.getByTestId("drawer-logo-block")).toHaveCount(0);
    await expect(menu.getByText(en["panel.account"], { exact: true })).toHaveCount(0);
    await expect(menu.getByText(en["panel.myListings"], { exact: true })).toHaveCount(0);
  });

  test("the menu follows the active panel", async ({ page }) => {
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await gotoReady(page, "/");

    const menu = await openRailScope(page);
    await expect(menu.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(menu.getByTestId("rail-category-electronics")).toBeVisible();
    // eslint-disable-next-line no-restricted-syntax -- C2f.4: menu-only scope has one viewport instance; any first category proves the active panel
    await expect(catalogueRows(menu).first()).toBeVisible();
    await expect(menu.getByTestId("rail-item-ac-overview")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await page.getByTestId("bottom-bar-account").click();
    await expect(page).toHaveURL(/\/account$/);
    const accountMenu = await openRailScope(page);
    await expect(accountMenu.getByTestId("rail-item-ac-overview")).toBeVisible();
    await expect(anyMenuRows(accountMenu)).toHaveCount(0);
    await expect(accountMenu).toHaveAttribute("data-panel", "account");
  });

  test("RM-2 the menu closes back to the icons", async ({ page }) => {
    await gotoReady(page, "/");
    const control = page.getByRole("button", { name: en["shell.openMenu"] });
    let menu = await openRailScope(page);
    await settled(page);
    const menuBox = await menu.boundingBox();
    if (!menuBox) throw new Error("Missing opened menu box");
    // D238 (the operator, 2026-10-26) — the phone menu has no ×; a tap outside and ☰ close it.
    await expect(page.getByTestId("rail-menu-close")).toHaveCount(0);
    await page.mouse.click(menuBox.x + menuBox.width + 20, menuBox.y + 20);
    await expect(menu).toBeHidden();
    await expect(page.getByTestId("rail-strip")).toBeVisible();
    await expect(control).toBeFocused();

    menu = await openRailScope(page);
    await page.getByRole("button", { name: en["shell.closeMenu"] }).click();
    await expect(menu).toBeHidden();
    await expect(control).toBeFocused();

    menu = await openRailScope(page);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(control).toBeFocused();

    menu = await openRailScope(page);
    // The last item folds the names back under the main-category icons.
    await menu.getByTestId("rail-category-electronics").click();
    await expect(page).toHaveURL(/\/c\/electronics$/);
    await expect(menu).toBeVisible();
    await menu.getByTestId("rail-category-audio-sound").click();
    await expect(page).toHaveURL(/\/c\/audio-sound$/);
    await expect(menu).toBeHidden();
    // G38 (D255, R1d-c; was the strip's Electronics row marked): the strip shows the leaf's
    // level, the leaf marked, the back item at the top.
    await expect(page.getByTestId("strip-category-audio-sound")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByTestId("strip-back")).toBeVisible();
    // D246 (R1c; G38, replaces "reopens at the main list"): the leaf's level, the leaf marked.
    menu = await openRailScope(page);
    await expect(menu.getByTestId("rail-menu-back")).toHaveText(en["shell.mainMenu"]);
    await expect(menu.getByTestId("rail-category-audio-sound")).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("the rail-collapse toggle does not exist on mobile", async ({ page }) => {
    // INC-054/INC-055 — below md the drawer/hamburger is the only sidebar
    // affordance; the toggle must be display:none, not merely off-screen.
    await gotoReady(page, "/");
    await expect(page.getByRole("button", { name: en["shell.openMenu"] })).toBeVisible();
    await expect(page.getByTestId("rail-collapse-toggle")).toBeHidden();
    await expect(page.getByTestId("rail-collapse-toggle")).toHaveCSS("display", "none");
  });

  test("no Settings item leaks into the mobile category menu", async ({ page }) => {
    // INC-053 — the Marketplace menu is the live category tree.
    await gotoReady(page, "/");
    const menu = await openRailScope(page);
    await expect(menu).toHaveAttribute("data-panel", "marketplace");
    await expect(menu.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(menu.getByTestId("rail-category-electronics")).toBeVisible();
    // eslint-disable-next-line no-restricted-syntax -- C2f.4: menu-only scope has one viewport instance; any first category proves Marketplace content
    await expect(catalogueRows(menu).first()).toBeVisible();
    await expect(menu.getByText(en["settings.navLabel"], { exact: true })).toHaveCount(0);
  });

  test("SR-1 search opens a row below the bar, beside the strip, as the page", async ({ page }) => {
    await gotoReady(page, "/");
    const trail = page.locator('[data-testid="shell-subband"] [data-testid="breadcrumbs"]');
    const before = await trail.boundingBox();
    if (before === null) throw new Error("SR-1 trail missing before search");
    await page.getByTestId("search-toggle").click();
    const input = page.getByTestId("search-input");
    await expect(input).toBeVisible();

    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    const bar = (await page.locator("header").first().boundingBox())!;
    const row = (await page.getByTestId("search-row").boundingBox())!;
    const strip = (await page.getByTestId("rail-strip").boundingBox())!;
    const main = (await page.locator("main#main").boundingBox())!;
    expect(row.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
    expect(Math.abs(row.x - (strip.x + strip.width))).toBeLessThanOrEqual(1);
    expect(Math.abs(row.x - main.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(row.x + row.width - page.viewportSize()!.width)).toBeLessThanOrEqual(1);
    const field = (await input.boundingBox())!;
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.getAttribute("data-testid") ?? null,
      [field.x + 4, field.y + field.height / 2],
    );
    expect(hit, "SR-1 the strip covers the field's start").toBe("search-input");
    expect(
      await input.evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThanOrEqual(16);
    await expect(trail).toBeVisible();
    const trailBox = await trail.boundingBox();
    if (trailBox === null) throw new Error("SR-1 trail missing while search open");
    expect(trailBox.y).toBeGreaterThanOrEqual(row.y + row.height - 1);
    expect(
      await trail.evaluate((el) => {
        const crumb = el.querySelector("li");
        if (crumb === null) return false;
        const box = crumb.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
        );
      }),
      "SR-1 search covers the first crumb",
    ).toBe(true);
    await expectNoHorizontalOverflow(page);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("search-row")).toHaveCount(0);
    const after = await trail.boundingBox();
    if (after === null) throw new Error("SR-1 trail missing after Escape");
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
  });

  test("no horizontal overflow and text stays legible at 360", async ({ page }) => {
    await page.goto("/");
    await waitForHydration(page);
    await expectNoHorizontalOverflow(page);

    // Nothing below 11px anywhere in the shell (law C1/C6 legibility floor).
    const tooSmall = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll("*")).filter(
          (el) =>
            el.children.length === 0 &&
            (el.textContent ?? "").trim().length > 0 &&
            parseFloat(getComputedStyle(el).fontSize) < 11,
        ).length,
    );
    expect(tooSmall).toBe(0);
  });

  test("primary touch targets are at least 44px", async ({ page }) => {
    await gotoReady(page, "/");

    await expectTapTarget(page, page.getByRole("button", { name: en["shell.openMenu"] }), "menu");
    await expectTapTarget(page, page.getByRole("link", { name: en["app.name"] }), "brand");
    await expectTapTarget(
      page,
      page.getByRole("link", { name: en["auth.signIn"], exact: true }),
      "sign in",
    );
    await expectTapTarget(page, page.getByTestId("language-switcher"), "language");
    // The brand block is hidden on phones; measure the first footer item's target.
    const footerItem = page
      .getByTestId("footer-columns")
      .locator("nav")
      .nth(0)
      .locator("li > span")
      .nth(0);
    await expectTapTarget(page, footerItem, "footer item");
    await expectTapTarget(
      page,
      page.getByRole("button", { name: en["shell.themeToggle"] }),
      "theme toggle",
    );
    await expectTapTarget(page, page.getByTestId("search-toggle"), "search toggle");
    await expectTapTarget(page, page.getByTestId("bottom-bar-home"), "bar home");
    await expectTapTarget(page, page.getByTestId("bottom-bar-sign-in"), "bar sign in");

    // The phone strip uses the fitted 32–48 px section rows (D247).
    await expect(page.getByTestId("rail-strip").getByTestId("strip-category-skeleton")).toHaveCount(
      0,
    );
    await expect(
      page.getByTestId("rail-strip").getByTestId("strip-category-electronics"),
    ).toBeVisible();
    const firstStripRow = page.getByTestId("strip-scroll").locator("li > span").nth(0);
    const stripRowBox = await firstStripRow.boundingBox();
    if (!stripRowBox) throw new Error("Missing strip category");
    expect(stripRowBox.height).toBeGreaterThanOrEqual(31);
    expect(stripRowBox.height).toBeLessThanOrEqual(41); // INC-1010: phones stay 32–40 px (DEC-288)

    // Category rows inside the opened menu share the strip's fitted height.
    const menu = await openRailScope(page);
    await settled(page);
    await expect(menu.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(menu.getByTestId("rail-category-electronics")).toBeVisible();
    // eslint-disable-next-line no-restricted-syntax -- C2f.4: menu-only scope has one viewport instance; the first category is the fitted-row anchor
    const firstMenuRow = await catalogueRows(menu).first().boundingBox();
    if (!firstMenuRow) throw new Error("Missing menu category");
    expect(firstMenuRow.height).toBeGreaterThanOrEqual(31);
    expect(firstMenuRow.height).toBeLessThanOrEqual(41); // INC-1010: phones stay 32–40 px (DEC-288)
    await expectTapTarget(
      page,
      page.getByTestId("shell-topbar").getByRole("button", { name: en["shell.closeMenu"] }),
      "close menu",
    );
  });

  test("the bottom bar, signed out", async ({ page }) => {
    await gotoReady(page, "/");
    const bar = page.getByTestId("bottom-bar");
    await expect(bar).toBeVisible();
    const vh = page.viewportSize()?.height ?? 0;
    expect(Math.abs((await bottomOf(page, "bottom-bar")) - vh)).toBeLessThanOrEqual(1);
    expect(await barItems(page)).toEqual([
      "bottom-bar-home",
      "bottom-bar-post",
      "bottom-bar-sign-in",
    ]);
    for (const id of ["bottom-bar-home", "bottom-bar-post", "bottom-bar-sign-in"]) {
      const item = await page.getByTestId(id).boundingBox();
      expect(item?.height ?? 0, id).toBeGreaterThanOrEqual(44);
    }
    await expect(page.getByTestId("panel-tabs")).not.toBeVisible();
    const topbar = page.getByTestId("shell-topbar");
    // The sign-in address with its query too (D11, Lovable 10a, PR #104), each form visible-only.
    await expect(topbar.locator('a[href="/auth"]:visible, a[href^="/auth?"]:visible')).toHaveCount(
      0,
    );
    await expect(topbar.locator('[data-testid="account-menu"]:visible')).toHaveCount(0);
  });

  test("the bottom bar, signed in", async ({ page }) => {
    await poolSignIn(page);
    await gotoReady(page, "/");
    await expect(page.getByTestId("bottom-bar-account")).toBeVisible();
    expect(await barItems(page)).toEqual([
      "bottom-bar-home",
      "bottom-bar-my-listings",
      "bottom-bar-post",
      "bottom-bar-account",
    ]);
    await expect(page.getByTestId("bottom-bar-home")).toHaveAttribute("aria-current", "page");
    await page.getByTestId("bottom-bar-account").click();
    await page.waitForURL(/\/account$/);
    await expect(page.getByTestId("bottom-bar-account")).toHaveAttribute("aria-current", "page");
    await page.getByTestId("bottom-bar-my-listings").click();
    await expect(page.getByTestId("strip-item-ml-listings")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("bottom-bar-my-listings")).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
  test("BB-1 Post uses its short Amharic visible and accessible name", async ({ page }) => {
    await gotoReady(page, "/");
    await switchLanguage(page, "am");
    const post = page.getByTestId("bottom-bar-post");
    await expect(post).toHaveText(am["nav.postShort"]);
    await expect(post).toHaveAccessibleName(am["nav.postShort"]);
    await poolSignIn(page);
    await gotoReady(page, "/");
    await expect(page.getByTestId("bottom-bar-account")).toBeVisible();
    await switchLanguage(page, "am");
    await expect(post).toHaveText(am["nav.postShort"]);
    await expect(post).toHaveAccessibleName(am["nav.postShort"]);
    // D237: a signed-in pick syncs the account; the shared fixture user is left as found.
    await switchLanguage(page, "en");
  });

  test("the posting wizard keeps the frame", async ({ page }) => {
    await poolSignIn(page);
    await gotoReady(page, "/post");
    await expect(page.getByTestId("form-layout-actions")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("rail-strip")).toBeVisible();
    await expect(page.getByTestId("bottom-bar")).toBeVisible();
    await expect(
      page.getByTestId("shell-topbar").getByRole("button", { name: en["shell.openMenu"] }),
    ).toBeVisible();
    const bar = await page.getByTestId("bottom-bar").boundingBox();
    if (!bar) throw new Error("no bottom bar");
    expect(await bottomOf(page, "form-layout-actions")).toBeLessThanOrEqual(bar.y + 1);
    expect(
      await page.getByTestId("form-layout-actions").evaluate((el) => {
        const box = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
        );
      }),
    ).toBe(true);
  });

  for (const from of ["/account", "/settings"]) {
    test(`My listings works from ${from} (INC-501)`, async ({ page }) => {
      await poolSignIn(page);
      await gotoReady(page, from);
      await page.getByTestId("bottom-bar-my-listings").click();
      await expectActivePanel(page, "my-listings");
      await expect(page.getByTestId("strip-item-ml-listings")).toBeVisible({ timeout: 15000 });
    });
  }

  test("nothing hides under the bar", async ({ page }) => {
    await gotoReady(page, "/dev/tall");
    const bar = await page.getByTestId("bottom-bar").boundingBox();
    if (!bar) throw new Error("no bottom bar");
    // Footer out of view: the strip ends at or above the bar's top.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(() => bottomOf(page, "rail-strip")).toBeLessThanOrEqual(bar.y + 1);
    // Scrolled to the end: the footer ends at or above the bar's top.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect.poll(() => bottomOf(page, "shell-footer-wrapper")).toBeLessThanOrEqual(bar.y + 1);
    expect(
      await page.getByTestId("bottom-bar").evaluate((el) => {
        const box = el.getBoundingClientRect();
        return el.contains(
          document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
        );
      }),
    ).toBe(true);
    expect(Math.abs((await bottomOf(page, "rail-strip")) - bar.y)).toBeLessThanOrEqual(1);
    const strip = await page.getByTestId("rail-strip").boundingBox();
    const firstLink = await page
      .getByTestId("footer-columns")
      .locator("nav")
      .nth(0)
      .locator("li > span")
      .nth(0)
      .boundingBox();
    if (!strip || !firstLink) throw new Error("Missing footer or strip");
    expect(firstLink.x).toBeGreaterThanOrEqual(strip.x + strip.width - 1);
  });

  test("the menu says who is signed in", async ({ page }) => {
    await poolSignIn(page);
    await gotoReady(page, "/");
    const drawer = await openRailScope(page);
    const identity = drawer.getByTestId("drawer-identity");
    await expect(identity).toBeVisible();
    await expect(identity).not.toHaveText("");
  });
});

test.describe("panel-scoped chrome", () => {
  /**
   * INC-052 — the location row is a MARKETPLACE concept: present on the
   * Marketplace panel, ABSENT on every other panel. Panel tabs only exist for
   * a signed-in user, so this needs a real session.
   */
  test("location row is present on Marketplace and absent on Account", async ({ page }) => {
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await expectSignedIn(page, user.displayName);
    await gotoReady(page, "/");

    await expectActivePanel(page, "marketplace");
    await expect(page.getByTestId("location-row")).toBeVisible();

    await openPanel(page, "account");
    await expectActivePanel(page, "account");
    await expect(page.getByTestId("location-row")).toHaveCount(0);

    await openPanel(page, "marketplace");
    await expect(page.getByTestId("location-row")).toBeVisible();

    // INC-056 — the tabs row must FIT at every width: no horizontal scrollbar
    // under it, and no page-level horizontal overflow it could have caused.
    const overflow = await page.getByTestId("panel-tabs").evaluate((el) => ({
      row: el.scrollWidth - el.clientWidth,
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect(overflow.row).toBeLessThanOrEqual(1);
    expect(overflow.doc).toBeLessThanOrEqual(1);

    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const per = await page.getByTestId("panel-tabs").evaluate((el) => ({
        row: el.scrollWidth - el.clientWidth,
        doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      expect(per.row, `panel tabs overflow at ${width}px`).toBeLessThanOrEqual(1);
      expect(per.doc, `document overflow at ${width}px`).toBeLessThanOrEqual(1);
    }
  });
});

test.describe("My listings from another panel's page (INC-501, desktop)", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 1024, "desktop only");
  for (const from of ["/account", "/settings"]) {
    test(`the tab works from ${from}`, async ({ page }) => {
      await poolSignIn(page);
      await gotoReady(page, from);
      await page.getByTestId("panel-tab-my-listings").click();
      await expectActivePanel(page, "my-listings");
      await expect(page.getByTestId("rail-item-ml-listings")).toBeVisible({ timeout: 15000 });
    });
  }
});

test.describe("marketplace rail is categories only", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 768, "persistent rail is md+");

  // INC-053 — nothing but the live category tree may appear under
  // "All categories"; Settings belongs to the Account / My Listings panels.
  test("no Settings item leaks into the category rail", async ({ page }) => {
    await gotoReady(page, "/");
    const rail = page.getByTestId("app-rail");
    await expect(rail.getByTestId("rail-category-electronics")).toBeVisible();
    await expect(rail.getByText(en["settings.navLabel"], { exact: true })).toHaveCount(0);
  });
});

test.describe("panel follows the route", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 768, "persistent rail is md+");

  /**
   * INC-058 — /settings is a real route, but the active panel was pure client
   * state defaulting to "marketplace", so the settings page rendered BESIDE the
   * marketplace category rail. The panel is now derived from the route.
   */
  test("/settings shows the Account context, and returning shows categories", async ({ page }) => {
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await expectSignedIn(page, user.displayName);

    // Operator's path: land on marketplace first.
    await gotoReady(page, "/");
    const rail = page.getByTestId("app-rail");
    await expect(rail.getByTestId("rail-category-electronics")).toBeVisible();

    await gotoReady(page, "/settings");
    await expectActivePanel(page, "account");
    // Account rail, not the category tree; and no marketplace location row.
    await expect(rail.getByText(en["nav.overview"], { exact: true })).toBeVisible();
    await expect(rail.getByTestId("rail-category-electronics")).toHaveCount(0);
    await expect(page.getByTestId("location-row")).toHaveCount(0);
    // The settings page itself still renders (no placeholder).
    await expect(page.getByRole("heading", { name: en["settings.title"] })).toBeVisible();

    // Back to Marketplace: categories again, Settings not among them.
    await openPanel(page, "marketplace");
    await expect(page).toHaveURL(/\/$/);
    await expect(rail.getByTestId("rail-category-electronics")).toBeVisible();
    await expect(rail.getByText(en["settings.navLabel"], { exact: true })).toHaveCount(0);
    await expect(page.getByTestId("location-row")).toBeVisible();
  });

  // INC-059 — the right cluster sits flush to the bar's right edge at md+.
  test("top-bar controls are right-aligned at desktop width", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await gotoReady(page, "/");
    const header = page.getByTestId("shell-topbar");
    const controls = page.getByTestId("topbar-controls");
    const headerBox = (await header.boundingBox())!;
    const controlsBox = (await controls.boundingBox())!;
    const rightGap = headerBox.x + headerBox.width - (controlsBox.x + controlsBox.width);
    expect(rightGap).toBeLessThanOrEqual(20);
  });

  // Law F3 (UI convenience only): the Admin panel is absent for a non-admin.
  test("admin panel is absent for a normal signed-in user", async ({ page }) => {
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await expectSignedIn(page, user.displayName);
    await gotoReady(page, "/");
    await expect(page.getByTestId("panel-tab-admin")).toHaveCount(0);
  });
});

/**
 * U0d — the panel identity band (name + switcher) is a PERSISTENT band
 * directly below the logo cell at every viewport. The corner-block invariants
 * above are untouched: the band lives INSIDE the rail, so the logo cell's
 * geometry is unchanged.
 */
test.describe("panel header band (U0d)", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < 768, "md and up only");

  test("the band sits in the rail directly below the logo cell", async ({ page }) => {
    await gotoReady(page, "/");
    const header = page.getByTestId("app-rail").getByTestId("panel-header");
    await expect(header).toBeVisible();
    await expect(header.getByTestId("panel-header-title")).toHaveText(en["panel.marketplace"]);

    const logo = (await page.getByTestId("shell-logo-cell").boundingBox())!;
    const band = (await header.boundingBox())!;
    expect(band.y).toBeGreaterThanOrEqual(logo.y + logo.height - 1);
  });

  test("the desktop rail switcher NAVIGATES to the panel's home (U0e)", async ({ page }) => {
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await gotoReady(page, "/");

    // INC-082/INC-068 law: the rail scope comes from the ONE helper, and the
    // band must be SETTLED (title non-empty) before the switcher is clicked.
    const rail = await openRailScope(page);
    await expect(rail.getByTestId("panel-header-title")).not.toHaveText("", { timeout: 10000 });
    await expect(rail.getByTestId("panel-header-title")).toHaveText(en["panel.marketplace"]);

    await rail.getByTestId("panel-header-switcher").click();
    // Scope the option to the OPEN menu: the drawer/rail can render a
    // duplicate option node, which would be strict-mode ambiguous.
    await page.getByRole("menu").getByTestId("panel-header-option-account").click();

    // INC-071 — the route, not state, decides the panel.
    await expect(page).toHaveURL(/\/account$/);
    await expect(rail.getByTestId("panel-header-title")).toHaveText(en["panel.account"]);
    await expect(rail.getByTestId("rail-item-ac-overview")).toBeVisible();
    await expect(rail.getByTestId("rail-category-electronics")).toHaveCount(0);
  });
});

/**
 * U0f — the item region scrolls under a FIXED panel header, with the sign-out
 * foot pinned. Proven at deliberately SHORT viewports, where the category list
 * cannot fit.
 */
test.describe("rail scroll regions (U0f)", () => {
  test("menu: items scroll, menu fixed, identity pinned", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) >= 768, "mobile menu only");
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await page.setViewportSize({ width: 360, height: 480 });
    await gotoReady(page, "/");

    // INC-082: opened through the one drawer contract, never inline.
    const drawer = await openRailScope(page);
    await settled(page);

    const scroll = drawer.getByTestId("rail-scroll");
    await expect(scroll).toBeVisible();
    // INC-098c: geometry assertions wait for data-settled state — skeletons gone —
    // not merely hydration. The non-blocking provider surfaced the assumption.
    await expect(drawer.getByTestId("rail-category-skeleton")).toHaveCount(0);
    // Categories must overflow for this proof to mean anything.
    await expect(drawer.getByTestId("rail-category-electronics")).toBeVisible();
    await expect
      .poll(async () => scroll.evaluate((el) => el.scrollHeight - el.clientHeight))
      .toBeGreaterThan(0);

    const before = (await drawer.boundingBox())!;
    const barBox = await page.getByTestId("bottom-bar").boundingBox();
    if (!barBox) throw new Error("Missing bottom bar box");
    expect(Math.abs(before.y + before.height - barBox.y)).toBeLessThanOrEqual(1);
    const last = scroll.locator("li").last();
    await expect(last).not.toBeInViewport();

    await scroll.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect(last).toBeInViewport();

    // Fixed menu: its y did not move with the items.
    const after = (await drawer.boundingBox())!;
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
    // Pinned foot: reachable without scrolling the menu itself.
    await expect(drawer.getByTestId("drawer-identity")).toBeInViewport();
  });

  test("md+ rail: items scroll, header fixed", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    // Guaranteed-overflow premise: the Admin panel's 7 sections plus the fixed
    // header and pinned foot cannot fit in 360px of height. The staff fixture
    // is granted through the same service-role path rbac.spec.ts uses.
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    await signInStaff(page, staff);
    await page.setViewportSize({ width: 1280, height: 360 });
    await gotoReady(page, "/admin");

    const rail = page.getByTestId("app-rail");
    const scroll = rail.getByTestId("rail-scroll");
    await expect(scroll).toBeVisible();
    // INC-098c: geometry assertions wait for data-settled state — skeletons gone —
    // not merely hydration. The non-blocking provider surfaced the assumption.
    await expect(rail.getByTestId("rail-category-skeleton")).toHaveCount(0);
    // D252 rail law: top pinned at 56, bottom = the viewport's bottom, footer or not.
    await railLaw(page);
    // Strict, measured against the CLAMPED region: if a future change makes the
    // items fit, this must fail loudly rather than pass vacuously.
    await expect
      .poll(async () => scroll.evaluate((el) => el.scrollHeight - el.clientHeight))
      .toBeGreaterThan(0);

    const title = rail.getByTestId("panel-header-title");
    const before = (await title.boundingBox())!;
    const last = scroll.locator("li").last();
    // G38 (D240, R1d-c; was "not in the viewport"): the groups' items open in side panels, so
    // the overflow is shorter than the pinned foot; the last row is read against the region.
    const lastShown = () =>
      last.evaluate((el) => {
        const region = (el.closest('[data-testid="rail-scroll"]') ?? el).getBoundingClientRect();
        const row = el.getBoundingClientRect();
        return row.bottom <= region.bottom + 1;
      });
    expect(await lastShown()).toBe(false);

    await scroll.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await expect.poll(lastShown).toBe(true);

    const after = (await title.boundingBox())!;
    expect(Math.abs(after.y - before.y)).toBeLessThanOrEqual(1);
    await expect(rail.getByTestId("rail-sign-out")).toBeInViewport();
  });

  /**
   * U0j-3 — POINTER-HIT LAW, re-read under D252 (G38): the footer sits beside
   * the rail, never under or over it, and the rail's Sign out must remain the
   * topmost element at its own centre. Switching to
   * Amharic shortens the page WITHOUT a scroll, which is exactly the case the
   * footer-only ResizeObserver used to miss.
   */
  for (const folded of [false, true]) {
    test(`FT-4 at 1280×600 on a short page the ${folded ? "folded" : "open"} menu ends at the viewport's bottom and the footer starts at its edge (D252)`, async ({
      page,
    }, testInfo) => {
      test.skip(testInfo.project.name !== "desktop-1280", "the persistent menu shows from 768 px");
      await page.setViewportSize({ width: 1280, height: 600 });
      await gotoReady(page, "/legal/terms");
      if (folded) {
        await page.evaluate(() => document.documentElement.setAttribute("data-rail", "collapsed"));
      }
      await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight));
      await expect
        .poll(() =>
          page.evaluate(() => {
            const rail = (
              document.querySelector('[data-testid="app-rail"]') ?? document.createElement("i")
            ).getBoundingClientRect();
            const foot = (
              document.querySelector('[data-testid="shell-footer-wrapper"]') ??
              document.createElement("i")
            ).getBoundingClientRect();
            return {
              railEndsAtBottom: Math.abs(rail.bottom - window.innerHeight) <= 1,
              footerBeside: foot.left >= rail.right - 1,
              footerInView: foot.top < window.innerHeight,
            };
          }),
        )
        .toEqual({ railEndsAtBottom: true, footerBeside: true, footerInView: true });
    });
  }

  for (const width of [1280, 360]) {
    test(`FT-5 at ${width} the footer's content sits within an equal 8 px inset above and below (D253)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await gotoReady(page, "/");
      const gaps = await page.evaluate(() => {
        const footer = (
          document.querySelector("footer") ?? document.createElement("i")
        ).getBoundingClientRect();
        const columns =
          document.querySelector('[data-testid="footer-columns"]') ?? document.createElement("i");
        const copyright =
          document.querySelector('[data-testid="footer-copyright"]') ?? document.createElement("i");
        const visible = Array.from(columns.querySelectorAll("*"))
          .map((el) => el.getBoundingClientRect())
          .filter((box) => box.height > 0 && box.width > 0);
        const top = Math.min(...visible.map((box) => box.top));
        return {
          above: top - footer.top,
          below: footer.bottom - copyright.getBoundingClientRect().bottom,
        };
      });
      expect(gaps.above, "FT-5 above").toBeLessThanOrEqual(9);
      expect(gaps.below, "FT-5 below").toBeLessThanOrEqual(9);
    });
  }

  test("footer never covers the rail's Sign out", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await gotoReady(page, "/");

    await switchLanguage(page, "am");
    await expect(page.getByTestId("language-switcher-full")).toHaveText(en["language.amharic"]);

    const signOut = page.getByTestId("rail-sign-out");
    await expect(signOut).toBeVisible();

    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const aside = document
              .querySelector('[data-testid="app-rail"]')!
              .getBoundingClientRect();
            const footer = (
              document.querySelector('[data-testid="shell-footer-wrapper"]') ??
              document.querySelector("footer")!
            ).getBoundingClientRect();
            const button = document.querySelector(
              '[data-testid="app-rail"] [data-testid="rail-sign-out"]',
            ) as HTMLElement;
            const rect = button.getBoundingClientRect();
            const hit = document.elementFromPoint(
              Math.round(rect.left + rect.width / 2),
              Math.round(rect.top + rect.height / 2),
            );
            return {
              clearsFooter: footer.left >= aside.right - 1,
              hits: Boolean(hit && button.contains(hit)),
            };
          }),
        { message: "rail must clear the footer and Sign out must be hit-testable" },
      )
      .toEqual({ clearsFooter: true, hits: true });
  });
});

/**
 * U0g — DESKTOP LAYOUT LAWS.
 *
 * Long-content approach: the tests navigate to the route-owned tall fixture
 * (/dev/tall). The former makeTall()/expectDocumentIsScroller() spacer
 * injection is RETIRED — a spacer appended via page.evaluate is dropped by the
 * next React re-render, which made L1/L2 flaky for three rounds.
 *
 * Geometry is read with getBoundingClientRect(), never locator.boundingBox():
 * the latter scrolls the element into view first, which would move the very
 * elements under test.
 */
test.describe("desktop layout laws (U0g)", () => {
  test("the bottom bar is phones only; the tabs show from md", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    await poolSignIn(page);
    await gotoReady(page, "/");
    await expect(page.getByTestId("bottom-bar")).not.toBeVisible();
    await expect(page.getByTestId("panel-tabs")).toBeVisible();
  });

  test("the phone strip is absent on desktop", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    await gotoReady(page, "/");
    await expect(page.getByTestId("rail-strip")).toBeHidden();
  });

  const ROW1 = 56;
  const TALL = "/dev/tall";

  async function rect(page: Page, testid: string) {
    return page.evaluate(
      (id) =>
        document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect().toJSON() as {
          x: number;
          y: number;
          width: number;
          height: number;
          bottom: number;
          top: number;
        },
      testid,
    );
  }

  async function footRect(page: Page) {
    return page.evaluate(
      () =>
        document.querySelector("footer")!.getBoundingClientRect().toJSON() as {
          x: number;
          y: number;
          width: number;
          height: number;
          top: number;
        },
    );
  }

  /** The premise: real content makes the DOCUMENT scrollable by at least `need`. */
  async function expectScrollRange(page: Page, need = 600) {
    await expect
      .poll(
        async () =>
          page.evaluate(() => document.scrollingElement!.scrollHeight - window.innerHeight),
        {
          message:
            "the tall fixture must make the document scrollable (regression: the content stack became an internal scroller)",
        },
      )
      .toBeGreaterThanOrEqual(need);
  }

  test("C1: the subband stays beneath the top band while content scrolls", async ({
    page,
    viewport,
  }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    await gotoReady(page, TALL);
    await expectScrollRange(page);
    const bar = await rect(page, "shell-topbar");
    const before = await rect(page, "shell-subband");
    expect(Math.abs(before.top - bar.bottom)).toBeLessThanOrEqual(1);
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect
      .poll(() => page.evaluate(() => Math.round(document.scrollingElement?.scrollTop ?? 0)))
      .toBe(600);
    const after = await rect(page, "shell-subband");
    expect(Math.abs(after.top - before.top)).toBeLessThanOrEqual(1);
    await expect(page.getByTestId("breadcrumbs")).toBeInViewport();
  });

  // G38 — D247 (R1c) replaces DEC-288 item 7's 36–48 px: rows share the height, 32–48 px.
  test("C1: a rail row is 32–48 px high from md (D247)", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    await gotoReady(page, "/");
    const rail = page.getByTestId("app-rail");
    await expect(rail.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(rail.getByTestId("rail-category-electronics")).toBeVisible();
    const heights = await rail
      .getByTestId("rail-scroll")
      .getByRole("link")
      .evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
    const first = heights[0];
    expect(first).toBeDefined();
    if (first === undefined) throw new Error("the rail has no link");
    expect(first).toBeGreaterThanOrEqual(32);
    expect(first).toBeLessThanOrEqual(48);
  });

  test("L1/L2: the top band and the rail stay put while content scrolls", async ({
    page,
    viewport,
  }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    await gotoReady(page, TALL);
    await expectScrollRange(page);

    const logoBefore = await rect(page, "shell-logo-cell");
    const barBefore = await rect(page, "shell-topbar");
    const railBefore = await rect(page, "app-rail");
    expect(logoBefore.y).toBeLessThanOrEqual(1);
    expect(Math.abs(railBefore.y - ROW1)).toBeLessThanOrEqual(1);

    await page.evaluate(() => window.scrollTo(0, 600));
    await expect
      .poll(async () => Math.round(await page.evaluate(() => document.scrollingElement!.scrollTop)))
      .toBe(600);

    const logoAfter = await rect(page, "shell-logo-cell");
    const barAfter = await rect(page, "shell-topbar");
    const railAfter = await rect(page, "app-rail");

    // L1 — the whole row-1 band is still at the top of the viewport.
    expect(Math.abs(logoAfter.y - logoBefore.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(barAfter.y - barBefore.y)).toBeLessThanOrEqual(1);
    expect(logoAfter.y).toBeLessThanOrEqual(1);
    // Corner-block geometry survives the fixed band: same x/width, bar starts
    // at the logo cell's end edge, equal heights.
    expect(Math.abs(logoAfter.x - logoBefore.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(logoAfter.width - logoBefore.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(barAfter.x - (logoAfter.x + logoAfter.width))).toBeLessThanOrEqual(1);
    expect(Math.abs(barAfter.height - logoAfter.height)).toBeLessThanOrEqual(1);
    // L2 — the rail obeys the clamp law and did not move; the footer is not in
    // view after a 600px scroll, so its bottom is the viewport bottom.
    await railLaw(page);
    expect(Math.abs(railAfter.y - railBefore.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(railAfter.x - railBefore.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(railAfter.height - railBefore.height)).toBeLessThanOrEqual(1);
    expect(railAfter.bottom).toBeLessThanOrEqual((viewport?.height ?? 0) + 1);

    // NAMED REGRESSION (U0g-2): the old sticky rail crept upward at the very
    // bottom of the page. Fixed positioning must hold there too.
    // D252: the rail's bottom stays the viewport's bottom at the page's end too.
    await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight));
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: deliberate wall-clock wait (rate-limit / session-expiry semantics), grandfathered pending a truth poll
    await page.waitForTimeout(200);
    const atBottom = await railLaw(page);
    expect(Math.abs(atBottom.top - ROW1)).toBeLessThanOrEqual(1);
    expect(Math.abs(atBottom.x - railBefore.x)).toBeLessThanOrEqual(1);
    const logoBottomOfPage = await rect(page, "shell-logo-cell");
    expect(logoBottomOfPage.y).toBeLessThanOrEqual(1);

    // D252 (G38, replaces "the footer owns the full viewport width"): the footer
    // starts at the rail's inline-end edge, in the middle column.
    const footerAtBottom = await footRect(page);
    expect(Math.abs(footerAtBottom.x - (railBefore.x + railBefore.width))).toBeLessThanOrEqual(1);
    expect(
      Math.abs(footerAtBottom.width - ((viewport?.width ?? 0) - railBefore.x - railBefore.width)),
    ).toBeLessThanOrEqual(1);

    // The clamped rail keeps its scroll region usable: its last item is
    // reachable, not hidden under the footer.
    if (atBottom.overflows) {
      const last = page.getByTestId("app-rail").getByTestId("rail-scroll").locator("li").last();
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport();
    }

    // The real content really did scroll: its last line is on screen.
    await expect(page.getByTestId("tall-fixture-end")).toBeInViewport();
  });

  // L3 and U0i — replaced by D252 (Foundations turn R1d-b, G38): the footer is the middle
  // column's (it starts at the rail's inline-end edge and centres on that column), and the
  // rail always ends at the viewport's bottom, in both themes.
  test("L3: the footer fills the middle column beside the fixed rail", async ({
    page,
    viewport,
  }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    if (!viewport) throw new Error("L3: missing viewport");
    await gotoReady(page, TALL);
    await expectScrollRange(page);
    const judge = async (label: string) => {
      await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight));
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const rail = (
                document.querySelector('[data-testid="app-rail"]') ?? document.createElement("i")
              ).getBoundingClientRect();
              const foot = (
                document.querySelector('[data-testid="shell-footer-wrapper"]') ??
                document.createElement("i")
              ).getBoundingClientRect();
              const columns = (
                document.querySelector('[data-testid="footer-columns"]') ??
                document.createElement("i")
              ).getBoundingClientRect();
              return {
                starts: Math.abs(foot.left - rail.right) <= 1,
                fills: Math.abs(foot.right - window.innerWidth) <= 1,
                centred:
                  Math.abs(columns.left + columns.width / 2 - (foot.left + foot.width / 2)) <= 2,
                railToBottom: Math.abs(rail.bottom - window.innerHeight) <= 1,
              };
            }),
          { message: label },
        )
        .toEqual({ starts: true, fills: true, centred: true, railToBottom: true });
    };
    await judge("L3 light");
    const modeBefore = await page.getAttribute("html", "data-mode");
    await page.getByTestId("theme-toggle").click();
    await expect.poll(async () => page.getAttribute("html", "data-mode")).not.toBe(modeBefore);
    await judge("L3 dark");
  });

  test("U0i: the rail runs to the viewport's bottom and its last item stays reachable", async ({
    page,
    viewport,
  }) => {
    test.skip((viewport?.width ?? 0) < 768, "md and up only");
    await gotoReady(page, TALL);
    await expectScrollRange(page);
    await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight));
    await railLaw(page);
    const railAtBottom = await rect(page, "app-rail");
    expect(Math.abs(railAtBottom.y - ROW1)).toBeLessThanOrEqual(1);
    await expect(page.getByTestId("app-rail").getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(
      page.getByTestId("app-rail").getByTestId("rail-category-electronics"),
    ).toBeVisible();
    const scroller = page.getByTestId("app-rail").getByTestId("rail-scroll");
    const overflows = await scroller.evaluate((el) => el.scrollHeight > el.clientHeight);
    if (overflows) {
      const last = page.getByTestId("app-rail").getByTestId("rail-scroll").locator("nav li").last();
      await last.scrollIntoViewIfNeeded();
      await expect(last).toBeInViewport();
    }
  });

  test("the tall fixture does not overflow horizontally at 360", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) >= 768, "mobile only");
    await gotoReady(page, TALL);
    await expectNoHorizontalOverflow(page);
  });
});

/**
 * TR-36 and TR-18 (INC-098b) — THE ROOT PROVIDER NEVER WAITS ON THE NETWORK.
 *
 * U4f made the switcher read the publication gate; U4f-2's law is that the
 * read is a RECONCILIATION, not a gate. With the languages read delayed five
 * seconds, the chrome must still paint at once and every route guard — which
 * depends on auth/permissions only, never on i18n state — must still fire.
 */
test.describe("i18n gate is non-blocking (U4f-2)", () => {
  /**
   * Delays the public-language read so a blocking provider would be obvious.
   * INC-110 — the harness also REPORTS resolution: non-blocking is asserted by
   * ORDERING (did the guard fire before this response landed?), with the
   * wall clock kept only as a secondary signal.
   */
  async function delayLanguagesRead(page: Page, ms: number) {
    const state = { resolved: false };
    await page.route(/\/rest\/v1\/languages\?/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, ms));
      state.resolved = true;
      await route.continue();
    });
    return state;
  }

  test("TR-36 the header renders while the languages read is still in flight", async ({ page }) => {
    const languages = await delayLanguagesRead(page, 5000);

    const started = Date.now();
    await page.goto("/");
    await expect(page.getByTestId("language-switcher")).toBeVisible({ timeout: 2000 });
    // PRIMARY (ordering): the chrome painted before the delayed read resolved.
    expect(languages.resolved).toBe(false);
    // SECONDARY (clock): unchanged budget.
    expect(Date.now() - started).toBeLessThan(5000);
  });

  test("TR-18 a regular user is still redirected off /admin before the list resolves", async ({
    page,
  }) => {
    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    const languages = await delayLanguagesRead(page, 5000);

    const started = Date.now();
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/$/, { timeout: 8000 });
    // PRIMARY (ordering): the URL changed while the languages read was STILL
    // in flight — the guard awaited nothing i18n-related.
    const resolvedAtRedirect = languages.resolved;
    const elapsed = Date.now() - started;
    expect(
      resolvedAtRedirect,
      `redirect took ${elapsed}ms and only happened after the delayed languages response`,
    ).toBe(false);
    // SECONDARY (clock): unchanged budget.
    expect(elapsed).toBeLessThan(5000);
  });
});

/**
 * U4h — THE DEVICE ★ (TR-27/28).
 *
 * The star is a DEVICE choice: it must survive sign-out and session expiry,
 * and the ACCOUNT preference is only a carry onto a device that never starred
 * anything. These tests are read-only against every global list (they touch a
 * per-test persona's own profile row), so they are NOT @global-state.
 */
test.describe("U4h device language star", () => {
  test("TR-41 the language picked in the menu is the device's default: a new tab and a reload open in it (D237)", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    await switchLanguage(page, "am");

    const tab = await page.context().newPage();
    await gotoReady(tab, "/");
    await expect(tab.locator("html")).toHaveAttribute("lang", "am");

    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "am");

    await page.getByTestId("language-switcher").click();
    await expect(page.getByTestId("language-option-am")).toHaveAttribute("aria-checked", "true");
    await expect(page.getByTestId("language-option-en")).toHaveAttribute("aria-checked", "false");
  });

  /** Seeds a star the way a returning device carries one: both stores, pre-boot. */
  async function seedStar(page: Page, code: string) {
    await page.addInitScript(
      ({ key, cookie, value }) => {
        try {
          window.localStorage.setItem(key, value);
        } catch {
          /* private mode; the cookie below still carries it */
        }
        document.cookie = `${cookie}=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
      },
      { key: "ethio.lang.star", cookie: "ethio_lang_star", value: code },
    );
  }

  test("TR-27 a star set signed-out survives reload, sign-in and sign-out", async ({ page }) => {
    await gotoReady(page, "/");
    await switchLanguage(page, "am");

    await gotoReady(page, "/");
    await expect(page.locator("html"), await describeSwitcher(page)).toHaveAttribute("lang", "am");

    const user = await leaseUser();
    await signIn(page, user.email, user.password);
    await expect(page.locator("html"), await describeSwitcher(page)).toHaveAttribute("lang", "am");

    await signOutViaUi(page);
    await expect(page.locator("html"), await describeSwitcher(page)).toHaveAttribute("lang", "am");
  });

  test("TR-37 the account carries onto a starless device, and (D239) over a star too", async ({
    page,
  }) => {
    let restoreError: string | null = null;
    try {
      // Persona A — account prefers Amharic, device has never starred anything.
      const carried = await leaseUser();
      await seedAccountLanguage(carried.id, "am");

      await signIn(page, carried.email, carried.password);
      await expect(page.locator("html"), await describeSwitcher(page)).toHaveAttribute(
        "lang",
        "am",
        {
          timeout: 15000,
        },
      );
      // The carry WRITES the device star — that is what makes it outlive the session.
      const star = await page.evaluate(() => window.localStorage.getItem("ethio.lang.star"));
      expect(star, await describeSwitcher(page)).toBe("am");

      // Persona B — the same account preference, but this device already starred
      // English. D239 (amends U4h): a published account language replaces the
      // device's star at sign-in.
      await signOutViaUi(page);
      const overridden = await leaseUser();
      await seedAccountLanguage(overridden.id, "am");

      const context = await page.context().browser()!.newContext();
      const fresh = await context.newPage();
      try {
        await seedStar(fresh, "en");
        await signIn(fresh, overridden.email, overridden.password);
        await expect(fresh.locator("html"), await describeSwitcher(fresh)).toHaveAttribute(
          "lang",
          "am",
        );
        expect(await fresh.evaluate(() => window.localStorage.getItem("ethio.lang.star"))).toBe(
          "am",
        );
      } finally {
        await context.close();
      }
    } finally {
      // DEC-099 step 4: undo what this test wrote on its leased accounts.
      try {
        await restoreAccountLanguages();
      } catch (error) {
        restoreError = errorText(error);
      }
    }
    if (restoreError) throw new Error(`[e2e:shell] restoring preference: ${restoreError}`);
  });

  test("TR-28 hreflang alternates equal the anon publication gate", async ({ page }) => {
    await gotoReady(page, "/");

    /**
     * INC-121 (d) — READ THE GATE WHEN IT HAS ANSWERED, NOT WHEN IT IS SEEDED.
     * The provider mirrors its snapshot from the FIRST frame, where the list is
     * still the compiled seed (`["en"]`); the emission is the product of the
     * SSR loader's gate read (en + am), so an immediate read compared a settled
     * document against an unsettled mirror. The mirror carries `gateReady`
     * exactly so a reader can wait for truth (J7: poll on truth, no sleep).
     */
    await page.waitForFunction(
      () => {
        const value = (window as unknown as Record<string, unknown>)["__ethioPublicLanguages"] as
          | { gateReady?: boolean; codes?: string[] }
          | undefined;
        return value?.gateReady === true && (value.codes?.length ?? 0) > 0;
      },
      undefined,
      { timeout: 15000 },
    );
    /**
     * L1c-C (J4) — THE GATE IS DB TRUTH, NOT THE CLIENT MIRROR. The emission is
     * the product of the SSR gate read, so it is judged against the same source
     * the server read: the `languages` rows that are published or the base.
     * The mirror is still awaited above (the page must have settled) and is now
     * only consulted for the INC-202 degradation NOTE below.
     */
    const { data: gateRows, error: gateError } = await adminClient()
      .from("languages")
      .select("code,enabled_public,is_base");
    if (gateError) throw new Error(`[e2e:shell] reading the gate failed: ${gateError.message}`);
    const gate = (gateRows ?? [])
      .filter((row) => row.enabled_public === true || row.is_base === true)
      .map((row) => row.code);
    expect(gate.length, await describeSwitcher(page)).toBeGreaterThan(0);

    // INC-202 — a client-side network blip must never fail the SSR assertion,
    // but it must never be invisible either: it is annotated by name.
    const degraded = await page.evaluate(() => {
      const value = (window as unknown as Record<string, unknown>)["__ethioPublicLanguages"] as
        | { degraded?: boolean }
        | undefined;
      return value?.degraded === true;
    });
    if (degraded && gate.length > 1) {
      test.info().annotations.push({
        type: "note",
        description:
          "[INC-202] client gate degraded (network) — SSR alternates still judged against DB truth",
      });
    }

    // Both sides normalised the same way: lower-cased, de-duplicated, sorted.
    // INC-523 — other tests' scratch languages (zxx-, zxy-, zxb- …; never a real
    // code) are published and withdrawn while this test reads, so both sides
    // leave them out. Every real code is still compared.
    const scratchLanguage = /^zx[a-z](-[a-z0-9]+)?$/;
    const normalise = (codes: string[]) =>
      [...new Set(codes.map((code) => code.toLowerCase()))]
        .filter((code) => !scratchLanguage.test(code))
        .sort();
    const alternates = await page
      .locator("link[rel='alternate']")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("hreflang") ?? ""));
    expect(normalise(gate), await describeSwitcher(page)).toContain("en");
    expect(normalise(alternates), await describeSwitcher(page)).toEqual(
      normalise([...gate, "x-default"]),
    );

    // G1 — absolute URLs only.
    const hrefs = await page
      .locator("link[rel='alternate']")
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute("href") ?? ""));
    for (const href of hrefs) expect(href).toMatch(/^https?:\/\//);
  });
});

/**
 * L4b — THE LOCATION PICKER ON THE CACHED TREE, THE COUNTRY GUESS, THE SAVED
 * AREA. The picker reads `/api/locations` (open markets) and
 * `/api/locations/<code>` (that market's visible tree); the visitor's country
 * arrives on the root from the edge header (DEC-063 verdict) and pre-selects an
 * OPEN market; a pick — never the guess — saves `ethio_area`.
 *
 * J1/J3: every fixture row is an `e2e-` scratch chain under ET, deleted
 * child-first in `finally`; no reference row is ever written.
 */
test.describe("L4b location picker", () => {
  /**
   * R-LT13 — CLEANUP THAT SURVIVES A TIMEOUT. A `finally` inside a test body is
   * abandoned when the body exceeds its budget, and the leaked OPEN scratch
   * markets crowded page 1 of both admin rosters (the door orders open markets
   * first). Every seeded market is registered here and destroyed in `afterEach`,
   * which Playwright runs with its own budget even after a timeout;
   * `destroyCountry` is idempotent, so a body that already cleaned up is fine.
   */
  const seededMarkets = new Set<string>();
  const seededChains = new Set<string>();
  const scratchLocations: string[] = [];
  const scratchMarkets: string[] = [];
  async function seedChain() {
    const chain = await seedScratchChain("ET");
    seededChains.add(chain.region.slug);
    return chain;
  }

  async function seedMarket() {
    const market = await seedSingleOptionMarket();
    seededMarkets.add(market.code);
    return market;
  }

  test.afterEach(async () => {
    for (const slug of scratchLocations.splice(0)) await destroyLocation(slug);
    for (const code of scratchMarkets.splice(0)) await destroyCountry(code);
    const codes = [...seededMarkets];
    seededMarkets.clear();
    for (const code of codes) await destroyCountry(code);
    const slugs = [...seededChains];
    seededChains.clear();
    for (const slug of slugs) await destroyLocation(slug);
  });

  async function pick(page: Page, level: string, name: string) {
    await page.getByTestId(`location-level-${level}`).click();
    await page.getByRole("menuitemradio", { name, exact: true }).click();
    await expect(page.getByTestId(`location-level-${level}`)).toHaveText(
      new RegExp(escapeRe(name)),
    );
  }

  test("LS-1 the cascade reaches a sub-city", async ({ page }) => {
    const chain = await seedScratchChain("ET");
    scratchLocations.push(chain.region.slug);
    const ethiopia = await marketName(page, "ET");
    await waitForTreeSlug(page, "ET", chain.subCity.slug);
    await gotoReady(page, "/");
    await pick(page, "country", ethiopia);
    await pick(page, "region", chain.region.name_en!);
    await pick(page, "city", chain.city.name_en!);
    // The FOURTH step exists exactly because a sub-city does.
    await expect(page.getByTestId("location-level-subCity")).toBeVisible();
    await pick(page, "subCity", chain.subCity.name_en!);
    await expect(page.locator("[data-testid^='location-level-']")).toHaveCount(4);
  });

  test("LS-2 a pick is remembered; Any area is remembered as everywhere", async ({ page }) => {
    const chain = await seedScratchChain("ET");
    scratchLocations.push(chain.region.slug);
    const ethiopia = await marketName(page, "ET");
    await waitForTreeSlug(page, "ET", chain.subCity.slug);
    await gotoReady(page, "/");
    await pick(page, "country", ethiopia);
    await pick(page, "region", chain.region.name_en!);
    await pick(page, "city", chain.city.name_en!);

    await expect
      .poll(async () => await page.evaluate("document.cookie"), { timeout: 5000 })
      .toContain("ethio_area=ET:");

    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await expect(page.getByTestId("location-level-city")).toHaveText(
      new RegExp(escapeRe(chain.city.name_en!)),
    );
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "chosen");

    await page.getByTestId("location-level-country").click();
    await page.getByRole("menuitemradio", { name: en["location.anyArea"], exact: true }).click();
    const everywhere = async () => {
      await expect
        .poll(() => page.evaluate(() => document.cookie), { timeout: 5000 })
        .toMatch(/ethio_area=everywhere:\d+/);
      expect(await page.evaluate(() => document.cookie)).not.toContain("ethio_area=ET:");
      await expect(page.getByTestId("location-level-country")).toHaveText(en["location.country"]);
      await expect(page.getByTestId("location-level-region")).toHaveCount(0);
      await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "chosen");
    };
    await everywhere();
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await everywhere();
  });

  test("EV-1 a guessed country never overrides Any area", async ({ page }) => {
    await page.context().setExtraHTTPHeaders({ "cf-ipcountry": "ET" });
    const guessed = await marketName(page, "ET");
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-country")).toHaveText(guessed);
    await page.getByTestId("location-level-country").click();
    await page.getByRole("menuitemradio", { name: en["location.anyArea"], exact: true }).click();
    const everywhere = async () => {
      await expect(page.getByTestId("location-level-country")).toHaveText(en["location.country"]);
      await expect(page.getByTestId("location-level-region")).toHaveCount(0);
      await expect(
        page.getByRole("heading", { name: en["nav.allListings"], exact: true }),
      ).toBeVisible();
      await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "chosen");
    };
    await everywhere();
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForHydration(page);
    await everywhere();
  });

  test("long location names share one band row line", async ({ page, viewport }) => {
    test.skip((viewport?.width ?? 0) !== 360, "phone geometry");
    const chain = await seedChain();
    for (const node of [chain.region, chain.city]) {
      const name = scratchName("long-tag-name-assertion-with-forty-characters");
      const { error } = await adminClient()
        .from("locations")
        .update({ name_en: name })
        .eq("id", node.id);
      if (error) throw new Error(`Scratch name: ${error.message}`);
      node.name_en = name;
    }
    // Only this test's scratch rows get long names; managed teardown removes the chain.
    expect(chain.region.name_en!.length).toBeGreaterThanOrEqual(40);
    expect(chain.city.name_en!.length).toBeGreaterThanOrEqual(40);
    await waitForTreeSlug(page, "ET", chain.subCity.slug);
    await gotoReady(page, "/");
    await pick(page, "country", await marketName(page, "ET"));
    await pick(page, "region", chain.region.name_en!);
    await pick(page, "city", chain.city.name_en!);
    const row = page.getByTestId("location-row");
    const box = await row.boundingBox();
    if (!box) throw new Error("Missing location row");
    // G38 (D258, R1d-c; was 32 px): the location row is one band row, 44 px for touch below 768 px (INC-1391).
    expect(Math.abs(box.height - 44)).toBeLessThanOrEqual(1);
    const tops = await row
      .locator("[data-testid^='location-level-']")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await expect(page.getByTestId("location-level-region")).toHaveAccessibleName(
      `${en["location.region"]}: ${chain.region.name_en}`,
    );
    await expect(page.getByTestId("location-level-city")).toHaveAccessibleName(
      `${en["location.city"]}: ${chain.city.name_en}`,
    );
    await expect(page.getByTestId("location-level-region")).toHaveAttribute(
      "title",
      chain.region.name_en!,
    );
    const assertNameHeads = async () => {
      const levels = row.locator("[data-testid^='location-level-']");
      const rowBox = await row.boundingBox();
      if (!rowBox) throw new Error("Missing location row box");
      for (const level of await levels.all()) {
        const cut = level.locator("[data-cut]");
        await expectCutFloor(page, cut);
        const text = await cut.locator("[data-cut-text]").textContent();
        expect(await cut.textContent()).toBe(text);
        const title = await level.getAttribute("title");
        if (title !== null) expect(title).toBe(text);
        const box = await level.boundingBox();
        if (!box) throw new Error("Missing location level box");
        expect(box.x).toBeGreaterThanOrEqual(rowBox.x - 1);
        expect(box.x + box.width).toBeLessThanOrEqual(rowBox.x + rowBox.width + 1);
      }
    };
    const assertRowFits = async () => {
      expect(
        await row.evaluate((element) => element.scrollWidth - element.clientWidth),
      ).toBeLessThanOrEqual(1);
    };
    await assertNameHeads();
    await assertRowFits();
    await expect(page.locator("#location-row-label")).toBeHidden();
    const subCityName = chain.subCity.name_en;
    if (!subCityName) throw new Error("Missing sub-city name");
    await pick(page, "subCity", subCityName);
    await page.setViewportSize({ width: 320, height: 800 });
    await expect(page.locator("#location-row-label-short")).toHaveClass(/(^|\s)sr-only(\s|$)/);
    await expect(row).toHaveAccessibleName(new RegExp(escapeRe(en["location.rowLabelShort"])));
    await assertNameHeads();
    await assertRowFits();
    const smallBox = await row.boundingBox();
    if (!smallBox) throw new Error("Missing 320px location row");
    // G38 (D258, R1d-c; was 32 px): the location row is one band row, 44 px for touch below 768 px (INC-1391).
    expect(Math.abs(smallBox.height - 44)).toBeLessThanOrEqual(1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
  });

  test("the location row uses the width-specific label", async ({ page }) => {
    await gotoReady(page, "/");
    const mobile = test.info().project.name === "mobile-360";
    if (mobile) {
      await expect(page.locator("#location-row-label-short")).toBeVisible();
      await expect(page.locator("#location-row-label")).toBeHidden();
    } else {
      await expect(page.locator("#location-row-label-short")).toBeHidden();
      await expect(page.locator("#location-row-label")).toBeVisible();
    }
  });

  /**
   * Turn C6 (INC-569) — LS-3, LS-4 and LS-6..LS-10 set the edge headers on their
   * own page's context. They used to open a second browser context only to set
   * them, so a failure left the run no page snapshot and no client-error capture
   * (LS-6's flakes, INC-285 / INC-428 / INC-502, were read without either). LS-11
   * keeps its second context: it needs a context that has never asked the routes.
   */
  test("LS-3 an open market is guessed from the edge country, never saved", async ({ page }) => {
    await page.context().setExtraHTTPHeaders({ "cf-ipcountry": "ET" });
    const ethiopia = await marketName(page, "ET");
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-country")).toHaveText(
      new RegExp(escapeRe(ethiopia)),
    );
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "guess");
    // LAW 10 — the guess is never written to the saved-area cookie.
    expect(await page.evaluate("document.cookie")).not.toContain("ethio_area=");
  });

  test("LS-4 a closed market is not guessed", async ({ page }) => {
    await page.context().setExtraHTTPHeaders({ "cf-ipcountry": "CA" });
    const markets = await openMarkets(page);
    expect(
      markets.some((row) => row.code === "CA"),
      "CA must stay a closed market",
    ).toBe(false);
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "chosen");
    await expect(page.getByTestId("location-level-country")).toHaveText(
      new RegExp(escapeRe(en["location.country"])),
    );
  });

  test("LS-5 no header and no cookie: no guess, and the markets route caches", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "chosen");
    await expect(page.getByTestId("location-level-country")).toHaveText(
      new RegExp(escapeRe(en["location.country"])),
    );

    const first = await page.request.get("/api/locations");
    expect(first.status()).toBe(200);
    const body = (await first.json()) as { countries?: { code: string }[] };
    const codes = (body.countries ?? []).map((row) => row.code);
    expect(codes).toContain("ET");
    expect(codes).toContain("US");

    const etag = first.headers()["etag"]!;
    const second = await page.request.get("/api/locations", {
      headers: { "If-None-Match": etag },
    });
    expect(second.status(), "a conditional repeat must cost a 304").toBe(304);
  });

  /**
   * L4b-2 — THE CITY-LEVEL GUESS, resolved over the cached tree: geometry
   * (60 km, a sub-city only within 8 km), else the region's ISO code, else the
   * city name slugified, else the market anchor. Every target is a SCRATCH row
   * (J3) and every header is injected, because the local edge sets none.
   */
  /**
   * INC-285 — ONE POINT PER (JOB × PROJECT × WORKER). Every job that runs this
   * spec at the same time (smoke, each shard, the changed lane, email) used to
   * get the SAME point for the same project/worker, so two jobs' scratch cities
   * sat together and either could be the nearest node. The job is now folded
   * into the slot: rows are the job (10), columns project × worker (8).
   *
   * Spacing: 1.1° in both axes. Latitude: 1.1 × 111.2 = 122.3 km. Longitude at
   * the grid's highest latitude (5.5°N): 1.1 × 111.2 × cos 5.5° = 121.8 km. So
   * every pair of points is ≥ 120 km apart — twice the 60 km metro window — and
   * each fixture is the unique settlement inside its own window.
   */
  const GUESS_ORIGIN = { lat: 5.5, lng: 49.0 };
  const GUESS_STEP_DEG = 1.1;
  const GUESS_JOBS = 10;
  const GUESS_COLUMNS = 8;

  function jobIndex(shard: string | undefined): number {
    if (shard === "smoke") return 0;
    if (shard === "changed") return 7;
    if (shard === "email") return 8;
    const n = Number(shard);
    // INC-573 — the grid holds six shard rows. Under eight shards (DEC-171) shards
    // 7 and 8 both took row 9 and shared their fixtures' places; a shard number the
    // grid has no row for now fails loudly instead.
    if (Number.isInteger(n) && (n < 1 || n > 6)) {
      throw new Error(`[e2e:guess] shard ${String(n)} has no row in the location grid (rows 1–6)`);
    }
    return Number.isInteger(n) ? n : 9;
  }

  function gridPoint(row: number, column: number) {
    return {
      lat: GUESS_ORIGIN.lat - row * GUESS_STEP_DEG,
      lng: GUESS_ORIGIN.lng + column * GUESS_STEP_DEG,
    };
  }

  function guessPoint(project: string, worker: number) {
    const column = (project === "mobile-360" ? 0 : 1) * 4 + (worker % 4);
    return gridPoint(jobIndex(process.env["E2E_SHARD"]), column);
  }

  /**
   * No curated (non-scratch) Ethiopian settlement may sit within 60 km of ANY
   * grid point — read from the DB, never assumed — or a reference row could be
   * the answer instead of the fixture (J3/J6).
   */
  test.beforeAll(async () => {
    const { data, error } = await adminClient()
      .from("locations")
      .select("slug, center_lat, center_lng")
      .eq("country_code", "ET")
      .in("level", ["city", "sub_city"])
      .not("center_lat", "is", null)
      .not("center_lng", "is", null)
      .not("slug", "like", "e2e-%");
    if (error) throw new Error(`INC-285: reading curated settlements failed: ${error.message}`);
    for (let row = 0; row < GUESS_JOBS; row += 1) {
      for (let column = 0; column < GUESS_COLUMNS; column += 1) {
        const p = gridPoint(row, column);
        for (const node of data ?? []) {
          const km = distanceKm(p.lat, p.lng, node.center_lat!, node.center_lng!);
          if (km <= 60) {
            throw new Error(
              `INC-285: curated ${node.slug} is ${km.toFixed(1)} km from grid point ${row}×${column} (${p.lat}, ${p.lng})`,
            );
          }
        }
      }
    }
  });

  test("LS-6 the nearest curated metro wins by geometry", async ({ page }) => {
    const point = guessPoint(test.info().project.name, test.info().workerIndex);
    const fixture = await seedGuessFixture("ET", point);
    scratchLocations.push(fixture.region.slug);
    await page.context().setExtraHTTPHeaders({
      "cf-ipcountry": "ET",
      "cf-iplatitude": String(point.lat),
      "cf-iplongitude": String(point.lng),
      // A city NAME that matches nothing: geometry alone must decide.
      "cf-ipcity": "Somewhere Else",
    });
    await waitForTreeSlug(page, "ET", fixture.city.slug);
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-city")).toHaveText(
      new RegExp(escapeRe(fixture.cityName)),
    );
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "guess");
    expect(await page.evaluate("document.cookie")).not.toContain("ethio_area=");
  });

  test("LS-7 a region code alone selects the region", async ({ page }) => {
    const point = guessPoint(test.info().project.name, test.info().workerIndex);
    const fixture = await seedGuessFixture("ET", point);
    scratchLocations.push(fixture.region.slug);
    await page
      .context()
      .setExtraHTTPHeaders({ "cf-ipcountry": "ET", "cf-region-code": fixture.regionCode });
    await waitForTreeSlug(page, "ET", fixture.region.slug);
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-region")).toHaveText(
      new RegExp(escapeRe(fixture.region.name_en!)),
    );
    // L4b-3: the region is what the GUESS resolved, and the auto-select law
    // then deepens into the region's ONLY city, which the selected box names.
    await expect(page.getByTestId("location-level-city")).toHaveText(
      new RegExp(escapeRe(fixture.cityName)),
    );
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "guess");
  });

  test("LS-8 a city name alone selects that city", async ({ page }) => {
    const point = guessPoint(test.info().project.name, test.info().workerIndex);
    const fixture = await seedGuessFixture("ET", point);
    scratchLocations.push(fixture.region.slug);
    await page
      .context()
      .setExtraHTTPHeaders({ "cf-ipcountry": "ET", "cf-ipcity": fixture.cityName });
    await waitForTreeSlug(page, "ET", fixture.city.slug);
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-city")).toHaveText(
      new RegExp(escapeRe(fixture.cityName)),
    );
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "guess");
  });

  test("LS-9 coordinates far from every metro stop at the market", async ({ page }) => {
    const point = guessPoint(test.info().project.name, test.info().workerIndex);
    const fixture = await seedGuessFixture("ET", point);
    scratchLocations.push(fixture.region.slug);
    await page.context().setExtraHTTPHeaders({
      "cf-ipcountry": "ET",
      "cf-iplatitude": "0.0001",
      "cf-iplongitude": "0.0001",
    });
    const ethiopia = await marketName(page, "ET");
    await waitForTreeSlug(page, "ET", fixture.city.slug);
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-country")).toHaveText(
      new RegExp(escapeRe(ethiopia)),
    );
    await expect(page.locator("[data-testid^='location-level-']")).toHaveCount(2);
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "guess");
  });

  test("LS-10 a saved area beats the deepest guess", async ({ page, baseURL }) => {
    const point = guessPoint(test.info().project.name, test.info().workerIndex);
    const fixture = await seedGuessFixture("ET", point);
    const chain = await seedScratchChain("ET");
    scratchLocations.push(chain.region.slug, fixture.region.slug);
    await page.context().setExtraHTTPHeaders({
      "cf-ipcountry": "ET",
      "cf-iplatitude": String(point.lat),
      "cf-iplongitude": String(point.lng),
      "cf-ipcity": fixture.cityName,
    });
    await waitForTreeSlug(page, "ET", chain.city.slug);
    await page.context().addCookies([
      {
        name: "ethio_area",
        value: `ET:${chain.city.id}`,
        url: baseURL!,
      },
    ]);
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-city")).toHaveText(
      new RegExp(escapeRe(chain.city.name_en!)),
    );
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "chosen");
  });

  test("PN-1 an old own choice offers an unrelated same-market place, Keep and Switch", async ({
    page,
    browser,
    baseURL,
  }) => {
    if (!baseURL) throw new Error("PN-1 needs the staging base URL");
    const point = guessPoint(test.info().project.name, test.info().workerIndex);
    const guessed = await seedGuessFixture("ET", point);
    seededChains.add(guessed.region.slug);
    const saved = await seedChain();
    const headers = {
      "cf-ipcountry": "ET",
      "cf-iplatitude": String(point.lat),
      "cf-iplongitude": String(point.lng),
      "cf-ipcity": guessed.cityName,
    };
    await page.context().setExtraHTTPHeaders(headers);
    await waitForTreeSlug(page, "ET", guessed.city.slug);
    await waitForTreeSlug(page, "ET", saved.city.slug);
    const cookie = {
      name: "ethio_area",
      value: `ET:${saved.city.id}:${Date.now() - 48 * 60 * 60 * 1000}`,
      url: baseURL,
    };
    await page.context().addCookies([cookie]);
    await gotoReady(page, "/");
    const notice = page.getByTestId("place-notice");
    await expect(notice).toBeVisible();
    await expect(notice).toContainText(
      en["location.noticeAsk"].replace("{place}", guessed.cityName),
    );
    const bounds = await notice.boundingBox();
    if (!bounds) throw new Error("PN-1 missing notice bounds");
    // INC-1391: the strip is 44 px for touch below 768 px, 32 px with a fine pointer from 768.
    const narrow = (page.viewportSize()?.width ?? 0) < 768;
    expect(bounds.height).toBeLessThanOrEqual(narrow ? 44 : 34);
    await expect(page.getByTestId("location-level-city")).toContainText(
      saved.city.name_en ?? saved.city.slug,
    );
    await expect(page.getByTestId("location-row")).toHaveAttribute("data-area-source", "chosen");
    await page.getByTestId("place-notice-keep").click();
    await expect(notice).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("ethio.place.keep"))).toBe(
      guessed.city.id,
    );
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("location-level-city")).toContainText(
      saved.city.name_en ?? saved.city.slug,
    );
    await expect(notice).toHaveCount(0);
    const fresh = await browser.newContext({
      viewport: page.viewportSize() ?? undefined,
      extraHTTPHeaders: headers,
    });
    try {
      await fresh.addCookies([cookie]);
      const freshPage = await fresh.newPage();
      await gotoReady(freshPage, baseURL);
      await expect(freshPage.getByTestId("place-notice")).toBeVisible();
      await freshPage.getByTestId("place-notice-switch").click();
      await expect(freshPage.getByTestId("location-level-city")).toContainText(guessed.cityName);
      await expect(freshPage.getByTestId("place-notice")).toHaveCount(0);
      const chosen = (await fresh.cookies()).find((entry) => entry.name === "ethio_area");
      if (!chosen) throw new Error("PN-1 Switch did not save a cookie");
      const [country, id, at] = chosen.value.split(":");
      expect(country).toBe("ET");
      expect(id).toBe(guessed.city.id);
      expect(Number(at)).toBeGreaterThanOrEqual(Date.now() - 60_000);
      expect(Number(at)).toBeLessThanOrEqual(Date.now());
      await expect(freshPage.getByTestId("location-row")).toHaveAttribute(
        "data-area-source",
        "chosen",
      );
    } finally {
      await fresh.close();
    }
  });

  test("PN-2 recent own picks and the saved place's descendants show no notice", async ({
    page,
    baseURL,
  }) => {
    if (!baseURL) throw new Error("PN-2 needs the staging base URL");
    const point = guessPoint(test.info().project.name, test.info().workerIndex);
    const guessed = await seedGuessFixture("ET", point);
    seededChains.add(guessed.region.slug);
    const saved = await seedChain();
    await page.context().setExtraHTTPHeaders({
      "cf-ipcountry": "ET",
      "cf-iplatitude": String(point.lat),
      "cf-iplongitude": String(point.lng),
      "cf-ipcity": guessed.cityName,
    });
    await waitForTreeSlug(page, "ET", guessed.city.slug);
    await waitForTreeSlug(page, "ET", saved.city.slug);
    await page.context().addCookies([
      {
        name: "ethio_area",
        value: `ET:${saved.city.id}:${Date.now() - 5 * 60 * 1000}`,
        url: baseURL,
      },
    ]);
    await gotoReady(page, "/");
    await expect(page.getByTestId("location-level-city")).toContainText(
      saved.city.name_en ?? saved.city.slug,
    );
    await expect(page.getByTestId("place-notice")).toHaveCount(0);
    // The saved region is the guessed city's ancestor; the city lies inside it.
    await page.context().addCookies([
      {
        name: "ethio_area",
        value: `ET:${guessed.region.id}:${Date.now() - 48 * 60 * 60 * 1000}`,
        url: baseURL,
      },
    ]);
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("location-level-city")).toContainText(guessed.cityName);
    await expect(page.getByTestId("place-notice")).toHaveCount(0);
    await page.context().addCookies([
      {
        name: "ethio_area",
        value: `ET:${guessed.city.id}:${Date.now() - 48 * 60 * 60 * 1000}`,
        url: baseURL,
      },
    ]);
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("location-level-city")).toContainText(guessed.cityName);
    await expect(page.getByTestId("place-notice")).toHaveCount(0);
  });
  /**
   * INC-211 — SWITCHING MARKETS WITHOUT A RELOAD. The picker used to keep the
   * previous market's tree in state until the new fetch resolved, so the second
   * market appeared to have no region step and the saved-area cookie could be
   * written with a node from the market the user had just left. `useCountryTree`
   * now empties the tree on every country change, and the cookie waits for the
   * picked market's own tree (asserted here through the SERVICE CLIENT: the
   * saved node's `country_code` must be the market that was picked).
   */
  test("LS-11 picking a second market renders its own tree and saves its own node", async ({
    page,
    browser,
  }) => {
    // BUDGET (J5): four cache windows are unavoidable here — the open-markets
    // route and the tree route each cache 15 s, for each of the two markets — so
    // this test is given three minutes rather than the default one.
    test.setTimeout(180_000);
    // TWO SCRATCH markets rather than two reference ones: the open set differs
    // per project and no reference row may be mutated by a spec (J3).
    const first = await seedMarket();
    const second = await seedMarket();
    scratchMarkets.push(first.code, second.code);
    // INC-218 — THE BUDGET WAS THE BUG, AND IT WAS ONLY HALF FIXED. Three
    // long waits still summed past the three-minute budget under a loaded
    // machine — a 40 s open-market poll plus two 30 s tree polls — so the
    // TEST timeout fired before any expect could name a step. Every wait here
    // is now bounded at 20 s (the routes cache 15 s, so nothing honest needs
    // longer) and every one of them says what it wanted and what was visible.
    // U6-C1-R2 — THE ORDER IS THE FIX (J7). Seed through the service client,
    // then wait on the ROUTES from the request context — never from a loaded
    // page, which would prime the browser's own 5-minute cache with the stale
    // answer the app then reuses — and only THEN open the page.
    await waitForOpenMarket(page, first.code, OPEN_MARKET_LS11_MS);
    await waitForOpenMarket(page, second.code, OPEN_MARKET_LS11_MS);
    await waitForTreeSlug(page, first.code, first.region.slug);
    await waitForTreeSlug(page, second.code, second.region.slug);
    // U6-C1-R3a — A FRESH BROWSER CONTEXT, NOT A FRESH PAGE. The HTTP cache of
    // /api/locations lives per CONTEXT: the polls above are the very requests
    // whose early answers the app would then reuse, so the page that does the
    // picking is opened in a context that has never asked those routes.
    const ui = await browser.newContext({ viewport: page.viewportSize() ?? undefined });
    const uiPage = await ui.newPage();
    await gotoReady(uiPage, "/");

    const firstName = await marketName(uiPage, first.code);
    const secondName = await marketName(uiPage, second.code);
    // The country trigger is re-rendered by the auto-select pass that follows a
    // pick, so a single click can open and immediately close the menu. The
    // OPEN is therefore retried until the wanted item is on screen; the pick
    // itself is still one real click on that item (no assertion relaxed).
    const pickCountry = async (name: string) => {
      const item = uiPage.getByRole("menuitemradio", { name, exact: true });
      const trigger = uiPage.getByTestId("location-level-country");
      // The whole open-and-pick is bounded: six attempts of at most 3 s each,
      // and the refusal names the option wanted and the options on screen.
      /**
       * R-EVID STEP 2 — THE INSTRUMENTED REFUSAL MUST ALWAYS FIRE. In run
       * 35501302989 (desktop-1280, so not the mobile sheet) the dump below
       * never printed: Playwright's own `locator.click` timeout threw out of
       * the loop first, and the report carried only "locator.click: Timeout
       * 10000ms exceeded" plus a footer snapshot. Both clicks are therefore
       * BOUNDED ATTEMPTS — a lost click is one spent attempt, never an escape
       * from the loop — so the six opens always end in the evidence below.
       */
      const attempt_ = async (action: Promise<void>) => action.then(() => true).catch(() => false);
      for (let attempt = 0; attempt < 6; attempt += 1) {
        if (!(await attempt_(trigger.click({ timeout: 10000 })))) continue;
        const opened = await item
          .waitFor({ state: "visible", timeout: 3000 })
          .then(() => true)
          .catch(() => false);
        if (opened) {
          if (!(await attempt_(item.click({ timeout: 10000 })))) continue;
          await expect(trigger, {
            message: `LS-11 step 2: the country control never named ${name} after the pick (it read "${await trigger.innerText()}")`,
          }).toHaveText(new RegExp(escapeRe(name)), { timeout: 20000 });
          return;
        }
      }
      /**
       * INC-218 — THE REFUSAL IS THE EVIDENCE (R3b-2 STEP 1). Three attempts
       * closed this as a budget problem and it came back, so the refusal now
       * carries everything needed to tell the two hypotheses apart without
       * another run: what the menu held (in the DOM, and of those what was
       * visible), and what the BROWSER'S OWN read of `/api/locations` — the
       * very request the app makes, through the same HTTP cache — answered.
       *
       *   the code is in the browser's body but not in the DOM → the app
       *   rendered from a DIFFERENT, older answer (a cache seam);
       *   the item is in the DOM but never visible → the sheet clips it.
       */
      const offered = await uiPage.getByRole("menuitemradio").allInnerTexts();
      const inDom = await item.count();
      type LocationsRead = {
        status: number;
        length: number;
        codes: string[];
        error?: string;
      };
      let read: LocationsRead;
      try {
        read = await uiPage.evaluate<LocationsRead>(async () => {
          const response = await fetch("/api/locations", {
            headers: { accept: "application/json" },
            signal: AbortSignal.timeout(20_000),
          });
          const text = await response.text();
          const parsed = JSON.parse(text) as { countries?: { code?: string }[] };
          return {
            status: response.status,
            length: text.length,
            codes: (parsed.countries ?? []).map((row) => String(row.code ?? "")),
          };
        });
      } catch (error) {
        read = { status: 0, length: 0, codes: [], error: errorText(error) };
      }
      throw new Error(
        [
          `LS-11 step 2: the country menu never offered ${name} in six opens.`,
          `menu items in the DOM (${offered.length}): ${offered.join(" | ") || "(none)"}`,
          `the wanted item's DOM count: ${inDom}`,
          `browser /api/locations: status ${read.status}, body ${read.length} bytes, ${read.codes.length} codes: ${read.codes.join(",") || "(none)"}`,
          ...(read.error === undefined ? [] : [`the browser's read failed: ${read.error}`]),
          `the scratch market ${first.code}/${second.code} in that body: ${String(
            read.codes.includes(first.code),
          )}/${String(read.codes.includes(second.code))}`,
        ].join("\n"),
      );
    };

    await pickCountry(firstName);
    await expect(uiPage.getByTestId("location-level-region"), {
      message: `LS-11 step 3: the first market's region ${first.region.name_en!} never appeared after picking ${firstName}`,
    }).toHaveText(new RegExp(escapeRe(first.region.name_en!)), { timeout: 20000 });

    // NO reload between the two picks — this is the whole point of the test.
    await pickCountry(secondName);
    await expect(uiPage.getByTestId("location-level-region"), {
      message: `LS-11 step 4: the second market's region ${second.region.name_en!} never replaced the first market's tree after picking ${secondName} (INC-211)`,
    }).toHaveText(new RegExp(escapeRe(second.region.name_en!)), { timeout: 20000 });

    const savedArea = async () => {
      const cookie = String(await uiPage.evaluate("document.cookie"));
      return decodeURIComponent(/ethio_area=([^;]+)/.exec(cookie)?.[1] ?? "");
    };
    let cookieSeen = "";
    await expect
      .poll(
        async () => {
          cookieSeen = await savedArea();
          return cookieSeen;
        },
        {
          timeout: 20000,
          message: `LS-11 step 5: the saved-area cookie never named the picked market ${second.code} within 20 s`,
        },
      )
      // D106 — the saved area carries the pick's time after the place.
      .toMatch(new RegExp(`^${second.code}:[0-9a-f-]{36}:\\d+$`));
    // DB truth (J4): the saved node belongs to the market that was PICKED,
    // never to the one just left (INC-211).
    const node = await readLocationById(cookieSeen.split(":")[1]!);
    expect(
      node?.country_code,
      `LS-11 step 6: the saved node ${cookieSeen} belongs to another market`,
    ).toBe(second.code);
    await ui.close();
  });

  /**
   * L4b-3 (operator ruling 2026-09-16) — THE AUTO-SELECT LAW. A level with
   * exactly ONE option is not a choice: the path extends into it by itself, all
   * the way down. The control still renders that single option, so the selection
   * remains changeable, and the deepest resolved place is what the row names.
   */
  test("LS-12 a market whose every level has one option resolves to the deepest place", async ({
    page,
  }) => {
    const market = await seedMarket();
    scratchMarkets.push(market.code);
    await waitForOpenMarket(page, market.code);
    await waitForTreeSlug(page, market.code, market.city.slug);
    await gotoReady(page, "/");
    const marketLabel = await marketName(page, market.code);
    await pick(page, "country", marketLabel);

    // The region AND the city are reached with no further click.
    await expect(page.getByTestId("location-level-region")).toHaveText(
      new RegExp(escapeRe(market.region.name_en!)),
    );
    await expect(page.getByTestId("location-level-city")).toHaveText(
      new RegExp(escapeRe(market.city.name_en!)),
    );
    // The deepest control IS the name of the chosen area (INC-041 — the row
    // never renders a second copy of it), and no deeper level exists.
    await expect(page.locator("[data-testid^='location-level-']")).toHaveCount(3);

    // Each single option is still OFFERED, so the resolution is changeable.
    for (const [level, name] of [
      ["region", market.region.name_en!],
      ["city", market.city.name_en!],
    ] as const) {
      await page.getByTestId(`location-level-${level}`).click();
      await expect(page.getByRole("menuitemradio", { name, exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
    }
  });

  /** L4b-3 — TWO options are a CHOICE: the walk stops at the region. */
  test("LS-13 a second city stops the auto-select at the region", async ({ page }) => {
    const market = await seedMarket();
    scratchMarkets.push(market.code);
    const secondCity = await market.addCity();
    await waitForOpenMarket(page, market.code);
    await waitForTreeSlug(page, market.code, secondCity.slug);
    await gotoReady(page, "/");
    const marketLabel = await marketName(page, market.code);
    await pick(page, "country", marketLabel);

    await expect(page.getByTestId("location-level-region")).toHaveText(
      new RegExp(escapeRe(market.region.name_en!)),
    );
    // The city step renders (its parent is chosen) but names NOTHING yet.
    await expect(page.getByTestId("location-level-city")).toHaveText(
      new RegExp(escapeRe(en["location.city"])),
    );
    await page.getByTestId("location-level-city").click();
    for (const name of [market.city.name_en!, secondCity.name_en!]) {
      await expect(page.getByRole("menuitemradio", { name, exact: true })).toBeVisible();
    }
  });
});

// C2c.7: same form geometry and visibility contract on both configured frames.
test("password visibility stays inside the full-width field", async ({ page }) => {
  await gotoReady(page, "/auth");
  const email = await page.locator("#auth-email").boundingBox();
  const password = await page.locator("#auth-password").boundingBox();
  if (!email || !password) throw new Error("Missing authentication fields");
  expect(Math.abs(email.width - password.width)).toBeLessThanOrEqual(1);
  const toggle = page.getByTestId("password-toggle");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#auth-password")).toHaveAttribute("type", "password");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#auth-password")).toHaveAttribute("type", "text");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#auth-password")).toHaveAttribute("type", "password");
  await expect(page.locator('main form button[type="submit"]')).toHaveCount(1);
});

test.describe("top band law (bundle 21 turn 2)", () => {
  test("TB-1 the corner and the band line up", async ({ page }, testInfo) => {
    const bounds = async (locator: import("@playwright/test").Locator) => {
      const box = await locator.boundingBox();
      if (!box) throw new Error("alignment target has no bounds");
      return box;
    };
    const centre = (box: { x: number; width: number }) => box.x + box.width / 2;
    if (testInfo.project.name === "mobile-360") {
      await page.setViewportSize({ width: 360, height: 800 });
      await gotoReady(page, "/");
      const menu = page.getByRole("button", { name: en["shell.openMenu"], exact: true });
      await expect(
        page.getByTestId("rail-strip").getByTestId("strip-category-skeleton"),
      ).toHaveCount(0);
      await expect(
        page.getByTestId("rail-strip").getByTestId("strip-category-electronics"),
      ).toBeVisible();
      const stripRow = page.getByTestId("strip-scroll").locator("li > span").nth(0);
      await expect(stripRow).toBeVisible();
      expect(
        Math.abs(
          centre(await bounds(menu.locator("svg"))) -
            centre(await bounds(stripRow.locator("svg").nth(0))),
        ),
      ).toBeLessThanOrEqual(2);
      const logo = page
        .getByTestId("shell-topbar")
        .getByRole("link", { name: en["app.name"], exact: true });
      // G38 D265: align the shared track's outer edge; its Home segment is inset by 3 px.
      expect(
        Math.abs((await bounds(logo)).x - (await bounds(page.getByTestId("breadcrumb-track"))).x),
      ).toBeLessThanOrEqual(2);
      return;
    }
    for (const width of [1280, 768]) {
      await page.setViewportSize({ width, height: 1024 });
      await gotoReady(page, "/");
      const cell = page.getByTestId("shell-logo-cell");
      const toggle = cell.getByTestId("rail-collapse-toggle");
      const row = page
        .getByTestId("app-rail")
        .getByTestId("rail-scroll")
        .getByTestId("rail-category-electronics");
      await expect(row).toBeVisible();
      for (const folded of [false, true]) {
        if (folded) await toggle.click();
        await expect(page.locator("html")).toHaveAttribute(
          "data-rail",
          folded ? "collapsed" : "expanded",
        );
        expect(
          Math.abs(
            centre(await bounds(toggle.locator("svg"))) -
              centre(await bounds(row.locator("svg").nth(0))),
          ),
        ).toBeLessThanOrEqual(2);
        if (!folded) {
          // G38 (D256, R1d-c; was the mark level with the row's name): the logo sits one bar
          // gap after the toggle, never touching its hover (BAR_GAP, 8 px).
          const link = cell.getByRole("link", { name: en["app.name"], exact: true });
          expect(
            Math.abs(
              (await bounds(link)).x -
                ((await bounds(toggle)).x + (await bounds(toggle)).width) -
                8,
            ),
          ).toBeLessThanOrEqual(1);
        }
        if (width === 1280) {
          const word = page.getByTestId("topbar-wordmark");
          const header = page.getByTestId("shell-topbar").locator("header");
          const left = folded
            ? (await bounds(word)).x + (await bounds(word)).width
            : await header.evaluate(
                (el) =>
                  el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingLeft),
              );
          // G38 (D256, R1d-c): the band's one gap (BAR_GAP, 8 px) sits between every pair of
          // neighbours; open, the search's free space ends one gap before the controls (the
          // bar's inset opens it on the left), folded both sides hold the same gaps.
          const right = (await bounds(page.getByTestId("topbar-controls"))).x - (folded ? 0 : 8);
          expect(
            Math.abs(centre(await bounds(page.getByTestId("search-inline"))) - (left + right) / 2),
          ).toBeLessThanOrEqual(2);
          if (folded)
            // G38 D265: the track keeps the band's start edge; its segment has track padding.
            expect(
              Math.abs(
                (await bounds(word)).x - (await bounds(page.getByTestId("breadcrumb-track"))).x,
              ),
            ).toBeLessThanOrEqual(2);
        }
      }
      await toggle.click();
    }
  });

  test("TB-2 one menu control per width", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280", "desktop width walk");
    await gotoReady(page, "/");
    for (const width of [767, 768, 1023, 1024, 1280]) {
      await page.setViewportSize({ width, height: 1024 });
      const menu = page.getByRole("button", { name: en["shell.openMenu"], exact: true });
      const toggle = page.getByTestId("rail-collapse-toggle");
      if (width < 768) {
        await expect(menu).toBeVisible();
        await expect(toggle).toBeHidden();
      } else {
        await expect(menu).toBeHidden();
        await expect(toggle).toBeVisible();
      }
    }
    await page.getByTestId("rail-collapse-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-rail", "collapsed");
    const box = await page.getByTestId("app-rail").boundingBox();
    if (!box) throw new Error("folded 1280 rail has no bounds");
    expect(Math.abs(box.width - 64)).toBeLessThanOrEqual(1);
  });
});

test("RM-3 the menu ends above the tappable bottom bar and identity stays inside", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-360", "phone menu only");
  const user = await leaseUser();
  await signIn(page, user.email, user.password);
  await gotoReady(page, "/account");
  const menu = await openRailScope(page);
  await settled(page);
  const bar = page.getByTestId("bottom-bar");
  const identity = menu.getByTestId("drawer-identity");
  await expect(identity).toBeVisible();
  const menuBox = await menu.boundingBox();
  const barBox = await bar.boundingBox();
  const identityBox = await identity.boundingBox();
  if (!menuBox || !barBox || !identityBox) throw new Error("Missing menu, bar or identity bounds");
  expect(Math.abs(menuBox.y + menuBox.height - barBox.y)).toBeLessThanOrEqual(1);
  expect(identityBox.y).toBeGreaterThanOrEqual(menuBox.y);
  expect(identityBox.y + identityBox.height).toBeLessThanOrEqual(barBox.y);
  await page.getByTestId("bottom-bar-home").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(menu).toBeHidden();
});

test("RM-4 the row icons use the approved rail and phone sizes", async ({ page }, testInfo) => {
  await gotoReady(page, "/");
  const sizesOf = (scope: import("@playwright/test").Locator, selector: string) =>
    scope.locator(selector).evaluateAll((icons) =>
      icons.map((icon) => {
        const box = icon.getBoundingClientRect();
        return { width: box.width, height: box.height };
      }),
    );
  const check = async (scope: import("@playwright/test").Locator, expected: number) => {
    // INC-740 — the row icon is the row's FIRST child; a branch row's chevron
    // (turn 5) ends the row and is judged at its own 16 px.
    const sizes = await sizesOf(
      scope,
      // G38 (turn SAGE-S1, spec §2/§3): the icon sits in the row's first child, its tile
      // (was the row's first child itself, at 20 px rail / 24 px phone; now 16 / 15 px).
      "li > a > span:first-child > svg, li > span > span:first-child > svg, li > button > span:first-child > svg",
    );
    expect(sizes.length).toBeGreaterThan(0);
    for (const size of sizes) {
      expect(Math.abs(size.width - expected)).toBeLessThanOrEqual(1);
      expect(Math.abs(size.height - expected)).toBeLessThanOrEqual(1);
    }
    const chevrons = await sizesOf(scope, "li > a > svg:last-child:not(:first-child)");
    for (const size of chevrons) {
      expect(Math.abs(size.width - 16)).toBeLessThanOrEqual(1);
      expect(Math.abs(size.height - 16)).toBeLessThanOrEqual(1);
    }
  };
  if (testInfo.project.name === "mobile-360") {
    await expect(page.getByTestId("strip-category-skeleton")).toHaveCount(0);
    await expect(
      page.getByTestId("rail-strip").getByTestId("strip-category-electronics"),
    ).toBeVisible();
    await check(page.getByTestId("rail-strip"), 15);
    const menu = await openRailScope(page);
    await settled(page);
    await expect(menu.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(menu.getByTestId("rail-category-electronics")).toBeVisible();
    await check(menu, 15);
  } else {
    const rail = page.getByTestId("app-rail");
    await expect(rail.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(rail.getByTestId("rail-category-electronics")).toBeVisible();
    await check(rail, 16);
  }
});

type PeekRecord = {
  shows: number;
  shownAt: number | null;
  focusedAtShow: boolean | null;
  focusedLater: boolean | null;
  goneAt: number | null;
};

/**
 * D216 — every load opts in to the peek (the force word; no production session marker is
 * written). INC-741 — the same script watches the menu from BEFORE the load, so a peek that opens
 * and closes while page.goto is still waiting is recorded. Shared by PK-1…PK-3 (INC-924).
 */
async function watchPeek(page: Page) {
  await page.addInitScript(() => {
    if (window.location.origin !== "null" && sessionStorage.getItem("ethio.peek") === null) {
      sessionStorage.setItem("ethio.peek", "force");
    }
    type Record = {
      shows: number;
      shownAt: number | null;
      focusedAtShow: boolean | null;
      focusedLater: boolean | null;
      goneAt: number | null;
    };
    const record: Record = {
      shows: 0,
      shownAt: null,
      focusedAtShow: null,
      focusedLater: null,
      goneAt: null,
    };
    (window as unknown as { __peek: Record }).__peek = record;
    const visibleMenu = () => {
      const menu = document.querySelector<HTMLElement>('[data-testid="rail-menu"]');
      if (!menu) return null;
      const box = menu.getBoundingClientRect();
      const style = getComputedStyle(menu);
      return box.width > 0 && box.height > 0 && style.visibility !== "hidden" ? menu : null;
    };
    const look = () => {
      const menu = visibleMenu();
      if (menu && (record.shownAt === null || record.goneAt !== null)) {
        record.shows += 1;
        record.goneAt = null;
        record.shownAt = performance.now();
        record.focusedAtShow = menu.contains(document.activeElement);
        window.setTimeout(() => {
          const later = visibleMenu();
          record.focusedLater = later ? later.contains(document.activeElement) : false;
        }, 300);
      } else if (!menu && record.shownAt !== null && record.goneAt === null) {
        record.goneAt = performance.now();
      }
    };
    new MutationObserver(look).observe(document, {
      subtree: true,
      childList: true,
      attributes: true,
    });
  });
}

function readPeek(page: Page): Promise<PeekRecord> {
  return page.evaluate(() => (window as unknown as { __peek: PeekRecord }).__peek);
}

test.describe("in-place category menu (bundle 21 turn 5)", () => {
  const scratchBranches: { r: string; b: string; l: string }[] = [];

  test.afterEach(async () => {
    for (const { r, b, l } of scratchBranches.splice(0)) await reapBranch({ r, b, l });
  });

  /**
   * INC-738 — a three-level SCRATCH branch (root › branch › leaf): the real
   * catalogue may hold no such shape (smartphones was retired 2026-09-03), and
   * real rows are read only (G27). Inserted before the page opens; removed in
   * finally, child first.
   */
  async function seedBranch() {
    const supabase = adminClient();
    const base = scratchSlug();
    const slugs = { r: `${base}-r`, b: `${base}-b`, l: `${base}-l` };
    const { data: rows, error } = await supabase
      .from("categories")
      .insert(
        [slugs.r, slugs.b, slugs.l].map((slug) => ({
          slug,
          name_en: slug,
          is_active: true,
          allow_listings: true,
        })),
      )
      .select("id, slug");
    if (error || !rows) throw new Error(`[e2e:sc] seeding the branch failed: ${error?.message}`);
    const id = (slug: string) => rows.find((row) => row.slug === slug)!.id as string;
    const { error: pointerError } = await supabase.from("category_tree_pointers").insert([
      { parent_id: null, child_id: id(slugs.r), display_order: 2_009_300 },
      { parent_id: id(slugs.r), child_id: id(slugs.b), display_order: 1 },
      { parent_id: id(slugs.b), child_id: id(slugs.l), display_order: 1 },
    ]);
    if (pointerError) {
      throw new Error(`[e2e:sc] linking the branch failed: ${pointerError.message}`);
    }
    return slugs;
  }

  async function reapBranch(slugs: { r: string; b: string; l: string }) {
    await destroyCategory(slugs.l);
    await destroyCategory(slugs.b);
    await destroyCategory(slugs.r);
  }

  test("B21SC-1 SC-1 the phone drills down and a leaf folds into the strip", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-360");
    const { r, b, l } = await seedBranch();
    scratchBranches.push({ r, b, l });
    await gotoReady(page, "/");
    await page.getByTestId(`strip-category-${r}`).click();
    // INC-739 — the strip tap opens the menu (D205): read it directly, settled.
    const menu = page.getByTestId("rail-menu");
    await expect(menu).toBeVisible();
    await settled(page);
    // eslint-disable-next-line no-restricted-syntax -- C2f.3: the menu has one responsive instance and this selects its first real control
    await expect(menu.getByTestId("rail-scroll").locator("a, button").first()).toBeVisible({
      timeout: 10000,
    });
    await expect(menu.getByTestId("rail-menu-back")).toHaveCount(0);
    await menu.getByTestId(`rail-category-${r}`).click();
    await expect(page).toHaveURL(new RegExp(`/c/${r}$`));
    await expect(menu).toBeVisible();
    await expect(menu.getByTestId("rail-menu-back")).toHaveText(en["shell.mainMenu"]);
    const root = menu.getByTestId(`rail-category-${r}`);
    const branch = menu.getByTestId(`rail-category-${b}`);
    await expect(root).toHaveAttribute("aria-current", "page");
    await expect(branch).toBeVisible();
    const rootIcon = await root.locator(":scope > span:first-child > svg").boundingBox();
    const childIcon = await branch.locator(":scope > span:first-child > svg").boundingBox();
    if (!rootIcon || !childIcon) throw new Error("SC-1 missing category glyphs");
    expect(childIcon.x - rootIcon.x).toBeGreaterThanOrEqual(14);
    await branch.click();
    await expect(page).toHaveURL(new RegExp(`/c/${b}$`));
    await expect(menu.getByTestId("rail-menu-back")).toHaveText(r);
    await menu.getByTestId(`rail-category-${l}`).click();
    await expect(page).toHaveURL(new RegExp(`/c/${l}$`));
    await expect(menu).toBeHidden({ timeout: 2000 });
    // G38 (D255, R1d-c; was the strip's root marked): the strip shows the leaf's level.
    await expect(page.getByTestId(`strip-category-${l}`)).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("strip-back")).toBeVisible();
    // D246 (R1c; replaces "reopens at the main list", G38): the menu reopens at the
    // leaf's level, the leaf marked and in view; back moves up without navigating.
    const reopened = await openRailScope(page);
    await expect(reopened.getByTestId("rail-menu-back")).toHaveText(r);
    const leaf = reopened.getByTestId(`rail-category-${l}`);
    await expect(leaf).toHaveAttribute("aria-current", "page");
    await expect(leaf).toBeInViewport();
    const url = page.url();
    await reopened.getByTestId("rail-menu-back").click();
    await expect(reopened.getByTestId("rail-menu-back")).toHaveText(en["shell.mainMenu"]);
    await reopened.getByTestId("rail-menu-back").click();
    await expect(reopened.getByTestId("rail-menu-back")).toHaveCount(0);
    await expect(reopened.getByTestId(`rail-category-${r}`)).toBeVisible();
    await expect(page).toHaveURL(url);
  });

  test("B21SC-6 SC-6 the phone menu opens at the current page's level; the peek shows the same (D246)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-360");
    const { r, b, l } = await seedBranch();
    scratchBranches.push({ r, b, l });
    await gotoReady(page, `/c/${l}`);
    const menu = await openRailScope(page);
    await expect(menu.getByTestId("rail-menu-back")).toHaveText(r);
    const leaf = menu.getByTestId(`rail-category-${l}`);
    await expect(leaf).toHaveAttribute("aria-current", "page");
    await expect(leaf).toBeInViewport();
    await expect(menu.getByTestId(`rail-category-${b}`)).toBeVisible();
    const url = page.url();
    await menu.getByTestId("rail-menu-back").click();
    await expect(menu.getByTestId("rail-menu-back")).toHaveText(en["shell.mainMenu"]);
    await expect(page).toHaveURL(url);
    // The D243 peek on a reload takes the same opening path, so the same level.
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("rail-menu")).toBeHidden();
    await watchPeek(page);
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("rail-menu").getByTestId("rail-menu-back")).toHaveText(r, {
      timeout: 3000,
    });
  });

  test("B21SC-7 SC-7 on a leaf's page the opened panels mark the leaf and its ancestor (D246)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280");
    const { r, b, l } = await seedBranch();
    scratchBranches.push({ r, b, l });
    await gotoReady(page, `/c/${l}`);
    const rail = await openRailScope(page);
    const opener = rail.getByTestId(`rail-category-${r}`);
    await expect(opener).toHaveAttribute("aria-current", "true");
    await opener.scrollIntoViewIfNeeded();
    await opener.hover();
    const branch = page.getByTestId("submenu-panel").getByTestId(`rail-category-${b}`);
    await expect(branch).toHaveAttribute("aria-current", "true");
    await branch.hover();
    await expect(page.getByTestId(`rail-category-${l}`)).toHaveAttribute("aria-current", "page");
  });

  test("B21SC-2 SC-2 the persistent rail keeps the main rows; sub-items open beside it (DEC-288)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-1280");
    const { r, b, l } = await seedBranch();
    scratchBranches.push({ r, b, l });
    await gotoReady(page, `/c/${r}`);
    const rail = await openRailScope(page);
    await expect(rail.getByTestId("rail-category-skeleton")).toHaveCount(0);
    const root = rail.getByTestId(`rail-category-${r}`);
    await expect(root).toHaveAttribute("aria-current", "page");
    // DEC-288 — no in-place drilling and no ‹ Main Menu row on the persistent rail.
    await expect(rail.getByTestId("rail-menu-back")).toHaveCount(0);
    await expect(rail.getByTestId(`rail-category-${b}`)).toHaveCount(0);
    await root.hover();
    const second = page.locator('[data-testid="submenu-panel"][data-level="2"]');
    await expect(second).toBeVisible();
    await expect(root).toHaveAttribute("aria-expanded", "true");
    const branch = second.getByTestId(`rail-category-${b}`);
    const railBox = await rail.boundingBox();
    const rootBox = await root.boundingBox();
    const branchBox = await branch.boundingBox();
    const secondBox = await second.boundingBox();
    if (!railBox || !rootBox || !branchBox || !secondBox) throw new Error("SC-2 a box is missing");
    expect(
      Math.abs(branchBox.y - rootBox.y),
      "SC-2 the first row is level with its opener",
    ).toBeLessThanOrEqual(1);
    expect(secondBox.x, "SC-2 the panel opens beside the rail").toBeGreaterThanOrEqual(
      railBox.x + railBox.width - 1,
    );
    await branch.hover();
    const third = page.locator('[data-testid="submenu-panel"][data-level="3"]');
    await expect(third).toBeVisible();
    const leaf = third.getByTestId(`rail-category-${l}`);
    const leafBox = await leaf.boundingBox();
    const thirdBox = await third.boundingBox();
    const branchNow = await branch.boundingBox();
    if (!leafBox || !thirdBox || !branchNow) throw new Error("SC-2 a third-level box is missing");
    expect(
      Math.abs(leafBox.y - branchNow.y),
      "SC-2 the third level is level with its opener",
    ).toBeLessThanOrEqual(1);
    expect(thirdBox.x, "SC-2 the third level opens beside the second").toBeGreaterThanOrEqual(
      secondBox.x + secondBox.width - 1,
    );
    await leaf.click();
    await expect(page).toHaveURL(new RegExp(`/c/${l}$`));
    await expect(page.getByTestId("submenu-panel")).toHaveCount(0);
    await expect(root).toHaveAttribute("aria-current", "true");
    await page.getByTestId("rail-collapse-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-rail", "collapsed");
    await root.hover();
    await expect(page.getByTestId("submenu-header")).toHaveText(r);
    await page.mouse.move(900, 700);
    await expect(page.getByTestId("submenu-panel")).toHaveCount(0);
    await page.getByTestId("rail-collapse-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-rail", "expanded");
  });

  test("PK-1 the forced peek opens without focus, folds, and shows again on every load", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-360");
    await watchPeek(page);
    const readRecord = () => readPeek(page);
    await gotoReady(page, "/c/electronics");
    await expect
      .poll(async () => (await readRecord()).shownAt !== null, {
        timeout: 5000,
        message: "INC-741: the peek never showed",
      })
      .toBe(true);
    await expect
      .poll(async () => (await readRecord()).goneAt !== null, {
        timeout: 5000,
        message: "INC-741: the peek did not fold",
      })
      .toBe(true);
    const record = await readRecord();
    expect(record.focusedAtShow, "the peek took focus when it showed").toBe(false);
    expect(record.focusedLater, "the peek took focus after it showed").toBe(false);
    if (record.goneAt === null || record.shownAt === null)
      throw new Error("PK-1 incomplete first peek");
    expect(record.goneAt - record.shownAt).toBeLessThanOrEqual(5000);
    expect(record.shows).toBe(1);
    expect(await page.evaluate(() => sessionStorage.getItem("ethio.peek"))).toBe("force");
    await page.reload();
    await waitForHydration(page);
    await expect.poll(async () => (await readRecord()).shows, { timeout: 5000 }).toBe(1);
    await expect
      .poll(async () => (await readRecord()).goneAt !== null, { timeout: 5000 })
      .toBe(true);
    const reloaded = await readRecord();
    expect(reloaded.focusedAtShow).toBe(false);
    expect(reloaded.focusedLater).toBe(false);
    if (reloaded.goneAt === null || reloaded.shownAt === null)
      throw new Error("PK-1 incomplete reloaded peek");
    expect(reloaded.goneAt - reloaded.shownAt).toBeLessThanOrEqual(5000);
    await page
      .locator('[data-testid="shell-subband"] [data-testid="breadcrumbs"]')
      .getByRole("link", { name: en["nav.home"], exact: true })
      .click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("data-app-ready", "1");
    const readyAt = Date.now();
    await expect
      .poll(
        async () => {
          if ((await readRecord()).shows !== 1) return "shown";
          return Date.now() - readyAt >= 4000 ? "held" : "waiting";
        },
        { timeout: 6000, intervals: [250], message: "the peek repeated on in-app navigation" },
      )
      .toBe("held");
  });

  test("PK-2 a peek whose code arrives late still shows for its three seconds (INC-924)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-360");
    await watchPeek(page);
    // A slow connection: the menu's code arrives after the peek's three seconds would have run out.
    await page.route(/\/overlays-impl-[^/]+\.js$/, async (route) => {
      const response = await route.fetch();
      await new Promise((resolve) => setTimeout(resolve, 3_500));
      await route.fulfill({ response });
    });
    await gotoReady(page, "/c/electronics");
    await expect
      .poll(async () => (await readPeek(page)).shownAt !== null, {
        timeout: 15_000,
        message: "INC-924: the late peek never showed",
      })
      .toBe(true);
    await expect
      .poll(async () => (await readPeek(page)).goneAt !== null, { timeout: 10_000 })
      .toBe(true);
    const record = await readPeek(page);
    if (record.goneAt === null || record.shownAt === null) throw new Error("PK-2 incomplete peek");
    expect(
      record.goneAt - record.shownAt,
      "the peek's three seconds count from when it showed",
    ).toBeGreaterThanOrEqual(2_500);
    expect(record.shows).toBe(1);
  });

  test("PK-3 a menu opened before the sign-in check ends is the person's: the peek never closes it (INC-924)", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-360");
    const user = await leaseUser();
    await watchPeek(page);
    await signInViaSession(page, user.email, user.password);
    // The sign-in code arrives late, so the sign-in check is still running when the person opens
    // the menu (the client's own code carries GoTrueClient, as e2e/supabase-door.spec.ts reads it).
    await page.route("**/*.js", async (route) => {
      const response = await route.fetch();
      if ((await response.text()).includes("GoTrueClient"))
        await new Promise((resolve) => setTimeout(resolve, 4_000));
      await route.fulfill({ response });
    });
    await page.goto("/c/electronics");
    await waitForHydration(page);
    await page.getByRole("button", { name: en["shell.openMenu"] }).click();
    const menu = page.getByTestId("rail-menu");
    await expect(menu).toBeVisible();
    await expect(signedInMarker(page)).toBeVisible({ timeout: 20_000 });
    // The check has ended; the peek's three-second clock would have closed a menu it took over.
    const heldFrom = Date.now();
    await expect
      .poll(
        async () => {
          if (!(await menu.isVisible())) return "closed";
          return Date.now() - heldFrom >= 4_000 ? "held" : "waiting";
        },
        { timeout: 8_000, message: "INC-924: the peek took over the person's menu and closed it" },
      )
      .toBe("held");
  });
});

test("FV-1 one device favourite leads every main list and survives reload", async ({
  page,
}, testInfo) => {
  const mobile = testInfo.project.name === "mobile-360";
  await gotoReady(page, "/c/electronics");
  const toggle = page.getByTestId("category-favourite");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  await expect(toggle).toHaveAccessibleName(en["shell.favouriteAdd"]);
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(toggle).toHaveAccessibleName(en["shell.favouriteRemove"]);
  const checkFavourite = async (slug: string) => {
    const scope = await openRailScope(page);
    await settled(page);
    const back = scope.getByTestId("rail-menu-back");
    // D246 (R1c; G38): the phone menu also opens at the page's level.
    if (await back.count()) await back.click();
    const row = scope.getByTestId("rail-favourite");
    await expect(row).toHaveAttribute("href", `/c/${slug}`);
    await expect(row).toHaveAccessibleName(new RegExp(escapeRe(en["shell.favouriteBadge"])));
    await expect(scope.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(scope.getByTestId("rail-category-electronics")).toBeVisible();
    const mainRows = catalogueRows(scope);
    const mainSlugs: string[] = [];
    for (const mainRow of await mainRows.all()) {
      const id = await mainRow.getAttribute("data-testid");
      if (id) mainSlugs.push(slugOfRow(id));
    }
    const firstMain = mainSlugs[0];
    if (!firstMain) throw new Error("FV-1 no main catalogue category");
    const regular = scope.getByTestId(`rail-category-${firstMain}`);
    const favouriteBox = await row.boundingBox();
    const regularBox = await regular.boundingBox();
    if (!favouriteBox || !regularBox) throw new Error("FV-1 missing main-list bounds");
    expect(favouriteBox.y).toBeLessThan(regularBox.y);
    if (mobile) {
      const strip = page.getByTestId("rail-strip");
      const stripRow = strip.getByTestId("strip-favourite");
      await expect(strip.getByTestId("strip-category-skeleton")).toHaveCount(0);
      await expect(strip.getByTestId("strip-category-electronics")).toBeVisible();
      await expect(stripRow).toHaveAttribute(
        "aria-label",
        new RegExp(escapeRe(en["shell.favouriteBadge"])),
      );
      await expect
        .poll(() => rowPair(row, stripRow, "y"), {
          message: "FV-1 the strip's favourite row level with the menu's",
        })
        .toBe("level");
      await expect
        .poll(() => rowPair(row, stripRow, "height"), {
          message: "FV-1 the strip's favourite row as tall as the menu's",
        })
        .toBe("level");
      for (const mainSlug of mainSlugs) {
        await expect
          .poll(
            () =>
              rowPair(
                scope.getByTestId(`rail-category-${mainSlug}`),
                strip.getByTestId(`strip-category-${mainSlug}`),
                "y",
              ),
            {
              message: `FV-1 ${mainSlug} level in the menu and the strip`,
            },
          )
          .toBe("level");
      }
      await page
        .getByTestId("shell-topbar")
        .getByRole("button", { name: en["shell.closeMenu"] })
        .click();
      await expect(scope).toBeHidden();
    }
  };
  await checkFavourite("electronics");
  await page.reload();
  await waitForHydration(page);
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await checkFavourite("electronics");
  await gotoReady(page, "/c/vehicles");
  await page.getByTestId("category-favourite").click();
  await checkFavourite("vehicles");
  await page.getByTestId("category-favourite").click();
  await expect(page.getByTestId("category-favourite")).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("strip-favourite")).toHaveCount(0);
  const scope = await openRailScope(page);
  const back = scope.getByTestId("rail-menu-back");
  // D246 (R1c; G38): the phone menu also opens at the page's level.
  if (await back.count()) await back.click();
  await expect(scope.getByTestId("rail-favourite")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("ethio.fav"))).toBeNull();
});

/** The data-testids of a scope's links, in document order (no .first()). */
async function linkIds(scope: ReturnType<Page["getByTestId"]>): Promise<string[]> {
  return scope
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => link.getAttribute("data-testid") ?? ""));
}

/**
 * HM-1, HM-2 (D259, Foundations turn R1d-c; G38 — replaces HR-1 "Home is not a menu row",
 * which D259 reverses): the category list's main level starts with "Home" (the breadcrumb's
 * key, nav.home), linking to "/" and marked current there only. HM-3/HM-4 (D255): the phone
 * strip follows the menu's level, with a back item at a sub-level.
 */
test("HM-1 Home is the main level's first row, marked current on / only", async ({
  page,
}, testInfo) => {
  const mobile = testInfo.project.name === "mobile-360";
  await gotoReady(page, "/");
  await expect(page.getByTestId("breadcrumb-home")).toBeVisible();
  if (mobile) {
    const strip = page.getByTestId("strip-scroll");
    await expect(strip.getByTestId("strip-category-skeleton")).toHaveCount(0);
    const painted = await strip
      .locator("li > span")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-testid") ?? ""));
    expect(painted[0], "HM-1 the strip's first row is Home").toBe("strip-home");
    const scope = await openRailScope(page);
    await expect(scope.getByTestId("rail-category-skeleton")).toHaveCount(0);
    const ids = await linkIds(scope);
    expect(ids[0], "HM-1 the menu's first row is Home").toBe("rail-home");
    const home = scope.getByTestId("rail-home");
    await expect(home).toHaveText(en["nav.home"]);
    await expect(home).toHaveAttribute("aria-current", "page");
    await expect(home.locator("svg")).toHaveCount(1);
    return;
  }
  const scroll = page.getByTestId("app-rail").getByTestId("rail-scroll");
  await expect(scroll.getByTestId("rail-category-skeleton")).toHaveCount(0);
  const ids = await linkIds(scroll);
  expect(ids[0], "HM-1 the rail's first row is Home").toBe("rail-home");
  const home = scroll.getByTestId("rail-home");
  await expect(home).toHaveAttribute("href", "/");
  await expect(home).toHaveAttribute("aria-current", "page");
  await gotoReady(page, "/c/electronics");
  await expect(scroll.getByTestId("rail-home")).not.toHaveAttribute("aria-current", /.*/);
  await expect(scroll.getByTestId("rail-category-electronics")).toHaveAttribute(
    "aria-current",
    "page",
  );
  // Folded: the icon, its name as the tooltip.
  await page.getByTestId("shell-logo-cell").getByTestId("rail-collapse-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-rail", "collapsed");
  const folded = scroll.getByTestId("rail-home");
  await expect(folded.locator("svg")).toBeVisible();
  await folded.hover();
  await expect(page.getByRole("tooltip")).toHaveText(en["nav.home"]);
});

/**
 * INC-1118: no right-to-left language is in the catalogue, so a test sets the document's direction, which
 * every logical property follows. The language provider owns `dir` and writes it again each time words
 * arrive (src/i18n/provider.tsx), so one write is lost to a late set of words. The direction is held for
 * as long as this document lives. PDIR-2 (src/i18n/page-direction.census.test.ts) refuses any other write.
 */
async function holdRightToLeft(page: Page) {
  await page.evaluate(() => {
    const root = document.documentElement;
    const hold = () => {
      if (root.dir !== "rtl") root.dir = "rtl";
    };
    new MutationObserver(hold).observe(root, { attributes: true, attributeFilter: ["dir"] });
    hold();
  });
}

test("HM-2 from a sub-category page, ‹ Main Menu then Home lands on / with the menu closed and the strip at the main level", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-360", "the phone menu and strip are below 768 px");
  for (const dir of ["ltr", "rtl"] as const) {
    await gotoReady(page, "/c/phones-tablets");
    if (dir === "rtl") await holdRightToLeft(page);
    const menu = await openRailScope(page);
    const back = menu.getByTestId("rail-menu-back");
    await expect(back).toHaveText(en["shell.mainMenu"]);
    const url = page.url();
    await back.click();
    await expect(page).toHaveURL(url);
    await expect(menu.getByTestId("rail-menu-back")).toHaveCount(0);
    const home = menu.getByTestId("rail-home");
    await expect(home).toBeVisible();
    const { menu: menuBox } = await layoutBoxes({ home, menu });
    if (dir === "rtl") expect(menuBox.x + menuBox.width).toBeGreaterThan(300);
    else expect(menuBox.x).toBeLessThanOrEqual(1);
    await home.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId("rail-menu")).toBeHidden();
    await expect(page.getByTestId("strip-back")).toHaveCount(0);
    await expect(page.getByTestId("strip-home")).toHaveAttribute("aria-current", "page");
  }
});

test("HM-3 the strip mirrors the menu's level; its back item returns it one level up", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-360", "the phone strip is below 768 px");
  for (const dir of ["ltr", "rtl"] as const) {
    await gotoReady(page, "/c/phones-tablets");
    if (dir === "rtl") await holdRightToLeft(page);
    const strip = page.getByTestId("rail-strip");
    const back = page.getByTestId("strip-back");
    // The leaf's level: Electronics' sub-items, the leaf marked, the back item on top.
    await expect(back).toBeVisible();
    await expect(back).toHaveAccessibleName(en["shell.mainMenu"]);
    await expect(page.getByTestId("strip-category-phones-tablets")).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByTestId("strip-home")).toHaveCount(0);
    const { back: backBox, strip: stripBox } = await layoutBoxes({ back, strip });
    expect(backBox.y - stripBox.y).toBeLessThanOrEqual(1);
    if (dir === "rtl") expect(stripBox.x).toBeGreaterThan(300);
    else expect(stripBox.x).toBeLessThanOrEqual(1);
    // The menu shows the same level.
    let menu = await openRailScope(page);
    await expect(menu.getByTestId("rail-menu-back")).toHaveText(en["shell.mainMenu"]);
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    // The back item: one level up, no navigation, the menu stays closed.
    const url = page.url();
    await back.click();
    await expect(page).toHaveURL(url);
    await expect(page.getByTestId("rail-menu")).toBeHidden();
    await expect(back).toHaveCount(0);
    await expect(page.getByTestId("strip-home")).toBeVisible();
    await expect(page.getByTestId("strip-category-electronics")).toHaveAttribute(
      "aria-current",
      "true",
    );
    menu = await openRailScope(page);
    await expect(menu.getByTestId("rail-menu-back")).toHaveCount(0);
    await expect(menu.getByTestId("rail-home")).toBeVisible();
    await page.keyboard.press("Escape");
  }
});

test("FV-3 one favourite: the last one chosen wins", async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === "mobile-360";
  const star = page.getByTestId("category-favourite");
  await gotoReady(page, "/c/electronics");
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await gotoReady(page, "/c/phones-tablets");
  await star.click();
  await expect(star).toHaveAttribute("aria-pressed", "true");
  await gotoReady(page, "/c/electronics");
  await expect(star).toHaveAttribute("aria-pressed", "false");
  await gotoReady(page, "/");
  if (mobile) {
    await expect(page.getByTestId("rail-strip").getByTestId("strip-favourite")).toHaveCount(1);
    const scope = await openRailScope(page);
    await expect(scope.getByTestId("rail-favourite")).toHaveAttribute("href", "/c/phones-tablets");
    const ids = await linkIds(scope);
    // G38 (D259, R1d-c; was the first row): the favourite sits right under Home.
    expect(ids.slice(0, 2), "FV-3 the favourite is not the row under Home").toEqual([
      "rail-home",
      "rail-favourite",
    ]);
  } else {
    const scroll = page.getByTestId("app-rail").getByTestId("rail-scroll");
    const favourite = scroll.getByTestId("rail-favourite");
    await expect(favourite).toHaveAttribute("href", "/c/phones-tablets");
    const ids = await linkIds(scroll);
    // G38 (D259, R1d-c; was the first row): the favourite sits right under Home.
    expect(ids.slice(0, 2), "FV-3 the favourite is not the row under Home").toEqual([
      "rail-home",
      "rail-favourite",
    ]);
    const line = favourite.locator("xpath=ancestor::li[1]/following-sibling::li[1]");
    await expect(line).toHaveAttribute("aria-hidden", "true");
  }
  expect(await page.evaluate(() => localStorage.getItem("ethio.fav"))).toBe("phones-tablets");
});

test("FV-2 the ☆ explains itself: fine print without a mouse, a tooltip with one", async ({
  page,
}, testInfo) => {
  const mobile = testInfo.project.name === "mobile-360";
  await gotoReady(page, "/c/electronics");
  const name = ((await page.getByTestId("breadcrumb-category").textContent()) ?? "").trim();
  expect(name, "FV-2 the breadcrumb names no category").not.toBe("");
  const hintText = en["shell.favouriteHint"].replace("{category}", name);
  const isText = en["shell.favouriteIs"].replace("{category}", name);
  const star = page.getByTestId("category-favourite");
  const hint = page.getByTestId("category-favourite-hint");
  if (mobile) {
    await expect(hint).toBeVisible();
    await expect(hint).toHaveText(hintText);
    const starBox = await star.boundingBox();
    const hintBox = await hint.boundingBox();
    if (!starBox || !hintBox) throw new Error("FV-2 the ☆ or its hint has no box");
    expect(hintBox.x).toBeGreaterThanOrEqual(starBox.x + starBox.width - 1);
    expect(
      Math.abs(hintBox.y + hintBox.height / 2 - (starBox.y + starBox.height / 2)),
    ).toBeLessThanOrEqual(2);
    await expect(star).toHaveAccessibleDescription(hintText);
    await expectNoHorizontalOverflow(page);
    await star.click();
    await expect(hint).toHaveText(isText);
    return;
  }
  await expect(hint).toBeHidden();
  const tip = page.getByTestId("category-favourite-tip");
  await star.hover();
  await expect(tip).toBeVisible();
  await expect(tip).toContainText(hintText);
  await star.click();
  await page.mouse.move(0, 0);
  await expect(tip).toBeHidden();
  await star.hover();
  await expect(tip).toBeVisible();
  await expect(tip).toContainText(isText);
});

test("BK-1 ‹ Main Menu starts where the rows start, both words capitalised", async ({
  page,
}, testInfo) => {
  expect(en["shell.mainMenu"]).toBe("Main Menu");
  const mobile = testInfo.project.name === "mobile-360";
  // DEC-288 — from 768 px sub-items open in the side panel, so the row lives on phones alone
  // (its absence on the rail is SC-2's).
  test.skip(!mobile, "DEC-288: no ‹ Main Menu row from 768 px");
  let scope: Awaited<ReturnType<typeof openRailScope>>;
  if (mobile) {
    await gotoReady(page, "/");
    await expect(page.getByTestId("rail-strip").getByTestId("strip-category-skeleton")).toHaveCount(
      0,
    );
    await expect(
      page.getByTestId("rail-strip").getByTestId("strip-category-electronics"),
    ).toBeVisible();
    await page.getByTestId("strip-category-electronics").click();
    // INC-739 — the strip tap opens the menu (D205): read it directly, settled.
    scope = page.getByTestId("rail-menu");
    await expect(scope).toBeVisible();
    await settled(page);
    // eslint-disable-next-line no-restricted-syntax -- C2f.3: the menu has one responsive instance and this selects its first real control
    await expect(scope.getByTestId("rail-scroll").locator("a, button").first()).toBeVisible({
      timeout: 10000,
    });
    await expect(scope.getByTestId("rail-category-skeleton")).toHaveCount(0);
    await expect(scope.getByTestId("rail-category-electronics")).toBeVisible();
    await scope.getByTestId("rail-category-electronics").click();
    await expect(page).toHaveURL(/\/c\/electronics$/);
    await expect(scope).toBeVisible();
  } else {
    await gotoReady(page, "/c/electronics");
    scope = await openRailScope(page);
  }
  await expect(scope.getByTestId("rail-category-skeleton")).toHaveCount(0);
  await expect(scope.getByTestId("rail-category-electronics")).toBeVisible();
  const back = scope.getByTestId("rail-menu-back");
  await expect(back).toHaveText(en["shell.mainMenu"]);
  const row = scope.getByTestId("rail-category-electronics");
  const words = await back.locator("[data-cut-text]").boundingBox();
  const name = await row.locator("[data-cut-text]").boundingBox();
  const arrow = await back.locator("svg").nth(0).boundingBox();
  const icon = await row.locator("svg").nth(0).boundingBox();
  if (!words || !name || !arrow || !icon) throw new Error("BK-1 a back-row or row part has no box");
  expect(
    Math.abs(words.x - name.x),
    "BK-1 the words do not start on the names",
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(arrow.x + arrow.width / 2 - (icon.x + icon.width / 2)),
    "BK-1 the arrow is not on the icons' centre",
  ).toBeLessThanOrEqual(1);
});

test("SB-1 the search field takes three quarters of the band's free space, up to 42rem", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop-1280", "the field shows from 768 px");
  const widths: number[] = [];
  for (const width of [768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await gotoReady(page, "/");
    const search = await page.getByTestId("search-inline").boundingBox();
    const spacers = await page
      .getByTestId("search-spacer")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    const controls = await page.getByTestId("topbar-controls").boundingBox();
    if (!search || !controls) throw new Error(`SB-1 no search or controls box at ${width}`);
    expect(spacers, `SB-1 two spacers at ${width}`).toHaveLength(2);
    const [s1, s2] = spacers as [number, number];
    const w = search.width;
    expect(Math.abs(s1 - s2), `SB-1 the field is off-centre at ${width}`).toBeLessThanOrEqual(1);
    if (w < 671) {
      expect(Math.abs(w - 6 * s1), `SB-1 not 6 : 1 : 1 at ${width}`).toBeLessThanOrEqual(2);
    } else {
      expect(Math.abs(w - 672), `SB-1 not capped at 42rem at ${width}`).toBeLessThanOrEqual(1);
    }
    expect(search.x + search.width).toBeLessThanOrEqual(controls.x);
    await expectNoHorizontalOverflow(page);
    widths.push(w);
  }
  for (let i = 1; i < widths.length; i += 1) {
    expect(widths[i]!, "SB-1 the field shrank as the screen grew").toBeGreaterThanOrEqual(
      widths[i - 1]! - 0.5,
    );
  }
  expect(widths[1]!).toBeGreaterThan(widths[0]! + 50);
});

/** Bundle 21 turn 10 (INC-743) — the page-wide guard: any overflow at all leaves the page the screen's width. */
test.describe("SHELL — the phone page never widens (bundle 21 turn 10)", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  });

  test("FF-1 every text field is at least 16 px on a phone", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-360");
    const sweep = async (path: string) => {
      const fields = page.locator(
        'input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="color"], [type="hidden"], [type="button"], [type="submit"], [type="reset"], [type="image"]), textarea, select',
      );
      let visible = 0;
      for (const field of await fields.all()) {
        if (!(await field.isVisible())) continue;
        visible += 1;
        const measured = await field.evaluate((el) => ({
          name: el.getAttribute("data-testid") ?? el.getAttribute("name") ?? el.tagName,
          size: parseFloat(getComputedStyle(el).fontSize),
        }));
        expect(
          measured.size,
          `${path}: ${measured.name}: ${measured.size}px`,
        ).toBeGreaterThanOrEqual(16);
      }
      expect(visible, `${path} (${page.url()}): no visible fields reached`).toBeGreaterThan(0);
    };
    await gotoReady(page, "/");
    await page.getByTestId("search-toggle").click();
    await expect(page.getByTestId("search-input")).toBeVisible();
    await sweep("/");
    await gotoReady(page, "/auth");
    await expect(page.locator("#auth-email")).toBeVisible();
    await sweep("/auth");
    const user = await leaseUser();
    await signInViaSession(page, user.email, user.password);
    await gotoReady(page, "/post");
    await expect(page.getByTestId("post-category-search")).toBeVisible();
    await sweep("/post");
    await gotoReady(page, "/settings");
    await expect(page.locator("#current-password")).toBeVisible();
    await sweep("/settings");
  });

  test("OVW-2 a 2000-px child never widens the page, and the sub-band still sticks", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "desktop-1280", "phone emulation, run once");
    await page.goto("/");
    await expect(page.locator("main#main")).toBeVisible();
    await expect(page.getByTestId("bottom-bar")).toBeVisible();
    try {
      await page.evaluate(() => {
        const wide = document.createElement("div");
        wide.id = "ov2-wide";
        wide.style.width = "2000px";
        wide.style.height = "10px";
        document.querySelector("main#main")?.appendChild(wide);
      });
      const before = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        bottomBar:
          document.querySelector('[data-testid="bottom-bar"]')?.getBoundingClientRect().width ?? -1,
      }));
      expect(before.innerWidth, JSON.stringify(before)).toBe(390);
      expect(before.scrollWidth, JSON.stringify(before)).toBeLessThanOrEqual(390);
      expect(Math.abs(before.bottomBar - 390), JSON.stringify(before)).toBeLessThanOrEqual(1);
      await page.evaluate(() => window.scrollTo(0, 600));
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.querySelector('[data-testid="shell-subband"]')?.getBoundingClientRect()
                .top ?? -1,
          ),
        )
        .toBeGreaterThanOrEqual(51);
      const top = await page.evaluate(
        () =>
          document.querySelector('[data-testid="shell-subband"]')?.getBoundingClientRect().top ??
          -1,
      );
      expect(Math.abs(top - 52), `sub-band top ${top}`).toBeLessThanOrEqual(1);
    } finally {
      await page.evaluate(() => document.getElementById("ov2-wide")?.remove());
    }
  });
});

test.describe("the reads every page makes start with the page (D234 S4)", () => {
  test("FRL-6 the head preloads the first reads, and the markets are asked once", async ({
    page,
  }) => {
    const markets: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).pathname === "/api/locations") markets.push(request.url());
    });
    await gotoReady(page, "/");
    const preloads = await page
      .locator('link[rel="preload"][as="fetch"]')
      .evaluateAll((nodes) =>
        nodes.map((node) => `${node.getAttribute("href")} ${node.getAttribute("crossorigin")}`),
      );
    expect(preloads).toEqual(
      expect.arrayContaining([
        "/api/categories/tree anonymous",
        "/api/locations anonymous",
        "/api/i18n/en anonymous",
      ]),
    );
    // No saved market on a fresh browser: no market's tree is named.
    expect(preloads.filter((entry) => entry.startsWith("/api/locations/"))).toEqual([]);
    // The feed waits for the markets, so once it is ready the shell has read them:
    // one request in all — the preload is the read.
    await expect(page.locator('[data-testid="feed-container"][data-ready="1"]')).toBeAttached({
      timeout: 20000,
    });
    expect(markets).toHaveLength(1);
  });
});
