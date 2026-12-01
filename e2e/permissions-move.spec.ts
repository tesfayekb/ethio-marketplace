import { expect, test } from "./fixtures";
import { signInStaff, asStaff } from "./helpers/staff-factor";
import { gotoReady } from "./helpers/ui";
import { adminClient, grantScratchRole, leaseUser } from "./helpers/users";

/**
 * PC1b (DEC-538, cursor bundle C10 Part C) — EVERY STAFF DOOR ASKS ITS OWN RESOURCE'S PERMISSION.
 * Three doors moved off the permission they borrowed; each test names a scratch role that holds the
 * OLD permission (or the screen's old neighbour) and one that holds the NEW one:
 *   PM-1 the Operations page and its menu entry (`services:view` → `operations:view`),
 *   PM-2 the same door by the RPC, as each caller (`admin_jobs_health`),
 *   PM-3 the Attributes page, its menu entry and `admin_list_attributes`
 *        (`categories:view` → `attributes:view`).
 * Anchors are test ids; scratch roles are reaped in afterEach (J3); two pooled accounts at most (J1).
 */

const roles: string[] = [];

test.afterEach(async () => {
  const supabase = adminClient();
  const failures: string[] = [];
  for (const roleId of roles.splice(0)) {
    for (const table of ["role_permissions", "user_roles"] as const) {
      const result = await supabase.from(table).delete().eq("role_id", roleId);
      if (result.error) failures.push(`${table} ${roleId}: ${result.error.message}`);
    }
    const result = await supabase.from("roles").delete().eq("id", roleId);
    if (result.error) failures.push(`roles ${roleId}: ${result.error.message}`);
  }
  if (failures.length > 0) throw new Error(`[e2e:pm] scratch reap failed: ${failures.join("; ")}`);
});

test.describe("PC1b the doors ask their own resource", () => {
  test("PM-1 a services:view holder sees no Operations entry and is turned away; an operations:view holder opens it", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const neighbour = await leaseUser();
    const owner = await leaseUser();
    await grantScratchRole(
      neighbour.id,
      [
        ["admin_panel", "access"],
        ["services", "view"],
      ],
      roles,
    );
    await grantScratchRole(
      owner.id,
      [
        ["admin_panel", "access"],
        ["operations", "view"],
      ],
      roles,
    );

    await signInStaff(page, neighbour);
    await gotoReady(page, "/admin");
    await expect(page.getByTestId("admin-nav-cards")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("admin-section-link-operations")).toHaveCount(0);
    await gotoReady(page, "/admin/operations");
    await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 20000 });
    await expect(page.getByTestId("admin-section-operations")).toHaveCount(0);

    await signInStaff(page, owner);
    await gotoReady(page, "/admin");
    await expect(page.getByTestId("admin-section-link-operations")).toBeVisible({
      timeout: 20000,
    });
    await gotoReady(page, "/admin/operations");
    await expect(page.getByTestId("admin-section-operations")).toBeVisible({ timeout: 20000 });
  });

  test("PM-2 admin_jobs_health answers a services:view holder permissionDenied and an operations:view holder its list", async () => {
    test.setTimeout(120_000);
    const neighbour = await leaseUser();
    const owner = await leaseUser();
    await grantScratchRole(
      neighbour.id,
      [
        ["admin_panel", "access"],
        ["services", "view"],
      ],
      roles,
    );
    await grantScratchRole(
      owner.id,
      [
        ["admin_panel", "access"],
        ["operations", "view"],
      ],
      roles,
    );

    const refused = await (await asStaff(neighbour)).rpc("admin_jobs_health");
    expect(refused.error, "PM-2 a services:view holder read the jobs").toBe("permissionDenied");

    const answered = await (await asStaff(owner)).rpc("admin_jobs_health");
    expect(answered.error, "PM-2 an operations:view holder was refused").toBeNull();
    expect(answered.data, "PM-2 no list answered").not.toBeNull();
  });

  test("PM-3 a categories:view holder sees no Attributes entry and is refused admin_list_attributes; an attributes:view holder reads it", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const neighbour = await leaseUser();
    const owner = await leaseUser();
    await grantScratchRole(
      neighbour.id,
      [
        ["admin_panel", "access"],
        ["categories", "view"],
      ],
      roles,
    );
    await grantScratchRole(
      owner.id,
      [
        ["admin_panel", "access"],
        ["attributes", "view"],
      ],
      roles,
    );

    await signInStaff(page, neighbour);
    await gotoReady(page, "/admin");
    await expect(page.getByTestId("admin-nav-cards")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("admin-section-link-attributes")).toHaveCount(0);
    const refused = await (await asStaff(neighbour)).rpc("admin_list_attributes");
    expect(refused.error, "PM-3 a categories:view holder read the library").toBe(
      "permissionDenied",
    );

    await signInStaff(page, owner);
    await gotoReady(page, "/admin");
    await expect(page.getByTestId("admin-section-link-attributes")).toBeVisible({
      timeout: 20000,
    });
    const answered = await (await asStaff(owner)).rpc("admin_list_attributes");
    expect(answered.error, "PM-3 an attributes:view holder was refused").toBeNull();
    expect(answered.data, "PM-3 no library answered").not.toBeNull();
  });
});
