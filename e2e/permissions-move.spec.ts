import { randomUUID } from "node:crypto";

import { expect, test } from "./fixtures";
import { signInStaff, asStaff, staffSession } from "./helpers/staff-factor";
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
 *   PM-4 (Stage 5, lane R5D) the limits reached, read by the route of the same page
 *        (`GET /api/admin/operations/limits`, `operations:view`): counts only, on one scratch count.
 * Anchors are test ids; scratch roles are reaped in afterEach (J3); two pooled accounts at most (J1).
 */

const roles: string[] = [];
const limitKeys: string[] = [];

test.afterEach(async () => {
  const supabase = adminClient();
  const failures: string[] = [];
  for (const key of limitKeys.splice(0)) {
    const result = await supabase.from("rate_limits").delete().eq("key", key);
    if (result.error) failures.push(`rate_limits ${key}: ${result.error.message}`);
  }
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

  test("PM-4 the limits reached are read by an operations:view holder as counts only; a services:view holder and a visitor are refused", async ({
    request,
  }) => {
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
    // one scratch key far past any configured limit of the filtered lists, in the hour that is open now
    const key = `e2e-pm4-${randomUUID()}`;
    limitKeys.push(key);
    const hour = 3_600_000;
    const seeded = await adminClient()
      .from("rate_limits")
      .insert({
        key,
        action: "find:address",
        window_start: new Date(Math.floor(Date.now() / hour) * hour).toISOString(),
        count: 1_000_000,
      });
    expect(seeded.error, "PM-4 the scratch count was not written").toBeNull();

    const ask = (token?: string) =>
      request.get(
        "/api/admin/operations/limits",
        token === undefined ? {} : { headers: { Authorization: `Bearer ${token}` } },
      );
    expect((await ask()).status(), "PM-4 a visitor read the limits").toBe(401);
    const refused = await ask((await staffSession(neighbour)).access_token);
    expect(refused.status(), "PM-4 a services:view holder read the limits").toBe(403);

    const answered = await ask((await staffSession(owner)).access_token);
    expect(answered.status(), "PM-4 an operations:view holder was refused").toBe(200);
    const body = (await answered.json()) as {
      hours: number;
      limits: Array<Record<string, number>>;
    };
    expect(body.hours).toBe(24);
    const row = body.limits.find((entry) => String(entry.action) === "find:address");
    expect(row, "PM-4 the filtered lists' limit is not in the answer").toBeDefined();
    expect(row?.window).toBe(3600);
    expect(
      row?.reached ?? 0,
      "PM-4 the scratch key is not counted as at its limit",
    ).toBeGreaterThanOrEqual(1);
    expect(row?.over ?? 0).toBeGreaterThanOrEqual(1);
    expect(row?.busiest ?? 0).toBeGreaterThanOrEqual(1_000_000);
    // counts only: no key of any kind leaves the route
    expect(JSON.stringify(body)).not.toContain(key);
    for (const entry of body.limits)
      expect(Object.keys(entry).sort()).toEqual([
        "action",
        "busiest",
        "keys",
        "limit",
        "over",
        "reached",
        "window",
      ]);
  });
});
