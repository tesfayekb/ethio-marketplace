import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { auditPage } from "./helpers/a11y";
import { gotoReady, signInViaSession } from "./helpers/ui";
import { leaseUser } from "./helpers/users";
import {
  destroyListingsOf,
  destroyPostableCategory,
  seedPostableCategory,
  stopPageBeforePurge,
} from "./helpers/posting";

/**
 * DEC-084 — THE ACCESSIBILITY PASS (smoke tier, GATING since 2026-09-29).
 *
 * axe-core runs on the marketplace home, /auth, and wizard steps 1, 3 and 5 for
 * a scratch seller, at both projects. The test FAILS on any serious or critical
 * violation (the pre-committed rule was met: seven clean CI runs). It first
 * writes the serious/critical counts to its annotations and to the console as
 * `[a11y] <page> <project> serious=<n> critical=<n>`, which the reporter reads
 * into its "Accessibility" line. The public listing page and the seller
 * storefront join the roster in the turn that builds each of them.
 *
 * The audit itself is e2e/helpers/a11y.ts's (cursor bundle C12): the failure crawl runs the same
 * one on every page it opens. axe is imported THERE only — the test runner, never the app bundle.
 */

async function audit(page: Page, name: string): Promise<void> {
  const { line, rules, serious, critical } = await auditPage(page, name, test.info().project.name);
  test.info().annotations.push({ type: "a11y", description: `${line}${rules ? ` ${rules}` : ""}` });
  // DEC-084 gating (2026-09-29): the counts are printed first, then judged.
  expect(serious + critical, `${line}${rules ? ` ${rules}` : ""}`).toBe(0);
}

test.describe("A11Y SMOKE (DEC-084, gating)", () => {
  const sellers: string[] = [];
  const categories: string[] = [];

  test.afterEach(async ({ page }) => {
    // INC-323 — stop the page first, and wait out a save in flight, so none lands after the purge.
    await stopPageBeforePurge(page);
    // J3 — cleanup survives a body timeout; each destroy throws on failure.
    for (const id of sellers.splice(0)) await destroyListingsOf(id);
    for (const slug of categories.splice(0)) await destroyPostableCategory(slug);
  });

  test("A11Y-1 marketplace home and sign-in @a11y", async ({ page }) => {
    await gotoReady(page, "/");
    await audit(page, "home");
    await gotoReady(page, "/auth");
    await audit(page, "auth");
  });

  test("A11Y-2 wizard steps 1, 3 and 5 for a scratch seller @a11y", async ({ page }) => {
    // DEC-068 — the residency fact arrives as the edge sends it (see PW asEdge).
    for (const path of ["**/api/listings/**", "**/api/geo"]) {
      await page.route(path, async (route) => {
        await route.fallback({ headers: { ...route.request().headers(), "cf-ipcountry": "ET" } });
      });
    }
    const user = await leaseUser();
    sellers.push(user.id);
    await signInViaSession(page, user.email, user.password);
    const leaf = await seedPostableCategory();
    categories.push(leaf.slug);

    await gotoReady(page, "/post");
    await expect(page.getByTestId("post-step-1")).toBeVisible();
    await audit(page, "wizard-1");

    await page.getByTestId("post-category-search").fill(leaf.slug);
    const hit = page.locator(`[data-testid="post-category-hit"][data-category="${leaf.id}"]`);
    await expect(hit).toBeVisible();
    await hit.click();
    await expect(page.getByTestId("post-step-3")).toBeVisible({ timeout: 20_000 });
    await audit(page, "wizard-3");

    // D39 order: 3 → 2 (photos) → 4 (details) → 5 (price).
    await page.getByTestId("post-next").click();
    await expect(page.getByTestId("post-step-2")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("post-next").click();
    await expect(page.getByTestId("post-step-4")).toBeVisible({ timeout: 20_000 });
    await audit(page, "wizard-5");
  });
});
