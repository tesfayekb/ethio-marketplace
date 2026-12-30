import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { asPerson, pageDoor } from "./helpers/door-callers";
import { isCardTwin, projectLayoutOf } from "./helpers/layout";

import { en } from "../src/i18n/locales/en";
import { dateFormatter, formatNumber } from "../src/lib/format";
import { fill } from "../src/lib/fill";
import { ownValue } from "../src/lib/own-key";
import { formatCountryName } from "../src/lib/reader-locale";
import { relativeTime } from "../src/lib/relative-time";
import type { MessageKey } from "../src/i18n";
import {
  BAND_KEY,
  DECISION_KEY,
  FAILURE_KEY,
  STAGE_KEY,
} from "../src/features/admin-safety/overview-words";
import { DIAL_WORDS } from "../src/features/admin-safety/dial-words";
import { POLICY_WORDS } from "../src/features/admin-safety/policy-words";
import { doorAnswer } from "./helpers/door-answer";
import { CRAWL_WIDTHS } from "./helpers/failure-crawl";
import { openPipelineMarket, reapRoles } from "./helpers/screening-moves";
import {
  appealsOf,
  asked,
  heldAd,
  plantVerdict,
  reapScreening,
  scratchFreshSeller,
  plantPolicyCode,
  scratchMarket,
  scratchSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { asStaff, signInStaff } from "./helpers/staff-factor";

import { leaseSeller, RUN, rand, stopPageBeforePurge } from "./helpers/posting";
import { whilePageLives } from "./helpers/route-guard";
import {
  gotoReady,
  signInViaSession,
  signInJobSuperAdmin,
  stepUpIfPrompted,
  expectNoHorizontalOverflow,
  menuIsOverlay,
  adminMenuRow,
  settled,
  waitForHydration,
} from "./helpers/ui";
import { adminClient, grantScratchRole, leaseUser } from "./helpers/users";

/**
 * Bundle 13, turn 1 — THE AI SWITCHES AND METER (D158, INC-600), at the doors.
 *
 * SV-1 a seller can neither read nor change a switch, call the meter or read its tables.
 * SV-2 the super admin reads the listed features and changes a switch; the door refuses
 *      an unknown feature and a bad budget, and writes its audit row.
 * SV-3 the meter on the app's own connection (the service role, as the routes call it):
 *      calls and units on today's row, the 80 % and 100 % audit rows, off at the budget,
 *      the gate's answer, bad units and an unknown feature refused.
 * SV-4 (turn 5) the page Admin › Services › AI lists the features with their state,
 *      spend and price; Edit opens the editor, where photo screening's switch says what
 *      switching it off does (turn 6).
 *      It only READS: no real switch row is written (G27); the door's writes are SV-2's.
 * SV-5 (turn 14) the spend by day: the door answers the last 30 UTC days of the listed
 *      features, newest first, with no scratch row, and refuses a window outside 1–92
 *      days; the page shows each feature's line of what it does and, under the table,
 *      the days with a picker of the listed features. Read only (G27).
 *
 * G27: no real switch row is changed. Every change is made on a scratch feature named
 * e2e-sv-…, which no code path names and the admin list leaves out; it is deleted in
 * the file's afterEach (its day rows cascade; audit rows are append-only and stay).
 * SV-6 the editor saves a scratch feature's price through the second factor; the list's answer
 *      is passed through with that feature's stored row added, since the door leaves it out.
 * ASF-1 Overview against its caller's real door at 360, 768 and 1280.
 * ASF-2 a scratch staff role without screening permissions is refused at all four pages.
 * ASF-3 Dials against the real door, read only, unsealed and private values protected.
 * ASF-4 a retired scratch policy code is added, edited and read back through the second factor.
 * ASF-5 a stop-only scratch staff role stops and reads the door's closed-count words.
 * SPD-1 a scratch code's meaning is set in its own dialog through the second factor (Part D, D1).
 * SPD-2 a real pinned code shows its pin and its meaning's control, without the editor's Edit (read only).
 * SPD-3 a planted second-judge refusal is marked wrong on Readings and moves to the marked list (D2).
 * SPD-4 a staffer who is the ad's seller is refused the mark in its words; nothing is marked.
 * SPD-5 (in the AI describe) a scratch feature's day budget is set, then cleared, in its dialog (D3).
 * ASF-4 and ASF-5 change shared screening state and run alone; no dial is sealed,
 * no market is opened and no fixture holds a real pass mark. Form: SV-6.
 */

const TWIN_BOUNDARY = 1024;

/**
 * INC-1369 — a refused call names a scratch key, never a real one: a door that stopped refusing
 * would then write nothing on the switches every lane shares (CF-E2E-AI-1).
 */
const NO_SUCH_FEATURE = "e2e-sv-no-such-feature";

/**
 * The rows the AI page lists: the six features of turn 1, background removal (bundle 13 turn 12,
 * D155b), the two screening judges, which the page names since Lovable's part D turn D3, and the
 * two judges a language's test asks (stage 2 B7), the ad translation (stage 2 B8), the desk assistant with the under-18 check (stage 3 x2), and the words a search finds nothing by (stage 5 C5W2). The exact-list assertions, SV-4's name loop and
 * the count of SV-5's day picker (these and "All features") read this list, never a number (S1082).
 */
const LISTED_FEATURES = [
  "ad_translation",
  "age_check",
  "background_removal",
  "category_icons",
  "category_images",
  "desk_assistant",
  "name_check",
  "photo_screen",
  "screening_first",
  "screening_second",
  "screening_test_first",
  "screening_test_second",
  "search_words",
  "translations",
  "writing_helper",
];

interface RpcAnswer {
  data: unknown;
  error: string | null;
}

/** Reads a table as the signed-in page's own user. */
async function selectAsPage(page: Page, table: string): Promise<RpcAnswer> {
  return page.evaluate(async (table) => {
    const client = (
      window as unknown as {
        __ethioSupabase: {
          from: (name: string) => {
            select: (
              columns: string,
            ) => Promise<{ data: unknown; error: { message: string } | null }>;
          };
        };
      }
    ).__ethioSupabase;
    const { data, error } = await client.from(table).select("*");
    return { data, error: error ? error.message : null };
  }, table);
}

function scratchFeature(): string {
  return `e2e-sv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * INC-1367 — every scratch feature a test seeds is named here the moment it is made and removed by
 * the file's afterEach, which a body timeout does not skip (J3); no test removes one in a finally.
 */
const scratchFeatures: string[] = [];

async function seedScratch(
  feature: string,
  row: { price: number; budget: number | null; unit?: "call" | "character" },
) {
  scratchFeatures.push(feature);
  const { error } = await adminClient()
    .from("ai_features")
    .insert({
      feature,
      unit_cost_microusd: row.price,
      monthly_budget_cents: row.budget,
      ...(row.unit === undefined ? {} : { unit: row.unit }),
    });
  if (error) throw new Error(`[e2e:sv] seeding ${feature} failed: ${error.message}`);
}

async function dropScratch(feature: string) {
  const { error } = await adminClient().from("ai_features").delete().eq("feature", feature);
  if (error) throw new Error(`[e2e:sv] removing ${feature} failed: ${error.message}`);
}

async function readScratch(feature: string) {
  const { data, error } = await adminClient()
    .from("ai_features")
    .select("*")
    .eq("feature", feature)
    .single();
  if (error || !data) throw new Error(`[e2e:sv] reading ${feature} failed: ${error?.message}`);
  return data;
}

/** A scratch feature's stored row in `admin_ai_features`' shape; it has no spend rows. */
function doorRowOf(row: Awaited<ReturnType<typeof readScratch>>) {
  return {
    feature: row.feature,
    on: row.enabled,
    off_reason: row.off_reason,
    off_at: row.off_at,
    monthly_budget_cents: row.monthly_budget_cents,
    unit: row.unit,
    unit_cost_microusd: row.unit_cost_microusd,
    alert_level: row.alert_level,
    updated_at: row.updated_at,
    month_spent_microusd: 0,
    month_calls: 0,
    month_units: 0,
    today_calls: 0,
    // Stage 2 B3, Part E — the day budget's two keys: a scratch feature has none set and no spend today.
    today_spent_microusd: 0,
    daily_budget_cents: row.daily_budget_cents,
    // cursor-stage2-scr (A6) — the feature's provider, and whether that provider's stop holds it.
    provider: row.provider,
    paused: false,
  };
}

/**
 * INC-608 — the feature's audit rows in the order they were written. Rows one
 * call writes share its transaction's `now()` (at 100 % the alert and the
 * switch-off), so their order is broken by the action's name, never left to the
 * index's order of equal times.
 */
async function auditActions(feature: string): Promise<string[]> {
  const { data, error } = await adminClient()
    .from("audit_log")
    .select("action")
    .eq("entity_type", "ai_feature")
    .eq("entity_id", feature)
    .order("created_at", { ascending: true })
    .order("action", { ascending: true });
  if (error) throw new Error(`[e2e:sv] reading the audit rows failed: ${error.message}`);
  return (data ?? []).map((row) => row.action);
}

/** The scratch staff roles of the day budget's tests: removed in afterEach. */
const dayRoles: string[] = [];

test.describe("ADMIN › SERVICES — the AI switches and meter (D158)", () => {
  test("SV-1 a seller can neither read nor change a switch, call the meter or read its tables", async ({
    page,
  }) => {
    const seller = await leaseSeller();
    await signInViaSession(page, seller.email, seller.password);
    await gotoReady(page, "/");

    const list = await pageDoor(page, "admin_ai_features", {});
    expect(list.error).toBe("permissionDenied");
    // Bundle 13 turn 14 — nor the spend by day.
    const days = await pageDoor(page, "admin_ai_spend_days", { p_days: 30 });
    expect(days.error).toBe("permissionDenied");

    const set = await pageDoor(page, "admin_set_ai_feature", {
      p_feature: NO_SUCH_FEATURE,
      p_enabled: false,
      p_monthly_budget_cents: null,
      p_unit_cost_microusd: 3000,
    });
    expect(set.error).toBe("permissionDenied");

    // The meter's doors are the service role's alone: not executable for a browser role.
    const gate = await pageDoor(page, "ai_feature_gate", { p_feature: "writing_helper" });
    expect(gate.error ?? "").toContain("permission denied");
    const spend = await pageDoor(page, "ai_record_spend", {
      p_feature: NO_SUCH_FEATURE,
      p_units: 1,
    });
    expect(spend.error ?? "").toContain("permission denied");

    for (const table of ["ai_features", "ai_spend_days"]) {
      const read = await selectAsPage(page, table);
      expect(read.error ?? "", `${table} read`).toContain("permission denied");
    }
  });

  test("SV-2 the super admin reads the listed features and changes a switch through its door", async ({
    page,
  }) => {
    const feature = scratchFeature();
    await seedScratch(feature, { price: 1000, budget: null });
    const admin = await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin");

    const list = await pageDoor(page, "admin_ai_features", {});
    expect(list.error).toBeNull();
    const rows = list.data as { feature: string; unit: string; on: boolean }[];
    // The listed features, and never a test's scratch row.
    expect(rows.map((row) => row.feature).sort()).toEqual(LISTED_FEATURES);
    expect(rows.find((row) => row.feature === "translations")?.unit).toBe("character");
    expect(rows.find((row) => row.feature === "photo_screen")?.on).toBe(true);

    const refused = async (args: Record<string, unknown>) =>
      (
        await pageDoor(page, "admin_set_ai_feature", {
          p_feature: feature,
          p_enabled: true,
          p_monthly_budget_cents: null,
          p_unit_cost_microusd: 1000,
          ...args,
        })
      ).error;
    // Bundle 13 turn 6 — photo screening may be switched off (new photos are held for
    // staff), so its refusal is gone; the real row is never switched by a test (G27).
    expect(await refused({ p_feature: "e2e-sv-no-such-feature" })).toBe("unknownFeature");
    expect(await refused({ p_monthly_budget_cents: -1 })).toBe("badValue:budget");
    expect(await refused({ p_unit_cost_microusd: -1 })).toBe("badValue:unitCost");

    const off = await pageDoor(page, "admin_set_ai_feature", {
      p_feature: feature,
      p_enabled: false,
      p_monthly_budget_cents: 500,
      p_unit_cost_microusd: 1234,
    });
    expect(off.error).toBeNull();
    let row = await readScratch(feature);
    expect(row.enabled).toBe(false);
    expect(row.off_reason).toBe("staff");
    expect(row.monthly_budget_cents).toBe(500);
    expect(row.unit_cost_microusd).toBe(1234);
    expect(row.updated_by).toBe(admin.user.id);

    const on = await pageDoor(page, "admin_set_ai_feature", {
      p_feature: feature,
      p_enabled: true,
      p_monthly_budget_cents: null,
      p_unit_cost_microusd: 1234,
    });
    expect(on.error).toBeNull();
    row = await readScratch(feature);
    expect(row.enabled).toBe(true);
    expect(row.off_reason).toBeNull();
    expect(row.monthly_budget_cents).toBeNull();

    expect(await auditActions(feature)).toEqual(["ai.feature_set", "ai.feature_set"]);
  });

  test("SV-3 the meter on the app's own connection: today's row, the alerts and off at the budget", async () => {
    const feature = scratchFeature();
    // A price of 1,000 millionths of a dollar a unit and a budget of 1 cent (10,000).
    await seedScratch(feature, { price: 1000, budget: 1 });
    const service = adminClient();
    const gate = async () => {
      const { data, error } = await service.rpc("ai_feature_gate", { p_feature: feature });
      expect(error).toBeNull();
      return data as { on: boolean; off_reason: string | null };
    };
    const spend = async (units: number) => {
      const { data, error } = await service.rpc("ai_record_spend", {
        p_feature: feature,
        p_units: units,
      });
      expect(error).toBeNull();
      return data as { on: boolean; alert_level: number; spent_microusd: number };
    };

    expect(await gate()).toMatchObject({ on: true, off_reason: null });
    expect(await spend(5)).toMatchObject({ on: true, alert_level: 0, spent_microusd: 5000 });
    expect(await spend(3)).toMatchObject({ on: true, alert_level: 80, spent_microusd: 8000 });
    expect(await spend(2)).toMatchObject({ on: false, alert_level: 100, spent_microusd: 10000 });
    expect(await gate()).toMatchObject({ on: false, off_reason: "budget" });

    const { data: days, error: daysError } = await service
      .from("ai_spend_days")
      .select("calls, units, cost_microusd")
      .eq("feature", feature);
    expect(daysError).toBeNull();
    // Summed over the feature's day rows: a run that crosses UTC midnight has two.
    const total = (days ?? []).reduce(
      (sum, day) => ({
        calls: sum.calls + day.calls,
        units: sum.units + day.units,
        cost: sum.cost + day.cost_microusd,
      }),
      { calls: 0, units: 0, cost: 0 },
    );
    expect(total).toEqual({ calls: 3, units: 10, cost: 10000 });

    expect(await auditActions(feature)).toEqual([
      "ai.budget_alert",
      "ai.budget_alert",
      "ai.budget_off",
    ]);

    const bad = await service.rpc("ai_record_spend", { p_feature: feature, p_units: -1 });
    expect(bad.error?.message).toBe("badValue:units");
    const unknown = await service.rpc("ai_feature_gate", { p_feature: "e2e-sv-no-such-feature" });
    expect(unknown.error?.message).toBe("unknownFeature");
  });

  /**
   * Bundle 13 turn 5 (D158) — the page. Below 1024 px the table is drawn as cards
   * (`cardUntil="lg"`), so every row is read inside the twin on screen.
   */
  test("SV-4 the page Admin › Services › AI lists the features, and photo screening's switch says what off does", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/ai");
    await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
    const cards = isCardTwin(page, TWIN_BOUNDARY);
    // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
    const surface: Locator = cards
      ? page.getByTestId("data-table-cards")
      : page.getByRole("table", { name: en["admin.ai.caption"] });

    for (const feature of LISTED_FEATURES) {
      const key = `admin.ai.feature.${feature}` as keyof typeof en;
      await expect(
        surface.getByTestId(`ai-${feature}-name`),
        `SV-4: ${feature} is not listed by its name`,
      ).toHaveText(en[key], { timeout: 20_000 });
      await expect(surface.getByTestId(`ai-${feature}-state`)).toBeVisible();
      await expect(surface.getByTestId(`ai-${feature}-spend`)).toBeVisible();
    }
    await expect(surface.getByTestId("ai-photo_screen-state")).toHaveText(en["admin.ai.state.on"]);
    await expect(surface.getByTestId("ai-translations-price")).toContainText(
      en["admin.ai.price.perMillion"].replace("{price}", "").trim(),
    );
    await expect(surface.getByTestId("ai-writing_helper-price")).toContainText(
      en["admin.ai.price.perCall"].replace("{price}", "").trim(),
    );

    // The row's one action opens the editor; Cancel writes nothing.
    const actions = surface.getByTestId(
      cards ? "ai-photo_screen-actions" : "ai-photo_screen-actions-cell",
    );
    await actions.getByTestId("ai-actions-photo_screen-edit").click();
    const editor = page.getByTestId("ai-editor");
    await expect(editor).toBeVisible({ timeout: 20_000 });
    await expect(editor.getByTestId("ai-editor-feature")).toHaveText(
      en["admin.ai.feature.photo_screen"],
    );
    await expect(editor.getByTestId("ai-editor-on")).toBeChecked();
    await expect(editor.getByTestId("ai-editor-on")).toBeEnabled();
    await expect(editor.getByTestId("ai-editor-screening-note")).toHaveText(
      en["admin.ai.field.screeningOffNote"],
    );
    await editor.getByTestId("ai-editor-cancel").click();
    await expect(editor).toHaveCount(0);
  });

  /** The scratch features of every test above: removed in a hook, which a body timeout does not skip (J3). */
  test.afterEach(async ({ page }) => {
    await reapRoles(dayRoles);
    if (scratchFeatures.length === 0) return;
    await page.unroute("**/rest/v1/rpc/admin_ai_features*");
    for (const feature of scratchFeatures.splice(0)) await dropScratch(feature);
  });

  /**
   * Cursor stage 2 B3, Part E — the day budget's door. G27: no real feature row is written, so the
   * writes are a scratch feature's; the reader leaves a scratch row out, so its answer is checked on
   * the real rows' shape (read only) and on the table.
   */
  test("SDB-1 a holder of services:manage sets a feature's day budget with the second factor; the gate holds the feature at the budget, and a clear lets it go", async () => {
    const feature = scratchFeature();
    await seedScratch(feature, { price: 1000, budget: null });
    const manager = await scratchStaffer(dayRoles, [
      ["services", "manage"],
      ["services", "view"],
    ]);
    const service = adminClient();
    const gate = async () => {
      const { data, error } = await service.rpc("ai_feature_gate", { p_feature: feature });
      expect(error).toBeNull();
      return data as { on: boolean; off_reason: string | null };
    };
    const before = await readScratch(feature);
    expect(before.daily_budget_cents, "SDB-1: a new feature has no day budget").toBeNull();

    // The reader's rows carry the two keys beside today's spend (a real row's shape, read only).
    const list = await manager.staff.rpc("admin_ai_features");
    expect(list.error).toBeNull();
    const rows = list.data as Record<string, unknown>[];
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(typeof row["today_spent_microusd"]).toBe("number");
      expect(
        row["daily_budget_cents"] === null || typeof row["daily_budget_cents"] === "number",
      ).toBe(true);
    }

    // 1 cent a day; the price is 1,000 millionths of a dollar a unit, so ten units spend it.
    const set = await manager.staff.rpc("admin_set_ai_day_budget", {
      p_feature: feature,
      p_daily_budget_cents: 1,
    });
    expect(set.error).toBeNull();
    expect(set.data).toEqual({ ok: true, feature, daily_budget_cents: 1 });
    const row = await readScratch(feature);
    expect(row.daily_budget_cents).toBe(1);
    expect(row.updated_by).toBe(manager.id);
    expect({
      ...row,
      daily_budget_cents: null,
      updated_at: before.updated_at,
      updated_by: before.updated_by,
    }).toEqual(before);
    expect(await gate()).toMatchObject({ on: true, off_reason: null });
    const spent = await service.rpc("ai_record_spend", { p_feature: feature, p_units: 10 });
    expect(spent.error).toBeNull();
    expect(await gate(), "SDB-1: the day's spend is at the budget").toMatchObject({
      on: false,
      off_reason: "budget",
    });
    // the feature's own switch is untouched: the hold is the day's
    expect((await readScratch(feature)).enabled).toBe(true);

    const cleared = await manager.staff.rpc("admin_set_ai_day_budget", {
      p_feature: feature,
      p_daily_budget_cents: null,
    });
    expect(cleared.error).toBeNull();
    expect((await readScratch(feature)).daily_budget_cents).toBeNull();
    expect(await gate(), "SDB-1: a cleared budget lets the feature go").toMatchObject({ on: true });

    // 0 holds the feature at once
    expect(
      (
        await manager.staff.rpc("admin_set_ai_day_budget", {
          p_feature: feature,
          p_daily_budget_cents: 0,
        })
      ).error,
    ).toBeNull();
    expect(await gate()).toMatchObject({ on: false, off_reason: "budget" });

    const audit = await service
      .from("audit_log")
      .select("meta")
      .eq("action", "ai.day_budget_set")
      .eq("entity_type", "ai_feature")
      .eq("entity_id", feature)
      .order("created_at", { ascending: true });
    expect(audit.error).toBeNull();
    expect((audit.data ?? []).map((entry) => entry.meta)).toEqual([
      { feature, before: null, after: 1 },
      { feature, before: 1, after: null },
      { feature, before: null, after: 0 },
    ]);
  });

  test("SDB-2 a value outside 0 to 100000000, an unknown feature, no permission and no second factor are refused with nothing written", async () => {
    const feature = scratchFeature();
    await seedScratch(feature, { price: 1000, budget: null });
    const manager = await scratchStaffer(dayRoles, [["services", "manage"]]);
    const viewer = await scratchStaffer(dayRoles, [["services", "view"]]);
    const member = await asPerson(await leaseUser());
    const before = await readScratch(feature);
    const args = { p_feature: feature, p_daily_budget_cents: 5 };
    for (const bad of [-1, 100_000_001]) {
      expect(
        (await manager.staff.rpc("admin_set_ai_day_budget", { ...args, p_daily_budget_cents: bad }))
          .error,
      ).toBe("badValue:dayBudget");
    }
    expect(
      (await manager.staff.rpc("admin_set_ai_day_budget", { ...args, p_feature: "e2e-sdb-none" }))
        .error,
    ).toBe("unknownFeature");
    expect((await viewer.staff.rpc("admin_set_ai_day_budget", args)).error).toBe(
      "permissionDenied",
    );
    expect((await member.rpc("admin_set_ai_day_budget", args)).error).toBe("permissionDenied");
    expect((await manager.signedIn.rpc("admin_set_ai_day_budget", args)).error).toMatch(
      /^step-up required/,
    );
    expect(await readScratch(feature), "SDB-2: a refusal wrote the row").toEqual(before);
    expect(await auditActions(feature), "SDB-2: a refusal left an audit row").toEqual([]);
    // the limits themselves are allowed
    for (const edge of [0, 100_000_000]) {
      expect(
        (
          await manager.staff.rpc("admin_set_ai_day_budget", {
            ...args,
            p_daily_budget_cents: edge,
          })
        ).error,
      ).toBeNull();
    }
  });

  test("SV-6 the AI editor saves a price through the second factor, keeps the switch and budget it was not asked to change, and shows the saved price when reopened uf:A27.4", async ({
    page,
  }) => {
    const feature = scratchFeature();
    const price = 20;
    const next = 19;
    await seedScratch(feature, { price, budget: 1500, unit: "character" });
    const before = await readScratch(feature);
    // G27: the list's door leaves a scratch feature out, so its answer is passed through with
    // the scratch feature's own stored row added; the editor's save reaches the real door.
    await page.route(
      "**/rest/v1/rpc/admin_ai_features*",
      whilePageLives(async (route) => {
        const response = await route.fetch();
        const rows: unknown = await response.json();
        if (!Array.isArray(rows)) throw new Error("[e2e:sv] admin_ai_features: not a list");
        await route.fulfill({ response, json: [...rows, doorRowOf(await readScratch(feature))] });
      }),
    );
    const { secret } = await signInJobSuperAdmin(page);
    const openEditor = async () => {
      await gotoReady(page, "/admin/ai");
      const cards = isCardTwin(page, TWIN_BOUNDARY);
      const surface: Locator = cards
        ? page.getByTestId("data-table-cards")
        : page.getByRole("table", { name: en["admin.ai.caption"] });
      await surface
        .getByTestId(cards ? `ai-${feature}-actions` : `ai-${feature}-actions-cell`)
        .getByTestId(`ai-actions-${feature}-edit`)
        .click();
      const editor = page.getByTestId("ai-editor");
      await expect(editor).toBeVisible({ timeout: 20_000 });
      return editor;
    };
    const save = async (value: number) => {
      const editor = await openEditor();
      await editor.getByTestId("ai-editor-price").fill(String(value));
      await editor.getByTestId("ai-editor-save").click();
      await stepUpIfPrompted(page, secret);
      await expect(editor).toHaveCount(0, { timeout: 20_000 });
      await expect
        .poll(async () => Number((await readScratch(feature)).unit_cost_microusd), {
          timeout: 20_000,
        })
        .toBe(value);
    };
    const editor = await openEditor();
    if (before.enabled) await expect(editor.getByTestId("ai-editor-on")).toBeChecked();
    else await expect(editor.getByTestId("ai-editor-on")).not.toBeChecked();
    await expect(editor.getByTestId("ai-editor-price")).toHaveValue(String(price));
    await editor.getByTestId("ai-editor-cancel").click();

    await save(next);
    const saved = await readScratch(feature);
    expect(saved.enabled, "the save switched the feature").toBe(before.enabled);
    expect(saved.monthly_budget_cents, "the save dropped the budget").toBe(
      before.monthly_budget_cents,
    );
    const reopened = await openEditor();
    await expect(reopened.getByTestId("ai-editor-price")).toHaveValue(String(next));
    await reopened.getByTestId("ai-editor-cancel").click();
  });

  test("SV-5 the spend by day: the last 30 days of the listed features, newest first; the page shows it under the table", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin");

    const answer = await pageDoor(page, "admin_ai_spend_days", { p_days: 30 });
    expect(answer.error).toBeNull();
    const rows = answer.data as {
      feature: string;
      day: string;
      calls: number;
      units: number;
      cost_microusd: number;
    }[];
    const today = new Date().toISOString().slice(0, 10);
    const first = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
    for (const row of rows) {
      expect(LISTED_FEATURES, `SV-5: ${row.feature} is not a listed feature`).toContain(
        row.feature,
      );
      expect(row.day >= first && row.day <= today, `SV-5: ${row.day} is outside the window`).toBe(
        true,
      );
      for (const value of [row.calls, row.units, row.cost_microusd]) {
        expect(Number.isInteger(value) && value >= 0, `SV-5: ${JSON.stringify(row)}`).toBe(true);
      }
    }
    const order = rows.map((row) => row.day);
    expect(order, "SV-5: the days are not newest first").toEqual([...order].sort().reverse());
    for (const days of [0, 93]) {
      const refused = await pageDoor(page, "admin_ai_spend_days", { p_days: days });
      expect(refused.error, `SV-5: a ${days}-day window`).toBe("badValue:days");
    }

    await gotoReady(page, "/admin/ai");
    await expect(page.getByTestId("admin-section-ai")).toBeVisible({ timeout: 20_000 });
    const cards = isCardTwin(page, TWIN_BOUNDARY);
    // Bundle 13 turn 14 — the spend by day below is a table too: the features' table is named by its caption.
    const surface: Locator = cards
      ? page.getByTestId("data-table-cards")
      : page.getByRole("table", { name: en["admin.ai.caption"] });
    await expect(surface.getByTestId("ai-background_removal-about")).toHaveText(
      en["admin.ai.about.background_removal"],
      { timeout: 20_000 },
    );
    const section = page.getByTestId("ai-days");
    await expect(section).toBeVisible();
    await expect(section.getByTestId("ai-days-feature").locator("option")).toHaveCount(
      LISTED_FEATURES.length + 1,
    );
    if (rows.length === 0) {
      await expect(section.getByTestId("ai-days-empty")).toBeVisible();
    } else {
      // The section is drawn once (no table-and-cards twin), so its first row is its own.
      await expect(section.getByTestId("ai-days-row").nth(0)).toBeVisible();
      await expect(section.getByTestId("ai-days-total")).toBeVisible();
    }
  });

  test("SPD-5 a holder of services:manage sets a scratch feature's day budget in its dialog with the second factor, then clears it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const feature = scratchFeature();
    await seedScratch(feature, { price: 1000, budget: null });
    expect(
      (await readScratch(feature)).daily_budget_cents,
      "SPD-5: no day budget at first",
    ).toBeNull();
    // G27: the list's door leaves a scratch feature out, so its answer is passed through with the
    // scratch feature's own stored row added (SV-6's form); the dialog's save reaches the real door.
    await page.route(
      "**/rest/v1/rpc/admin_ai_features*",
      whilePageLives(async (route) => {
        const response = await route.fetch();
        const rows: unknown = await response.json();
        if (!Array.isArray(rows)) throw new Error("[e2e:spd] admin_ai_features: not a list");
        await route.fulfill({ response, json: [...rows, doorRowOf(await readScratch(feature))] });
      }),
    );
    const manager = await leaseUser();
    await grantScratchRole(
      manager.id,
      [
        ["admin_panel", "access"],
        ["services", "view"],
        ["services", "manage"],
      ],
      dayRoles,
    );
    const { secret } = await signInStaff(page, manager);
    const table = page.getByRole("table", { name: en["admin.ai.caption"] });
    const day = table.getByTestId(`ai-${feature}-day`);
    const openDialog = async () => {
      await table
        .getByTestId(`ai-${feature}-actions-cell`)
        .getByTestId(`ai-actions-${feature}-more`)
        .click();
      await page.getByTestId(`ai-actions-${feature}-more-dayBudget`).click();
      const dialog = page.getByTestId("ai-day-budget");
      await expect(dialog).toBeVisible({ timeout: 20_000 });
      return dialog;
    };
    const [noneHead, noneTail] = en["admin.ai.day.noBudget"].split("{spent}");
    const [ofHead] = en["admin.ai.day.ofBudget"].split("{spent}");

    await gotoReady(page, "/admin/ai");
    await expect(day).toContainText(noneTail?.trim() ?? "", { timeout: 20_000 });
    const set = await openDialog();
    await expect(set.getByTestId("ai-day-budget-input")).toHaveValue("");
    await set.getByTestId("ai-day-budget-input").fill("2.50");
    await set.getByTestId("ai-day-budget-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(set).toHaveCount(0, { timeout: 20_000 });
    await expect
      .poll(async () => (await readScratch(feature)).daily_budget_cents, { timeout: 20_000 })
      .toBe(250);
    await expect(day).toContainText(ofHead ?? "", { timeout: 20_000 });
    await expect(day).toContainText("2.50");

    const clear = await openDialog();
    await expect(clear.getByTestId("ai-day-budget-input")).toHaveValue("2.50");
    await clear.getByTestId("ai-day-budget-input").fill("");
    await clear.getByTestId("ai-day-budget-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(clear).toHaveCount(0, { timeout: 20_000 });
    await expect
      .poll(async () => (await readScratch(feature)).daily_budget_cents, { timeout: 20_000 })
      .toBeNull();
    await expect(day).toContainText(noneTail?.trim() ?? "", { timeout: 20_000 });
    await expect(day).toContainText(noneHead ?? "");
    await expect(day).not.toContainText("2.50");
  });
});

type WaitingRow = { count: number; oldest_seconds: number | null };
type OverviewAnswer = {
  jobs_waiting: { stage: string; band: string; count: number }[];
  jobs_failed: {
    count: number;
    rows: {
      job_id: string;
      listing_id: string;
      stage: string;
      tries: number;
      failure: string | null;
      at: string;
    }[];
  };
  decided_1d: { decision: string; count: number }[];
  decided_7d: { decision: string; count: number }[];
  automatic_7d: number;
  person_7d: number;
  automatic_share_7d: number | null;
  held: WaitingRow;
  appeals_for_person: WaitingRow;
  blocked_1d: number;
  switches: { site: boolean | null; markets: { country: string; on: boolean }[] };
  pass_marks_set: boolean;
};

type DialAnswer = {
  dial: string;
  country: string | null;
  is_switch: boolean;
  sealed: boolean;
  private: boolean;
  set?: boolean;
  value?: number;
  floor?: number;
  ceiling?: number;
};

type PolicyAnswer = { code: string; kind: string; country: string | null; active: boolean };

const TABLE_BOUNDARY = 1024;

function mappedWord(map: Readonly<Record<string, MessageKey>>, value: string): string {
  const key = ownValue(map, value);
  return key === undefined ? value : en[key];
}

function twinId(page: Page, id: string): string {
  return isCardTwin(page, TABLE_BOUNDARY) ? `${id}-card` : id;
}

type ExceptionKind = "held" | "appeal";
type ExceptionDecision = "release" | "refuse" | "uphold" | "overturn";

/**
 * INC-1503 — opens an admin section by its menu row, where the menu draws it (the drawer below
 * 768 px, the group's side panel from it), through the one reader of a section's row.
 */
async function openFromMenu(page: Page, id: string) {
  await adminMenuRow(
    page,
    id,
    async (row, kind) => {
      if (kind !== "row") return;
      await expect(row).toBeVisible({ timeout: 15_000 });
      if (!menuIsOverlay(page)) await settled(page);
      await row.click();
    },
    { leave: false },
  );
}

/** INC-1503 — the menu draws none of these sections' rows, in the drawer, the rail or the panel. */
async function expectNotOffered(page: Page, ids: string[]) {
  for (const id of ids)
    await adminMenuRow(page, id, async (row, kind) => {
      if (kind === "row") await expect(row).toHaveCount(0);
    });
}

/** Opens one of the two new sections through the admin menu, never through its address. */
async function openSafetyFromMenu(
  page: Page,
  id: "safetyExceptions" | "safetyLog",
  path: string,
  door: "admin_screening_exceptions" | "admin_screening_log",
) {
  await gotoReady(page, "/admin");
  const answered = page.waitForResponse(
    (response) =>
      response.url().includes(`/rest/v1/rpc/${door}`) && response.request().method() === "POST",
    { timeout: 30_000 },
  );
  await openFromMenu(page, id);
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await waitForHydration(page);
  expect((await answered).ok(), `${id}: the page's own ${door} call`).toBe(true);
}

/** Finds a scratch row through the list's own pager; its new row need not be on the oldest page. */
async function exceptionRow(page: Page, kind: ExceptionKind, id: string): Promise<Locator> {
  const prefix = `safety-exceptions-${kind}`;
  await expect(page.getByTestId(`${prefix}-total`)).toBeVisible({ timeout: 20_000 });
  for (;;) {
    const row = page.getByTestId(twinId(page, `${prefix}-row-${id}`));
    if ((await row.count()) === 1) {
      await expect(row).toBeVisible({ timeout: 20_000 });
      return row;
    }
    const next = page
      .getByTestId(prefix)
      .getByRole("button", { name: en["prim.table.next"], exact: true });
    // INC-1608 — Next is dead until the list's read has answered (its total is drawn from that
    // answer alone): on every turn of the walk the pager is sampled only while the total stands.
    await expect(
      page.getByTestId(`${prefix}-total`),
      `${kind}: the list's own read drew its total`,
    ).toBeVisible({ timeout: 20_000 });
    if (await next.isDisabled()) throw new Error(`[e2e:asf] ${kind} row ${id} is not listed`);
    const answered = page.waitForResponse(
      (response) =>
        response.url().includes("/rest/v1/rpc/admin_screening_exceptions") &&
        response.request().method() === "POST",
      { timeout: 20_000 },
    );
    await next.click();
    expect((await answered).ok(), `${kind}: the next exception page`).toBe(true);
    await expect(page.getByTestId(`${prefix}-loading`)).toHaveCount(0);
  }
}

const EXCEPTION_NOTICE = {
  release: "admin.safety.exceptions.done.released",
  refuse: "admin.safety.exceptions.done.refused",
  uphold: "admin.safety.exceptions.done.upheld",
  overturn: "admin.safety.exceptions.done.overturned",
} as const;

/** Makes one listed decision through its menu, reason and second factor, then watches its row leave. */
async function decideAtExceptions(
  page: Page,
  secret: string,
  kind: ExceptionKind,
  id: string,
  action: ExceptionDecision,
) {
  const prefix = `safety-exceptions-${kind}`;
  const row = await exceptionRow(page, kind, id);
  const actions = page.getByTestId(
    isCardTwin(page, TABLE_BOUNDARY)
      ? `${prefix}-row-${id}-actions`
      : `${prefix}-row-${id}-actions-cell`,
  );
  await actions.getByTestId(`${prefix}-actions-${id}-more`).click();
  await page.getByTestId(`${prefix}-actions-${id}-more-${action}`).click();
  const dialog = page.getByTestId("safety-exceptions-confirm");
  await expect(dialog).toBeVisible();
  await dialog.getByTestId("safety-exceptions-confirm-reason").fill(`e2e ASF ${action} decision`);
  const door = kind === "held" ? "admin_decide_exception" : "admin_decide_appeal";
  const answered = page.waitForResponse(
    (response) =>
      response.url().includes(`/rest/v1/rpc/${door}`) && response.request().method() === "POST",
    { timeout: 20_000 },
  );
  await dialog.getByTestId("safety-exceptions-confirm-go").click();
  await stepUpIfPrompted(page, secret);
  const response = await answered;
  expect(response.ok(), `${action}: the decision door's transport`).toBe(true);
  doorAnswer({ data: await response.json(), error: null }, door);
  await expect(dialog).toHaveCount(0, { timeout: 20_000 });
  await expect(page.getByTestId("safety-exceptions-notice")).toHaveText(
    en[EXCEPTION_NOTICE[action]],
  );
  await expect(row, `${action}: the decided row left the ${kind} list`).toHaveCount(0, {
    timeout: 20_000,
  });
}

/** The service client's read-back of an ad after the browser's decision. */
async function listingStatus(listingId: string): Promise<string> {
  const { data, error } = await adminClient()
    .from("listings")
    .select("status")
    .eq("id", listingId)
    .single();
  if (error || !data) throw new Error(`[e2e:asf] reading ad status failed: ${error?.message}`);
  return data.status;
}

/** The person's verdict written by a held-ad decision. */
async function personVerdict(listingId: string): Promise<{ id: string; decision: string }> {
  const { data, error } = await adminClient()
    .from("screening_verdicts")
    .select("id, decision")
    .eq("item_id", listingId)
    .eq("pass", "person")
    .single();
  if (error || !data)
    throw new Error(`[e2e:asf] reading the person's verdict failed: ${error?.message}`);
  return { id: String(data.id), decision: String(data.decision) };
}

function expectedDialRows(dials: readonly DialAnswer[], markets: readonly string[]): DialAnswer[] {
  const rows: DialAnswer[] = [];
  for (const site of dials.filter((row) => row.country === null)) {
    rows.push(site);
    for (const country of markets) {
      rows.push(
        dials.find((row) => row.dial === site.dial && row.country === country) ?? {
          ...site,
          country,
        },
      );
    }
  }
  for (const orphan of dials.filter(
    (row) =>
      row.country !== null &&
      !dials.some((site) => site.dial === row.dial && site.country === null),
  )) {
    rows.push(orphan);
  }
  return rows;
}

type ReadingRow = { verdict_id: string; mark: string | null };

/** Whether the readings door, read as this staffer, lists the verdict in the marked or unmarked list. */
async function readingIn(
  reader: Awaited<ReturnType<typeof asStaff>>,
  marked: boolean,
  verdict: string,
): Promise<ReadingRow | null> {
  for (let offset = 0; ; offset += 50) {
    const answered = await reader.rpc("admin_screening_readings", {
      p_marked: marked,
      p_limit: 50,
      p_offset: offset,
    });
    expect(answered.error, "SPD: the staffer's readings door").toBeNull();
    const page = answered.data as { total: number; rows: ReadingRow[] };
    const found = page.rows.find((row) => row.verdict_id === verdict);
    if (found !== undefined) return found;
    if (offset + 50 >= page.total) return null;
  }
}

/**
 * The readings door answers oldest first, so a new reading stands on the last pages: the page shows
 * 50 a page and goes Next, each page judged once its range has drawn, until the reading's row is there.
 */
async function showReading(page: Page, verdict: string) {
  const range = page.getByTestId("safety-readings-pagination-range");
  const row = page.getByTestId(`safety-readings-row-${verdict}`);
  await page.getByTestId("safety-readings-pagination-size").selectOption("50");
  for (let offset = 0; ; offset += 50) {
    await expect(range).toHaveText(new RegExp(`^${offset + 1}–`), { timeout: 20_000 });
    if ((await row.count()) > 0) return row;
    await page.getByTestId("safety-readings-pagination-next").click();
  }
}

/**
 * The reading of a planted refusal, as the worker writes it when it reads one (SRL-6's form): a verdict
 * planted alone is not read; the row goes with the ad's verdicts when the ad is reaped.
 */
async function plantReading(verdict: string) {
  const planted = await adminClient()
    .from("screening_readings")
    .insert({ verdict_id: verdict, reason: "refusal" });
  if (planted.error)
    throw new Error(`[e2e:spd] planting the reading failed: ${planted.error.message}`);
}

async function readingMark(verdict: string): Promise<string | null> {
  const { data, error } = await adminClient()
    .from("screening_readings")
    .select("mark")
    .eq("verdict_id", verdict)
    .single();
  if (error) throw new Error(`[e2e:spd] reading the mark failed: ${error.message}`);
  return data.mark;
}

async function markWrongOnReadings(page: Page, verdict: string, secret: string) {
  await gotoReady(page, "/admin/safety/readings");
  await expect(page.getByTestId("admin-section-safetyReadings")).toBeVisible({ timeout: 20_000 });
  const row = await showReading(page, verdict);
  await page
    .getByTestId(`safety-readings-row-${verdict}-actions-cell`)
    .getByTestId(`safety-readings-actions-${verdict}-more`)
    .click();
  await page.getByTestId(`safety-readings-actions-${verdict}-more-wrong`).click();
  const dialog = page.getByTestId("safety-reading-mark");
  await expect(dialog).toBeVisible({ timeout: 20_000 });
  await dialog.getByTestId("safety-reading-mark-reason").fill("e2e SPD reading marked wrong");
  await dialog.getByTestId("safety-reading-mark-go").click();
  await stepUpIfPrompted(page, secret);
  return { row, dialog };
}

test.describe("AI AND SAFETY — the Stage 2 screens at their real doors", () => {
  const roles: string[] = [];
  const policyCodes: string[] = [];
  const screening = screeningReap();

  test.afterEach(async ({ page }) => {
    if (policyCodes.length > 0) {
      await stopPageBeforePurge(page);
      for (const code of policyCodes.splice(0)) {
        const removed = await adminClient().from("screening_policy").delete().eq("code", code);
        if (removed.error) {
          throw new Error(`[e2e:asf] removing policy ${code} failed: ${removed.error.message}`);
        }
      }
    }
    await reapRoles(roles);
    await reapScreening(screening);
  });

  test("ASF-1 Overview opens from the admin menu and draws its staff caller's door answer at 360, 768 and 1280", async ({
    page,
  }) => {
    const account = await leaseUser();
    await grantScratchRole(
      account.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
      ],
      roles,
    );
    const reader = await asStaff(account);
    const answered = await reader.rpc("admin_screening_overview");
    expect(answered.error, "ASF-1: the staff member's overview door").toBeNull();

    await signInStaff(page, account);
    await gotoReady(page, "/admin");
    // INC-1496: the page is judged against the answer it drew — its own call of the door, as this staff member — never
    // against the read above: every count here is the whole site's (verdicts, jobs, held ads, markets), and the lane's
    // other worker moves them between two reads (DEC-378 (a)); the read above proves the door answers this caller.
    const drawn = page.waitForResponse(
      (response) =>
        response.url().includes("/rest/v1/rpc/admin_screening_overview") &&
        response.request().method() === "POST",
      { timeout: 30_000 },
    );
    await openFromMenu(page, "safety");
    await expect(page).toHaveURL(/\/admin\/safety$/);
    await waitForHydration(page);
    await expect(page.getByTestId("admin-section-safety")).toBeVisible({ timeout: 20_000 });
    const response = await drawn;
    expect(response.ok(), "ASF-1: the page's own call of the overview door").toBe(true);
    const overview = (await response.json()) as OverviewAnswer;
    if (overview.jobs_failed.rows.length > 0) {
      await page.getByTestId("safety-overview-failed-pagination-size").selectOption("50");
    }

    const on = overview.switches.markets.filter((market) => market.on).length;
    await expect(page.getByTestId("safety-overview-switch-site")).toContainText(
      overview.switches.markets.length === 0
        ? en["admin.safety.overview.noMarkets"]
        : fill(en["admin.safety.overview.marketsOnCount"], {
            on: formatNumber(on, "en"),
            total: formatNumber(overview.switches.markets.length, "en"),
          }),
    );
    await expect(page.getByTestId("safety-overview-pass-marks")).toContainText(
      en[
        overview.pass_marks_set
          ? "admin.safety.overview.passMarksSet"
          : "admin.safety.overview.passMarksUnset"
      ],
    );

    const waitingText = (row: WaitingRow) =>
      row.oldest_seconds === null || row.count === 0
        ? formatNumber(row.count, "en")
        : fill(en["admin.safety.overview.waitingOldest"], {
            count: formatNumber(row.count, "en"),
            oldest: relativeTime(
              new Date(Date.now() - row.oldest_seconds * 1000).toISOString(),
              "en",
            ),
          });
    await expect(page.getByTestId("safety-overview-held")).toContainText(
      waitingText(overview.held),
    );
    await expect(page.getByTestId("safety-overview-appeals")).toContainText(
      waitingText(overview.appeals_for_person),
    );

    for (const [period, rows] of [
      ["1d", overview.decided_1d],
      ["7d", overview.decided_7d],
    ] as const) {
      const tile = page.getByTestId(`safety-overview-decided-${period}`);
      if (rows.length === 0) {
        await expect(tile).toContainText(en["admin.safety.overview.noDecisions"]);
      }
      for (const row of rows) {
        await expect(tile.getByTestId(`safety-overview-decision-${row.decision}`)).toHaveText(
          fill(en["admin.safety.overview.decisionCount"], {
            decision: mappedWord(DECISION_KEY, row.decision),
            count: formatNumber(row.count, "en"),
          }),
        );
      }
    }

    await expect(page.getByTestId("safety-overview-share")).toContainText(
      overview.automatic_share_7d === null
        ? en["admin.safety.overview.shareNone"]
        : fill(en["admin.safety.overview.shareValue"], {
            percent: formatNumber(overview.automatic_share_7d, "en", "percent"),
            automatic: formatNumber(overview.automatic_7d, "en"),
            person: formatNumber(overview.person_7d, "en"),
          }),
    );
    await expect(page.getByTestId("safety-overview-blocked")).toContainText(
      formatNumber(overview.blocked_1d, "en"),
    );
    for (const market of overview.switches.markets) {
      await expect(page.getByTestId(`safety-overview-market-${market.country}`)).toHaveText(
        fill(en["admin.safety.overview.marketState"], {
          market: formatCountryName(market.country, "en"),
          state: en[market.on ? "admin.safety.overview.on" : "admin.safety.overview.off"],
        }),
      );
    }
    if (overview.jobs_waiting.length === 0) {
      await expect(page.getByTestId("safety-overview-waiting-empty")).toHaveText(
        en["admin.safety.overview.waitingNone"],
      );
    }
    for (const row of overview.jobs_waiting) {
      await expect(page.getByTestId(`safety-overview-waiting-${row.stage}-${row.band}`)).toHaveText(
        fill(en["admin.safety.overview.waitingBand"], {
          band: mappedWord(BAND_KEY, row.band),
          count: formatNumber(row.count, "en"),
        }),
      );
    }

    await expect(page.getByTestId("safety-overview-failed-header")).toContainText(
      fill(en["admin.safety.overview.failed"], {
        count: formatNumber(overview.jobs_failed.count, "en"),
      }),
    );
    if (overview.jobs_failed.rows.length === 0) {
      await expect(page.getByTestId("safety-overview-failed-empty")).toHaveText(
        en["admin.safety.overview.failedNone"],
      );
    }
    for (const row of overview.jobs_failed.rows) {
      const drawn = page.getByTestId(twinId(page, `safety-overview-failed-${row.job_id}`));
      await expect(drawn).toContainText(mappedWord(STAGE_KEY, row.stage));
      await expect(drawn).toContainText(formatNumber(row.tries, "en"));
      await expect(drawn).toContainText(
        row.failure === null
          ? en["admin.safety.overview.failureNoneRecorded"]
          : mappedWord(FAILURE_KEY, row.failure),
      );
      await expect(drawn).toContainText(
        dateFormatter("dayTimeNumeric", "en").format(new Date(row.at)),
      );
    }

    for (const width of CRAWL_WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await settled(page);
      await expectNoHorizontalOverflow(page);
      const cut = await page.evaluate(() => {
        const width = window.innerWidth;
        const found: string[] = [];
        const controls = document.querySelectorAll(
          'button, a[href], input:not([type="hidden"]), select, textarea, [role="button"], [role="tab"], [role="menuitem"]',
        );
        for (const element of Array.from(controls)) {
          if (!(element instanceof HTMLElement)) continue;
          if (!element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
          const box = element.getBoundingClientRect();
          if (box.width <= 1 || box.height <= 1) continue;
          if (box.right <= 0 || box.left >= width) continue;
          if (box.left >= -0.5 && box.right <= width + 0.5) continue;
          let clipped = false;
          for (let up = element.parentElement; up !== null; up = up.parentElement) {
            const overflow = getComputedStyle(up).overflowX;
            if (overflow !== "visible" && up.scrollWidth > up.clientWidth + 1) {
              clipped = true;
              break;
            }
          }
          if (!clipped) found.push(element.getAttribute("data-testid") ?? element.tagName);
        }
        return found;
      });
      expect(cut, `ASF-1: a control leaves the page at ${width}`).toEqual([]);
    }
  });

  test("ASF-2 a staff member with no screening permission sees neither menu item and all four addresses answer the shell refusal", async ({
    page,
  }) => {
    const account = await leaseUser();
    await grantScratchRole(
      account.id,
      [
        ["admin_panel", "access"],
        ["listings", "view"],
      ],
      roles,
    );
    await signInStaff(page, account);
    await gotoReady(page, "/admin");
    await expectNotOffered(page, ["safety", "safetyStop", "safetyDials", "safetyPolicy"]);

    for (const path of [
      "/admin/safety",
      "/admin/safety/dials",
      "/admin/safety/policy",
      "/admin/safety-stop",
    ]) {
      await gotoReady(page, path);
      await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
      await expect(page.getByTestId("admin-access-notice")).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText(en["admin.accessDenied"])).toBeVisible();
    }
  });

  test("ASF-3 Dials draws every real-door row read only, unsealed values as Not set and no private number to a viewer", async ({
    page,
  }) => {
    const viewer = await leaseUser();
    const holder = await leaseUser();
    await grantScratchRole(
      viewer.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
      ],
      roles,
    );
    await grantScratchRole(
      holder.id,
      [
        ["screening", "view"],
        ["screening", "dials"],
      ],
      roles,
    );
    const holderReader = await asStaff(holder);
    // The holder's private numbers are the one thing the page never shows, so they stay a call of
    // this test's own (the viewer's answer must hold none of them).
    const holderDialsAnswer = await holderReader.rpc("admin_screening_dials");
    expect(holderDialsAnswer.error, "ASF-3: the holder's dials door").toBeNull();
    const holderDials = holderDialsAnswer.data as DialAnswer[];

    // INC-1609 — the rows, the markets and the counts belong to the whole site, and another test
    // of the lane adds a market between this test's reads and the page's load. The expected rows
    // are built from the two answers the page itself drew from (registered before the load makes
    // the calls), never from a read made earlier by this test.
    await signInStaff(page, viewer);
    const dialsRead = page.waitForResponse(
      (response) =>
        response.url().includes("/rest/v1/rpc/admin_screening_dials") &&
        response.request().method() === "POST",
      { timeout: 30_000 },
    );
    const overviewRead = page.waitForResponse(
      (response) =>
        response.url().includes("/rest/v1/rpc/admin_screening_overview") &&
        response.request().method() === "POST",
      { timeout: 30_000 },
    );
    await gotoReady(page, "/admin/safety/dials");
    await expect(page.getByTestId("safety-dials")).toBeVisible({ timeout: 20_000 });
    const [dialsResponse, overviewResponse] = await Promise.all([dialsRead, overviewRead]);
    expect(dialsResponse.ok(), "ASF-3: the page's own call of the dials door").toBe(true);
    expect(overviewResponse.ok(), "ASF-3: the page's own call of the overview door").toBe(true);
    const dials = (await dialsResponse.json()) as DialAnswer[];
    const overview = (await overviewResponse.json()) as OverviewAnswer;
    await page.getByTestId("safety-dials-pagination-size").selectOption("100");
    await expect(page.getByTestId("safety-dials-read-only")).toHaveText(
      en["admin.safety.dials.readOnly"],
    );

    const markets = overview.switches.markets.map((market) => market.country);
    const expected = expectedDialRows(dials, markets);
    // The list is longer than the largest page (every dial for the site and for each market), so it
    // is read page by page: each page's range, and every expected row on the page that draws it.
    const pageRows = 100;
    const privateNumbers = new Map(
      holderDials
        .filter((row) => row.private)
        .map((row) => [
          `safety-dial-${row.dial}-${row.country ?? "site"}`,
          [row.value, row.floor, row.ceiling],
        ]),
    );
    const seen = new Set<string>();
    for (let from = 0; from === 0 || from < expected.length; from += pageRows) {
      if (from > 0) await page.getByTestId("safety-dials-pagination-next").click();
      await expect(page.getByTestId("safety-dials-pagination-range")).toHaveText(
        `${expected.length === 0 ? 0 : from + 1}–${Math.min(expected.length, from + pageRows)} ${en["prim.table.of"]} ${expected.length}`,
      );
      for (const row of expected) {
        const own = dials.some((entry) => entry.dial === row.dial && entry.country === row.country);
        const id = `safety-dial-${row.dial}-${row.country ?? "site"}`;
        const drawn = page.getByTestId(twinId(page, id));
        if (seen.has(id) || (await drawn.count()) === 0) continue;
        seen.add(id);
        await expect(drawn).toBeVisible();
        // a private number of the holder's is never drawn in the viewer's row
        for (const value of privateNumbers.get(id) ?? []) {
          if (value !== undefined) {
            await expect(drawn).not.toContainText(formatNumber(value, "en", "exact"));
          }
        }
        const words = ownValue(DIAL_WORDS, row.dial);
        await expect(drawn).toContainText(words === undefined ? row.dial : en[words.name]);
        const market =
          row.country === null
            ? en["admin.safety.dials.wholeSite"]
            : formatCountryName(row.country, "en");
        await expect(drawn).toContainText(
          own && row.country !== null
            ? fill(en["admin.safety.dials.marketOwn"], { market })
            : market,
        );
        if (!own) await expect(drawn).toContainText(en["admin.safety.dials.followsSite"]);
        await expect(drawn).toContainText(
          en[row.sealed ? "admin.safety.dials.sealed" : "admin.safety.dials.unsealed"],
        );
        await expect(
          page.getByTestId(`safety-dial-actions-${row.dial}-${row.country ?? "site"}-edit`),
        ).toHaveCount(0);

        const value = drawn.getByTestId(`safety-dial-value-${row.dial}-${row.country ?? "site"}`);
        if (!row.sealed) {
          await expect(value).toHaveText(en["admin.safety.dials.unset"]);
        } else if (row.set !== undefined) {
          await expect(value).toHaveText(
            en[row.set ? "admin.safety.dials.set" : "admin.safety.dials.unset"],
          );
        } else if (row.is_switch) {
          await expect(value).toHaveText(
            en[row.value === 1 ? "admin.safety.overview.on" : "admin.safety.overview.off"],
          );
        } else {
          expect(typeof row.value, `ASF-3: ${row.dial} has a number`).toBe("number");
          expect(typeof row.floor, `ASF-3: ${row.dial} has a floor`).toBe("number");
          expect(typeof row.ceiling, `ASF-3: ${row.dial} has a ceiling`).toBe("number");
          if (row.value === undefined || row.floor === undefined || row.ceiling === undefined) {
            throw new Error(`[e2e:asf] ${row.dial} lacks its sealed numbers`);
          }
          await expect(value).toHaveText(formatNumber(row.value, "en", "exact"));
          await expect(drawn).toContainText(
            fill(en["admin.safety.dials.sealedLimits"], {
              lowest: formatNumber(row.floor, "en", "exact"),
              highest: formatNumber(row.ceiling, "en", "exact"),
            }),
          );
        }
      }
    }
    expect(seen.size, "ASF-3: every expected row is drawn on one page or another").toBe(
      expected.length,
    );

    for (const privateRow of holderDials.filter((row) => row.private)) {
      const viewerRow = dials.find(
        (row) => row.dial === privateRow.dial && row.country === privateRow.country,
      );
      expect(viewerRow, `ASF-3: the viewer's ${privateRow.dial} answer`).toBeDefined();
      expect(viewerRow).not.toHaveProperty("value");
      expect(viewerRow).not.toHaveProperty("floor");
      expect(viewerRow).not.toHaveProperty("ceiling");
    }
  });

  test(
    "ASF-4 Policy reads named codes, then adds a run-named retired scratch code, changes its kind and reads it back",
    { tag: "@global-state" },
    async ({ page }, testInfo) => {
      testInfo.annotations.push({
        type: "global-state",
        description: "the policy list is read by every market's screening",
      });
      const account = await leaseUser();
      await grantScratchRole(
        account.id,
        [
          ["admin_panel", "access"],
          ["screening", "view"],
          ["screening", "policy"],
        ],
        roles,
      );
      const reader = await asStaff(account);
      const { secret } = await signInStaff(page, account);
      const run =
        RUN.toLowerCase()
          .replace(/[^a-z0-9_]/g, "")
          .slice(0, 6) || "run";
      const project = testInfo.project.name.toLowerCase().replace(/[^a-z0-9_]/g, "");
      const code = `e2e_asf_4_${run}_${testInfo.workerIndex}_${project}_${rand()}`;
      policyCodes.push(code);

      const readPolicy = async (): Promise<PolicyAnswer[]> => {
        const answered = await reader.rpc("admin_screening_policy");
        expect(answered.error, "ASF-4: the writer's policy door").toBeNull();
        return answered.data as PolicyAnswer[];
      };
      const before = await readPolicy();
      await gotoReady(page, "/admin/safety/policy");
      await expect(page.getByTestId("safety-policy")).toBeVisible({ timeout: 20_000 });
      await page.getByTestId("safety-policy-pagination-size").selectOption("100");
      for (const row of before) {
        const words = ownValue(POLICY_WORDS, row.code);
        await expect(page.getByTestId(twinId(page, `safety-policy-${row.code}`))).toContainText(
          words === undefined ? row.code : en[words],
        );
      }

      await page.getByTestId("safety-policy-add").click();
      const editor = page.getByTestId("safety-policy-editor");
      await editor.getByTestId("safety-policy-editor-code").fill(code);
      await expect(editor.getByTestId("safety-policy-editor-kind")).toHaveValue("rule");
      await editor.getByTestId("safety-policy-editor-active").click();
      await expect(editor.getByTestId("safety-policy-editor-active")).not.toBeChecked();
      await editor.getByTestId("safety-policy-editor-reason").fill("e2e ASF-4 scratch code");
      await editor.getByTestId("safety-policy-editor-go").click();
      await stepUpIfPrompted(page, secret);
      await expect(editor).toHaveCount(0, { timeout: 20_000 });
      await expect(page.getByTestId("safety-policy-notice")).toHaveText(
        en["admin.safety.policy.done"],
      );
      const added = (await readPolicy()).find((row) => row.code === code);
      expect(added).toMatchObject({ code, kind: "rule", country: null, active: false });
      const addedRow = page.getByTestId(twinId(page, `safety-policy-${code}`));
      await expect(addedRow).toContainText(en["admin.safety.policy.kind.rule"]);
      await expect(addedRow).toContainText(en["admin.safety.policy.retired"]);

      await page
        .getByTestId(
          isCardTwin(page, TABLE_BOUNDARY)
            ? `safety-policy-${code}-actions`
            : `safety-policy-${code}-actions-cell`,
        )
        .getByTestId(`safety-policy-actions-${code}-edit`)
        .click();
      const edit = page.getByTestId(`safety-policy-edit-${code}`);
      await edit.getByTestId(`safety-policy-edit-${code}-kind`).selectOption("fixable");
      await edit.getByTestId(`safety-policy-edit-${code}-reason`).fill("e2e ASF-4 kind change");
      await edit.getByTestId(`safety-policy-edit-${code}-go`).click();
      await stepUpIfPrompted(page, secret);
      await expect(edit).toHaveCount(0, { timeout: 20_000 });
      const changed = (await readPolicy()).find((row) => row.code === code);
      expect(changed).toMatchObject({ code, kind: "fixable", country: null, active: false });
      await expect(page.getByTestId(twinId(page, `safety-policy-${code}`))).toContainText(
        en["admin.safety.policy.kind.fixable"],
      );

      await page
        .getByTestId(
          isCardTwin(page, TABLE_BOUNDARY)
            ? `safety-policy-${code}-actions`
            : `safety-policy-${code}-actions-cell`,
        )
        .getByTestId(`safety-policy-actions-${code}-edit`)
        .click();
      const reopened = page.getByTestId(`safety-policy-edit-${code}`);
      await expect(reopened.getByTestId(`safety-policy-edit-${code}-kind`)).toHaveValue("fixable");
      await expect(reopened.getByTestId(`safety-policy-edit-${code}-active`)).not.toBeChecked();
      await reopened.getByTestId(`safety-policy-edit-${code}-cancel`).click();
    },
  );

  test(
    "ASF-5 a stop-only staff member opens Emergency stop from the menu, gets no tabs and sees the real closed count",
    { tag: "@global-state" },
    async ({ page }, testInfo) => {
      testInfo.annotations.push({
        type: "global-state",
        description:
          "the stop sets to 0 every switch row that is on, including other tests' scratch markets' rows",
      });
      test.skip(
        projectLayoutOf(testInfo) !== "desktop",
        "the stop closes every market's switch: it runs once, in the desktop layout",
      );
      const account = await leaseUser();
      await grantScratchRole(
        account.id,
        [
          ["admin_panel", "access"],
          ["screening", "stop"],
        ],
        roles,
      );
      const { secret } = await signInStaff(page, account);
      await gotoReady(page, "/admin");
      await openFromMenu(page, "safetyStop");
      await expect(page).toHaveURL(/\/admin\/safety-stop$/);
      await waitForHydration(page);
      await expect(page.getByTestId("admin-section-safetyStop")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("safety-tabs")).toHaveCount(0);
      await expect(page.getByTestId("safety-stop-markets")).toHaveCount(0);

      await page.getByTestId("safety-stop-open-confirm").click();
      const confirmation = page.getByTestId("safety-stop-confirm");
      await confirmation.getByTestId("safety-stop-confirm-reason").fill("e2e ASF-5 stop");
      const answered = page.waitForResponse(
        (response) =>
          response.url().includes("/rest/v1/rpc/admin_stop_screening") &&
          response.request().method() === "POST",
        { timeout: 20_000 },
      );
      await confirmation.getByTestId("safety-stop-confirm-go").click();
      await stepUpIfPrompted(page, secret);
      const response = await answered;
      expect(response.status(), "ASF-5: the stop door's transport").toBe(200);
      const stopped = doorAnswer(
        { data: await response.json(), error: null },
        "admin_stop_screening",
      );
      const closed = stopped["closed"];
      expect(typeof closed, "ASF-5: closed is a JSON number").toBe("number");
      if (typeof closed !== "number")
        throw new Error("[e2e:asf] the stop's closed is not a number");
      const notice = page.getByTestId("safety-stop-notice");
      if (closed === 0) {
        await expect(notice).toHaveText(en["admin.safety.stop.done.none"]);
        await expect(page.getByTestId("safety-stop-waiting")).toHaveCount(0);
      } else {
        await expect(notice).toHaveText(
          fill(
            en[
              closed === 1
                ? "admin.safety.stop.done.closed.one"
                : "admin.safety.stop.done.closed.other"
            ],
            { count: formatNumber(closed, "en") },
          ),
        );
        await expect(page.getByTestId("safety-stop-waiting")).toHaveText(
          en["admin.safety.stop.done.waiting"],
        );
      }
      await expect(confirmation).toHaveCount(0);
    },
  );
  test("ASF-6 Exceptions and the decision log open from the admin menu at 360, 768 and 1280 for a read-only viewer", async ({
    page,
  }) => {
    const account = await leaseUser();
    await grantScratchRole(
      account.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
      ],
      screening.roles,
    );
    await signInStaff(page, account);

    for (const width of CRAWL_WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await openSafetyFromMenu(
        page,
        "safetyExceptions",
        "/admin/safety/exceptions",
        "admin_screening_exceptions",
      );
      await expect(page.getByTestId("admin-section-safetyExceptions")).toBeVisible({
        timeout: 20_000,
      });
      for (const kind of ["held", "appeal"] as const) {
        await expect(page.getByTestId(`safety-exceptions-${kind}`)).toBeVisible();
        await expect(page.getByTestId(`safety-exceptions-${kind}-total`)).toBeVisible({
          timeout: 20_000,
        });
      }
      await expect(page.getByTestId("safety-exceptions-read-only")).toHaveText(
        en["admin.safety.exceptions.readOnly"],
      );
      await expect(page.getByTestId(/^safety-exceptions-(held|appeal)-actions-/)).toHaveCount(0);

      await openSafetyFromMenu(page, "safetyLog", "/admin/safety/log", "admin_screening_log");
      await expect(page.getByTestId("admin-section-safetyLog")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("safety-log-order")).toBeVisible();
      await expect(page.getByTestId("data-table-keyset")).toBeVisible({ timeout: 20_000 });
      await expect(page.getByTestId("data-table-error")).toHaveCount(0);
    }
  });

  test("ASF-7 a staff member without screening:view is refused at Exceptions and the decision log, by door code and shell", async ({
    page,
  }) => {
    const account = await leaseUser();
    await grantScratchRole(
      account.id,
      [
        ["admin_panel", "access"],
        ["listings", "view"],
      ],
      screening.roles,
    );
    await signInStaff(page, account);
    await gotoReady(page, "/admin");
    await expectNotOffered(page, ["safetyExceptions", "safetyLog"]);

    expect(
      (await pageDoor(page, "admin_screening_exceptions", { p_kind: "held" })).error,
      "ASF-7: the exceptions door's refusal",
    ).toBe("permissionDenied");
    expect(
      (await pageDoor(page, "admin_screening_log", {})).error,
      "ASF-7: the log door's refusal",
    ).toBe("permissionDenied");

    for (const path of ["/admin/safety/exceptions", "/admin/safety/log"]) {
      await gotoReady(page, path);
      await expect(page).toHaveURL(/\/admin$/, { timeout: 20_000 });
      await expect(page.getByTestId("admin-access-notice")).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText(en["admin.accessDenied"])).toBeVisible();
    }
  });

  test("ASF-8 a decider releases one held ad and refuses another through the second factor, and each person's verdict appears in its log", async ({
    page,
  }) => {
    const market = await openPipelineMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const released = await heldAd(screening, seller, market);
    const refused = await heldAd(screening, seller, market);
    const decider = await leaseUser();
    expect(decider.id, "ASF-8: the decider is not the seller").not.toBe(seller.id);
    await grantScratchRole(
      decider.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
        ["screening", "decide"],
      ],
      screening.roles,
    );
    const { secret } = await signInStaff(page, decider);

    for (const [ad, action, status, decision] of [
      [released, "release", "active", "pass"],
      [refused, "refuse", "rejected", "refuse"],
    ] as const) {
      await gotoReady(page, "/admin/safety/exceptions");
      await decideAtExceptions(page, secret, "held", ad, action);
      expect(await listingStatus(ad), `ASF-8: ${action} changed the ad's state`).toBe(status);
      const verdict = await personVerdict(ad);
      expect(verdict.decision, `ASF-8: ${action} wrote the person's decision`).toBe(decision);

      await gotoReady(page, `/admin/safety/log?ad=${ad}`);
      expect(new URL(page.url()).searchParams.get("ad"), "ASF-8: the log is scoped to the ad").toBe(
        ad,
      );
      const row = page.getByTestId(twinId(page, `safety-log-row-${verdict.id}`));
      await expect(row).toBeVisible({ timeout: 20_000 });
      await expect(row).toContainText(en["admin.safety.log.pass.person"]);
      await expect(row).toContainText(
        en[
          decision === "pass"
            ? "admin.safety.log.decision.pass"
            : "admin.safety.log.decision.refuse"
        ],
      );
    }
  });

  test("ASF-9 a decider overturns one appeal and upholds another, never as their seller, with outcomes and ad states read back", async ({
    page,
  }) => {
    const market = await openPipelineMarket();
    screening.markets.push(market);
    const seller = await scratchSeller(screening);
    const overturned = await asked(screening, seller, market, []);
    const upheld = await asked(screening, seller, market, []);
    const decider = await leaseUser();
    expect(decider.id, "ASF-9: the decider is never either ad's seller").not.toBe(seller.id);
    await grantScratchRole(
      decider.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
        ["screening", "decide"],
      ],
      screening.roles,
    );
    const { secret } = await signInStaff(page, decider);

    for (const [fixture, action, outcome, status] of [
      [overturned, "overturn", "overturned", "active"],
      [upheld, "uphold", "upheld", "rejected"],
    ] as const) {
      await gotoReady(page, "/admin/safety/exceptions");
      await decideAtExceptions(page, secret, "appeal", fixture.level2, action);
      const appeals = await appealsOf(fixture.ad);
      expect(
        appeals.map((row) => [row.level, row.state]),
        `ASF-9: ${action} closed the level-2 appeal with its outcome`,
      ).toEqual([
        [1, "upheld"],
        [2, outcome],
      ]);
      const second = appeals.find((row) => row.id === fixture.level2);
      expect(second, `ASF-9: ${action} kept the decided appeal on record`).toBeDefined();
      if (second === undefined) throw new Error(`[e2e:asf] ${action} lost its appeal row`);
      expect(
        second.answer_verdict_id,
        `ASF-9: ${action} names its person's verdict`,
      ).not.toBeNull();
      expect(await listingStatus(fixture.ad), `ASF-9: ${action} set the door's ad state`).toBe(
        status,
      );
    }
  });

  test("ASF-10 the decision log hides risk from a viewer without screening:dials and shows it to its holder", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const seller = await scratchFreshSeller(screening);
    const ad = await seedAd(screening, seller, "screening");
    const verdict = await plantVerdict(ad, "second", "refuse");
    const viewer = await leaseUser();
    const holder = await leaseUser();
    await grantScratchRole(
      viewer.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
      ],
      screening.roles,
    );
    await grantScratchRole(
      holder.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
        ["screening", "dials"],
      ],
      screening.roles,
    );

    await signInStaff(page, viewer);
    await gotoReady(page, `/admin/safety/log?ad=${ad}`);
    await expect(page.getByTestId(`safety-log-row-${verdict}`)).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("data-table-col-risk")).toHaveCount(0);

    await signInStaff(page, holder);
    await gotoReady(page, `/admin/safety/log?ad=${ad}`);
    const row = page.getByTestId(`safety-log-row-${verdict}`);
    await expect(row).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("data-table-col-risk")).toBeVisible();
    await expect(row).toContainText(formatNumber(1, "en", "exact"));
  });

  test("ASF-11 after an admin page opens, pointing at a menu group opens its side panel without a click, at 1280 (INC-1506)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const account = await leaseUser();
    await grantScratchRole(
      account.id,
      [
        ["admin_panel", "access"],
        ["listings", "view"],
        ["screening", "view"],
        ["countries", "view"],
        ["categories", "view"],
      ],
      roles,
    );
    await signInStaff(page, account);
    await gotoReady(page, "/admin");
    const rail = page.getByTestId("app-rail");
    const group = rail.getByTestId("admin-group-services");
    const panel = page.getByTestId("submenu-panel");
    // INC-1506: the operator first opens a home card without pointing at the rail.
    for (const id of ["countries", "categories"] as const) {
      await gotoReady(page, "/admin");
      await page.getByTestId(`admin-section-link-${id}`).click();
      await expect(page.getByTestId(`admin-section-${id}`)).toBeVisible({ timeout: 20_000 });
      for (const [opener, row] of [
        ["admin-group-services", "rail-item-ad-safety"],
        [
          id === "countries" ? "admin-group-locations" : "admin-group-categories",
          `rail-item-ad-${id}`,
        ],
      ] as const) {
        await rail.getByTestId(opener).hover();
        await expect(panel).toBeVisible({ timeout: 15_000 });
        await panel.getByTestId(row).hover({ trial: true });
        await page.mouse.move(1200, 880);
        await expect(panel).toHaveCount(0, { timeout: 15_000 });
      }
    }
    await gotoReady(page, "/admin");
    await group.hover();
    await expect(panel).toBeVisible({ timeout: 15_000 });
    await panel.getByTestId("rail-item-ad-safety").hover({ trial: true });
    await page.mouse.move(1200, 880);
    await expect(panel).toHaveCount(0, { timeout: 15_000 });
    await page.getByTestId("admin-section-link-listings").click();
    await expect(page.getByTestId("admin-section-listings")).toBeVisible({ timeout: 20_000 });
    await group.hover();
    await expect(panel, "INC-1506: the panel opens on hover after a page opened").toBeVisible({
      timeout: 15_000,
    });
    await panel.getByTestId("rail-item-ad-safety").hover({ trial: true });
    await panel.getByTestId("rail-item-ad-safety").click();
    await expect(page.getByTestId("admin-section-safety")).toBeVisible({ timeout: 20_000 });
    await page.mouse.move(1200, 880);
    await expect(panel).toHaveCount(0, { timeout: 15_000 });
    await group.hover();
    await expect(panel, "INC-1506: the panel opens on hover after a second page").toBeVisible({
      timeout: 15_000,
    });
    await panel.getByTestId("rail-item-ad-safety").hover({ trial: true });
  });

  test("SPD-1 a holder of screening:policy sets a scratch code's meaning in its dialog with the second factor; the row and the policy door show it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const market = await scratchMarket();
    screening.markets.push(market);
    const code = await plantPolicyCode(market, "rule");
    policyCodes.push(code);
    const account = await leaseUser();
    await grantScratchRole(
      account.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
        ["screening", "policy"],
      ],
      roles,
    );
    const reader = await asStaff(account);
    const { secret } = await signInStaff(page, account);
    const refuses = `e2e SPD-1 refuses ${rand()}`;
    const allows = `e2e SPD-1 allows ${rand()}`;

    await gotoReady(page, "/admin/safety/policy");
    await expect(page.getByTestId("safety-policy")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("safety-policy-pagination-size").selectOption("100");
    const row = page.getByTestId(`safety-policy-${code}`);
    await expect(row.getByTestId(`safety-policy-meaning-none-${code}`)).toHaveText(
      en["admin.safety.policy.noMeaning"],
      { timeout: 20_000 },
    );
    await page
      .getByTestId(`safety-policy-${code}-actions-cell`)
      .getByTestId(`safety-policy-actions-${code}-more`)
      .click();
    await page.getByTestId(`safety-policy-actions-${code}-more-meaning`).click();
    const dialog = page.getByTestId(`safety-meaning-${code}`);
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await dialog.getByTestId(`safety-meaning-${code}-refuses`).fill(refuses);
    await dialog.getByTestId(`safety-meaning-${code}-allows`).fill(allows);
    await dialog.getByTestId(`safety-meaning-${code}-reason`).fill("e2e SPD-1 meaning");
    await dialog.getByTestId(`safety-meaning-${code}-go`).click();
    await stepUpIfPrompted(page, secret);
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByTestId("safety-policy-notice")).toHaveText(
      en["admin.safety.meaning.done"],
    );
    await expect(row.getByTestId(`safety-policy-refuses-${code}`)).toHaveText(refuses);
    await expect(row).toContainText(allows);

    const answered = await reader.rpc("admin_screening_policy");
    expect(answered.error, "SPD-1: the staffer's policy door").toBeNull();
    const stored = (answered.data as { code: string; refuses: string; allows: string }[]).find(
      (entry) => entry.code === code,
    );
    expect(stored, "SPD-1: the door answers the new meaning").toMatchObject({
      code,
      refuses,
      allows,
    });
  });

  test("SPD-2 a real pinned code shows its pin and its meaning's control, without the editor's Edit; nothing is written", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const account = await leaseUser();
    await grantScratchRole(
      account.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
        ["screening", "policy"],
      ],
      roles,
    );
    const reader = await asStaff(account);
    const answered = await reader.rpc("admin_screening_policy");
    expect(answered.error, "SPD-2: the staffer's policy door").toBeNull();
    const pinned = (answered.data as { code: string; pinned: boolean }[]).find(
      (entry) => entry.pinned,
    );
    expect(pinned, "SPD-2: the door answers a pinned code").toBeDefined();
    if (pinned === undefined) throw new Error("[e2e:spd] no pinned code");
    const code = pinned.code;

    await signInStaff(page, account);
    await gotoReady(page, "/admin/safety/policy");
    await expect(page.getByTestId("safety-policy")).toBeVisible({ timeout: 20_000 });
    await page.getByTestId("safety-policy-pagination-size").selectOption("100");
    const row = page.getByTestId(`safety-policy-${code}`);
    await expect(row.getByTestId(`safety-policy-pinned-${code}`)).toHaveText(
      en["admin.safety.policy.pinned"],
      { timeout: 20_000 },
    );
    const actions = page.getByTestId(`safety-policy-${code}-actions-cell`);
    await expect(actions.getByTestId(`safety-policy-actions-${code}-edit`)).toHaveCount(0);
    await actions.getByTestId(`safety-policy-actions-${code}-more`).click();
    await expect(page.getByTestId(`safety-policy-actions-${code}-more-meaning`)).toHaveText(
      en["admin.safety.policy.editMeaning"],
    );
    await page.keyboard.press("Escape");
    await expect(page.getByTestId(`safety-policy-actions-${code}-more-meaning`)).toHaveCount(0);
  });

  test("SPD-3 a holder of screening:mark marks a second-judge refusal wrong on Readings with the second factor; it leaves the unmarked list and stands marked", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const seller = await scratchFreshSeller(screening);
    const ad = await seedAd(screening, seller, "active");
    const verdict = await plantVerdict(ad, "second", "refuse");
    await plantReading(verdict);
    const marker = await leaseUser();
    expect(marker.id, "SPD-3: the marker is not the ad's seller").not.toBe(seller.id);
    await grantScratchRole(
      marker.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
        ["screening", "mark"],
      ],
      screening.roles,
    );
    const reader = await asStaff(marker);
    expect(await readingIn(reader, false, verdict), "SPD-3: the refusal is read").toMatchObject({
      verdict_id: verdict,
      mark: null,
    });
    const { secret } = await signInStaff(page, marker);

    const { row, dialog } = await markWrongOnReadings(page, verdict, secret);
    await expect(dialog).toHaveCount(0, { timeout: 20_000 });
    await expect(page.getByTestId("safety-readings-notice")).toHaveText(
      en["admin.safety.readings.done"],
    );
    await expect(row).toHaveCount(0, { timeout: 20_000 });
    expect(await readingMark(verdict), "SPD-3: the stored mark").toBe("wrong");
    expect(await readingIn(reader, false, verdict), "SPD-3: off the unmarked list").toBeNull();
    expect(await readingIn(reader, true, verdict), "SPD-3: on the marked list").toMatchObject({
      verdict_id: verdict,
      mark: "wrong",
    });

    await page.getByTestId("safety-readings-filters").click();
    await page
      .getByTestId("safety-readings-filters-panel")
      .getByTestId("safety-readings-marked")
      .click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("safety-readings-chips-chip-marked")).toBeVisible();
    const marked = await showReading(page, verdict);
    await expect(marked).toContainText(en["admin.safety.readings.mark.wrong"]);
  });

  test("SPD-4 a staffer who is the ad's seller is refused the mark in its words; the dialog stays open and nothing is marked", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const seller = await scratchSeller(screening);
    const ad = await seedAd(screening, seller, "active");
    const verdict = await plantVerdict(ad, "second", "refuse");
    await plantReading(verdict);
    await grantScratchRole(
      seller.id,
      [
        ["admin_panel", "access"],
        ["screening", "view"],
        ["screening", "mark"],
      ],
      screening.roles,
    );
    const { secret } = await signInStaff(page, seller);

    const { dialog } = await markWrongOnReadings(page, verdict, secret);
    await expect(dialog.getByTestId("safety-reading-mark-problem")).toHaveText(
      en["admin.safety.readings.error.ownListing"],
      { timeout: 20_000 },
    );
    await expect(dialog).toBeVisible();
    expect(await readingMark(verdict), "SPD-4: nothing is marked").toBeNull();
  });
});
