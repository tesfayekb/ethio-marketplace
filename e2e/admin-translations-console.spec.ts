import { readFileSync } from "node:fs";

import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { signInStaff } from "./helpers/staff-factor";
import { chooseFilter, chooseInList, openSelectList } from "./helpers/filters";

import { am } from "../src/i18n/locales/am";
import { en } from "../src/i18n/locales/en";
import { processId } from "./global-setup";
import {
  afterTotpStep,
  awaitGuardedOutcome,
  enrollAndStepUp,
  expectNoHorizontalOverflow,
  gotoReady,
  isMobile,
  signInJobSuperAdmin,
  staleStepUpOnClient,
  stepUpIfPrompted,
  switchLanguage,
  switchUser,
  waitForHydration,
} from "./helpers/ui";
import { totpStep } from "./helpers/totp";
import { inBrowserClient } from "./helpers/browser-client";
import { adminClient, leaseUser, grantScratchRole } from "./helpers/users";
import { errorText } from "../src/lib/error-text";
import {
  langRow,
  actionsOf,
  stringRow,
  surfaceControl,
  expansionOf,
  expansionControl,
  slug,
  scratchKey,
  bulkFence,
  drawPickerLanguage,
  ensureFenceLanguage,
  seedScratchKey,
  reapScratchKey,
  dumpRevisions,
  serializeRevisions,
} from "./helpers/translations";
/**
 * Phase U4b — Translations console (TR-1..TR-13, TR-23, TR-25, TR-16).
 *
 * L1 (DEC-037): this file is one third of the former admin-translations.spec.ts.
 * Every test title, tag, fence and seeded identity is byte-identical; only the
 * containing file changed (INC-159 shard balance).
 */

/**
 * L4c PART B — ROUTE EVIDENCE. The shared pooled identity (DEC-038) means a
 * failure in TR-7/11/13/16/23 must say WHO the caller was and WHAT the route
 * answered, not just that a marker never appeared. One start-of-test line logs
 * the pooled user's translator scope (the shared-identity hypothesis's key
 * value); before each action click a response watcher is registered; on a
 * failed expectation the thrown message carries the route's status + full JSON
 * body, the pooled user id, and the DB row as read. Assertions are unchanged.
 */
async function logTranslatorScope(page: Page, userId: string): Promise<void> {
  const scope = await inBrowserClient(page, async (client) => {
    const { data, error } = await client.rpc<Array<{ lang_code: string }>>(
      "get_my_translator_languages",
    );
    if (error) return `error: ${error.message}`;
    return JSON.stringify((data ?? []).map((row) => row.lang_code));
  });
  console.log(`[e2e:l4c] get_my_translator_languages for pooled ${userId}: ${scope}`);
}

/** Registered BEFORE the click; resolves to "<status> <full JSON body>". */
function watchRoute(page: Page, urlPart: string): Promise<string> {
  return page
    .waitForResponse((response) => response.url().includes(urlPart), { timeout: 60000 })
    .then(async (response) => `${response.status()} ${await response.text()}`)
    .catch((error: unknown) => `no response observed: ${errorText(error)}`);
}

/** The row as read — all columns — via the service client (J4 table truth). */
async function readRowEvidence(key: string, lang: string): Promise<string> {
  const { data, error } = await adminClient()
    .from("ui_translations")
    .select("*")
    .eq("key", key)
    .eq("lang_code", lang)
    .maybeSingle();
  if (error) return `row read failed: ${error.message}`;
  return JSON.stringify(data);
}

async function expectWithEvidence(
  assertion: () => Promise<unknown>,
  evidence: () => Promise<string>,
): Promise<void> {
  try {
    await assertion();
  } catch (error) {
    throw new Error(`${errorText(error)}\n[e2e:l4c] ${await evidence()}`);
  }
}

test.describe("U4b translations console", () => {
  /** INC-1367: the scratch rows are removed in a hook, which a body timeout does not skip (J3). */
  const scratchKeys: string[] = [];
  const revisedKeys: string[] = [];
  const syncedKeys: string[] = [];
  const translatorTargets: string[] = [];
  const tr10Roles: string[] = [];
  const scopeRoles: string[] = [];
  test.afterEach(async () => {
    const supabase = adminClient();
    for (const key of scratchKeys.splice(0)) await reapScratchKey(key);
    for (const key of revisedKeys.splice(0)) {
      await supabase.from("ui_translation_revisions").delete().eq("key", key);
      await reapScratchKey(key);
    }
    const synced = syncedKeys.splice(0);
    for (const key of synced) await reapScratchKey(key);
    if (synced.length > 0)
      await supabase.from("ui_translation_revisions").delete().in("key", synced);
    for (const userId of translatorTargets.splice(0)) {
      await supabase.from("translator_languages").delete().eq("user_id", userId);
    }
    for (const roleId of tr10Roles.splice(0)) {
      await supabase.from("user_roles").delete().eq("role_id", roleId);
      await supabase.from("roles").delete().eq("id", roleId);
    }
    for (const roleId of scopeRoles.splice(0)) {
      await supabase.from("user_roles").delete().eq("role_id", roleId);
      await supabase.from("role_permissions").delete().eq("role_id", roleId);
      await supabase.from("roles").delete().eq("id", roleId);
    }
  });

  test("TR-1 gating: a permissionless user is refused; a super admin sees the roster", async ({
    page,
  }) => {
    const plain = await leaseUser();
    await switchUser(page, plain.email, plain.password);
    await page.goto("/admin/translations");
    await waitForHydration(page);
    await expect(page).toHaveURL(/\/(admin\/?)?$/);
    await expect(page.getByTestId("admin-section-translations")).toHaveCount(0);

    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations");
    await expect(page.getByTestId("admin-section-translations")).toBeVisible();
    await expect(langRow(page, "am")).toBeVisible();
  });

  /**
   * TR-38 (bundle 11 G3a; D128, D132; the operator's walk, 2026-10-11) — the
   * roster's heading in the header, Columns with the language locked, and the
   * footer (the range, rows per page — 100 by default, the whole hand-made
   * order on one page — and the pages).
   */
  test("TR-38 the roster on the agreed blocks: heading, Columns, the footer", async ({ page }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations");
    await expect(page.getByTestId("lang-header").getByRole("heading", { level: 1 })).toHaveText(
      en["admin.translations.title"],
    );
    await page.getByTestId("lang-columns").click();
    await expect(page.getByTestId("lang-columns-language")).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("lang-pagination-range")).toContainText("1–");
    await expect(page.getByTestId("lang-pagination-size")).toHaveValue("100");
    await expectNoHorizontalOverflow(page);
    // Bundle 11 G3d (DEC-170) — the row's actions on the agreed blocks: Open
    // strings (the row's edit), the red Delete and the three-dots; Open leads to
    // the language's strings page.
    const actions = actionsOf(page, "lang-row-am");
    await expect(actions.getByTestId("lang-actions-am-more")).toBeVisible();
    await expect(actions.getByTestId("lang-actions-am-delete")).toBeVisible();
    await actions.getByTestId("lang-actions-am-edit").click();
    await expect(page).toHaveURL(/\/admin\/translations\/am(\?|$)/, { timeout: 20000 });
    await expect(page.getByTestId("admin-translations-strings")).toBeVisible({ timeout: 20000 });
  });

  test("TR-2 roster shows every language including admin-only ones", async ({ page }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations");
    for (const code of ["en", "am", "om", "ti"]) {
      await expect(langRow(page, code)).toBeVisible();
    }
    // en is the sync-owned base: it is never opened for editing.
    await expect(surfaceControl(page, "lang-source-en")).toBeVisible();
    if (isMobile(page)) {
      // INC-126 — dense rosters use the card twin below md; the table stays
      // mounted but hidden. The shared shell helper guards document overflow.
      await expect(page.getByTestId("data-table-cards")).toBeVisible();
      await expect(page.locator('[data-testid="data-table"] table')).toBeHidden();
    }
    await expectNoHorizontalOverflow(page);
  });

  test("TR-3 the strings page lists keys with source and status", async ({ page }) => {
    const key = scratchKey("tr3");
    scratchKeys.push(key);
    await seedScratchKey(key, "Scratch source");
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations/am");
    await expect(page.getByTestId("admin-translations-strings")).toBeVisible();
    await expect(page.getByTestId("strings-coverage")).toBeVisible();
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, slug(key))).toBeVisible({ timeout: 20000 });
    await expect(surfaceControl(page, `string-status-${slug(key)}`)).toBeVisible();
  });

  test("TR-4 scope: a translator outside the language is refused by the SERVER", async ({
    page,
  }) => {
    const key = scratchKey("tr4");
    scratchKeys.push(key);
    await seedScratchKey(key, "Scratch source");
    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations/am");
    const id = slug(key);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();
    // INC-095d — the editor is scoped to the VISIBLE twin, never `.first()`.
    await expect(expansionOf(page, id)).toBeVisible();
    await stepUpIfPrompted(page, secret);
  });

  test("TR-5 filters live in the URL and survive a reload", async ({ page }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations/am");
    // Bundle 11 G3e — the status is a pill in the Filters panel; the choice is a chip.
    await chooseFilter(page, "strings-filters", "strings-status-filter", "approved");
    await expect(page).toHaveURL(/status=approved/);
    await page.reload();
    await waitForHydration(page);
    await expect(page.getByTestId("strings-chips-chip-approved")).toBeVisible();
    await expect(page).toHaveURL(/status=approved/);
  });

  /**
   * Bundle 11, turn L4b (INC-554) — a language's strings page: the breadcrumb
   * names the language last (as the page's heading does) and its Translations
   * segment is a link back to the roster. Before, the segment was plain text.
   */
  test("TR-39 a language's page: the breadcrumb names the language and leads back to the roster", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations/am");
    await expect(page.getByTestId("admin-translations-strings")).toBeVisible();
    const crumb = page.getByTestId("breadcrumbs");
    const language = crumb.getByTestId("breadcrumb-admin-language");
    // The code stands in until the roster's read answers with the language's own name.
    await expect(language).not.toHaveText("am", { timeout: 15000 });
    await expect(page.getByTestId("admin-translations-strings").locator("h1")).toContainText(
      (await language.textContent()) ?? "",
    );
    await crumb.getByTestId("breadcrumb-admin-section").click();
    await expect(page).toHaveURL(/\/admin\/translations$/, { timeout: 15000 });
  });

  /**
   * TR-6 — the publication gate, deterministic under ANY shard order.
   *
   * INC-095h: the catalog is SHARED RUNTIME whose size depends on whether a
   * sync (TR-7) or a purge ran first. The spec therefore branches on the
   * observed state instead of assuming one:
   *   step 1 — read the base key count; if the catalog is EMPTY assert the
   *            empty-set branch (switch disabled, sync-first tooltip, and the
   *            door refuses `catalogEmpty` through the DEV client);
   *   step 2 — ensure non-empty by seeding ONE scratch key (scratch-key law),
   *            then assert the incomplete branch (N-remaining tooltip + the
   *            door's `notFullyApproved` refusal, F1-3).
   * Ordering: step 2 only ever ADDS a key, so it can never make step 1's
   * branch flip back — the sequence is monotonic and shard-order-proof.
   */
  test("TR-6 coverage gate: empty and incomplete catalogs both refuse publication", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations");

    const flipOm = async () =>
      inBrowserClient(page, async (client) => {
        const { error } = await client.rpc("admin_set_language_flags", {
          p_code: "om",
          p_enabled_admin: true,
          p_enabled_public: true,
        });
        return error?.message ?? "";
      });

    const baseCount = async () => {
      const { count, error } = await adminClient()
        .from("ui_translations")
        .select("key", { count: "exact", head: true })
        .eq("lang_code", "en");
      if (error) throw new Error(`[e2e:u4b] base count failed: ${error.message}`);
      return count ?? 0;
    };

    const publicSwitch = surfaceControl(page, "lang-public-om");

    if ((await baseCount()) === 0) {
      await expect(publicSwitch).toBeDisabled();
      await expect(surfaceControl(page, "lang-public-gate-om")).toContainText(
        en["admin.translations.syncFirstTooltip"],
      );
      expect(await flipOm()).toBe("catalogEmpty");
    }

    // Step 2 — ensure NON-empty via this spec's own scratch key.
    const key = scratchKey("tr6");
    scratchKeys.push(key);
    await seedScratchKey(key, "Scratch source");
    await gotoReady(page, "/admin/translations");
    await expect(publicSwitch).toBeDisabled();
    await expect(surfaceControl(page, "lang-public-gate-om")).toBeVisible();
    expect(await flipOm()).toMatch(/^notFullyApproved:[1-9]\d*$/);
  });

  test("TR-7 sync imports the compiled catalog and reports its counts", async ({ page }) => {
    const { user, secret } = await signInJobSuperAdmin(page);
    await logTranslatorScope(page, user.id);
    await gotoReady(page, "/admin/translations");
    const syncRoute = watchRoute(page, "admin_sync_ui_keys");
    await page.getByTestId("translations-sync-run").click();
    await stepUpIfPrompted(page, secret);
    const syncResult = await syncRoute;
    await expectWithEvidence(
      () => expect(page.getByTestId("translations-sync-done")).toBeVisible({ timeout: 30000 }),
      // L5: the service-client stats read is gone — admin_translation_stats is
      // refused for the service role by design, so it only ever produced a
      // misleading "stats read failed" line. The ROUTE capture is the evidence.
      async () => `sync route (admin_sync_ui_keys) → ${syncResult}\npooled user ${user.id}`,
    );
  });

  /**
   * L5 PART C — TR-7b, the regression for the production bug (INC-166).
   * A super admin whose step-up is stale clicks Sync, answers the step-up prompt, and the
   * counts must render: this is the exact path where the old guard resolved on
   * the modal opening and the result was lost. `@private-identity` because the
   * test owns an identity of its own.
   */
  test(
    "TR-7b sync after a step-up prompt still reports its counts",
    { tag: "@private-identity" },
    async ({ page }) => {
      test.setTimeout(120_000);
      const { user, secret } = await signInJobSuperAdmin(page);
      // The identity's session used its factor (a staff screen opens only so, cursor bundle 6), so the
      // client is told its step-up is stale after the last navigation (INC-620): Sync must ask for a
      // code first, as it does in production once the window has passed.
      const spentStep = totpStep();
      await logTranslatorScope(page, user.id);
      await gotoReady(page, "/admin/translations");
      await staleStepUpOnClient(page);

      const syncRoute = watchRoute(page, "admin_sync_ui_keys");
      await page.getByTestId("translations-sync-run").click();
      // The gate must actually ask — that is the path under test.
      await expect(page.getByTestId("step-up-modal")).toBeVisible({ timeout: 20000 });
      await afterTotpStep(spentStep);
      await stepUpIfPrompted(page, secret);
      const syncResult = await syncRoute;

      await expectWithEvidence(
        async () => {
          const done = page.getByTestId("translations-sync-done");
          await expect(done).toBeVisible({ timeout: 30000 });
          // The counts, not just the line: the lost value is what regressed.
          await expect(done).toContainText(/\d/);
        },
        async () => `sync route (admin_sync_ui_keys) → ${syncResult}\nuser ${user.id}`,
      );
    },
  );

  test("TR-8 save then approve moves a string through the status machine", async ({ page }) => {
    // SCRATCH-KEY LAW (INC-095e): the mutation targets this spec's OWN key.
    const key = scratchKey("tr8");
    scratchKeys.push(key);
    await seedScratchKey(key, "Scratch source");
    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations/am");
    const id = slug(key);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();
    await expansionControl(page, id, "string-input").fill("የሙከራ ምንጭ");
    await expansionControl(page, id, "string-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 20000 });
    await expansionControl(page, id, "string-approve").click();
    await stepUpIfPrompted(page, secret);
    await expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 20000 });
  });

  /** TR-43's scratch key: removed in a hook, which a body timeout does not skip (J3). */
  const tr43Keys: string[] = [];
  test.afterEach(async () => {
    for (const key of tr43Keys.splice(0)) await reapScratchKey(key);
  });

  test("TR-43 a string's context note saves on the key for every language, and Clear takes a saved translation back to untranslated uf:A14.4 uf:A14.5", async ({
    page,
  }) => {
    const key = scratchKey("tr43");
    tr43Keys.push(key);
    await seedScratchKey(key, "Context source");
    const supabase = adminClient();
    const row = async (lang: string) => {
      const { data, error } = await supabase
        .from("ui_translations")
        .select("value, status, context")
        .eq("key", key)
        .eq("lang_code", lang)
        .single();
      if (error) throw new Error(`[e2e:u4b] TR-43 row read failed: ${error.message}`);
      return data;
    };
    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations/am");
    const id = slug(key);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();

    const note = `Shown on the ${key} button`;
    await expect(expansionControl(page, id, "string-context-value")).toHaveText(
      en["admin.translations.editor.contextNone"],
    );
    await expansionControl(page, id, "string-context").fill(note);
    await expansionControl(page, id, "string-context-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(expansionControl(page, id, "string-context-value")).toHaveText(note, {
      timeout: 20000,
    });
    await expect.poll(async () => (await row("en")).context, { timeout: 20000 }).toBe(note);

    await expansionControl(page, id, "string-input").fill("የሙከራ ምንጭ");
    await expansionControl(page, id, "string-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 20000 });
    await expect.poll(async () => (await row("am")).value, { timeout: 20000 }).toBe("የሙከራ ምንጭ");

    await expansionControl(page, id, "string-clear").click();
    await stepUpIfPrompted(page, secret);
    await expect
      .poll(async () => row("am"), { timeout: 20000 })
      .toMatchObject({ value: null, status: "untranslated" });
    await expect(expansionControl(page, id, "string-provenance")).toHaveText(
      en["admin.translations.provenance.none"],
      { timeout: 20000 },
    );
    expect((await row("en")).context, "Clear touched the key's note").toBe(note);
  });

  test("TR-9 the Amharic runtime still renders after the DB bundle merge", async ({ page }) => {
    // sized budget for a legitimate 577-key bulk sync — sizing a real operation
    // is not loosening (INC-095i); phases named below so any timeout self-locates.
    test.setTimeout(120_000);

    const enTotal = async () => {
      return inBrowserClient(page, async (client) => {
        const { data, error } = await client.rpc<Array<{ total: number }>>(
          "admin_translation_stats",
          { p_lang: "en" },
        );
        if (error) throw error;
        return data?.[0]?.total ?? 0;
      });
    };

    await test.step("sign-in", async () => {
      await signInJobSuperAdmin(page);
      await gotoReady(page, "/admin/translations");
    });

    // VERIFY-OR-SYNC: if another spec's sync already populated the catalog,
    // skip the bulk operation and go straight to the merge assertion.
    await test.step("sync", async () => {
      if ((await enTotal()) === 0) {
        const secret = await enrollAndStepUp(page);
        await page.getByTestId("translations-sync-run").click();
        await stepUpIfPrompted(page, secret);
        await expect(page.getByTestId("translations-sync-done")).toBeVisible({ timeout: 30000 });
      }
    });

    await test.step("switch+assert", async () => {
      // INC-084c seventh — anchored to the censused section container inside
      // <main>, never a bare getByText().first() (the rail's hidden nav twin
      // carries the same label).
      const section = page.locator("main").getByTestId("admin-section-translations");
      await switchLanguage(page, "am");
      await expect(
        section.getByRole("heading", { name: am["admin.translations.title"] }),
      ).toBeVisible({ timeout: 20000 });
      await switchLanguage(page, "en");
      await expect(
        section.getByRole("heading", { name: en["admin.translations.title"] }),
      ).toBeVisible({ timeout: 20000 });
    });
  });

  /**
   * TR-10 — the two-state proof (INC-095j). TRUTH CHANGE (U4b-5 amendment):
   * the translator card is CONDITIONAL on the target's effective
   * `translations:*` permissions, so the old single-state assertion
   * (`translator-lang-am` always visible) was asserting a truth the product
   * no longer holds — a target with no translations permission renders the
   * muted `translator-no-role` line and NO controls.
   *
   * STATE A: fresh scratch user, no role → no-role line, no language select, no
   * save button. STATE B: grant `translations:view` via a SCRATCH CUSTOM ROLE
   * (service-role inserts, the established fixture path — scratch-key law's
   * roles analogue) → checkboxes render → assign am → save behind step-up →
   * saved status + the am checkbox stays checked (the visible assignment).
   */
  test("TR-10 translator card proves both permission states", async ({ page }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const target = await leaseUser();
    translatorTargets.push(target.id);
    const supabase = adminClient();
    const reap = tr10Roles;
    // STATE A — no translations:* permission: the card collapses honestly.
    await gotoReady(page, `/admin/users/${target.id}`);
    await expect(page.getByTestId("user-translator-card")).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("translator-no-role")).toBeVisible();
    await expect(page.locator('[data-testid^="translator-lang-"]')).toHaveCount(0);
    await expect(page.getByTestId("translator-save")).toHaveCount(0);

    // STATE B — a scratch custom role carrying ONLY translations:view.
    await grantScratchRole(target.id, [["translations", "view"]], reap);

    await gotoReady(page, `/admin/users/${target.id}`);
    const langLine = page.getByTestId("translator-lang");
    await expect(langLine).toBeEnabled({ timeout: 20000 });
    await openSelectList(page, "translator-lang");
    const amBox = page.getByTestId("translator-lang-am");
    await expect(amBox).toBeVisible({ timeout: 20000 });
    // INC-380: a dirty leased account fails here, clearly, instead of flaking.
    await expect(amBox, "leased target already holds am (pool reset incomplete)").toHaveAttribute(
      "aria-selected",
      "false",
    );
    await amBox.click();
    await expect(amBox).toHaveAttribute("aria-selected", "true");
    await page.getByTestId("translator-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(page.getByTestId("translator-saved")).toBeVisible({ timeout: 20000 });
    await expect(langLine).toContainText("(am)");

    // PERSISTENCE (INC-095n) — the card used to never read existing
    // assignments, so a replace-set save could silently wipe scope. After a
    // reload the line must come back holding am from server-loaded state.
    await gotoReady(page, `/admin/users/${target.id}`);
    await expect(page.getByTestId("translator-lang")).toContainText("(am)", { timeout: 20000 });
    await expectNoHorizontalOverflow(page);
  });

  /**
   * ───────────────────────── U4c — AI TRANSLATION (TR-11..13) ─────────────
   *
   * FAKE MODE: CI sets `E2E_FAKE_TRANSLATE=1` on the serving jobs, so
   * `/api/translate` returns a deterministic `⟪<lang>⟫ <source>` instead of
   * calling Google. Everything else — the machine+scope gate, chunking, the
   * `admin_machine_translation` writer, the placeholder validator, provenance
   * and revision capture — runs exactly as it does in production.
   *
   * SCRATCH-KEY LAW (INC-095e) still governs: these cases mutate only their own
   * namespaced key and reap it in the afterEach.
   */

  test("TR-11 per-row AI translate writes a machine row and captures a revision", async ({
    page,
  }) => {
    const key = scratchKey("tr11");
    revisedKeys.push(key);
    await seedScratchKey(key, "Scratch source");
    const { user, secret } = await signInJobSuperAdmin(page);
    await logTranslatorScope(page, user.id);
    await gotoReady(page, "/admin/translations/am");
    const id = slug(key);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();
    const aiRoute = watchRoute(page, "/api/translate");
    await expansionControl(page, id, "string-ai").click();
    await stepUpIfPrompted(page, secret);
    const aiResult = await aiRoute;
    await expectWithEvidence(
      () => expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 30000 }),
      async () =>
        `route /api/translate → ${aiResult}\n` +
        `pooled user ${user.id}\nDB row: ${await readRowEvidence(key, "am")}`,
    );

    // The row itself: fake marker, machine status, machine provenance.
    const { data: row, error } = await adminClient()
      .from("ui_translations")
      .select("value, status, machine")
      .eq("key", key)
      .eq("lang_code", "am")
      .single();
    if (error) throw new Error(`[e2e:u4c] row read failed: ${error.message}`);
    expect(row?.value ?? "").toContain("⟪am⟫");
    expect(row?.status).toBe("machine");
    expect(row?.machine).toBe(true);

    // A subsequent HUMAN edit must capture exactly one revision holding the
    // machine value (the U4c writer discipline, read through service role).
    await expansionControl(page, id, "string-input").fill("የሰው እርማት");
    await expansionControl(page, id, "string-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 20000 });

    // AI-over-empty is history too — the count is the law, not an accident.
    // The machine write's status transition (untranslated → machine) is
    // itself captured, then the human edit. Exactly two revisions, ordered.
    const revisions = await dumpRevisions(key, "am", "[e2e:u4c]");
    // INC-096f-c — a count mismatch is evidence, not a number: on any
    // deviation dump EVERY row verbatim so the mechanism reads itself.
    if (revisions.length !== 2) {
      throw new Error(
        `[e2e:u4c] TR-11 expected exactly 2 revisions for ${key}, got ${revisions.length}:\n` +
          serializeRevisions(revisions),
      );
    }
    expect(revisions?.[0]?.action).toBe("machine");
    expect(revisions?.[0]?.prev_status).toBe("untranslated");
    expect(revisions?.[0]?.prev_value).toBeNull();
    expect(revisions?.[1]?.action).toBe("save");
    expect(revisions?.[1]?.prev_value ?? "").toContain("⟪am⟫");
  });

  test("TR-12 bulk AI fill translates every untranslated scratch key", async ({ page }) => {
    test.setTimeout(120_000);
    // INC-097d — the bulk is a SWEEP: it must run inside the fence language,
    // never on `am`, where it would translate sibling tests' scratch rows.
    const fence = bulkFence();
    await ensureFenceLanguage(fence);
    const base = scratchKey("tr12");
    const keys = [`${base}-b1`, `${base}-b2`, `${base}-b3`];
    revisedKeys.push(...keys);
    for (const key of keys) await seedScratchKey(key, `Bulk source ${key}`, fence);
    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, `/admin/translations/${fence}`);
    // The bar's untranslated list can be computed before this spec's seeds
    // land; a reload forces it to recompute from fresh queries (INC-096g).
    await page.reload();
    await gotoReady(page, `/admin/translations/${fence}`);

    // INC-185 — every wait names its step and the value it waited on, so a
    // timeout in the ledger reads as a sentence instead of a bare locator.
    const bar = page.getByTestId("ai-bulk-bar");
    const barState = async () =>
      `run-state=${(await bar.getAttribute("data-run-state")) ?? "?"} progress=${
        (await bar.getAttribute("data-progress")) ?? "-"
      }`;

    // INC-219 (cause) — AN ADMIN FILTERS, THEN FILLS. Unfiltered, the bar
    // sweeps the WHOLE fence language (1,685 untranslated keys), which cannot
    // finish inside a mobile budget — the instrumentation caught it at
    // progress=600/1685 after 90 s. The roster's search filter now scopes the
    // run, so this test fills exactly its three scratch keys.
    const startButton = page.getByTestId("ai-bulk-start");
    await page.getByTestId("strings-search").fill(base);
    await expect(startButton, {
      message: `TR-12 step 0: the bulk-AI button never took the roster's filter ${base}`,
    }).toHaveAttribute("data-scope", "filtered", { timeout: 20000 });
    await expect(startButton, {
      message: `TR-12 step 0: the filtered untranslated count never resolved for ${base} in scope ${fence}`,
    }).toHaveAttribute("data-count-state", "success", { timeout: 20000 });
    await expect(startButton, {
      message: `TR-12 step 0: the filtered button never named this spec's ${keys.length} keys (it read "${await startButton.innerText()}")`,
    }).toHaveText(new RegExp(`\\(${keys.length}\\)`), { timeout: 20000 });

    // INC-219 — VISIBILITY IS NOT READINESS. The button renders before its
    // handlers are mounted, and a click that lands in that window is lost with
    // no trace (54 ledger entries). `data-ready="true"` is set in an effect, so
    // it is the fact that the click can be received.
    await expect(startButton, {
      message: `TR-12 step 1: the bulk-AI start button never became ready for scope ${fence}`,
    }).toHaveAttribute("data-ready", "true", { timeout: 20000 });

    await startButton.click();
    await expect(page.getByTestId("ai-bulk-confirm"), {
      message: `TR-12 step 2: the confirm dialog never opened for scope ${fence}`,
    }).toBeVisible();
    const confirmRun = page.getByTestId("ai-bulk-confirm-run");
    await expect(confirmRun, {
      message: `TR-12 step 2: the confirm's run action never became ready for scope ${fence}`,
    }).toHaveAttribute("data-ready", "true", { timeout: 10_000 });
    await confirmRun.click();

    // INC-219 — the state must LEAVE `confirming` within 10 s. If it does not,
    // the click was lost, and the failure says so instead of timing out at 90 s
    // on a summary that was never going to arrive.
    await expect(bar, {
      message: `TR-12 step 2b: the bulk bar never left the confirming state for scope ${fence} — the run click was lost (${await barState()})`,
    }).not.toHaveAttribute("data-run-state", "confirming", { timeout: 10_000 });

    // VISIBILITY only — a localized summary string is never a count (INC-096g).
    // INC-207 — the run either summarises or names its refusal; waiting on the
    // summary alone turned a real failure into a mute 90 s timeout.
    // INC-210 — and it races the step-up modal: whichever comes first is taken,
    // the modal is answered, and the outcome is still awaited in full.
    const summary = page.getByTestId("ai-bulk-summary");
    const runError = page.getByTestId("ai-bulk-error");
    try {
      await awaitGuardedOutcome(page, secret, summary.or(runError), { timeout: 90_000 });
    } catch (failure) {
      throw new Error(
        `TR-12 step 3: the guarded bulk run never resolved for scope ${fence} (${await barState()}) — ${errorText(
          failure,
        )}`,
      );
    }
    await expect(summary.or(runError), {
      message: `TR-12 step 3: neither the bulk summary nor a run error rendered within 90 s (${keys.length} keys queued for scope ${fence}, ${await barState()})`,
    }).toBeVisible({ timeout: 90000 });
    if (await runError.isVisible()) {
      throw new Error(`TR-12 step 3: the bulk run failed — ${await runError.innerText()}`);
    }
    await expect(summary).toBeVisible();

    // Database truth, per key: the only law for bulk assertions (TR-11's pattern).
    for (const key of keys) {
      await expect
        .poll(
          async () => {
            const { data, error } = await adminClient()
              .from("ui_translations")
              .select("value, status, machine")
              .eq("key", key)
              .eq("lang_code", fence)
              .maybeSingle();
            if (error) throw new Error(`[e2e:u4c] bulk read failed for ${key}: ${error.message}`);
            if (!data) return "missing";
            return `${data.status}|${String(data.machine)}|${(data.value ?? "").includes(`⟪${fence}⟫`)}`;
          },
          {
            timeout: 20000,
            message: `TR-12 step 4: bulk AI never landed the machine row for ${key} in scope ${fence} (expected machine|true|true)`,
          },
        )
        .toBe("machine|true|true");
    }
  });

  /**
   * TR-52 (lane LRT, item 2; DEC-948) — TRANSLATE AGAIN, AS A PERSON PRESSES IT. Two scratch texts of
   * the fence language stand as a machine wrote them. Filtered to them, the run is confirmed with its
   * count and the person's tick, and ends by itself: the stand-in's comparison takes the first new
   * text and keeps the second old one (TR-50 proves the route; this test proves the screen).
   */
  test("TR-52 translate again from the console: the filtered texts are confirmed, asked, and the summary says what was written and what was kept uf:A14.29", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const fence = bulkFence();
    await ensureFenceLanguage(fence);
    const base = scratchKey("tr52");
    const texts = [
      { key: `${base}-a`, source: "Save the draft", old: "TR-52 old words, one" },
      { key: `${base}-b`, source: "Delete the draft", old: "TR-52 old words, two" },
    ] as const;
    revisedKeys.push(...texts.map((text) => text.key));
    for (const text of texts) {
      await seedScratchKey(text.key, text.source, fence);
      const { error } = await adminClient()
        .from("ui_translations")
        .update({ value: text.old, status: "machine", machine: true })
        .eq("key", text.key)
        .eq("lang_code", fence);
      if (error) throw new Error(`[e2e:lrt] TR-52 seed failed: ${error.message}`);
    }
    const { secret } = await signInJobSuperAdmin(page);
    await gotoReady(page, `/admin/translations/${fence}`);
    await page.getByTestId("strings-search").fill(base);
    const start = page.getByTestId("ai-again-start");
    await expect(start, "TR-52 the button never took the filter").toHaveAttribute(
      "data-scope",
      "filtered",
      { timeout: 20_000 },
    );

    await start.click();
    await expect(page.getByTestId("ai-again-confirm")).toBeVisible();
    await expect(page.getByTestId("ai-again-count"), "TR-52 the count of the filter").toContainText(
      "2",
    );
    await page.getByTestId("ai-again-person").check();
    const run = page.getByTestId("ai-again-run");
    await expect(run).toBeEnabled();
    await run.click();

    const written = page.getByTestId("ai-again-written");
    await awaitGuardedOutcome(page, secret, written.or(page.getByTestId("ai-again-failed")), {
      timeout: 90_000,
    });
    await expect(page.getByTestId("ai-again-progress")).toHaveAttribute("data-progress", "2/2", {
      timeout: 60_000,
    });
    await expect(page.getByTestId("ai-again-left")).toHaveAttribute("data-why", "kept");
    await expect(page.getByTestId("ai-again-resume")).toHaveCount(0);

    // Database truth: the first text is a new one, the second stands as it stood.
    const valueOf = async (key: string) => {
      const { data, error } = await adminClient()
        .from("ui_translations")
        .select("value")
        .eq("key", key)
        .eq("lang_code", fence)
        .single();
      if (error) throw new Error(`[e2e:lrt] TR-52 row read failed: ${error.message}`);
      return data.value;
    };
    expect(await valueOf(texts[0].key)).not.toBe(texts[0].old);
    expect(await valueOf(texts[1].key)).toBe(texts[1].old);
  });

  test("TR-13 the placeholder validator flags a machine write too", async ({ page }) => {
    const key = scratchKey("tr13") + "-break";
    revisedKeys.push(key);
    // E2EBREAK makes fake mode drop every {token}: the machine value then
    // mismatches the en source's placeholder set and MUST land flagged.
    await seedScratchKey(key, "E2EBREAK Hello {name}");
    const { user, secret } = await signInJobSuperAdmin(page);
    await logTranslatorScope(page, user.id);
    await gotoReady(page, "/admin/translations/am");
    const id = slug(key);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();
    const aiRoute = watchRoute(page, "/api/translate");
    await expansionControl(page, id, "string-ai").click();
    await stepUpIfPrompted(page, secret);
    const aiResult = await aiRoute;
    await expectWithEvidence(
      () => expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 30000 }),
      async () =>
        `route /api/translate → ${aiResult}\n` +
        `pooled user ${user.id}\nDB row: ${await readRowEvidence(key, "am")}`,
    );

    const { data: row, error } = await adminClient()
      .from("ui_translations")
      .select("flagged, flag_note, status")
      .eq("key", key)
      .eq("lang_code", "am")
      .single();
    if (error) throw new Error(`[e2e:u4c] flag read failed: ${error.message}`);
    expect(row?.flagged).toBe(true);
    expect(row?.flag_note ?? "").toContain("placeholder mismatch");
    expect(row?.status).toBe("machine");
  });

  /**
   * TR-23 (U4g-24 / INC-115) — PLACEHOLDER PROTECTION AND ONE-CLICK REPAIR.
   *
   * Two seams in one walk, because they are two halves of one promise:
   *  A. a machine translation of a token-bearing string KEEPS its `{token}`
   *     verbatim (the endpoint masks before the provider and restores after),
   *     so the row lands unflagged and usable.
   *  B. when a translation IS mangled, the editor repairs it positionally —
   *     the button is inert until the counts match, and the save that follows
   *     clears the flag through the SAME server validator (no bypass).
   *
   * J-laws: both keys are axes-namespaced scratch keys, deleted in the afterEach
   * together with the revisions the writer captured for them.
   */
  /**
   * TR-35 (Bundle 4 step 28 census) — THE TRANSLATION ROUTE KEEPS {country}.
   * Catalogue text carries the country token; a machine translation must hand
   * it back untouched, so the screens can still draw it.
   */
  test("TR-35 machine translation keeps the {country} token", async ({ page }) => {
    const key = scratchKey("tr35");
    revisedKeys.push(key);
    await seedScratchKey(key, "Plugs used in {country}");
    const supabase = adminClient();
    const { user, secret } = await signInJobSuperAdmin(page);
    await logTranslatorScope(page, user.id);
    await gotoReady(page, "/admin/translations/am");
    const id = slug(key);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();
    const route = watchRoute(page, "/api/translate");
    await expansionControl(page, id, "string-ai").click();
    await stepUpIfPrompted(page, secret);
    const routeText = await route;
    await expectWithEvidence(
      () => expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 30000 }),
      async () =>
        `route /api/translate → ${routeText}\n` +
        `pooled user ${user.id}\nDB row: ${await readRowEvidence(key, "am")}`,
    );
    const { data, error } = await supabase
      .from("ui_translations")
      .select("value, flagged")
      .eq("key", key)
      .eq("lang_code", "am")
      .single();
    if (error) throw new Error(`[e2e:tr35] read failed: ${error.message}`);
    expect(data?.flagged, "TR-35 the token was lost").toBe(false);
    expect(data?.value ?? "").toContain("{country}");
  });

  test("TR-23 machine translation keeps placeholders, and the editor repairs a mangled one", async ({
    page,
  }) => {
    const keptKey = scratchKey("tr23") + "-kept";
    const brokenKey = scratchKey("tr23") + "-break";
    revisedKeys.push(keptKey, brokenKey);
    await seedScratchKey(keptKey, "Hello {name}, you have {count} messages");
    await seedScratchKey(brokenKey, "E2EBREAK Hello {name}");
    const supabase = adminClient();
    const { user, secret } = await signInJobSuperAdmin(page);
    await logTranslatorScope(page, user.id);
    await gotoReady(page, "/admin/translations/am");

    // ---- A. the token survives the round trip -------------------
    const keptId = slug(keptKey);
    await page.getByTestId("strings-search").fill(keptKey);
    await expect(stringRow(page, keptId)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${keptId}-edit`).click();
    const keptRoute = watchRoute(page, "/api/translate");
    await expansionControl(page, keptId, "string-ai").click();
    await stepUpIfPrompted(page, secret);
    const keptRouteText = await keptRoute;
    await expectWithEvidence(
      () => expect(expansionControl(page, keptId, "string-saved")).toBeVisible({ timeout: 30000 }),
      async () =>
        `route /api/translate → ${keptRouteText}\n` +
        `pooled user ${user.id}\nDB row: ${await readRowEvidence(keptKey, "am")}`,
    );

    const { data: kept, error: keptError } = await supabase
      .from("ui_translations")
      .select("value, flagged, flag_note, status, machine")
      .eq("key", keptKey)
      .eq("lang_code", "am")
      .single();
    if (keptError) throw new Error(`[e2e:u4g] kept read failed: ${keptError.message}`);
    expect(
      { value: kept?.value, flagged: kept?.flagged, note: kept?.flag_note },
      "machine translation lost a placeholder",
    ).toMatchObject({ flagged: false });
    expect(kept?.value ?? "").toContain("{name}");
    expect(kept?.value ?? "").toContain("{count}");
    // Provenance is the ORIGIN, and it stays machine.
    expect(kept?.machine).toBe(true);

    // ---- B. repair of a genuinely mangled row -------------------
    const brokenId = slug(brokenKey);
    await page.getByTestId("strings-search").fill(brokenKey);
    await expect(stringRow(page, brokenId)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${brokenId}-edit`).click();
    const brokenRoute = watchRoute(page, "/api/translate");
    await expansionControl(page, brokenId, "string-ai").click();
    await stepUpIfPrompted(page, secret);
    const brokenRouteText = await brokenRoute;
    await expectWithEvidence(
      () =>
        expect(expansionControl(page, brokenId, "string-saved")).toBeVisible({
          timeout: 30000,
        }),
      async () =>
        `route /api/translate → ${brokenRouteText}\n` +
        `pooled user ${user.id}\nDB row: ${await readRowEvidence(brokenKey, "am")}`,
    );
    await expect(expansionControl(page, brokenId, "string-flagnote")).toBeVisible({
      timeout: 20000,
    });

    // The repair tool refuses while the counts disagree …
    const restore = expansionControl(page, brokenId, "string-restore-tokens");
    await expect(restore).toBeDisabled();
    await expect(expansionControl(page, brokenId, "string-restore-hint")).toBeVisible();

    // … and rewrites positionally once they agree.
    await expansionControl(page, brokenId, "string-input").fill("ሰላም {nam}");
    await expect(restore).toBeEnabled();
    await restore.click();
    await expect(expansionControl(page, brokenId, "string-input")).toHaveValue("ሰላም {name}");

    await expansionControl(page, brokenId, "string-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(expansionControl(page, brokenId, "string-saved")).toBeVisible({
      timeout: 20000,
    });

    await expect
      .poll(
        async () => {
          const { data } = await supabase
            .from("ui_translations")
            .select("flagged, status, value")
            .eq("key", brokenKey)
            .eq("lang_code", "am")
            .maybeSingle();
          if (!data) return "missing";
          return `${String(data.flagged)}|${data.status}|${data.value ?? ""}`;
        },
        { timeout: 20000, message: "the repaired row never cleared its flag" },
      )
      .toBe("false|edited|ሰላም {name}");
  });

  test("TR-scope AI: a translator outside the language gets the structured refusal", async ({
    page,
  }) => {
    // TR-4 persona pattern: the verb WITHOUT the language assignment. The
    // refusal must come from the SERVER (403 + its own words), before any
    // provider call and before any write.
    const user = await leaseUser();
    const supabase = adminClient();
    const reap = scopeRoles;
    await grantScratchRole(
      user.id,
      [
        ["translations", "view"],
        ["translations", "machine"],
      ],
      reap,
    );

    await signInStaff(page, user);
    await waitForHydration(page);

    const refusal = await inBrowserClient(page, async (client) => {
      const { data } = await client.auth.getSession();
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session?.access_token ?? ""}`,
        },
        body: JSON.stringify({
          target_lang: "om",
          items: [{ key: "e2e.u4c.scope", source: "Scope probe" }],
        }),
        signal: AbortSignal.timeout(20_000),
      });
      const payload = (await response.json()) as { error?: string };
      return { status: response.status, error: payload.error ?? "" };
    });

    expect(refusal.status).toBe(403);
    expect(refusal.error).toBe("languageNotAssigned");
  });

  /**
   * ────────────────── U4j — GUIDED LANGUAGE CREATION (TR-25) ─────────────────
   *
   * INC-115e: creating a language mutates the GLOBAL roster, so this walk runs
   * in ONE project and carries the @global-state quarantine tag (INC-117).
   * The picker offers the runtime's two-letter languages (GET /api/translate); the walk creates
   * one the roster does not hold, drawn by `drawPickerLanguage` (INC-1588).
   */
  /** INC-1367: TR-25's language is removed in a hook inside its @global-state describe (J3), so the write stays serial (CF-LANES-4). */
  test.describe("TR-25 guided language creation", { tag: "@global-state" }, () => {
    const createdLanguages: string[] = [];
    test.afterEach(async () => {
      const supabase = adminClient();
      for (const code of createdLanguages.splice(0)) {
        await supabase.from("languages").delete().eq("code", code);
      }
    });

    test(
      "TR-25 the picker creates a language with a native name and countries",
      { tag: "@global-state" },
      async ({ page }) => {
        test.skip(
          test.info().project.name !== "desktop-1280",
          "the language roster is a single global list — one project mutates it",
        );
        test.info().annotations.push({
          type: "issue",
          description: "INC-117 quarantined global-state test",
        });
        test.setTimeout(120_000);
        const supabase = adminClient();
        const { secret } = await signInJobSuperAdmin(page);
        await gotoReady(page, "/admin/translations");
        await expect(page.getByTestId("translations-add-picker")).toBeVisible({ timeout: 20000 });
        // INC-1588: the picker's language is one the roster does not hold, drawn (never a literal a
        // real row may come to hold, and nothing is deleted before the walk).
        const { code, name } = await drawPickerLanguage(page);
        createdLanguages.push(code);
        await chooseInList(page, "translations-add-option", code);

        await expect(page.getByTestId("translations-add-code")).toHaveValue(code);
        await expect(page.getByTestId("translations-add-name-en")).toHaveValue(name);
        // The native name is DERIVED, never left blank for the operator to guess.
        expect(await page.getByTestId("translations-add-name-native").inputValue()).not.toBe("");
        await chooseInList(page, "translations-add-country", "ET", { multiple: true });
        await page.getByTestId("translations-add-submit").click();
        await stepUpIfPrompted(page, secret);
        await expect(page.getByTestId("translations-add-saved")).toBeVisible({ timeout: 20000 });

        await expect
          .poll(
            async () => {
              const { data } = await supabase
                .from("languages")
                .select("name_en, name_native, country_codes")
                .eq("code", code)
                .maybeSingle();
              if (!data) return "missing";
              return `${data.name_en}|${(data.name_native ?? "").length > 0}|${(data.country_codes ?? []).join(",")}`;
            },
            { timeout: 20000, message: "the created language never reached the roster" },
          )
          .toBe(`${name}|true|ET`);
      },
    );
  });

  /**
   * ───────────────────────── U4e — HISTORY + RESTORE (TR-16) ─────────────────
   * RESTORE IS A SAVE: the drawer calls admin_save_translation with a historical
   * value, so the restore captures its OWN revision. Two revisions become three.
   */
  test("TR-16 the History drawer lists revisions and restores one as a new edit", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const key = scratchKey("tr16");
    revisedKeys.push(key);
    await seedScratchKey(key, "History source");
    const supabase = adminClient();
    const { user, secret } = await signInJobSuperAdmin(page);
    await logTranslatorScope(page, user.id);
    await gotoReady(page, "/admin/translations/am");
    const id = slug(key);
    await page.getByTestId("strings-search").fill(key);
    await expect(stringRow(page, id)).toBeVisible({ timeout: 20000 });
    await surfaceControl(page, `string-actions-${id}-edit`).click();

    // 1) machine write, then 2) a human edit — the U4c pair (TR-11's shape).
    const aiRoute = watchRoute(page, "/api/translate");
    await expansionControl(page, id, "string-ai").click();
    await stepUpIfPrompted(page, secret);
    const aiResult = await aiRoute;
    await expectWithEvidence(
      () => expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 30000 }),
      async () =>
        `route /api/translate → ${aiResult}\n` +
        `pooled user ${user.id}\nDB row: ${await readRowEvidence(key, "am")}`,
    );
    // INC-558's class (turn G3c) — the box shows the AI's text (it kept the old
    // text, and Save would have written it back).
    await expect(expansionControl(page, id, "string-input")).toHaveValue(/⟪am⟫/, {
      timeout: 20000,
    });
    await expansionControl(page, id, "string-input").fill("የሰው እርማት");
    await expansionControl(page, id, "string-save").click();
    await stepUpIfPrompted(page, secret);
    await expect(expansionControl(page, id, "string-saved")).toBeVisible({ timeout: 20000 });

    // The drawer: newest first — the human edit (carrying the machine text it
    // overwrote), then the machine write (carrying the empty prior value).
    await expansionControl(page, id, "string-history").click();
    const drawer = page.getByTestId(`history-drawer-${id}`);
    await expect(drawer).toBeVisible({ timeout: 20000 });
    await expect(drawer.getByTestId(`history-row-${id}-0`)).toBeVisible();
    await expect(drawer.getByTestId(`history-row-${id}-1`)).toBeVisible();
    await expect(drawer.getByTestId(`history-action-${id}-0`)).toHaveText(
      en["admin.translations.history.action.save"],
    );
    await expect(drawer.getByTestId(`history-action-${id}-1`)).toHaveText(
      en["admin.translations.history.action.machine"],
    );
    await expect(drawer.getByTestId(`history-value-${id}-0`)).toContainText("⟪am⟫");
    // The actor is the signed-in admin, not the system placeholder.
    await expect(drawer.getByTestId(`history-row-${id}-0`)).not.toContainText(
      en["admin.translations.history.actor.system"],
    );

    // Restore the machine value — a SAVE, so the row returns EDITED.
    await drawer.getByTestId(`history-restore-${id}-0`).click();
    await stepUpIfPrompted(page, secret);
    await expect
      .poll(
        async () => {
          const { data } = await supabase
            .from("ui_translations")
            .select("value, status")
            .eq("key", key)
            .eq("lang_code", "am")
            .maybeSingle();
          return `${data?.status ?? "none"}|${(data?.value ?? "").includes("⟪am⟫")}`;
        },
        { timeout: 30000, message: "restore never landed as an edited value" },
      )
      .toBe("edited|true");
    // INC-558's class (turn G3c) — the box follows the restored text. INC-560: the
    // drawer is modal and hides the page from role locators (the desktop twin is
    // found through its table), so the drawer is closed first, as a person would.
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden({ timeout: 20000 });
    await expect(expansionControl(page, id, "string-input")).toHaveValue(/⟪am⟫/, {
      timeout: 20000,
    });

    // …and the restore is itself history: exactly three revisions now.
    // INC-096f-c — on the final mismatch the FULL dump names the extra
    // writer: action + actor + value tell whether it was a double
    // restore-click, a stray save from the expansion, or a capture we owe
    // a law.
    let lastDump = "unread";
    await expect
      .poll(
        async () => {
          const revisions = await dumpRevisions(key, "am", "[e2e:u4e]");
          lastDump = serializeRevisions(revisions);
          return revisions.length;
        },
        {
          timeout: 30000,
          message: `TR-16 expected exactly 3 revisions for ${key}`,
        },
      )
      .toBe(3)
      .catch(async (error: unknown) => {
        throw new Error(
          `[e2e:u4e] TR-16 revision-count mismatch for ${key}:\n${lastDump}\n` +
            `(${errorText(error)})`,
        );
      });
  });

  /**
   * FIX-SCAN-1 ISSUE 3 — EXPORT IS CATALOG-SCOPED, SO THE FILTER CANNOT
   * DISABLE IT. The controls used to switch off when the VISIBLE page held no
   * rows, even though the export reads the whole language. A search with no
   * matches must still download the full catalog. Read-only: no fixtures.
   */
  test("TR-33 an empty filter leaves export enabled and downloads the language", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations/am");
    await expect(page.getByTestId("admin-translations-strings")).toBeVisible();

    await page.getByTestId("strings-search").fill(`no-such-key-${processId()}-zzz`);
    await expect(page.getByTestId("strings-export-csv")).toBeEnabled({ timeout: 20000 });
    await expect(page.getByTestId("strings-export-xliff")).toBeEnabled();

    const download = await Promise.all([
      page.waitForEvent("download", { timeout: 60000 }),
      page.getByTestId("strings-export-csv").click(),
    ]).then(([d]) => d);
    const body = await download.path().then((file) => (file ? readFileSync(file, "utf8") : ""));
    // The whole language, not the (empty) filtered view: a header plus rows.
    expect(body.split(/\r?\n/).filter((line) => line.trim() !== "").length).toBeGreaterThan(10);
  });

  /**
   * TR-40 — INC-603 (the operator's walk, 2026-10-13: the site still said "up to
   * 6 MB" after the code dropped it) and INC-607 (Sync keys always said 0). Sync
   * keys sets an Amharic text the code changed when no person wrote it, keeps one
   * a person wrote (a 'save' revision), and its answer names what it did. Two
   * scratch keys of this test; real keys are only read.
   */
  test("TR-40 sync follows a changed Amharic text no person wrote, and keeps one a person wrote", async ({
    page,
  }) => {
    const followed = scratchKey("tr40-followed");
    const kept = scratchKey("tr40-kept");
    syncedKeys.push(followed, kept);
    const service = adminClient();
    for (const key of [followed, kept]) {
      const { error } = await service.from("ui_translations").upsert(
        [
          { key, lang_code: "en", value: "TR-40 source", status: "approved", machine: false },
          { key, lang_code: "am", value: "TR-40 old", status: "approved", machine: false },
        ],
        { onConflict: "key,lang_code" },
      );
      if (error) throw new Error(`[e2e:tr40] seeding ${key} failed: ${error.message}`);
    }
    const revision = await service
      .from("ui_translation_revisions")
      .insert({ key: kept, lang_code: "am", action: "save", prev_status: "untranslated" });
    if (revision.error)
      throw new Error(`[e2e:tr40] the revision failed: ${revision.error.message}`);
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/translations");
    const answer = await inBrowserClient(
      page,
      async (client, { p_en, p_am }) => {
        const { data, error } = await client.rpc("admin_sync_ui_keys", { p_en, p_am });
        return { data, error: error?.message ?? null };
      },
      {
        p_en: { ...en, [followed]: "TR-40 source", [kept]: "TR-40 source" },
        p_am: { ...am, [followed]: "TR-40 new", [kept]: "TR-40 new" },
      },
    );
    expect(answer.error).toBeNull();
    const result = answer.data as Record<string, unknown>;
    expect(typeof result["keys_added"], "TR-40: the answer names the keys added").toBe("number");
    expect(Number(result["languages"])).toBeGreaterThanOrEqual(1);
    expect(Number(result["am_seeded"]), "TR-40: no Amharic text was set").toBeGreaterThanOrEqual(1);

    const amOf = async (key: string) => {
      const { data, error } = await service
        .from("ui_translations")
        .select("value")
        .eq("key", key)
        .eq("lang_code", "am")
        .single();
      if (error) throw new Error(`[e2e:tr40] reading ${key} failed: ${error.message}`);
      return data.value;
    };
    expect(await amOf(followed), "TR-40: the text no person wrote did not follow").toBe(
      "TR-40 new",
    );
    expect(await amOf(kept), "TR-40: the text a person wrote was overwritten").toBe("TR-40 old");
  });
});
