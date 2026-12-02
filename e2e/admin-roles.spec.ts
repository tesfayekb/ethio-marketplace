import { type Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { signInStaff } from "./helpers/staff-factor";
import { pageDoor } from "./helpers/door-callers";

import { am } from "../src/i18n/locales/am";
import { en } from "../src/i18n/locales/en";
import { authErrorText } from "./global-setup";

import {
  signInJobSuperAdmin,
  expectNoHorizontalOverflow,
  gotoReady,
  isMobile,
  roleRow,
  signOutViaUi,
  stepUpIfPrompted,
  switchLanguage,
  userRow,
  waitForHydration,
} from "./helpers/ui";
import { adminClient, leaseUser, grantRole } from "./helpers/users";

/**
 * Phase U2 — Roles & Permissions console (RP-1..RP-8).
 *
 * Law F3 restated: these assertions cover what RENDERS and what the server
 * REFUSES. The migration proofs P1–P8 are the server's own evidence; RP-4,
 * RP-5 and RP-6 re-prove three of them from a real browser session.
 *
 * MUTATION PRINCIPAL: only super_admin holds roles:create/update/delete today
 * (the U2 seed granted `admin` roles:view alone), so every mutating case signs
 * in as a super admin. RP-1 uses admin/moderator for the gating split.
 */

function rand() {
  return Math.random().toString(36).slice(2, 8);
}

/** Creates a custom role through the UI and returns its key. */
async function createRoleViaUi(page: Page, secret: string) {
  const name = `e2e-custom-${rand()}`;
  await gotoReady(page, "/admin/roles");
  await page.getByTestId("role-create-open").click();
  await page.getByTestId("role-create-name").fill(name);
  await page.getByTestId("role-create-display").fill(`E2E ${name}`);
  await page.getByTestId("role-create-submit").click();
  await stepUpIfPrompted(page, secret);
  await expect(page.getByTestId("role-permissions")).toBeVisible({ timeout: 20000 });
  return name;
}

/**
 * Bundle 11 G3b (G3a's red, G28) — the roles roster is paged (G3a) and other
 * tests' scratch roles crowd it, so a role is found by the list's search, never
 * by its position on the first page.
 */
async function searchRole(page: Page, name: string) {
  await page.getByTestId("role-search").fill(name);
  return roleRow(page, name);
}

/**
 * Lovable bundle 3 (DEC-419) — the Users list's role filter is one row with a select in the
 * Filters panel and a chip under the toolbar: the URL's role is the chosen choice of its list
 * (INC-073). The first Escape closes the list, the second the panel.
 */
async function expectRoleChosen(page: Page, name: string) {
  await expect(page.getByTestId("users-chips-chip-role")).toBeVisible({ timeout: 20000 });
  await page.getByTestId("users-filters").click();
  const panel = page.getByTestId("users-filters-panel");
  await panel.getByTestId("users-role-filter").click();
  await expect(panel.getByTestId(`users-role-filter-${name}`)).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(panel.getByTestId("users-role-filter-list")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
}

async function roleId(name: string) {
  const { data, error } = await adminClient().from("roles").select("id").eq("name", name).single();
  if (error || !data) throw new Error(`[e2e:u2] role ${name} not found after create`);
  return data.id as string;
}

/**
 * RP-1 SELF-HEALING BASELINE. The deny walk only means something when the
 * moderator identity really lacks the roles console. Staging drifts: earlier
 * runs (or an operator) can leave stray `roles:*` grants on the seeded
 * moderator role. This asserts the baseline through the service client and
 * RESTORES it by deleting exactly the stray rows, logging what it healed.
 */
async function healModeratorBaseline() {
  const supabase = adminClient();
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id, role_permissions(id, permissions(action, resources(name)))")
    .eq("name", "moderator")
    .single();
  if (roleError || !role) {
    throw new Error(`[e2e:u2] moderator role unreadable: ${roleError?.message ?? "no row"}`);
  }
  type Row = {
    id: string;
    role_permissions: {
      id: string;
      permissions: { action: string; resources: { name: string } | null } | null;
    }[];
  };
  const grants = (role as unknown as Row).role_permissions;
  const stray = grants.filter((row) => row.permissions?.resources?.name === "roles");
  if (stray.length === 0) {
    console.log("[e2e:u2] RP-1 baseline intact: moderator holds no roles:* grant");
    return;
  }
  const slugs = stray.map((row) => `roles:${row.permissions?.action ?? "?"}`);
  const { error } = await supabase
    .from("role_permissions")
    .delete()
    .in(
      "id",
      stray.map((row) => row.id),
    );
  if (error) throw new Error(`[e2e:u2] healing moderator baseline failed: ${error.message}`);
  console.log(`[e2e:u2] RP-1 baseline HEALED: removed ${slugs.join(", ")} from moderator`);
}

test.describe("U2 roles console", () => {
  test.beforeAll(healModeratorBaseline);

  test("RP-1 gating: moderator refused, admin sees the list, signed-out deep link redirects", async ({
    page,
  }) => {
    const moderator = await leaseUser();
    await grantRole(moderator.id, "moderator");
    await signInStaff(page, moderator);
    await page.goto("/admin/roles");
    await waitForHydration(page);
    await expect(page).toHaveURL(/\/admin\/?$/);
    await expect(page.getByTestId("admin-section-roles")).toHaveCount(0);
    // TWIN LAW: absence is asserted through the same visible-twin locator the
    // positive phase uses, never through a raw role-row-* testid.
    await expect(roleRow(page, "admin")).toHaveCount(0);

    const admin = await leaseUser();
    await grantRole(admin.id, "admin");
    await signInStaff(page, admin);
    await gotoReady(page, "/admin/roles");
    await expect(page.getByTestId("admin-section-roles")).toBeVisible();
    await expect(roleRow(page, "admin")).toBeVisible();
    await expect(roleRow(page, "super_admin")).toBeVisible();

    // Signed-out deep link into a role id: redirected, nothing gated renders.
    const id = await roleId("admin");
    // A real sign-out (the staff sign-in's one-shot injection stays a no-op after it; clearing storage
    // by hand would remove that mark and the injection would sign the page in again).
    await signOutViaUi(page);
    await page.goto(`/admin/roles/${id}`);
    await waitForHydration(page);
    await expect(page.getByTestId("role-permissions")).toHaveCount(0);
    await expect(roleRow(page, "admin")).toHaveCount(0);
    await expect(page).not.toHaveURL(/\/admin\/roles\//);
  });

  test("RP-2 create: a super admin creates a custom role through step-up", async ({ page }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    // The audit row is per-actor; assert it through the same definer read the
    // Users section uses (activity is scoped to the signed-in actor).
    await gotoReady(page, "/admin/roles");
    const row = await searchRole(page, name);
    await expect(row).toBeVisible();
    await row.click();
    await expect(page.getByTestId("role-permissions")).toBeVisible();
    expect(secret.length).toBeGreaterThan(0);
  });

  test("RP-3 matrix: grant then revoke a benign permission, persisted across reload", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);

    await page.getByTestId("role-permission-toggle-listings:view").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("role-permission-listings:view")).toHaveAttribute(
      "data-granted",
      "true",
      { timeout: 20000 },
    );

    await gotoReady(page, `/admin/roles/${id}`);
    await expect(page.getByTestId("role-permission-listings:view")).toHaveAttribute(
      "data-granted",
      "true",
    );

    await page.getByTestId("role-permission-toggle-listings:view").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("role-permission-listings:view")).toHaveAttribute(
      "data-granted",
      "false",
      { timeout: 20000 },
    );
  });

  test("RP-4 system lock: super_admin role is read-only in UI and refused by the RPCs", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    expect(secret.length).toBeGreaterThan(0);
    const id = await roleId("super_admin");
    await gotoReady(page, `/admin/roles/${id}`);
    await expect(page.getByTestId("role-system-note")).toBeVisible();
    await expect(page.getByTestId("role-meta-save")).toHaveCount(0);
    await expect(page.getByTestId("role-danger")).toHaveCount(0);
    await expect(page.getByTestId("role-permission-locked-roles:view")).toBeVisible();

    expect(
      (
        await pageDoor(page, "admin_update_role", {
          p_role_id: id,
          p_display_name: "hijack",
          p_description: null,
        })
      ).error,
    ).toBe("systemRole");
    const permId = (
      await adminClient()
        .from("permissions")
        .select("id, action, resources!inner(name)")
        .eq("action", "view")
        .eq("resources.name", "listings")
        .single()
    ).data as { id: string } | null;
    expect(
      (
        await pageDoor(page, "admin_set_role_permission", {
          p_role_id: id,
          p_permission_id: permId?.id,
          p_granted: true,
        })
      ).error,
    ).toBe("systemRole");
  });

  test("RP-5 delete guards: members block deletion; typed confirm deletes", async ({ page }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);

    const member = await leaseUser();
    await grantRole(member.id, name);

    await gotoReady(page, `/admin/roles/${id}`);
    await expect(page.getByTestId("role-delete-hint")).toBeVisible();
    await expect(page.getByTestId("role-delete")).toBeDisabled();
    expect((await pageDoor(page, "admin_delete_role", { p_role_id: id })).error).toBe(
      "hasDependents",
    );

    const { error } = await adminClient()
      .from("user_roles")
      .delete()
      .eq("user_id", member.id)
      .eq("role_id", id);
    if (error) throw new Error(`[e2e:u2] revoking membership failed: ${error.message}`);

    await gotoReady(page, `/admin/roles/${id}`);
    await page.getByTestId("role-delete-confirm").fill(name);
    await page.getByTestId("role-delete").click();
    await stepUpIfPrompted(page, secret);
    await expect(page).toHaveURL(/\/admin\/roles\/?$/, { timeout: 20000 });
    await waitForHydration(page);
    await expect(await searchRole(page, name)).toHaveCount(0);
    await expect(page.getByText(en["admin.roles.noMatch"])).toBeVisible({ timeout: 20000 });
  });

  test(
    "RP-6 revocation path: unenrolling the factor refuses the next change",
    { tag: "@private-identity" },
    async ({ page }) => {
      const { secret, user } = await signInJobSuperAdmin(page);
      const name = await createRoleViaUi(page, secret);
      const id = await roleId(name);

      await page.getByTestId("role-permission-toggle-listings:view").click();
      await stepUpIfPrompted(page, secret);
      await expect(page.getByTestId("role-permission-listings:view")).toHaveAttribute(
        "data-granted",
        "true",
        { timeout: 20000 },
      );

      // Unenrol every factor server-side (INC-081: a stale aal2 claim is not
      // authority — the gate re-reads auth.mfa_factors).
      const { data: factorList, error: factorError } =
        await adminClient().auth.admin.mfa.listFactors({ userId: user.id });
      if (factorError)
        throw new Error(`[e2e:u2] listing factors failed: ${authErrorText(factorError)}`);
      for (const factor of factorList?.factors ?? []) {
        const { error } = await adminClient().auth.admin.mfa.deleteFactor({
          id: factor.id,
          userId: user.id,
        });
        if (error) throw new Error(`[e2e:u2] deleting factor failed: ${authErrorText(error)}`);
      }

      expect(
        (
          await pageDoor(page, "admin_set_role_permission", {
            p_role_id: id,
            p_permission_id: (
              await adminClient()
                .from("permissions")
                .select("id, action, resources!inner(name)")
                .eq("action", "view")
                .eq("resources.name", "listings")
                .single()
            ).data?.id,
            p_granted: false,
          })
        ).error,
      ).toMatch(/no verified factor|step-up required/i);
    },
  );

  test("RP-7 registration: DEC-016 permissions appear as grantable rows when live, and not when planned", async ({
    page,
  }) => {
    // Cursor bundle C11: the editor's read answers only live rows, so a registered permission
    // nothing asks (planned) is no row; its status is read through the service client.
    const slugs = await slugsByStatus();
    const live = slugs("live");
    const registered = ["profiles:create", "profiles:delete", "impersonation:use"];
    expect(
      registered.filter((slug) => live.includes(slug)),
      "impersonation:use is asked by its doors, so it is live",
    ).toContain("impersonation:use");
    const { secret } = await signInJobSuperAdmin(page);
    await createRoleViaUi(page, secret);
    for (const slug of registered) {
      const row = page.getByTestId(`role-permission-${slug}`);
      if (live.includes(slug)) await expect(row).toBeVisible();
      else await expect(row).toHaveCount(0);
    }
    // Registered, never granted here (impersonation ships at U3 with guardrails).
    await expect(page.getByTestId("role-permission-impersonation:use")).toHaveAttribute(
      "data-granted",
      "false",
    );
  });

  /**
   * Every permission's slug (`<resource>:<action>`) by its status, read through the service
   * client — the premise of a test that looks for a row the editor draws or leaves out, never a
   * list typed in the test (cursor bundle C11).
   */
  async function slugsByStatus(): Promise<(status: string) => string[]> {
    const permissions = await adminClient()
      .from("permissions")
      .select("action, status, resource_id");
    if (permissions.error) {
      throw new Error(`[e2e:c11] permissions unreadable: ${permissions.error.message}`);
    }
    const resources = await adminClient().from("resources").select("id, name");
    if (resources.error) {
      throw new Error(`[e2e:c11] resources unreadable: ${resources.error.message}`);
    }
    const names = new Map((resources.data ?? []).map((row) => [row.id, row.name]));
    return (status) =>
      (permissions.data ?? [])
        .filter((row) => row.status === status)
        .map((row) => `${names.get(row.resource_id) ?? "?"}:${row.action}`);
  }

  /**
   * Cursor bundle C11, item 0 — the role editor's read answers only the rows whose
   * permission is live: a planned row is not drawn (it was drawn as a reserved
   * one). The planned set is read through the service client, never typed here.
   */
  test("RLE-1 a scratch role's page draws no row for a permission that is not live, and draws a live one", async ({
    page,
  }) => {
    const slugs = await slugsByStatus();
    const planned = slugs("planned");
    const live = slugs("live");
    // The proof needs a planned row to look for; one is there while Part B's three
    // locked rows are planned, and a later turn promoting the last of them says so here.
    expect(planned.length, "the planned set read through the service client").toBeGreaterThan(0);
    expect(live).toContain("listings:view");

    const { secret } = await signInJobSuperAdmin(page);
    await createRoleViaUi(page, secret);
    await expect(page.getByTestId("role-permission-listings:view")).toBeVisible();
    for (const slug of planned) {
      await expect(page.getByTestId(`role-permission-${slug}`)).toHaveCount(0);
      await expect(page.getByTestId(`role-permission-reserved-${slug}`)).toHaveCount(0);
    }
  });

  test("RP-8 Amharic + no horizontal overflow", async ({ page }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);

    await gotoReady(page, "/admin/roles");
    await switchLanguage(page, "am");
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    await expect(page.getByText(am["admin.roles.title"]).first()).toBeVisible();
    await expect(page.getByText(en["admin.roles.subtitle"])).toHaveCount(0);
    await expectNoHorizontalOverflow(page);

    await gotoReady(page, `/admin/roles/${id}`);
    // INC-084c (fourth occurrence): the card's h3 title AND a resource-group h4
    // inside the matrix both render the same Amharic word "ፈቃዶች" (run
    // 33228312458 strict-mode violation), so a name-only heading query collides.
    // Anchor to the card title EXACTLY: the level-3 heading inside the
    // role-permissions card.
    await expect(
      page
        .getByTestId("role-permissions")
        .getByRole("heading", { name: am["admin.roles.perm.title"], level: 3 }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test("RP-9 delete confirm: the expected key renders adjacent and arms only on an exact match", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);
    await gotoReady(page, `/admin/roles/${id}`);

    // INC-084(a): the operator reads the key from the page, not from memory.
    const shown = (await page.getByTestId("role-delete-key").innerText()).trim();
    expect(shown).toBe(name);
    await expect(page.getByTestId("role-delete")).toBeDisabled();

    await page.getByTestId("role-delete-confirm").fill("delete");
    await expect(page.getByTestId("role-delete")).toBeDisabled();

    await page.getByTestId("role-delete-confirm").fill(shown);
    await expect(page.getByTestId("role-delete")).toBeEnabled();
    await page.getByTestId("role-delete").click();
    await stepUpIfPrompted(page, secret);
    await expect(page).toHaveURL(/\/admin\/roles\/?$/, { timeout: 20000 });
    await waitForHydration(page);
    await expect(await searchRole(page, name)).toHaveCount(0);
    await expect(page.getByText(en["admin.roles.noMatch"])).toBeVisible({ timeout: 20000 });
  });

  test("RP-10 members link preselects the role filter via the URL", async ({ page }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);

    const member = await leaseUser();
    await grantRole(member.id, name);

    await gotoReady(page, `/admin/roles/${id}`);
    await page.getByTestId("role-members-link").click();
    await expect(page).toHaveURL(new RegExp(`/admin/users\\?role=${name}$`), { timeout: 20000 });
    await expectRoleChosen(page, name);
    await expect(userRow(page, member.id)).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("users-pagination-range")).toHaveText("1–1 of 1");

    // A direct deep link behaves identically (INC-073: the URL is the state).
    await gotoReady(page, `/admin/users?role=${name}`);
    await expectRoleChosen(page, name);
    await expect(userRow(page, member.id)).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("users-pagination-range")).toHaveText("1–1 of 1");
  });

  test("RP-11 DEC-017: a reserved permission is locked in the matrix and refused by the RPC", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);
    await gotoReady(page, `/admin/roles/${id}`);

    // UI: no toggle, a locked state and the reserved note.
    await expect(page.getByTestId("role-permission-toggle-roles:update")).toHaveCount(0);
    await expect(page.getByTestId("role-permission-locked-roles:update")).toBeVisible();
    await expect(page.getByTestId("role-permission-reserved-roles:update")).toContainText(
      en["admin.roles.perm.notAssignable"],
    );

    // Server: the same refusal, reached around the UI entirely (Law F3).
    const permId = (
      await adminClient()
        .from("permissions")
        .select("id, action, resources!inner(name)")
        .eq("action", "update")
        .eq("resources.name", "roles")
        .single()
    ).data as { id: string } | null;
    expect(
      (
        await pageDoor(page, "admin_set_role_permission", {
          p_role_id: id,
          p_permission_id: permId?.id,
          p_granted: true,
        })
      ).error,
    ).toBe("permissionReserved");

    await switchLanguage(page, "am");
    await expect(page.getByTestId("role-permission-reserved-roles:update")).toContainText(
      am["admin.roles.perm.notAssignable"],
    );
    await expectNoHorizontalOverflow(page);
  });

  test("RP-12 DEC-017: a user-baseline row badges instead of toggling; a normal row still toggles", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);
    await gotoReady(page, `/admin/roles/${id}`);

    // account_panel:access is the base `user` role's only grant today.
    await expect(page.getByTestId("role-permission-baseline-account_panel:access")).toContainText(
      en["admin.roles.perm.baselineBadge"],
    );
    await expect(page.getByTestId("role-permission-toggle-account_panel:access")).toHaveCount(0);
    await expect(page.getByTestId("role-permission-locked-account_panel:access")).toBeVisible();

    // Regression: an ordinary assignable row still grants and revokes.
    await page.getByTestId("role-permission-toggle-listings:view").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("role-permission-listings:view")).toHaveAttribute(
      "data-granted",
      "true",
      { timeout: 20000 },
    );

    await switchLanguage(page, "am");
    await expect(page.getByTestId("role-permission-baseline-account_panel:access")).toContainText(
      am["admin.roles.perm.baselineBadge"],
    );
    await expectNoHorizontalOverflow(page);
  });

  /**
   * Bundle 11 G2a (D118, D128, D132) — the Roles list on the agreed blocks: the
   * page's heading and its line in the header with Create role as its one
   * action (it opens the form, and opens it closed again); Columns with the key
   * locked; a role's three-dots holds View members, which opens the Users list
   * with the role chosen (INC-073).
   */
  test("RP-16 the roles list on the agreed blocks: heading, Create role, Columns, Open and View members", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);

    await gotoReady(page, "/admin/roles");
    const header = page.getByTestId("role-header");
    await expect(header.getByRole("heading", { level: 1 })).toHaveText(en["admin.roles.title"]);
    await expect(page.getByTestId("role-subtitle")).toHaveText(en["admin.roles.subtitle"]);
    await header.getByTestId("role-create-open").click();
    await expect(page.getByTestId("role-create-form")).toBeVisible();
    await header.getByTestId("role-create-open").click();
    await expect(page.getByTestId("role-create-form")).toHaveCount(0);

    await page.getByTestId("role-columns").click();
    await expect(page.getByTestId("role-columns-name")).toBeDisabled();
    await page.keyboard.press("Escape");
    // G3a (the operator's walk) — the footer: the range, rows per page and the pages.
    await expect(page.getByTestId("role-pagination-range")).toContainText("1–");
    await expect(page.getByTestId("role-pagination-size")).toHaveValue("25");
    // G3b (G28) — the search sits before Columns; it finds the role on any page.
    const toolbarOrder = await page.getByTestId("role-toolbar").evaluate((node) =>
      Array.from(node.querySelectorAll("[data-testid]"))
        .map((child) => child.getAttribute("data-testid"))
        .filter((id) => ["role-search", "role-columns"].includes(id ?? "")),
    );
    expect(toolbarOrder, "RP-16 the toolbar's order").toEqual(["role-search", "role-columns"]);

    await expect(await searchRole(page, name)).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("role-pagination-range")).toHaveText("1–1 of 1");
    const actions = page.getByTestId(
      isMobile(page) ? `role-row-${name}-actions` : `role-row-${name}-actions-cell`,
    );
    // D142 (the operator's walk of C2) — the three-dots opens the role first, as the row does.
    await actions.getByTestId(`role-actions-${name}-more`).click();
    const items = await page
      .getByTestId(`role-actions-${name}-menu`)
      .locator('[data-testid^="role-actions-"]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-testid")));
    expect(items, "RP-16 the menu's order").toEqual([
      `role-actions-${name}-more-open`,
      `role-actions-${name}-more-members`,
    ]);
    await page.getByTestId(`role-actions-${name}-more-open`).click();
    await expect(page).toHaveURL(/\/admin\/roles\/[0-9a-f-]{36}$/, { timeout: 20000 });
    await gotoReady(page, "/admin/roles");
    await expect(await searchRole(page, name)).toBeVisible({ timeout: 20000 });
    await actions.getByTestId(`role-actions-${name}-more`).click();
    await page.getByTestId(`role-actions-${name}-more-members`).click();
    await expect(page).toHaveURL(new RegExp(`/admin/users\\?role=${name}$`), { timeout: 20000 });
    await expectRoleChosen(page, name);
  });

  /**
   * P-1 (D280; ruling 1 answer 3) — the staff doors of Admin › Packages sit behind
   * a resource of their own: `packages` with View (no second factor) and Update
   * (step-up). The matrix shows the resource by its key (CF-PERM-1 guards the
   * key's presence), both actions, and the step-up mark on Update alone.
   */
  test("RP-17 P-1: the matrix shows the packages resource with View and Update, Update marked step-up", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);
    await gotoReady(page, `/admin/roles/${id}`);

    await expect(page.getByTestId("role-resource-heading-packages")).toHaveText(
      en["admin.roles.perm.resource.packages"],
    );
    const view = page.getByTestId("role-permission-packages:view");
    const update = page.getByTestId("role-permission-packages:update");
    await expect(view).toBeVisible();
    await expect(update).toBeVisible();
    await expect(update).toContainText(en["admin.roles.perm.stepUp"]);
    await expect(view).not.toContainText(en["admin.roles.perm.stepUp"]);
    await expect(page.getByTestId("role-permission-toggle-packages:view")).toBeVisible();
    await expect(page.getByTestId("role-permission-toggle-packages:update")).toBeVisible();

    // The seeds themselves (M1b), read as truth (J4): two assignable permissions, Update stepped up.
    const { data: perms } = await adminClient()
      .from("permissions")
      .select("action, requires_step_up, assignable, resources!inner(name)")
      .eq("resources.name", "packages")
      .order("action");
    expect((perms ?? []).map((row) => [row.action, row.requires_step_up, row.assignable])).toEqual([
      ["update", true, true],
      ["view", false, true],
    ]);

    await switchLanguage(page, "am");
    await expect(page.getByTestId("role-resource-heading-packages")).toHaveText(
      am["admin.roles.perm.resource.packages"],
    );
    await expectNoHorizontalOverflow(page);
  });

  /** RP-18's scratch role: removed in a hook, which a body timeout does not skip (J3). */
  const rp18Roles: string[] = [];
  test.afterEach(async () => {
    for (const id of rp18Roles.splice(0)) {
      const removed = await adminClient().from("roles").delete().eq("id", id);
      expect(removed.error, "[e2e:u2] role reap failed").toBeNull();
    }
  });

  test("RP-18 a custom role's display name and description save through the second factor and hold across a reload uf:A10.2", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const name = await createRoleViaUi(page, secret);
    const id = await roleId(name);
    rp18Roles.push(id);
    const display = `E2E renamed ${rand()}`;
    const description = `What the ${name} role is for`;
    await page.getByTestId("role-meta-display").fill(display);
    await page.getByTestId("role-meta-description").fill(description);
    await page.getByTestId("role-meta-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("role-meta-saved")).toHaveText(en["admin.roles.meta.saved"], {
      timeout: 20000,
    });
    await expect(page.getByTestId("role-meta-error")).toHaveCount(0);

    const { data, error } = await adminClient()
      .from("roles")
      .select("display_name, description")
      .eq("id", id)
      .single();
    if (error) throw new Error(`[e2e:u2] role read failed: ${error.message}`);
    expect(data).toEqual({ display_name: display, description });

    await gotoReady(page, `/admin/roles/${id}`);
    await expect(page.getByTestId("role-meta-display")).toHaveValue(display, { timeout: 20000 });
    await expect(page.getByTestId("role-meta-description")).toHaveValue(description);
  });
});
