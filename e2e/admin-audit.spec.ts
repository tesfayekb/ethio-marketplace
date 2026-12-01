import { type Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { signInStaff } from "./helpers/staff-factor";
import { pageDoor } from "./helpers/door-callers";

import { en } from "../src/i18n/locales/en";

import {
  signInJobSuperAdmin,
  expectNoHorizontalOverflow,
  gotoReady,
  isMobile,
  stepUpIfPrompted,
  switchUser,
  waitForHydration,
} from "./helpers/ui";
import { adminClient, leaseUser, grantRole } from "./helpers/users";
import { isCardTwin } from "./helpers/layout";
import { seedListingRow } from "./helpers/listing-seed";
import { destroyLocation, seedScratchChain } from "./helpers/locations";
import {
  destroyCategoryBranch,
  destroyListingsOf,
  leaseSeller,
  rand,
  RUN,
  seedCategoryBranch,
} from "./helpers/posting";

/**
 * Phase U3 — Audit & Security (AS-*) and impersonation v1 (IMP-*).
 *
 * Law F3 restated: the browser cases prove what RENDERS; the refusal cases
 * (IMP-3, IMP-5) prove the SERVER is the authority — they call the RPC directly from
 * the signed-in browser client, bypassing every piece of UI.
 */

/**
 * INC-084c sixth — per-viewport scoping lives in one helper, never inline
 * (roleRow/userRow law). The audit list has a card twin at 360 and a table twin
 * at md+; tests must query inside the VISIBLE surface, because both twins are
 * in the DOM and share row testids.
 */
/** The audit table keeps DataTable's default cardUntil (`tbl-md`, 928 px with the menu open). */
const TWIN_BOUNDARY = 928;

function auditSurface(page: Page) {
  return isCardTwin(page, TWIN_BOUNDARY)
    ? page.getByTestId("data-table-cards")
    : page.getByRole("table");
}

test.describe("U3 audit & security", () => {
  test("AS-1 gating: a plain user is refused, a moderator reads the log", async ({ page }) => {
    const plain = await leaseUser();
    await switchUser(page, plain.email, plain.password);
    await page.goto("/admin/audit");
    await waitForHydration(page);
    await expect(page.getByTestId("admin-audit")).toHaveCount(0);

    const moderator = await leaseUser();
    await grantRole(moderator.id, "moderator");
    await signInStaff(page, moderator);
    await gotoReady(page, "/admin/audit");
    await expect(page.getByTestId("admin-audit")).toBeVisible();
    await expect(page.getByTestId("audit-stats")).toBeVisible();
    await expect(page.getByTestId("audit-chart")).toBeVisible();
    // G3b (INC-547) — the chart is drawn once its data arrives (the frame
    // mounts loading; the plot was never measured and stayed blank).
    await expect(page.getByTestId("audit-chart-svg")).toBeVisible({ timeout: 20000 });
    await expectNoHorizontalOverflow(page);
  });

  test("AS-2 filters: an action filter narrows the list", async ({ page }) => {
    const { user } = await signInJobSuperAdmin(page);
    // The MFA enrolment above wrote nothing to the audit log; a role grant does.
    await grantRole(user.id, "moderator");
    await gotoReady(page, "/admin/audit");
    await expect(page.getByTestId("admin-audit")).toBeVisible();

    // INC-092: the detail region must render ADJACENT to the row it describes,
    // never at page bottom. The assertion is a DOM RELATIONSHIP (sibling row at
    // md+, same card at 360), not a position on the page.
    // INC-084c sixth — per-viewport scoping lives in one helper, never inline
    // (roleRow/userRow law). The VISIBLE container is the card list at 360 and
    // the table at md+; both twins share the same row testids.
    const surface = auditSurface(page);
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    const trigger = surface.locator('[data-testid^="audit-expand-"]').first();
    await expect(trigger).toBeVisible();
    const rowId = ((await trigger.getAttribute("data-testid")) ?? "").replace("audit-expand-", "");
    await trigger.click();
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    const detail = surface.locator(`[data-testid="audit-row-${rowId}-expanded"]`).first();
    await expect(detail).toBeVisible();
    const adjacent = await detail.evaluate((element, id) => {
      const row = element.closest("tr");
      if (row) {
        const previous = row.previousElementSibling as HTMLElement | null;
        return previous?.dataset["testid"] === `audit-row-${id}`;
      }
      const card = element.closest("li");
      return Boolean(card?.querySelector(`[data-testid="audit-row-${id}-card"]`));
    }, rowId);
    expect(adjacent).toBe(true);

    await page.getByTestId("audit-search").fill("no-such-actor-value");
    await expect(page.getByTestId("data-table-empty")).toBeVisible({ timeout: 20000 });
    await expect(page.getByText(en["admin.audit.empty"])).toBeVisible();
  });

  /**
   * Bundle 11 G2b (D118, D128, D132) — the log on the agreed blocks: the
   * page's heading in the header; the toolbar's order (search, Filters,
   * Columns); the action and the entity type as pills and the two dates inside
   * Filters, a chosen date as a chip; the action locked in Columns; the
   * footer's page size kept across a reload.
   */
  test("AS-3 the log on the agreed blocks: heading, toolbar, Filters with pills and dates, Columns, page size", async ({
    page,
  }) => {
    const moderator = await leaseUser();
    await grantRole(moderator.id, "moderator");
    await signInStaff(page, moderator);
    await gotoReady(page, "/admin/audit");
    await expect(page.getByTestId("audit-search")).toBeVisible({ timeout: 20000 });

    const header = page.getByTestId("audit-header");
    await expect(header.getByRole("heading", { level: 1 })).toHaveText(en["admin.audit.title"]);
    const toolbarOrder = await page.getByTestId("audit-toolbar").evaluate((node) =>
      Array.from(node.querySelectorAll("[data-testid]"))
        .map((child) => child.getAttribute("data-testid"))
        .filter((id) => ["audit-search", "audit-filters", "audit-columns"].includes(id ?? "")),
    );
    expect(toolbarOrder, "AS-3 the toolbar's order").toEqual([
      "audit-search",
      "audit-filters",
      "audit-columns",
    ]);

    await page.getByTestId("audit-filters").click();
    const panel = page.getByTestId("audit-filters-panel");
    // Lovable bundle 3 (DEC-419) — a filter is one row with a select: its choices are in the
    // list the row opens, and the first Escape closes that list, never the panel.
    for (const filter of ["audit-filter-action", "audit-filter-entity"]) {
      await panel.getByTestId(filter).click();
      await expect(panel.getByTestId(`${filter}-all`)).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Escape");
      await expect(panel.getByTestId(`${filter}-list`)).toHaveCount(0);
    }
    await expect(panel).toBeVisible();
    // G3b (INC-548) — today in the browser's own calendar; no date after it,
    // and To is never before From.
    const today = await page.evaluate(() => {
      const now = new Date();
      const pad = (value: number) => String(value).padStart(2, "0");
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    });
    const shift = (day: string, by: number) => {
      const date = new Date(`${day}T12:00:00Z`);
      date.setUTCDate(date.getUTCDate() + by);
      return date.toISOString().slice(0, 10);
    };
    // L1b (INC-549) — the app's own calendar: a day it refuses is greyed and
    // cannot be chosen, and its month stops at the bounds, on every device.
    const sameMonth = (a: string, b: string) => a.slice(0, 7) === b.slice(0, 7);
    await panel.getByTestId("audit-filter-from").click();
    const fromCalendar = panel.getByTestId("audit-filter-from-calendar");
    await expect(fromCalendar.getByRole("button", { name: en["prim.date.next"] })).toBeDisabled();
    if (sameMonth(today, shift(today, 1))) {
      await expect(panel.getByTestId(`audit-filter-from-day-${shift(today, 1)}`)).toBeDisabled();
    }
    await panel.getByTestId(`audit-filter-from-day-${today}`).click();
    await expect(fromCalendar).toHaveCount(0);
    await panel.getByTestId("audit-filter-to").click();
    const toCalendar = panel.getByTestId("audit-filter-to-calendar");
    await expect(toCalendar.getByRole("button", { name: en["prim.date.previous"] })).toBeDisabled();
    await expect(toCalendar.getByRole("button", { name: en["prim.date.next"] })).toBeDisabled();
    if (sameMonth(today, shift(today, -1))) {
      await expect(panel.getByTestId(`audit-filter-to-day-${shift(today, -1)}`)).toBeDisabled();
    }
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(page.getByTestId("audit-chips-chip-from")).toContainText(today);
    await page.getByTestId("audit-chips-chip-from-remove").click();
    await expect(page.getByTestId("audit-chips-chip-from")).toHaveCount(0);

    await page.getByTestId("audit-columns").click();
    await expect(page.getByTestId("audit-columns-action")).toBeDisabled();
    await page.keyboard.press("Escape");

    await page.getByTestId("audit-pagination-size").selectOption("10");
    await expect(page.getByTestId("audit-pagination-size")).toHaveValue("10");
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("audit-pagination-size")).toHaveValue("10", { timeout: 20000 });
  });

  /** INC-1367: IMP-1's scratch rows are removed in a hook, which a body timeout does not skip (J3). */
  const imp1Sellers: string[] = [];
  const imp1Regions: string[] = [];
  const imp1Branches: string[][] = [];
  test.afterEach(async () => {
    for (const sellerId of imp1Sellers.splice(0)) await destroyListingsOf(sellerId);
    for (const slug of imp1Regions.splice(0)) await destroyLocation(slug);
    for (const branch of imp1Branches.splice(0)) await destroyCategoryBranch(branch);
  });

  test(
    "IMP-1 impersonation: super admin opens a read-only session and ends it",
    { tag: "@private-identity" },
    async ({ page }) => {
      const { secret } = await signInJobSuperAdmin(page);
      // G3b — a seller with one scratch listing, so the view's footer has a row
      // to page (J3: scratch rows only, removed in the afterEach).
      const target = await leaseSeller();
      imp1Sellers.push(target.id);
      const { parent, leaf } = await seedCategoryBranch();
      imp1Branches.push([parent.slug, leaf.slug]);
      const chain = await seedScratchChain("ET");
      imp1Regions.push(chain.region.slug);
      const seeded = await seedListingRow(
        {
          category_id: leaf.id,
          seller_id: target.id,
          location_id: chain.city.id,
          home_country_code: "ET",
          title: `e2e-imp-${RUN}-${rand()}`,
          description: "e2e scratch listing for the impersonation view",
          status: "screening",
        },
        { tag: "imp" },
      );
      const listingId = seeded.id;

      await gotoReady(page, `/admin/users/${target.id}`);
      await expect(page.getByTestId("impersonation-starter")).toBeVisible();
      await page.getByTestId("impersonation-reason").fill("e2e support ticket 1234");
      await page.getByTestId("impersonation-begin").click();
      await stepUpIfPrompted(page, secret);

      await expect(page.getByTestId("impersonation-view")).toBeVisible({ timeout: 20000 });
      await expect(page.getByTestId("impersonation-banner")).toBeVisible();
      await expect(page.getByTestId("impersonation-readonly-note")).toBeVisible();
      // Bundle 11 G2b (D132) — the page's heading in the header; Columns on the listings.
      await expect(
        page.getByTestId("impersonation-header").getByRole("heading", { level: 1 }),
      ).toBeVisible();
      await expect(page.getByTestId("impersonation-listings-columns")).toBeVisible();
      // G3a (INC-546) — the listings' footer pages through the door. G3b: a
      // pooled account is reaped to no listings, so the test seeds one; an
      // empty table shows its empty state and no footer.
      await expect(
        page.getByTestId(`impersonated-listing-${listingId}${isMobile(page) ? "-card" : ""}`),
      ).toBeVisible();
      await expect(page.getByTestId("impersonation-listings-pagination-range")).toHaveText(
        "1–1 of 1",
      );
      await expectNoHorizontalOverflow(page);

      // The banner rides along on an unrelated page (global mount).
      await gotoReady(page, "/admin/audit");
      await expect(page.getByTestId("impersonation-banner")).toBeVisible();

      await page.getByTestId("impersonation-banner-end").click();
      await expect(page.getByTestId("impersonation-banner")).toHaveCount(0, { timeout: 20000 });
    },
  );

  /** IMP-7's scratch rows: removed in a hook, which a body timeout does not skip (J3). */
  const imp7Sellers: string[] = [];
  const imp7Regions: string[] = [];
  const imp7Branches: string[][] = [];
  test.afterEach(async () => {
    for (const sellerId of imp7Sellers.splice(0)) await destroyListingsOf(sellerId);
    for (const slug of imp7Regions.splice(0)) await destroyLocation(slug);
    for (const branch of imp7Branches.splice(0)) await destroyCategoryBranch(branch);
  });

  test(
    "IMP-7 View as seller on a listing's page opens the seller's read-only view; on another page the bar's Open brings it back and End now ends it uf:A6.2 uf:A12.7",
    { tag: "@private-identity" },
    async ({ page }) => {
      const { secret } = await signInJobSuperAdmin(page);
      const target = await leaseSeller();
      imp7Sellers.push(target.id);
      const { parent, leaf } = await seedCategoryBranch();
      imp7Branches.push([parent.slug, leaf.slug]);
      const chain = await seedScratchChain("ET");
      imp7Regions.push(chain.region.slug);
      const seeded = await seedListingRow(
        {
          category_id: leaf.id,
          seller_id: target.id,
          location_id: chain.city.id,
          home_country_code: "ET",
          title: `e2e-imp-${RUN}-${rand()}`,
          description: "e2e scratch listing for View as seller",
          status: "screening",
        },
        { tag: "imp" },
      );

      await gotoReady(page, `/admin/listings/${seeded.id}`);
      await page.getByRole("button", { name: en["admin.listings.action.viewAsSeller"] }).click();
      const dialog = page.getByTestId("listings-view-as-dialog");
      await expect(dialog).toBeVisible();
      await dialog.getByTestId("impersonation-reason").fill("e2e support ticket 5678");
      await dialog.getByTestId("impersonation-begin").click();
      await stepUpIfPrompted(page, secret);
      await expect(page.getByTestId("impersonation-view")).toBeVisible({ timeout: 20000 });
      await page.waitForURL((url) => url.pathname.startsWith("/admin/impersonation/"));
      const view = new URL(page.url()).pathname;

      await gotoReady(page, "/admin/audit");
      const banner = page.getByTestId("impersonation-banner");
      await expect(banner).toBeVisible();
      await banner.getByRole("link", { name: en["impersonation.open"] }).click();
      await page.waitForURL((url) => url.pathname === view);
      await expect(page.getByTestId("impersonation-view")).toBeVisible({ timeout: 20000 });

      await banner.getByRole("button", { name: en["impersonation.endNow"] }).click();
      await expect(banner).toHaveCount(0, { timeout: 20000 });
    },
  );

  test(
    "IMP-2 dual-actor audit: start and end are both recorded",
    { tag: "@private-identity" },
    async ({ page }) => {
      const { user, secret } = await signInJobSuperAdmin(page);
      const target = await leaseUser();

      await gotoReady(page, `/admin/users/${target.id}`);
      await page.getByTestId("impersonation-reason").fill("e2e audit evidence");
      await page.getByTestId("impersonation-begin").click();
      await stepUpIfPrompted(page, secret);
      await expect(page.getByTestId("impersonation-view")).toBeVisible({ timeout: 20000 });
      await page.getByTestId("impersonation-end").click();
      await expect(page.getByTestId("impersonation-banner")).toHaveCount(0, { timeout: 20000 });

      const { data, error } = await adminClient()
        .from("audit_log")
        .select("action, meta")
        .eq("actor_id", user.id)
        .in("action", ["impersonation.start", "impersonation.end"]);
      if (error) throw new Error(`[e2e:u3] audit read failed: ${error.message}`);
      const actions = (data ?? []).map((row) => row.action as string);
      expect(actions).toContain("impersonation.start");
      expect(actions).toContain("impersonation.end");
      const start = (data ?? []).find((row) => row.action === "impersonation.start");
      expect(JSON.stringify(start?.meta ?? {})).toContain(target.id);
    },
  );

  test(
    "IMP-3 server refusals: self and a super-admin target",
    { tag: "@private-identity" },
    async ({ page }) => {
      const { user, secret } = await signInJobSuperAdmin(page);
      await gotoReady(page, "/admin/audit");
      await stepUpIfPrompted(page, secret);

      const self = (
        await pageDoor(page, "begin_impersonation", {
          p_target: user.id,
          p_reason: "e2e self target",
        })
      ).error;
      expect(self).toBe("impersonateSelf");

      const other = await leaseUser();
      await grantRole(other.id, "super_admin");
      const superTarget = (
        await pageDoor(page, "begin_impersonation", {
          p_target: other.id,
          p_reason: "e2e super target",
        })
      ).error;
      expect(superTarget).toBe("impersonateSuperAdmin");
    },
  );

  /**
   * Turn C5 (INC-555, DEC-174) — IMP-3's third refusal, on its own: IMP-3
   * leased three pooled accounts; each test now leases at most two. (IMP-4 is
   * not used: a comment in use-impersonation.ts already names the banner's
   * expiry probe so.)
   */
  test(
    "IMP-5 server refusal: a caller who is not a super admin",
    { tag: "@private-identity" },
    async ({ page }) => {
      const admin = await leaseUser();
      await grantRole(admin.id, "admin");
      await switchUser(page, admin.email, admin.password);
      await waitForHydration(page);
      const victim = await leaseUser();
      const refused = (
        await pageDoor(page, "begin_impersonation", {
          p_target: victim.id,
          p_reason: "e2e non-super caller",
        })
      ).error;
      expect(refused).toBe("permissionDenied");
    },
  );

  /**
   * DEC-372 (INC-1116) — the active-impersonation check is for staff only: a signed-in member's
   * pages, across two route changes, make no call to the active-session door and download none
   * of the banner's module; a staff page makes the call and downloads it. The member's own
   * permission read is awaited first, so the gate has had its input before the absence is read.
   */
  test(
    "IMP-6 the active-session check runs for staff only, never on a member's page",
    { tag: "@private-identity" },
    async ({ page }) => {
      const checks: string[] = [];
      const modules: string[] = [];
      page.on("request", (request) => {
        const url = request.url();
        if (url.includes("/rest/v1/rpc/get_active_impersonation")) checks.push(url);
        if (/impersonation-banner|use-impersonation|impersonation-service/.test(url))
          modules.push(url);
      });
      const permissionsRead = (target: Page) =>
        target.waitForResponse((response) =>
          response.url().includes("/rest/v1/rpc/get_my_permissions"),
        );

      const member = await leaseUser();
      await switchUser(page, member.email, member.password);
      const memberRead = permissionsRead(page);
      await gotoReady(page, "/terms");
      await memberRead;
      await page.getByTestId("footer-privacy").click();
      await expect(page).toHaveURL(/\/privacy$/);
      await page.getByTestId("footer-terms").click();
      await expect(page).toHaveURL(/\/terms$/);
      await expect(page.getByTestId("footer-privacy")).toBeVisible();
      expect(checks, "a member's page called the active-session door").toEqual([]);
      expect(modules, "a member's page downloaded the banner's module").toEqual([]);

      await signInJobSuperAdmin(page);
      await gotoReady(page, "/terms");
      await expect
        .poll(() => checks.length, { message: "a staff page never ran the active-session check" })
        .toBeGreaterThan(0);
      expect(modules.length, "a staff page never downloaded the banner's module").toBeGreaterThan(
        0,
      );
    },
  );
});
