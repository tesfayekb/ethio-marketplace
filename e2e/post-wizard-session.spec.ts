import type { Page } from "@playwright/test";

import { en } from "../src/i18n/locales/en";
import { expect, test } from "./fixtures";
import {
  activeCityOf,
  bearerOf,
  completeDraft,
  destroyListingsOf,
  destroyPostableCategory,
  leaseSeller,
  postRoute,
  rand,
  seedPostableCategory,
  statusOf,
} from "./helpers/posting";
import { readStoredSession } from "./helpers/session";
import {
  authFields,
  fillUntilStable,
  gotoReady,
  signedInMarker,
  signInViaSession,
  signOutViaUi,
  waitForHydration,
} from "./helpers/ui";
import type { TestUser } from "./helpers/users";

/**
 * The posting form and the sign-in (S7.1, S7.16): a signed-out visitor who opens a draft's address is
 * sent to sign in and comes back to it; a sign-in that ends while the form is open — in another tab,
 * or by the session policy — takes the form off the screen (the gated page's guard lands on Home) and
 * keeps the draft, which the person reaches again by its address after signing in.
 * Scratch rows only: a leased seller, a scratch category, the seller's own draft (J1, J3).
 */

const DRAFT = "/api/listings/draft";

test.describe("POSTING WIZARD — the sign-in", () => {
  const sellers: string[] = [];
  const categories: string[] = [];

  test.afterEach(async () => {
    for (const sellerId of sellers.splice(0)) await destroyListingsOf(sellerId);
    for (const slug of categories.splice(0)) await destroyPostableCategory(slug);
  });

  /** A named, ET-confirmed seller signed in on the page, and a step-8 draft of theirs. */
  async function sellerWithDraft(page: Page) {
    const seller = await leaseSeller({ named: true, alias: true });
    sellers.push(seller.id);
    for (const glob of ["**/api/listings/**", "**/api/geo"]) {
      await page.route(glob, async (route) => {
        await route.continue({ headers: { ...route.request().headers(), "cf-ipcountry": "ET" } });
      });
    }
    await signInViaSession(page, seller.email, seller.password);
    const category = await seedPostableCategory();
    categories.push(category.slug);
    const city = await activeCityOf("ET");
    const title = `e2e session ${rand()}`;
    const draft = await postRoute(
      page,
      DRAFT,
      completeDraft({ categoryId: category.id as string, cityId: city.id as string, title }),
      { token: await bearerOf(page), country: "ET" },
    );
    expect(draft.payload["ok"], `draft refused: ${JSON.stringify(draft.payload)}`).toBe(true);
    const listingId = String(draft.payload["listing_id"] ?? "");
    expect(listingId, "no draft id").not.toBe("");
    return { seller, listingId, title };
  }

  async function signInThroughForm(page: Page, person: TestUser) {
    await waitForHydration(page);
    const { email, password, submit } = authFields(page);
    await expect(email).toBeEditable({ timeout: 15_000 });
    await fillUntilStable(email, person.email, "email");
    await fillUntilStable(password, person.password, "password");
    await submit.click();
  }

  test("PW-194 signed out, a draft's address sends the visitor to sign in with the way back, and the sign-in opens that draft uf:S7.1", async ({
    page,
  }) => {
    const { seller, listingId, title } = await sellerWithDraft(page);
    await signOutViaUi(page);

    const draftPath = `/post/${listingId}`;
    await page.goto(draftPath);
    await page.waitForURL((url) => url.pathname === "/auth", { timeout: 15_000 });
    expect(new URL(page.url()).searchParams.get("return")).toBe(draftPath);
    await expect(page.getByTestId("post-step-8")).toHaveCount(0);

    await signInThroughForm(page, seller);
    await page.waitForURL((url) => url.pathname === draftPath, { timeout: 20_000 });
    await expect(page.getByTestId("post-step-8")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("post-step-8")).toContainText(title);
  });

  test("PW-195 a sign-in ended in another tab, or by the idle policy, lands the open form on Home with the notice; the draft is kept and its address brings the person back to it uf:S7.16", async ({
    page,
    context,
  }) => {
    const { seller, listingId, title } = await sellerWithDraft(page);
    const draftPath = `/post/${listingId}`;
    await gotoReady(page, draftPath);
    await expect(page.getByTestId("post-step-8")).toBeVisible({ timeout: 20_000 });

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
    expect(await statusOf(listingId), "the draft was not kept").toBe("draft");

    await page.goto(draftPath);
    await page.waitForURL((url) => url.pathname === "/auth", { timeout: 15_000 });
    expect(new URL(page.url()).searchParams.get("return")).toBe(draftPath);
    await signInThroughForm(page, seller);
    await page.waitForURL((url) => url.pathname === draftPath, { timeout: 20_000 });
    await expect(page.getByTestId("post-step-8")).toContainText(title, { timeout: 20_000 });
    await expect(signedInMarker(page)).toBeVisible();

    // An expiry by the session policy is a hard reset: it lands on Home, wherever the person was.
    await page.addInitScript(
      (policy) => {
        Object.assign(window, { __ethioSessionPolicy: policy });
      },
      { idleMs: 4000, warnMs: 2500, absoluteMs: 600_000 },
    );
    await gotoReady(page, draftPath);
    await expect(page.getByTestId("session-notice")).toContainText(en["session.signedOutIdle"], {
      timeout: 20_000,
    });
    expect(new URL(page.url()).pathname).toBe("/");
    expect(await statusOf(listingId)).toBe("draft");
  });
});
