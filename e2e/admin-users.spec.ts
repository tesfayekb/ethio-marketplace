import { type Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { signInStaff } from "./helpers/staff-factor";
import { chooseFilter } from "./helpers/filters";

import { en } from "../src/i18n/locales/en";
import { authErrorText } from "./global-setup";

import {
  expectAal2,
  gotoReady,
  stepUpIfPrompted,
  switchUser,
  userRow,
  waitForHydration,
} from "./helpers/ui";
import { pageDoor } from "./helpers/door-callers";
import {
  adminClient,
  createUser,
  leaseUser,
  releaseStaleScratchAlias,
  grantRole,
} from "./helpers/users";
import { bearerClient, injectSession, passwordGrant } from "./helpers/session";
import { errorText } from "../src/lib/error-text";

/**
 * Phase U1 — Users section.
 *
 * Law F3 restated: the UI assertions here cover what RENDERS. The server
 * proofs (permission gates, the status guard, the seam) ran in the migration
 * (P1–P6); AU-5/AU-6 re-prove two of them from a real browser session.
 */

/**
 * INC-109 — self-describing failure dump for the user-detail surface.
 * Reads the live query cache through the E2E instrument (`__ethioQueryClient`,
 * VITE_E2E-gated) plus the presence of the three detail testids, so a failed
 * assertion names WHY the panel was empty instead of only that it was.
 */
async function describeUserDetail(page: Page): Promise<string> {
  let cache = "(query cache unavailable)";
  try {
    cache = await page.evaluate(() => {
      const client = window.__ethioQueryClient;
      if (!client) return "(no __ethioQueryClient — not an E2E build?)";
      return client
        .getQueryCache()
        .getAll()
        .filter((q) => {
          const key = q.queryKey.map((part) => String(part)).join("/");
          return key.includes("detail") || key.includes("activity") || key.includes("user");
        })
        .map((q) => {
          const error = q.state.error as { message?: string } | null;
          const data = q.state.data;
          const length = Array.isArray(data) ? data.length : data == null ? "null" : "non-array";
          return `  ${JSON.stringify(q.queryKey)} status=${q.state.status} error=${
            error?.message ?? "none"
          } dataUpdatedAt=${q.state.dataUpdatedAt} dataLength=${length}`;
        })
        .join("\n");
    });
  } catch (error) {
    cache = `(query cache read threw: ${errorText(error)})`;
  }

  const present: string[] = [];
  for (const id of ["admin-user-detail", "user-detail-error", "user-detail-loading"]) {
    const count = await page
      .getByTestId(id)
      .count()
      .catch(() => -1);
    present.push(`${id}=${count}`);
  }

  return [
    `[INC-109] url: ${page.url()}`,
    `[INC-109] testids: ${present.join(" ")}`,
    `[INC-109] queries:\n${cache || "  (no matching queries)"}`,
  ].join("\n");
}

/**
 * INC-114 — AU-3's activity assertion failed with `dataLength=0`, which is
 * ambiguous: either no audit row was written, or the activity RPC filtered it
 * out. The dump now reads audit truth with the service client, so the next
 * failure settles that question by itself.
 */
async function describeAuditRows(userId: string): Promise<string> {
  try {
    const supabase = adminClient();
    const { data, error } = await supabase
      .from("audit_log")
      .select("action, entity_type, entity_id, created_at")
      .or(`entity_id.eq.${userId},actor_id.eq.${userId}`)
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) return `[INC-114] audit_log read failed: ${error.message}`;
    const rows = data ?? [];
    if (rows.length === 0) return `[INC-114] audit_log rows for ${userId}: NONE`;
    return [
      `[INC-114] audit_log rows for ${userId}: ${rows.length}`,
      ...rows.map(
        (row) =>
          `  action=${row.action} entity=${row.entity_type}:${row.entity_id} created_at=${row.created_at}`,
      ),
    ].join("\n");
  } catch (error) {
    return `[INC-114] audit_log read threw: ${errorText(error)}`;
  }
}

/**
 * INC-115d — EVERY activity assertion on the user-detail surface carries the
 * same dump, not just AU-3's. A bare "element(s) not found" cannot distinguish
 * "no audit row was written" from "the activity RPC omits it" from "the list
 * was never refetched"; the rethrow below reads all three in one shot.
 */
async function expectActivity(page: Page, action: string, userId: string) {
  try {
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
    await expect(page.getByTestId(`activity-${action}`).first()).toBeVisible({ timeout: 15000 });
  } catch (error) {
    throw new Error(
      `${errorText(error)}\n\n[INC-115d] expected activity row: ${action}\n${await describeUserDetail(
        page,
      )}\n${await describeAuditRows(userId)}`,
    );
  }
}

/**
 * INC-1269 — AU-3's reactivate failed once with the status still "Deactivated" and the page showing
 * the failed-status line, its cause unproven. The instrument records, from the moment it is armed,
 * every request that failed or answered 4xx/5xx and the status door's own answer (status and body),
 * so the next red names its cause. It changes no budget and no assertion.
 */
function watchStatusDoor(page: Page): () => Promise<string> {
  const seen: string[] = [];
  const reading: Promise<void>[] = [];
  const door = "admin_set_account_status";
  const path = (url: string) => new URL(url).pathname;
  page.on("requestfailed", (request) => {
    if (seen.length < 20)
      seen.push(
        `requestfailed ${request.method()} ${path(request.url())} ${request.failure()?.errorText ?? ""}`,
      );
  });
  page.on("response", (response) => {
    const url = response.url();
    const isDoor = url.includes(door);
    if (!isDoor && response.status() < 400) return;
    if (seen.length >= 20) return;
    const line = `${response.status()} ${response.request().method()} ${path(url)}`;
    if (!isDoor) {
      seen.push(line);
      return;
    }
    reading.push(
      response.text().then(
        (body) => void seen.push(`${line} body=${body.slice(0, 300)}`),
        (error: unknown) => void seen.push(`${line} body unreadable: ${errorText(error)}`),
      ),
    );
  });
  return async () => {
    await Promise.all(reading);
    return `[INC-1269] requests since armed (failed, 4xx/5xx, and the status door):\n${
      seen.length === 0 ? "  (none)" : seen.map((line) => `  ${line}`).join("\n")
    }`;
  };
}

/** AU-12 — removes a scratch user and its alias history; throws on failure (J3). */
async function destroyScratchWithAliases(userId: string) {
  const supabase = adminClient();
  const history = await supabase.from("alias_history").delete().eq("user_id", userId);
  if (history.error) throw new Error(`[AU-12] alias_history cleanup: ${history.error.message}`);
  const gone = await supabase.auth.admin.deleteUser(userId);
  if (gone.error) throw new Error(`[AU-12] scratch user cleanup: ${authErrorText(gone.error)}`);
}

test.describe("U1 admin users", () => {
  test("AU-1 permission: moderator is refused, admin sees the list", async ({ page }) => {
    const moderator = await leaseUser();
    await grantRole(moderator.id, "moderator");
    await signInStaff(page, moderator);
    await waitForHydration(page);
    await page.goto("/admin/users");
    await waitForHydration(page);
    await expect(page).toHaveURL(/\/admin\/?$/);
    await expect(page.getByText(en["admin.accessDenied"])).toBeVisible({ timeout: 15000 });

    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    // INC-074: /auth is guarded for an authenticated session — sign out first.
    await signInStaff(page, staff);
    await page.goto("/admin/users");
    await waitForHydration(page);
    // DEC-097: pooled accounts are old rows; J6 — find by search, never by position.
    await page.getByTestId("users-search").fill(staff.email);
    await expect(userRow(page, staff.id)).toBeVisible({ timeout: 15000 });
  });

  test("AU-2 search and status filter", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const scratch = await createUser({ confirmed: true });

    await signInStaff(page, staff);
    await page.goto("/admin/users");
    await waitForHydration(page);

    await page.getByTestId("users-search").fill(scratch.email);
    await expect(userRow(page, scratch.id)).toBeVisible({ timeout: 15000 });

    // Bundle 11 G2a (INC-543) — the status is a pill in the Filters panel.
    await chooseFilter(page, "users-filters", "users-status-filter", "deactivated");
    await expect(page.getByTestId("users-chips-chip-status")).toBeVisible();
    await expect(userRow(page, scratch.id)).toHaveCount(0);
  });

  test("AU-3 detail: reason required, deactivate, audit row, reactivate", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const scratch = await createUser({ confirmed: true });

    const { secret } = await signInStaff(page, staff);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);
    await expect(page.getByTestId("user-identity-card")).toBeVisible({ timeout: 15000 });

    await page.getByTestId("deactivate-user").click();
    await expect(page.getByTestId("reason-error")).toBeVisible();

    await page.getByTestId("deactivate-reason").fill("U1 e2e");
    await page.getByTestId("deactivate-user").click();
    await stepUpIfPrompted(page, secret);
    await expectAal2(page);
    await expect(page.getByTestId("user-status-card").getByTestId("user-status")).toHaveText(
      en["admin.users.status.deactivated"],
      { timeout: 15000 },
    );
    // INC-109 / INC-115d — this assertion has failed five times with nothing
    // but "element(s) not found". No budget or assertion change: on failure the
    // error carries the route, the query-cache state, which detail testids
    // rendered, and the target's audit rows.
    await expectActivity(page, "user.status_change", scratch.id);

    // D189 — the deactivated account is signed out as soon as the app loads and
    // told why on the sign-in page.
    const session = await passwordGrant(scratch.email, scratch.password);
    await injectSession(page, session);
    await page.goto("/");
    await waitForHydration(page);
    await expect(page).toHaveURL(/\/auth\?.*reason=deactivated/, { timeout: 15000 });
    await expect(page.getByTestId("auth-deactivated")).toHaveText(en["auth.deactivated"]);
    await expect(page.getByTestId("account-menu")).toHaveCount(0);

    await signInStaff(page, staff);
    const doorAnswers = watchStatusDoor(page);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);
    await page.getByTestId("activate-user").click();
    // Cursor bundle 6 — the new session used its factor, so the step-up is answered only if asked.
    await stepUpIfPrompted(page, secret);
    await expectAal2(page);
    try {
      await expect(page.getByTestId("user-status-card").getByTestId("user-status")).toHaveText(
        en["admin.users.status.active"],
        { timeout: 15000 },
      );
    } catch (error) {
      throw new Error(
        `${errorText(error)}\n\n${await doorAnswers()}\n${await describeUserDetail(page)}`,
      );
    }
  });

  test("AU-7 crumb: Home > Admin > Users > <name>, Users navigates back", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const scratch = await createUser({ confirmed: true });

    await signInStaff(page, staff);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);

    const crumbs = page.getByTestId("breadcrumbs").locator("li");
    await expect(page.getByTestId("breadcrumb-admin-user")).toBeVisible({ timeout: 15000 });
    expect(await crumbs.count()).toBeGreaterThanOrEqual(4);

    await page.getByTestId("breadcrumb-admin-section").click();
    await expect(page).toHaveURL(/\/admin\/users\/?$/);
  });

  test("AU-8 own row: status controls are not offered on your own record", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");

    await signInStaff(page, staff);
    await page.goto(`/admin/users/${staff.id}`);
    await waitForHydration(page);

    await expect(page.getByTestId("own-account-note")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("deactivate-user")).toHaveCount(0);
    await expect(page.getByTestId("activate-user")).toHaveCount(0);
  });

  test("AU-4 roles: assign and remove, super_admin/user never offered", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "super_admin");
    const scratch = await createUser({ confirmed: true });

    const { secret } = await signInStaff(page, staff);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);

    const select = page.getByTestId("assign-role-select");
    await expect(select).toBeVisible({ timeout: 15000 });
    const options = await select.locator("option").allInnerTexts();
    expect(options.join(" ")).not.toContain("super_admin");

    await select.selectOption("moderator");
    await page.getByTestId("assign-role").click();
    await stepUpIfPrompted(page, secret);
    await expectAal2(page);
    await expect(page.getByTestId("role-chip-moderator")).toBeVisible({ timeout: 15000 });
    await expectActivity(page, "role.assign", scratch.id);

    await page.getByTestId("role-remove-moderator").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("role-chip-moderator")).toHaveCount(0, { timeout: 15000 });
    await expectActivity(page, "role.revoke", scratch.id);
  });

  test("AU-5 seam: a deactivated account cannot write a listing", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const scratch = await createUser({ confirmed: true });

    const { secret } = await signInStaff(page, staff);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);
    await page.getByTestId("deactivate-reason").fill("U1 seam");
    await page.getByTestId("deactivate-user").click();
    await stepUpIfPrompted(page, secret);
    await expectAal2(page);
    await expect(page.getByTestId("user-status-card").getByTestId("user-status")).toHaveText(
      en["admin.users.status.deactivated"],
      { timeout: 15000 },
    );

    // D189 — the browser session is signed out at once now, so the seam is
    // called with the deactivated account's own bearer. A deactivated account is
    // refused BEFORE residency and before any field is judged.
    const session = await passwordGrant(scratch.email, scratch.password);
    const asScratch = bearerClient(session.access_token);
    const { error } = await asScratch.rpc("submit_listing", {
      p_listing_id: null,
      p_step: 1,
      p_category_id: "00000000-0000-0000-0000-000000000000",
      p_title: null,
      p_description: null,
      p_video_url: null,
      p_attributes: null,
      p_price_mode: null,
      p_price_amount: null,
      p_price_currency: null,
      p_price_period: null,
      p_poster_expires_at: null,
      p_coverage: null,
      p_contact_pref: null,
    });
    expect(error?.message ?? "").toContain("accountDeactivated");
  });

  test("AU-6 negative: a base user cannot call the status RPC", async ({ page }) => {
    const base = await leaseUser();
    const victim = await createUser({ confirmed: true });

    await switchUser(page, base.email, base.password);
    await gotoReady(page, "/");
    const message = (
      await pageDoor(page, "admin_set_account_status", {
        p_user_id: victim.id,
        p_status: "deactivated",
        p_reason: "should never work",
      })
    ).error;
    expect(message).toBe("permissionDenied");
  });
  test("AU-9 edit: staff edits display name and alias, activity records it", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const scratch = await createUser({ confirmed: true });
    const alias = `u1g${Date.now().toString(36)}`;

    const { secret } = await signInStaff(page, staff);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);

    await page.getByTestId("edit-display-name").fill("U1g Edited Name");
    await page.getByTestId("edit-seller-alias").fill(alias);
    await page.getByTestId("edit-save").click();
    await stepUpIfPrompted(page, secret);
    await expectAal2(page);

    await expect(page.getByTestId("edit-saved")).toBeVisible({ timeout: 15000 });
    await expectActivity(page, "user.profile_edit", scratch.id);

    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("edit-display-name")).toHaveValue("U1g Edited Name", {
      timeout: 15000,
    });
    await expect(page.getByTestId("edit-seller-alias")).toHaveValue(alias);
  });

  test("AU-10 edit: a duplicate alias is refused inline and nothing changes", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const holder = await createUser({ confirmed: true });
    const scratch = await createUser({ confirmed: true });
    const alias = `u1gdup${Date.now().toString(36)}`;

    const { secret } = await signInStaff(page, staff);

    await page.goto(`/admin/users/${holder.id}`);
    await waitForHydration(page);
    await page.getByTestId("edit-seller-alias").fill(alias);
    await page.getByTestId("edit-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("edit-saved")).toBeVisible({ timeout: 15000 });

    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);
    await page.getByTestId("edit-seller-alias").fill(alias);
    await page.getByTestId("edit-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("edit-error")).toHaveText(
      en["admin.users.edit.errorAliasTaken"],
      { timeout: 15000 },
    );

    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("edit-seller-alias")).toHaveValue("", { timeout: 15000 });
  });

  /** INC-1367: AU-12's scratch user is removed in a hook, which a body timeout does not skip (J3). */
  const au12Scratch: string[] = [];
  test.afterEach(async () => {
    for (const userId of au12Scratch.splice(0)) await destroyScratchWithAliases(userId);
  });

  /**
   * AU-12 — bundle 3 step 22. A reserved name (a protected handle, rule d)
   * is refused for want of a reason; a reason under ten characters is still
   * refused; ten or more sets it, and audit_log holds 'user.alias_assigned'
   * with the reason and the rule. The handle differs per project so the two
   * projects never contend for one name; the scratch user is removed in
   * the file's afterEach (its alias_history rows with it).
   */
  test("AU-12 edit: a reserved name needs a reason of ten characters", async ({
    page,
  }, testInfo) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const scratch = await createUser({ confirmed: true });
    au12Scratch.push(scratch.id);
    const alias = testInfo.project.name.includes("mobile") ? "awashbank" : "dashenbank";
    const reason = "Verified bank account e2e";
    const supabase = adminClient();
    const { secret } = await signInStaff(page, staff);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);

    await releaseStaleScratchAlias(alias);
    await page.getByTestId("edit-seller-alias").fill(alias);
    await page.getByTestId("edit-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("edit-error")).toHaveText(
      en["admin.users.edit.errorAliasReason"],
      { timeout: 15000 },
    );
    await expect(page.getByTestId("edit-alias-reason")).toBeVisible();

    await page.getByTestId("edit-alias-reason").fill("too short");
    await page.getByTestId("edit-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("edit-error")).toHaveText(
      en["admin.users.edit.errorAliasReason"],
      { timeout: 15000 },
    );
    const unchanged = await supabase
      .from("profiles")
      .select("seller_alias")
      .eq("user_id", scratch.id)
      .single();
    expect(unchanged.data?.seller_alias ?? null).toBeNull();

    await page.getByTestId("edit-alias-reason").fill(reason);
    await page.getByTestId("edit-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("edit-saved")).toBeVisible({ timeout: 15000 });

    const profile = await supabase
      .from("profiles")
      .select("seller_alias")
      .eq("user_id", scratch.id)
      .single();
    expect(profile.data?.seller_alias).toBe(alias);
    const audit = await supabase
      .from("audit_log")
      .select("meta")
      .eq("action", "user.alias_assigned")
      .eq("entity_id", scratch.id);
    if (audit.error) throw new Error(`[AU-12] audit read failed: ${audit.error.message}`);
    expect(audit.data).toHaveLength(1);
    expect(audit.data[0]!.meta).toMatchObject({ alias, rule: "d", reason });
  });

  test("AU-11 own row: no edit form on your own record", async ({ page }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");

    await signInStaff(page, staff);
    await page.goto(`/admin/users/${staff.id}`);
    await waitForHydration(page);

    await expect(page.getByTestId("own-account-note-edit")).toBeVisible({ timeout: 15000 });
    await expect(page.getByTestId("user-edit-form")).toHaveCount(0);
  });

  /**
   * Bundle 11 G2a (D118, D128, D132) — the Users list on the agreed blocks: the
   * page's heading in the header; the toolbar's order (search, Filters,
   * Columns); the status and the role as pills; the name locked in Columns;
   * the footer's page size kept across a reload.
   */
  test("AU-13 the users list on the agreed blocks: heading, toolbar, pills, Columns, page size", async ({
    page,
  }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    await signInStaff(page, staff);
    await gotoReady(page, "/admin/users");
    await expect(page.getByTestId("users-search")).toBeVisible({ timeout: 20000 });

    const header = page.getByTestId("users-header");
    await expect(header.getByRole("heading", { level: 1 })).toHaveText(en["admin.users.title"]);
    const toolbarOrder = await page.getByTestId("users-toolbar").evaluate((node) =>
      Array.from(node.querySelectorAll("[data-testid]"))
        .map((child) => child.getAttribute("data-testid"))
        .filter((id) => ["users-search", "users-filters", "users-columns"].includes(id ?? "")),
    );
    expect(toolbarOrder, "AU-13 the toolbar's order").toEqual([
      "users-search",
      "users-filters",
      "users-columns",
    ]);

    await page.getByTestId("users-filters").click();
    const panel = page.getByTestId("users-filters-panel");
    // Lovable bundle 3 (DEC-419) — a filter is one row with a select: its choices are in the
    // list the row opens. The first Escape closes the list, the second the panel.
    await panel.getByTestId("users-status-filter").click();
    await expect(panel.getByTestId("users-status-filter-all")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("Escape");
    await expect(panel.getByTestId("users-status-filter-list")).toHaveCount(0);
    await panel.getByTestId("users-role-filter").click();
    await expect(panel.getByTestId("users-role-filter-all")).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(panel.getByTestId("users-role-filter-admin")).toBeVisible({ timeout: 20000 });
    await page.keyboard.press("Escape");
    await expect(panel.getByTestId("users-role-filter-list")).toHaveCount(0);
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);

    await page.getByTestId("users-columns").click();
    await expect(page.getByTestId("users-columns-name")).toBeDisabled();
    await page.keyboard.press("Escape");

    await page.getByTestId("users-search").fill(staff.email);
    await expect(userRow(page, staff.id)).toBeVisible({ timeout: 15000 });
    await page.getByTestId("users-search").fill("");
    await page.getByTestId("users-pagination-size").selectOption("10");
    await expect(page.getByTestId("users-pagination-range")).toContainText("1–10", {
      timeout: 20000,
    });
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("users-pagination-size")).toHaveValue("10", { timeout: 20000 });
  });
});

test.describe("D189 deactivated staff", () => {
  test("AU-14 a deactivated staff account holds no permission: the staff door refuses it and has_permission answers false (D189)", async ({
    page,
  }) => {
    const staff = await leaseUser();
    await grantRole(staff.id, "admin");
    const scratch = await createUser({ confirmed: true });
    await grantRole(scratch.id, "admin");
    const admin = adminClient();
    const pair = { p_user_id: scratch.id, p_resource: "profiles", p_action: "view" };

    const before = await admin.rpc("has_permission", pair);
    expect(before.error, "AU-14: has_permission could not be read").toBeNull();
    expect(before.data, "AU-14: the admin role did not grant users:view").toBe(true);

    const { secret } = await signInStaff(page, staff);
    await page.goto(`/admin/users/${scratch.id}`);
    await waitForHydration(page);
    await page.getByTestId("deactivate-reason").fill("U1 D189");
    await page.getByTestId("deactivate-user").click();
    await stepUpIfPrompted(page, secret);
    await expectAal2(page);
    await expect(page.getByTestId("user-status-card").getByTestId("user-status")).toHaveText(
      en["admin.users.status.deactivated"],
      { timeout: 15000 },
    );

    const after = await admin.rpc("has_permission", pair);
    expect(after.error, "AU-14: has_permission could not be read").toBeNull();
    expect(after.data, "AU-14: a deactivated account still holds users:view").toBe(false);

    const session = await passwordGrant(scratch.email, scratch.password);
    const asScratch = bearerClient(session.access_token);
    const { error } = await asScratch.rpc("admin_set_account_status", {
      p_user_id: staff.id,
      p_status: "deactivated",
      p_reason: "e2e",
    });
    expect(error?.message).toBe("accountDeactivated");
  });
});
