import { expect, test } from "./fixtures";

import {
  ADMIN_GROUPS,
  ADMIN_SECTIONS,
  sectionForPath,
  sectionGroupId,
} from "../src/features/admin/sections";
import { DOOR_PERMISSIONS } from "../src/features/permissions/door-permissions.generated";
import { en } from "../src/i18n/locales/en";
import { BAND_SEGMENT_CURRENT } from "../src/components/shell/band-row";
import { ITEM_ACTIVE } from "../src/components/shell/menu-row";

import { signInStaff } from "./helpers/staff-factor";
import { MOST_PAGES } from "./helpers/parts";
import {
  expectPanelOffered,
  gotoReady,
  openPanel,
  openRailScope,
  signIn,
  waitForHydration,
} from "./helpers/ui";
import { adminClient, grantRole, leaseUser } from "./helpers/users";

/**
 * Phase U0 — admin shell & navigation.
 *
 * Law F3 restated for tests: these assertions cover what the UI RENDERS. The
 * server-side proofs (RLS, has_permission) live in the migration suite; green
 * here is NOT an authorization proof.
 *
 * The staff fixture's role grant is the one in helpers/users.ts (INC-1049).
 */

/**
 * The permission slugs a seeded role actually holds. The expected section set
 * is DERIVED from live seeds rather than hardcoded, so a seed drift fails the
 * assertion loudly instead of silently changing what the test proves.
 */
async function permissionsOfRole(roleName: string): Promise<string[]> {
  const supabase = adminClient();
  const { data, error } = await supabase
    .from("roles")
    .select("name, role_permissions(permissions(action, resources(name)))")
    .eq("name", roleName)
    .single();
  if (error || !data) {
    throw new Error(
      `[e2e:admin-shell] reading ${roleName} permissions: ${error?.message ?? "none"}`,
    );
  }
  type Row = {
    role_permissions: { permissions: { action: string; resources: { name: string } } | null }[];
  };
  return (data as unknown as Row).role_permissions
    .map((rp) => rp.permissions)
    .filter((p): p is { action: string; resources: { name: string } } => p !== null)
    .map((p) => `${p.resources.name}:${p.action}`);
}

/** True on the 360px project; the drawer owns nav there, the rail on md+. */
function isMobile(page: import("@playwright/test").Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 768;
}

/**
 * D240 (R1d-b Part 4, R1d-c) — from 768 px a grouped section's row is in its group's side
 * panel, not in the rail: the group's row is hovered, and the row is read in the panel.
 */
async function railOffers(page: import("@playwright/test").Page, id: string) {
  const rail = page.getByTestId("app-rail");
  const section = ADMIN_SECTIONS.find((s) => s.id === id);
  const groupId = section ? sectionGroupId(section) : null;
  if (!groupId) {
    await expect(rail.getByTestId(`rail-item-ad-${id}`)).toBeVisible({ timeout: 15000 });
    return;
  }
  await expect(rail.getByTestId(`rail-item-ad-${id}`)).toHaveCount(0);
  await rail.getByTestId(`admin-group-${groupId}`).hover();
  const panel = page.getByTestId("submenu-panel");
  await expect(panel.getByTestId(`rail-item-ad-${id}`)).toBeVisible({ timeout: 15000 });
  await page.mouse.move(900, 700);
  await expect(page.getByTestId("submenu-panel")).toHaveCount(0);
}

/**
 * PL1 — a section names the door its page reads first; its permission is that door's, read from
 * the generated map (plain data: the hook module beside it is browser code).
 */
function permissionOfSection(section: { door: keyof typeof DOOR_PERMISSIONS }): string {
  return DOOR_PERMISSIONS[section.door].permission;
}

function expectedSectionIds(permissions: string[]): string[] {
  return ADMIN_SECTIONS.filter((s) => permissions.includes(permissionOfSection(s))).map(
    (s) => s.id,
  );
}

test.describe("Admin shell (U0)", () => {
  test("A-6 admin fixture: gated section nav, section page + breadcrumb, deep link", async ({
    page,
  }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const perms = await permissionsOfRole("admin");
    const expected = expectedSectionIds(perms);
    expect(expected.length, "admin role grants no admin sections").toBeGreaterThan(0);

    await signInStaff(page, staff);
    await waitForHydration(page);
    await page.goto("/admin");
    await waitForHydration(page);

    const cards = page.getByTestId("admin-nav-cards").getByRole("link");
    await expect(cards).toHaveCount(expected.length, { timeout: 15000 });
    // U0d (INC-070): each card is a real link carrying BOTH the section title
    // and its description — the landing theme, not a bare list.
    for (const id of expected) {
      const card = page.getByTestId(`admin-section-link-${id}`);
      const s = ADMIN_SECTIONS.find((x) => x.id === id)!;
      await expect(card).toBeVisible();
      await expect(card).toContainText(en[s.titleKey]);
      await expect(card).toContainText(en[s.bodyKey]);
    }

    // Clicking a permitted section lands on its empty state with breadcrumb.
    const first = expected[0]!;
    const section = ADMIN_SECTIONS.find((s) => s.id === first)!;
    await page.getByTestId(`admin-section-link-${first}`).click();
    await expect(page).toHaveURL(new RegExp(`${section.path}$`));
    await expect(page.getByTestId(`admin-section-${first}`)).toBeVisible();
    // U0c — EXACTLY ONE breadcrumb nav (the shell's) on admin routes, with
    // route-derived functional segments and an emphasized current segment.
    await expect(page.getByTestId("admin-breadcrumb")).toHaveCount(0);
    await expect(page.getByTestId("admin-section-back")).toHaveCount(0);
    const crumb = page.getByTestId("breadcrumbs");
    await expect(crumb).toHaveCount(1);
    await expect(crumb.getByTestId("breadcrumb-home")).toBeVisible();
    await expect(crumb.getByTestId("breadcrumb-admin")).toBeVisible();
    const current = crumb.getByTestId("breadcrumb-admin-section");
    // INC-1502's K2 — the crumb shows the menu's word (navKey) when the section has one.
    await expect(current).toHaveText(en["navKey" in section ? section.navKey : section.titleKey]);
    await expect(current).toHaveAttribute("aria-current", "page");
    // G38 D265: underlined current crumb becomes the shared raised segment.
    for (const part of BAND_SEGMENT_CURRENT.split(" "))
      await expect(current).toHaveClass(new RegExp(`(?:^|\\s)${part}(?:\\s|$)`));

    // The Admin segment is a real link back to the landing.
    await crumb.getByTestId("breadcrumb-admin").click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByTestId("admin-landing")).toBeVisible();
    await page.goto(section.path);
    await waitForHydration(page);
    await expect(page.getByTestId(`admin-section-${first}`)).toBeVisible({ timeout: 15000 });

    // Deep link into another permitted section resolves directly.
    const second = expected[1] ?? expected[0]!;
    await page.goto(ADMIN_SECTIONS.find((s) => s.id === second)!.path);
    await waitForHydration(page);
    await expect(page.getByTestId(`admin-section-${second}`)).toBeVisible({ timeout: 15000 });

    // U0b (INC-069): the SHELL rail/drawer carries the section items, and the
    // page-internal sidebar is gone on every viewport.
    await expect(page.getByTestId("admin-nav-sidebar")).toHaveCount(0);

    if (isMobile(page)) {
      const drawer = await openRailScope(page);
      await expect(drawer).toHaveAttribute("data-panel", "admin");
      for (const id of expected) {
        await expect(drawer.getByTestId(`rail-item-ad-${id}`)).toBeVisible({ timeout: 15000 });
      }
      const target = ADMIN_SECTIONS.find((s) => s.id === (expected[1] ?? expected[0]!))!;
      await drawer.getByTestId(`rail-item-ad-${target.id}`).click();
      await expect(page).toHaveURL(new RegExp(`${target.path}$`));
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.getByTestId(`admin-section-${target.id}`)).toBeVisible();
    } else {
      const rail = page.getByTestId("app-rail");
      // G38 (D240, R1d-c): a grouped section is offered in its group's side panel.
      for (const id of expected) await railOffers(page, id);
      // The current section is the highlighted one (its group's row, when grouped).
      const current = sectionForPath(new URL(page.url()).pathname)!;
      const currentGroup = sectionGroupId(current);
      await expect(
        rail.getByTestId(
          currentGroup ? `admin-group-${currentGroup}` : `rail-item-ad-${current.id}`,
        ),
      ).toHaveClass(new RegExp(ITEM_ACTIVE)); // G38 Sage §2: nav tint → card, nav ink and chosen-row lift.
    }

    // A section the admin role does NOT hold is refused, not blank.
    const forbidden = ADMIN_SECTIONS.find((s) => !expected.includes(s.id));
    if (forbidden) {
      await page.goto(forbidden.path);
      await waitForHydration(page);
      await expect(page).toHaveURL(/\/admin$/);
      await expect(page.getByTestId("admin-access-notice")).toBeVisible({ timeout: 15000 });
    }
  });

  // INC-085(b) — U3 gave moderators a real section — zero-sections was the
  // placeholder-era premise. The census is the truth. Bundle 11 L2 (D134): a
  // moderator holds listings:view, so All listings is the second section.
  // INC-1495: Stage 2's screening permissions were copied from the listing ones
  // (screening:view from listings:view, migration 20261204060000), so a moderator
  // reads the AI and safety overview: Safety is the third section. Admin menu by relation: the
  // moderator holds eleven, in the menu's order: listings, safety, safetyExceptions, safetyLog,
  // safetyReadings (Stage 2 part D: the readings door is screening:view), safetyNotices (the staff
  // notices' door is screening:view), safetyDials, safetyPolicy,
  // safetyLanguages and safetyQuality (lane LQ: the test sets' reader is screening:view), audit.
  test("A-7 moderator fixture: eleven sections [listings, safety, safetyExceptions, safetyLog, safetyReadings, safetyNotices, safetyDials, safetyPolicy, safetyLanguages, safetyQuality, audit], other deep links refused, admin tab still visible", async ({
    page,
  }) => {
    const mod = await leaseUser();
    await grantRole(mod.id, "moderator");
    const perms = await permissionsOfRole("moderator");
    const mine = [
      "listings",
      "safety",
      "safetyExceptions",
      "safetyLog",
      "safetyReadings",
      "safetyNotices",
      "safetyDials",
      "safetyPolicy",
      "safetyLanguages",
      "safetyQuality",
      "audit",
    ];
    expect(expectedSectionIds(perms), "moderator section census drifted").toEqual(mine);

    await signInStaff(page, mod);
    await waitForHydration(page);

    // admin_panel:access holds, so the tab is there.
    await expectPanelOffered(page, "admin");

    await page.goto("/admin");
    await waitForHydration(page);
    await expect(page.getByTestId("admin-panel-root")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("admin-no-sections")).toHaveCount(0);

    // One card per section the moderator holds, and no other.
    const cards = page.getByTestId("admin-nav-cards").getByRole("link");
    await expect(cards).toHaveCount(mine.length, { timeout: 15000 });
    for (const id of mine) {
      const section = ADMIN_SECTIONS.find((s) => s.id === id)!;
      await expect(page.getByTestId(`admin-section-link-${id}`)).toContainText(
        en[section.titleKey],
      );
    }
    await expect(page.getByTestId("admin-nav-sidebar")).toHaveCount(0);

    // The shell rail/drawer carries the same items, and no other.
    const scope = isMobile(page) ? await openRailScope(page) : page.getByTestId("app-rail");
    if (isMobile(page)) await expect(scope).toHaveAttribute("data-panel", "admin");
    for (const id of mine) {
      if (isMobile(page))
        await expect(scope.getByTestId(`rail-item-ad-${id}`)).toBeVisible({ timeout: 15000 });
      else await railOffers(page, id); // G38 (D240, R1d-c): grouped rows are in the panel.
    }
    for (const section of ADMIN_SECTIONS.filter((s) => !mine.includes(s.id))) {
      await expect(scope.getByTestId(`rail-item-ad-${section.id}`)).toHaveCount(0);
    }
    if (isMobile(page)) await page.keyboard.press("Escape");

    // The permitted deep links RENDER.
    const audit = ADMIN_SECTIONS.find((s) => s.id === "audit")!;
    await page.goto(audit.path);
    await waitForHydration(page);
    await expect(page.getByTestId("admin-audit")).toBeVisible({ timeout: 15000 });
    await page.goto("/admin/listings");
    await waitForHydration(page);
    await expect(page.getByTestId("admin-section-listings")).toBeVisible({ timeout: 15000 });

    // Every other section is still refused to /admin with the notice.
    for (const path of ["/admin/users", "/admin/roles", "/admin/screening"]) {
      await page.goto(path);
      await waitForHydration(page);
      await expect(page).toHaveURL(/\/admin$/);
      await expect(page.getByTestId("admin-access-notice")).toBeVisible({ timeout: 15000 });
    }
  });

  test("A-4 admin TAB from marketplace navigates to /admin (INC-071)", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");

    await signInStaff(page, staff);
    await waitForHydration(page);
    await page.goto("/");
    await waitForHydration(page);

    // U0e: activation IS navigation — the stale state-path placeholder that
    // used to render here is deleted.
    await openPanel(page, "admin");
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByTestId("admin-landing")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("admin-nav-cards")).toBeVisible();
    await expect(page.getByText(en["shell.placeholderTitle"], { exact: true })).toHaveCount(0);
    await expect(page.getByText(en["shell.placeholderBody"], { exact: true })).toHaveCount(0);
  });

  test("A-8 regular user: /admin still redirects home", async ({ page }) => {
    const user = await leaseUser();

    await signIn(page, user.email, user.password);
    await waitForHydration(page);

    await page.goto("/admin");
    await waitForHydration(page);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId("admin-panel-root")).toHaveCount(0);

    // Sanity: the logged-out landing is unaffected.
    await gotoReady(page, "/");
    await expect(page.getByTestId("panel-tab-admin")).toHaveCount(0);
  });
  /**
   * C3-UX-2 — THE CATEGORIES MENU GROUP. Categories · Attributes · Images sit
   * under one group item in the shell rail/drawer. The group holds NO
   * permission of its own: each sub-item keeps its own gate (law F3), so a
   * moderator sees neither the group nor any of its members.
   */
  test("A-5 the Categories group carries its sub-items, expands on a sub-route and gates each one", async ({
    page,
  }) => {
    const grouped = ADMIN_SECTIONS.filter((s) => sectionGroupId(s) === "categories");
    expect(grouped.length, "the categories group census drifted").toBeGreaterThan(1);
    // INC-1556 — this test walks the group page by page, twice; a group that outgrows one test's
    // walk is declared one test a part through `parts()` (e2e/helpers/parts.ts) instead.
    expect(
      grouped.length,
      "the categories group outgrew one test's walk: declare it through parts()",
    ).toBeLessThanOrEqual(MOST_PAGES);

    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const perms = await permissionsOfRole("admin");
    const visible = grouped.filter((s) => perms.includes(permissionOfSection(s)));
    expect(visible.length, "admin holds no grouped section").toBeGreaterThan(0);

    await signInStaff(page, staff);
    await waitForHydration(page);
    await page.goto(visible[0]!.path);
    await waitForHydration(page);
    await expect(page.getByTestId(`admin-section-${visible[0]!.id}`)).toBeVisible({
      timeout: 15000,
    });

    const scope = isMobile(page) ? await openRailScope(page) : page.getByTestId("app-rail");
    const group = scope.getByTestId("admin-group-categories");
    await expect(group, "the group item never rendered").toBeVisible({ timeout: 15000 });
    await expect(group).toContainText(en[ADMIN_GROUPS.categories.titleKey]);
    await expect(group).toHaveClass(new RegExp(ITEM_ACTIVE)); // G38 Sage §2: nav tint → card, nav ink and chosen-row lift.
    if (isMobile(page)) {
      // VERDICT (phones keep today's menu, D255) — a visual cluster, NOT an accordion: no
      // aria-expanded; every permitted sub-item is always present beneath the header.
      await expect(group).not.toHaveAttribute("aria-expanded", /.*/);
      await expect(group).not.toHaveAttribute("href");
      for (const section of visible) {
        await expect(scope.getByTestId(`rail-item-ad-${section.id}`)).toBeVisible({
          timeout: 15000,
        });
      }
      await page.keyboard.press("Escape");
    } else {
      // G38 (D240, R1d-c; was the cluster from 768 px too): the group opens a side panel —
      // a closed opener whose click opens its first permitted page, marked on a sub-route.
      await expect(group).toHaveAttribute("aria-expanded", "false");
      const firstPage = visible[0];
      if (!firstPage) throw new Error("A-5: admin holds no grouped section");
      await expect(group).toHaveAttribute("href", firstPage.path);
      await expect(group).toHaveAttribute("aria-current", /^(page|true)$/);
      await group.hover();
      const panel = page.getByTestId("submenu-panel");
      for (const section of visible) {
        await expect(panel.getByTestId(`rail-item-ad-${section.id}`)).toBeVisible({
          timeout: 15000,
        });
      }
      await expect(panel.getByTestId(`rail-item-ad-${firstPage.id}`)).toHaveAttribute(
        "aria-current",
        "page",
      );
      await page.mouse.move(900, 700);
      await expect(page.getByTestId("submenu-panel")).toHaveCount(0);
    }

    // C3-UX-2b PART E — the SHELL LAW holds for every grouped sub-item: its
    // page carries data-testid `admin-section-<id>`; the group carrier is
    // `admin-group-<id>` and is never a section testid.
    for (const section of visible) {
      await page.goto(section.path);
      await waitForHydration(page);
      await expect(page.getByTestId(`admin-section-${section.id}`)).toBeVisible({ timeout: 15000 });
      await expect(page.getByTestId(`admin-section-admin-group-categories`)).toHaveCount(0);
    }
    await page.goto(visible[0]!.path);
    await waitForHydration(page);

    // The breadcrumb reads Group › Section.
    const crumb = page.getByTestId("breadcrumbs");
    await expect(crumb.getByTestId("breadcrumb-admin-group")).toHaveText(
      en[ADMIN_GROUPS.categories.titleKey],
    );
    await expect(crumb.getByTestId("breadcrumb-admin-section")).toHaveText(
      en[visible[0]!.titleKey],
    );
    // INC-557 — Catalog has no page of its own: a plain name, never the current segment.
    await expect(crumb.getByTestId("breadcrumb-admin-group")).not.toHaveAttribute("aria-current");
    await expect(crumb.getByTestId("breadcrumb-admin-group")).not.toHaveClass(/underline/);
    await expect(crumb.getByTestId("breadcrumb-admin-section")).toHaveAttribute(
      "aria-current",
      "page",
    );

    const locationsScope = isMobile(page)
      ? await openRailScope(page)
      : page.getByTestId("app-rail");
    const locations = locationsScope.getByTestId("admin-group-locations");
    await expect(locations).toHaveAttribute("href", "/admin/locations");
    if (isMobile(page)) await page.keyboard.press("Escape");

    // GATED PER SUB-ITEM: a moderator sees neither the group nor its members,
    // and every grouped deep link is refused to the landing with the notice.
    const mod = await leaseUser();
    await grantRole(mod.id, "moderator");
    // INC-074 CLASS RULE — the second persona goes through the SAME door A-7
    // uses: sign out through the UI first, never a bare `signIn` over a live
    // session (which lands on the U0j-guarded /auth and hangs).
    await signInStaff(page, mod);
    await waitForHydration(page);
    await page.goto("/admin");
    await waitForHydration(page);
    const modScope = isMobile(page) ? await openRailScope(page) : page.getByTestId("app-rail");
    await expect(modScope.getByTestId("admin-group-categories")).toHaveCount(0);
    for (const section of grouped) {
      await expect(modScope.getByTestId(`rail-item-ad-${section.id}`)).toHaveCount(0);
    }
    if (isMobile(page)) await page.keyboard.press("Escape");
    for (const section of grouped) {
      await page.goto(section.path);
      await waitForHydration(page);
      await expect(page).toHaveURL(/\/admin$/);
      await expect(page.getByTestId("admin-access-notice")).toBeVisible({ timeout: 15000 });
    }
  });

  test("IN-1 sub-items indent when open and share one folded icon column", async ({
    page,
  }, testInfo) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const perms = await permissionsOfRole("admin");
    const section = ADMIN_SECTIONS.find(
      (item) => sectionGroupId(item) === "categories" && perms.includes(permissionOfSection(item)),
    );
    if (!section) throw new Error("IN-1: admin holds no grouped section");
    await signInStaff(page, staff);
    await gotoReady(page, section.path);
    await expect(page.getByTestId(`admin-section-${section.id}`)).toBeVisible();
    const iconBox = async (scope: import("@playwright/test").Locator, id: string) => {
      const icon = scope.getByTestId(id).locator("svg").nth(0);
      await expect(icon).toBeVisible();
      const box = await icon.boundingBox();
      if (!box) throw new Error(`IN-1: missing icon bounds for ${id}`);
      return box;
    };
    const mobile = testInfo.project.name === "mobile-360";
    await page.setViewportSize({ width: mobile ? 360 : 1280, height: 780 });
    const scope = await openRailScope(page);
    const group = await iconBox(scope, "admin-group-categories");
    if (mobile) {
      const child = await iconBox(scope, `rail-item-ad-${section.id}`);
      expect(child.x).toBeGreaterThanOrEqual(group.x + 14);
      await page.keyboard.press("Escape");
      const strip = page.getByTestId("rail-strip");
      const foldedGroup = await iconBox(strip, "strip-admin-group-categories");
      const foldedChild = await iconBox(strip, `strip-item-ad-${section.id}`);
      expect(
        Math.abs(foldedChild.x + foldedChild.width / 2 - foldedGroup.x - foldedGroup.width / 2),
      ).toBeLessThanOrEqual(1);
    } else {
      // G38 (D240, R1d-c; was "sub-items indent" from 768 px too): the group's items open in
      // its side panel beside the menu, open and folded, never indented in place.
      await expect(page.locator("html")).toHaveAttribute("data-rail", "expanded");
      for (const folded of [false, true]) {
        if (folded) {
          await page.getByTestId("rail-collapse-toggle").click();
          await expect(page.locator("html")).toHaveAttribute("data-rail", "collapsed");
        }
        await expect(scope.getByTestId(`rail-item-ad-${section.id}`)).toHaveCount(0);
        await scope.getByTestId("admin-group-categories").hover();
        const panel = page.getByTestId("submenu-panel");
        const child = await iconBox(panel, `rail-item-ad-${section.id}`);
        const rail = await page.getByTestId("app-rail").boundingBox();
        if (!rail) throw new Error("IN-1: missing rail box");
        expect(child.x).toBeGreaterThanOrEqual(rail.x + rail.width);
        await page.mouse.move(900, 700);
        await expect(page.getByTestId("submenu-panel")).toHaveCount(0);
      }
      await page.getByTestId("rail-collapse-toggle").click();
      await expect(page.locator("html")).toHaveAttribute("data-rail", "expanded");
    }
  });
});
