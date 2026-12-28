import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { en } from "../src/i18n/locales/en";
import { listingPath } from "../src/features/ad-page/address";
import { moneyText } from "../src/lib/format";
import { adPageFixtures } from "./helpers/ad-page";
import { destroyCurrency, seedCurrency } from "./helpers/currencies";
import { pageDoor } from "./helpers/door-callers";
import { failRead } from "./helpers/failing-read";
import { isCardTwin } from "./helpers/layout";
import { updateListingRow } from "./helpers/listing-seed";
import { whilePageLives } from "./helpers/route-guard";
import { reapRoles } from "./helpers/screening-moves";
import { signInStaff } from "./helpers/staff-factor";
import { totpStep } from "./helpers/totp";
import {
  afterTotpStep,
  awaitGuardedOutcome,
  gotoReady,
  signInJobSuperAdmin,
  staleStepUpOnClient,
  stepUpIfPrompted,
} from "./helpers/ui";
import { adminClient, grantScratchRole, leaseUser } from "./helpers/users";

/**
 * Stage 5 (C5T, DEC-948) — THE EXCHANGE RATES AS PEOPLE MEET THEM. APW-1 to APW-3: the approximate
 * price on an ad's page (approx-price.tsx). FXB-1 and FXB-2: the rates table of Admin › Monetisation
 * with its two dialogs (rates-section.tsx). Each test's currency is a scratch one
 * (helpers/currencies.ts) used by an ad of its own; no real currency's rate is read as an
 * expectation or written. Truth is the service client's; afterEach removes every row.
 */

type RatesBody = { day: string | null; rates: Record<string, number> };
const DAY = 86_400_000;
const GUIDE = "admin-monetisation-rates";

test.describe("EXCHANGE RATES", () => {
  const { scratchSeller, seed, publicIdOf, cleanup } = adPageFixtures();
  const currencies: string[] = [];
  const roles: string[] = [];

  test.afterEach(async () => {
    // the ads first: a currency an ad is priced in is still in use
    await cleanup();
    for (const code of currencies.splice(0)) await destroyCurrency(code);
    await reapRoles(roles);
  });

  type Seller = Awaited<ReturnType<typeof scratchSeller>>;

  async function currency(perUsd: number): Promise<string> {
    const code = await seedCurrency(perUsd);
    currencies.push(code);
    return code;
  }

  /** A live ad of the seller's priced in `code`. */
  async function pricedAd(seller: Seller, amount: number, code: string) {
    const ad = await seed(seller);
    await updateListingRow(ad.id, { price_amount: amount, price_currency: code }, { tag: "fxb" });
    return { ...ad, path: listingPath(ad.title, await publicIdOf(ad.id)) };
  }

  /* ------------------------------ the approximate price on an ad's page ------------------------------ */

  /** The viewing market's currency: the country the visitor's chosen place is in. */
  async function marketCurrency(): Promise<string> {
    const { data, error } = await adminClient()
      .from("countries")
      .select("currency_code")
      .eq("code", "ET")
      .single();
    if (error || !data?.currency_code) throw new Error(`[e2e:apw] no currency: ${error?.message}`);
    return data.currency_code;
  }

  async function chooseCity(page: Page, seller: Seller, url: string | undefined) {
    if (url === undefined) throw new Error("[e2e:apw] the project has no baseURL");
    await page.context().addCookies([{ name: "ethio_area", value: `ET:${seller.cityId}`, url }]);
  }

  /**
   * The real answer of /api/rates, with a rate for the market's currency when this database holds
   * none, each request answered once `gate` opens; `day` replaces the answer's day when it is set.
   */
  async function serveRates(page: Page, market: string) {
    const served: { asked: number; body: RatesBody | null; day?: string; gate: Promise<void> } = {
      asked: 0,
      body: null,
      gate: Promise.resolve(),
    };
    await page.route(
      (url) => url.pathname === "/api/rates",
      whilePageLives(async (route) => {
        served.asked += 1;
        const response = await route.fetch();
        const real = (await response.json()) as RatesBody;
        served.body = {
          day: served.day ?? real.day,
          rates: { ...real.rates, [market]: real.rates[market] ?? 100 },
        };
        await served.gate;
        await route.fulfill({ response, json: served.body });
      }),
    );
    return served;
  }

  const button = (page: Page) => page.getByTestId("listing-detail-approx-button");

  test("APW-1 an ad priced in another currency offers its price in the viewing market's: a press reads the rates, says it is busy and draws the amount with the rates' day; a second press takes it away; rates older than their limit draw none and say so; an ad in the market's own currency has no such button uf:S2.33 uf:S2.34 uf:S2.36", async ({
    page,
    baseURL,
  }) => {
    const seller = await scratchSeller({ served: true });
    const market = await marketCurrency();
    const code = await currency(50);
    const ad = await pricedAd(seller, 200, code);
    const own = await pricedAd(seller, 200, market);
    await chooseCity(page, seller, baseURL);
    const served = await serveRates(page, market);
    let open = () => {};
    served.gate = new Promise<void>((resolve) => {
      open = resolve;
    });

    await gotoReady(page, ad.path);
    await expect(button(page)).toBeVisible();
    await expect(page.getByTestId("approx-price-line")).toBeEmpty();
    expect(served.asked, "APW-1: the rates were read before the press").toBe(0);
    await button(page).click();
    await expect(button(page)).toHaveAttribute("aria-busy", "true");
    open();
    const amount = page.getByTestId("approx-price-amount");
    await expect(amount).toBeVisible();
    const rates = served.body?.rates ?? {};
    expect(rates[code], "APW-1: the applied rate in the route's answer").toBe(50);
    const worked = Math.round(((200 * (rates[market] ?? 0)) / 50) * 100) / 100;
    await expect(amount).toContainText(moneyText(worked, market, "en"));
    await expect(page.getByTestId("approx-price-rate")).toBeVisible();
    await expect(button(page)).toHaveAttribute("aria-expanded", "true");
    await button(page).click();
    await expect(amount).toHaveCount(0);
    await expect(button(page)).toHaveAttribute("aria-expanded", "false");

    served.day = new Date(Date.now() - 9 * DAY).toISOString().slice(0, 10);
    await gotoReady(page, ad.path);
    await button(page).click();
    const none = page.getByTestId("approx-price-unavailable");
    await expect(none).toHaveText(en["price.approx.none"]);
    await expect(button(page)).toBeDisabled();
    await expect(button(page)).toHaveAttribute(
      "aria-describedby",
      (await none.getAttribute("id")) ?? "the reason has no id",
    );
    await expect(amount).toHaveCount(0);

    await gotoReady(page, own.path);
    await expect(page.getByTestId("listing-detail-price")).toBeVisible();
    await expect(button(page)).toHaveCount(0);
  });

  test("APW-2 when the rates cannot be read the line says so, and Retry draws the amount uf:S2.35", async ({
    page,
    baseURL,
  }) => {
    const seller = await scratchSeller({ served: true });
    const market = await marketCurrency();
    const ad = await pricedAd(seller, 200, await currency(50));
    await chooseCity(page, seller, baseURL);
    await serveRates(page, market);
    const rates = await failRead(page, "/api/rates");
    await gotoReady(page, ad.path);
    await button(page).click();
    const failed = page.getByTestId("approx-price-failed");
    await expect(failed).toContainText(en["price.approx.failed"]);
    await expect(page.getByTestId("approx-price-amount")).toHaveCount(0);
    rates.on = false;
    await page.getByTestId("approx-price-failed-retry").click();
    await expect(page.getByTestId("approx-price-amount")).toContainText(market);
    await expect(failed).toHaveCount(0);
  });

  test("APW-3 an ad priced in the currency the rates are counted in draws its price in the viewing market's: the route itself answers that currency's rate, which this test never adds uf:S2.33", async ({
    page,
    baseURL,
  }) => {
    const seller = await scratchSeller({ served: true });
    const market = await marketCurrency();
    const table = await adminClient().rpc("fx_table");
    const reference = (table.data as { reference?: string } | null)?.reference;
    if (table.error || reference === undefined)
      throw new Error(`[e2e:apw] no reference currency: ${table.error?.message}`);
    expect(reference, "APW-3: the market's currency is not the reference").not.toBe(market);
    const ad = await pricedAd(seller, 200, reference);
    await chooseCity(page, seller, baseURL);
    const served = await serveRates(page, market);
    // this test stores no rate, and a database that holds none answers no day, which reads as too old
    served.day = new Date().toISOString().slice(0, 10);
    await gotoReady(page, ad.path);
    await button(page).click();
    const amount = page.getByTestId("approx-price-amount");
    await expect(amount).toBeVisible();
    const rates = served.body?.rates ?? {};
    expect(rates[reference], "APW-3: the reference's rate in the route's answer").toBe(1);
    await expect(amount).toContainText(moneyText(200 * (rates[market] ?? 0), market, "en"));
  });

  /* ------------------------------ the staff's table ------------------------------ */

  const block = (page: Page) => page.getByTestId("monetisation-rates");

  async function openConsole(page: Page) {
    await gotoReady(page, "/admin/monetisation");
    await expect(block(page)).toBeVisible({ timeout: 20000 });
  }

  /** The table's twin this width draws (it keeps cards through `lg`). */
  function drawn(page: Page): Locator {
    return isCardTwin(page, 1024)
      ? block(page).getByTestId("data-table-cards")
      : block(page).locator("table");
  }

  /** A cell of the currency's row; with more rows than one page holds, the table shows 100 first (G28). */
  async function showRow(page: Page, code: string): Promise<void> {
    await expect(drawn(page)).toBeVisible({ timeout: 20000 });
    const size = page.getByTestId("monetisation-rates-pagination-size");
    if ((await cell(page, code, "currency").count()) === 0) await size.selectOption("100");
    await expect(cell(page, code, "currency")).toHaveText(code);
  }
  const cell = (page: Page, code: string, part: string) =>
    drawn(page).getByTestId(`fx-rate-${code}-${part}`);
  const rateAction = (page: Page, code: string, name: "edit" | "delete") =>
    drawn(page).getByTestId(`fx-rate-actions-${code}-${name}`);

  /** The row shows no hand rate: the table draws the cell empty, a card leaves it out (INC-1219). */
  async function expectNoHandRate(page: Page, code: string): Promise<void> {
    await expect(cell(page, code, "currency")).toHaveText(code);
    if (isCardTwin(page, 1024)) await expect(cell(page, code, "hand")).toHaveCount(0);
    else await expect(cell(page, code, "hand")).toBeEmpty();
  }

  /** The hand rate as the service client reads it. */
  async function handRate(code: string) {
    const { data, error } = await adminClient()
      .from("fx_hand_rates")
      .select("per_usd, note")
      .eq("currency", code)
      .maybeSingle();
    if (error) throw new Error(`[e2e:fxb] the hand rate of ${code}: ${error.message}`);
    return data;
  }

  /** How many audit rows this test's own currency has of an action. */
  async function audited(code: string, action: string): Promise<number> {
    const { data, error } = await adminClient()
      .from("audit_log")
      .select("id")
      .eq("entity_type", "fx_rate")
      .eq("entity_id", code)
      .eq("action", action)
      .gte("created_at", since);
    if (error) throw new Error(`[e2e:fxb] the audit of ${code}: ${error.message}`);
    return (data ?? []).length;
  }
  // a user-assigned code can have audit rows of an earlier run
  let since = "";
  test.beforeEach(() => {
    since = new Date().toISOString();
  });

  test("FXB-1 a rate is set by hand: a value the door would refuse is refused in the dialog, a good one is written after the second sign-in, once, with its note and its audit row; Cancel keeps it, Remove takes it away; a rate another person has already removed is refused in its own words and the dialog stays; the Guide names both uf:A25.17 uf:A25.18 uf:A25.19 uf:A25.21", async ({
    page,
  }) => {
    const code = await currency(80);
    await pricedAd(await scratchSeller(), 200, code);
    const { secret } = await signInJobSuperAdmin(page);
    const spentStep = totpStep();
    await openConsole(page);
    await showRow(page, code);
    await expect(cell(page, code, "service")).toHaveText("80");
    await expectNoHandRate(page, code);
    await expect(rateAction(page, code, "delete")).toHaveCount(0);

    await page.getByTestId(`${GUIDE}-guide`).click();
    const guide = page.getByTestId(`${GUIDE}-guide-body`);
    await expect(guide).toContainText(en["admin.rates.guide.col.hand"]);
    await page.getByTestId(`${GUIDE}-guide-close`).click();
    await expect(guide).toHaveCount(0);

    await rateAction(page, code, "edit").click();
    const set = page.getByTestId("monetisation-rate-set");
    await expect(set).toBeVisible({ timeout: 20000 });
    await set.getByTestId("monetisation-rate-set-amount").fill("0");
    await set.getByTestId("monetisation-rate-set-save").click();
    await expect(set.getByTestId("monetisation-rate-set-error")).toHaveText(
      en["admin.rates.refusal.badValue"],
    );
    // Cancel leaves with nothing written, and the dialog opens again empty
    await set.getByTestId("monetisation-rate-set-amount").fill("79");
    await set.getByTestId("monetisation-rate-set-cancel").click();
    await expect(set).toHaveCount(0);
    expect(await handRate(code), "FXB-1: Cancel wrote the rate").toBeNull();
    await rateAction(page, code, "edit").click();
    await expect(set.getByTestId("monetisation-rate-set-amount")).toHaveValue("");
    await set.getByTestId("monetisation-rate-set-amount").fill("81.2345");
    await set.getByTestId("monetisation-rate-set-note").fill("e2e hand rate");
    await staleStepUpOnClient(page);
    await set.getByTestId("monetisation-rate-set-save").click();
    await expect(page.getByTestId("step-up-modal")).toBeVisible({ timeout: 20000 });
    expect(await handRate(code), "FXB-1: written before the second sign-in").toBeNull();
    await afterTotpStep(spentStep);
    await stepUpIfPrompted(page, secret, { typed: true });
    await expect(set).toHaveCount(0, { timeout: 20000 });
    await expect(cell(page, code, "hand")).toHaveText("81.2345");
    await expect(cell(page, code, "note")).toHaveText("e2e hand rate");
    expect(await handRate(code)).toMatchObject({ per_usd: 81.2345, note: "e2e hand rate" });
    expect(await audited(code, "fx_rate.hand.set")).toBe(1);

    const remove = page.getByTestId("monetisation-rate-remove");
    await rateAction(page, code, "delete").click();
    await expect(remove).toBeVisible();
    await remove.getByTestId("monetisation-rate-remove-cancel").click();
    await expect(remove).toHaveCount(0);
    expect(await handRate(code), "FXB-1: Cancel removed the rate").not.toBeNull();
    await rateAction(page, code, "delete").click();
    await remove.getByTestId("monetisation-rate-remove-confirm").click();
    await awaitGuardedOutcome(page, secret, {
      poll: async () => (await handRate(code)) === null,
      describe: `the hand rate of ${code} removed`,
    });
    await expect(remove).toHaveCount(0);
    await expectNoHandRate(page, code);
    await expect(rateAction(page, code, "delete")).toHaveCount(0);
    expect(await audited(code, "fx_rate.hand.clear")).toBe(1);

    const again = await adminClient().from("fx_hand_rates").insert({ currency: code, per_usd: 82 });
    expect(again.error, "FXB-1: the second hand rate").toBeNull();
    await openConsole(page);
    await showRow(page, code);
    await rateAction(page, code, "delete").click();
    await expect(remove).toBeVisible();
    const gone = await adminClient().from("fx_hand_rates").delete().eq("currency", code);
    expect(gone.error, "FXB-1: another person's removal").toBeNull();
    await remove.getByTestId("monetisation-rate-remove-confirm").click();
    await awaitGuardedOutcome(page, secret, remove.getByTestId("monetisation-rate-remove-error"));
    await expect(remove.getByTestId("monetisation-rate-remove-error")).toHaveText(
      en["admin.rates.refusal.nothingChanged"],
    );
    await expect(remove).toBeVisible();
    expect(await audited(code, "fx_rate.hand.clear")).toBe(1);
  });

  test("FXB-2 a reviewer's calls of the three doors are refused; staff who may only look see the table with no verb and are refused both writes; a failed read is the section's own, the page's other sections stand, and Retry reads uf:A25.15 uf:A25.20", async ({
    page,
  }) => {
    const code = await currency(80);
    // the ad's seller is the reviewer too: a test leases two pooled accounts at most (J9)
    const reviewer = await scratchSeller();
    await pricedAd(reviewer, 200, code);
    const writes: Array<[string, Record<string, unknown>]> = [
      ["admin_fx_hand_set", { p_currency: code, p_per_usd: 81, p_note: null }],
      ["admin_fx_hand_clear", { p_currency: code }],
    ];
    await grantScratchRole(
      reviewer.id,
      [
        ["admin_panel", "access"],
        ["listings", "view"],
      ],
      roles,
    );
    await signInStaff(page, reviewer);
    await gotoReady(page, "/admin");
    for (const [door, args] of [["admin_fx_rates", {}], ...writes] as typeof writes)
      expect((await pageDoor(page, door, args)).error, `FXB-2 the reviewer: ${door}`).toBe(
        "permissionDenied",
      );

    const viewer = await leaseUser();
    await grantScratchRole(
      viewer.id,
      [
        ["admin_panel", "access"],
        ["packages", "view"],
      ],
      roles,
    );
    await signInStaff(page, viewer);
    const read = await failRead(page, "/rest/v1/rpc/admin_fx_rates");
    await openConsole(page);
    // the page's reader asks again by itself before it says so
    await expect(block(page).getByTestId("data-table-error")).toBeVisible({ timeout: 30000 });
    for (const other of ["markets", "levels", "reach"])
      await expect(page.getByTestId(`monetisation-${other}`), other).toBeVisible();
    await expect(page.getByTestId("monetisation-order").locator("li")).toHaveCount(3);
    read.on = false;
    await block(page).getByTestId("data-table-error-retry").click();
    await showRow(page, code);
    await expect(block(page).getByTestId("data-table-error")).toHaveCount(0);
    await expect(block(page).locator('[data-testid^="fx-rate-actions-"]')).toHaveCount(0);
    for (const [door, args] of writes)
      expect((await pageDoor(page, door, args)).error, `FXB-2 the viewer: ${door}`).toBe(
        "permissionDenied",
      );
    expect(await handRate(code)).toBeNull();
    expect(await audited(code, "fx_rate.hand.set")).toBe(0);
  });
});
