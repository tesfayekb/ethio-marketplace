import { type Locator, type Page } from "@playwright/test";

import { expect, test } from "../fixtures";
import { countrySlotCodes, planSlotDraw, userAssignedCodes } from "./country-slot";
import { isCardTwin } from "./layout";
import { removeScratchMarketRows } from "./scratch-market-rows";
import { SCRATCH_PREFIXES } from "./scratch";
import { assertNoStringifiedLeak, settled } from "./ui";
import { adminClient } from "./users";
import { errorText } from "../../src/lib/error-text";

export { userAssignedCodes } from "./country-slot";

/**
 * LOCATIONS ERA L2b-C1 — SHARED COUNTRIES-CONSOLE HELPERS.
 *
 * Mirrors e2e/helpers/locations.ts 1:1 (B3): twin-aware locators, the fixture
 * law (a scratch market → destroyCountry, places before the anchor), DB truth
 * through the service client (J4) and a dump on every failure path.
 *
 * IDENTITY (J1) — a scratch market's CODE is drawn from the ISO 3166-1
 * USER-ASSIGNED ranges (QM–QZ, XA–XZ), which the standard will never assign to
 * a real country, so a fixture can never collide with a market the product
 * cares about; its NAME carries the `E2E-Scratch-` prefix the reaper and the
 * human eye both read.
 * INC-817 — concurrent workers use disjoint slots by TEST_PARALLEL_INDEX,
 * so two read-then-pick calls cannot choose the same market (CO-7 on XR).
 */

export function isUserAssigned(code: string): boolean {
  return userAssignedCodes().includes(code.toUpperCase());
}

/**
 * INC-1586 — the codes this worker's process has handed out and not yet destroyed: a market a hook
 * made and a later test still uses. The maker never reaps one of them (`planSlotDraw`'s `live`).
 */
const handedOut = new Set<string>();

/**
 * INC-1586 — when the running test began, as the maker sees it: its first draw (a TestInfo carries no
 * start time, and a market the test makes follows a draw of its own, so nothing the test made is older
 * than this). A new test, or a retry of one, starts a new reading.
 */
const began = { test: "", at: new Date(0) };
function testBeganAt(): Date {
  const info = test.info();
  const id = `${info.testId}#${String(info.retry)}`;
  if (began.test !== id) {
    began.test = id;
    began.at = new Date();
  }
  return began.at;
}

/**
 * A free user-assigned code, asserted ABSENT from `countries` before use, and never one this process
 * handed out and holds (`handedOut`: a market in use, or a scratch currency, which writes no
 * `countries` row). INC-1586 — when every code
 * of the worker's slot is held, the maker first reaps the slot's STALE scratch markets (the scratch
 * name, made before the running test's first draw, not handed out by this process), through the one
 * market remover (`destroyCountry`), and refuses only when nothing could be reaped: `planSlotDraw`
 * (e2e/helpers/country-slot.ts) decides, and the maker reaps once.
 */
export async function scratchCountryCode(): Promise<string> {
  const parallelIndex = Number(process.env["TEST_PARALLEL_INDEX"] ?? "0");
  const slot = parallelIndex % 8;
  const pool = countrySlotCodes(parallelIndex);
  const startedAt = testBeganAt();
  for (let attempt = 0; ; attempt += 1) {
    const { data, error } = await adminClient()
      .from("countries")
      .select("code, name_en, created_at")
      .in("code", pool);
    if (error) throw new Error(`[e2e:l2b] reading the scratch pool failed: ${error.message}`);
    const plan = planSlotDraw(pool, data ?? [], startedAt, handedOut);
    if (plan.act === "draw") {
      const picked = plan.free[Math.floor(Math.random() * plan.free.length)] as string;
      handedOut.add(picked);
      return picked;
    }
    if (plan.act === "refuse" || attempt > 0)
      throw new Error(`[e2e:l2b] every user-assigned code in slot ${slot} is taken`);
    for (const code of plan.codes) await destroyCountry(code);
  }
}

/** Gives back a code `scratchCountryCode` handed out, once what held it is removed. */
export function releaseCountryCode(code: string): void {
  handedOut.delete(code);
}

/** The scratch market's name — what the reaper's predicate reads. */
export function scratchCountryName(code: string): string {
  const run = process.env["E2E_SHARD"] ?? "local";
  const worker = process.env["TEST_WORKER_INDEX"] ?? "0";
  return `${SCRATCH_PREFIXES.countryName}${code}-${run}-${worker}`;
}

/** Seed a scratch market before navigation; creation in the UI is file-only. */
export async function seedCountry(code: string) {
  if (!isUserAssigned(code)) throw new Error(`[e2e:l2c] refusing to seed ${code}`);
  const { error } = await adminClient()
    .from("countries")
    .insert({
      code,
      name_en: scratchCountryName(code),
      is_active: false,
      unit_system: "metric",
      currency_code: "USD",
      display_order: 0,
    });
  if (error) throw new Error(`[e2e:l2c] seeding ${code} failed: ${error.message}`);
  // A scratch country is a scratch MARKET (cursor bundle C2b, Part B): every per-market
  // column is keyed to `markets`, so a row written for it needs the registry row —
  // planned, on the default partition. The country's delete removes it (the cascade).
  const market = await adminClient()
    .from("markets")
    .insert({ country_code: code, status: "planned" });
  if (market.error) {
    // The country row must not outlive a failed seed (J3): the failure names both steps.
    const undone = await adminClient().from("countries").delete().eq("code", code);
    const left =
      undone.error === null ? "" : `; removing its country failed: ${undone.error.message}`;
    throw new Error(
      `[e2e:l2c] seeding the market of ${code} failed: ${market.error.message}${left}`,
    );
  }
}

/** The roster keeps cards through `lg`, exactly as the places roster does. */
export const TWIN_BOUNDARY = 1024;

export function surface(page: Page): Locator {
  return isCardTwin(page, TWIN_BOUNDARY)
    ? page.getByTestId("data-table-cards")
    : page.getByRole("table");
}

export function countryRow(page: Page, code: string): Locator {
  const id = `country-${code}`;
  return surface(page).getByTestId(isCardTwin(page, TWIN_BOUNDARY) ? `${id}-card` : id);
}

export function actionsOf(page: Page, code: string): Locator {
  const id = `country-${code}`;
  return surface(page).getByTestId(
    isCardTwin(page, TWIN_BOUNDARY) ? `${id}-actions` : `${id}-actions-cell`,
  );
}

/** Bundle 11 B1 — the row's Edit icon (RowActions). */
export function editButton(page: Page, code: string): Locator {
  return actionsOf(page, code).getByTestId(`country-actions-${code}-edit`);
}

/** Bundle 11 B1 — opens the row's three-dots menu and picks an item. */
export async function rowMenu(page: Page, code: string, item: string) {
  await actionsOf(page, code).getByTestId(`country-actions-${code}-more`).click();
  await page.getByTestId(`country-actions-${code}-more-${item}`).click();
}

/** A verb of the OPEN editor's bar — exactly one match per name (J5). */
export function verb(page: Page, name: string): Locator {
  return page.getByTestId("country-verb-bar").getByTestId(`country-verb-${name}`);
}

export async function dialogDump(page: Page, label: string): Promise<string> {
  const open = await page.evaluate(() =>
    [...document.querySelectorAll('[data-testid$="-dialog"],[data-testid="country-editor"]')].map(
      (node) => ({
        testid: node.getAttribute("data-testid"),
        openedBy: node.getAttribute("data-opened-by"),
      }),
    ),
  );
  const rendered =
    open.length === 0
      ? "none"
      : open.map((entry) => `${entry.testid} opened-by=${entry.openedBy ?? "?"}`).join(" | ");
  return `[dialog-dump ${label}] open dialogs: ${rendered}`;
}

/**
 * INC-623 (bundle 14 turn 2) — WHAT THE CONSOLE SHOWED INSTEAD. CO-5 and CO-1
 * waited 20 s for the search box and their failures said only "not found"
 * (the snapshot ended in the footer). The table draws its toolbar only when it
 * is neither loading nor in error (src/components/shell/data-table.tsx), so the
 * dump names the state the page was in, its address and the start of its main
 * text: the `[country-dump]` lines of the next failure decide the fix.
 */
async function rosterDump(page: Page): Promise<string> {
  try {
    const state = await page.evaluate(() => {
      const has = (id: string) => document.querySelector(`[data-testid="${id}"]`) !== null;
      const main = document.querySelector("main");
      return {
        path: window.location.pathname,
        section: has("admin-section-countries"),
        loading: has("data-table-loading"),
        error: has("data-table-error"),
        stepUp: has("step-up-modal"),
        text: (main?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 300),
      };
    });
    return [
      `[country-dump] at ${state.path}: section ${state.section}, loading ${state.loading}, ` +
        `error ${state.error}, step-up ${state.stepUp}`,
      `[country-dump] main: ${state.text === "" ? "(empty)" : state.text}`,
    ].join("\n");
  } catch (error) {
    return `[country-dump] unreadable: ${errorText(error)}`;
  }
}

/**
 * The console has drawn its table (its search box shows). INC-623 — the same
 * verdict as a bare `toBeVisible`, with what the page showed in its place.
 */
export async function awaitConsole(page: Page) {
  try {
    await expect(page.getByTestId("country-search")).toBeVisible({ timeout: 20000 });
  } catch (error) {
    const reason = errorText(error);
    throw new Error(`${reason}\n${await rosterDump(page)}`);
  }
}

/**
 * R-LT13 — THE ROSTER IS READY WHEN ITS SEARCH FINDS ETHIOPIA. The door orders
 * OPEN markets first (`is_active DESC, display_order, name_en`), so page 1 is
 * whatever the catalog and other runs' fixtures make it (J6): a real market is
 * located through the SEARCH BOX, never by page-1 presence. The needle is left
 * in place, so the assertions that follow read the searched row.
 */
export async function awaitRoster(page: Page, code = "ET", needle = "eth") {
  await awaitConsole(page);
  await findRow(page, code, needle);
}

/** SEARCH IS THE ANCHOR — never page position (the places precedent). */
export async function findRow(page: Page, code: string, needle?: string): Promise<Locator> {
  await page.getByTestId("country-search").fill(needle ?? code);
  const row = countryRow(page, code);
  try {
    await expect(row).toBeVisible({ timeout: 20000 });
  } catch (error) {
    throw new Error(`${errorText(error)}\n${await dialogDump(page, `findRow(${code})`)}`);
  }
  await assertNoStringifiedLeak(page, `findRow(${code})`);
  return row;
}

/** Opens a row's EDITOR — the one surface every verb hangs off (CT-8 mirror). */
export async function openEditor(page: Page, code: string) {
  await editButton(page, code).click();
  try {
    await expect(page.getByTestId("country-editor")).toBeVisible({ timeout: 20000 });
  } catch (error) {
    throw new Error(`${errorText(error)}\n${await dialogDump(page, `openEditor(${code})`)}`);
  }
  await settled(page);
}

/** Opens the editor of `code` and clicks one of its verbs. */
export async function openVerb(page: Page, code: string, name: string, needle?: string) {
  await findRow(page, code, needle);
  await openEditor(page, code);
  await verb(page, name).click();
}

/** DB truth (J4): the country row read through the service client. */
export async function readCountry(code: string) {
  const { data, error } = await adminClient()
    .from("countries")
    .select("code, name_en, is_active, unit_system, currency_code, display_order")
    .eq("code", code)
    .maybeSingle();
  if (error) throw new Error(`[e2e:l2b] reading ${code} failed: ${error.message}`);
  return data;
}

/** DB truth (J4): the market's anchor place, born inactive at L2b-M. */
export async function readAnchor(code: string) {
  const { data, error } = await adminClient()
    .from("locations")
    .select("id, slug, name_en, level, is_active, parent_id")
    .eq("country_code", code)
    .eq("level", "country")
    .maybeSingle();
  if (error) throw new Error(`[e2e:l2b] reading the anchor of ${code} failed: ${error.message}`);
  return data;
}

/** DB truth (J4): the market's rail order rows, in position order. */
export async function readRootOrder(code: string) {
  const { data, error } = await adminClient()
    .from("country_root_order")
    .select("category_id, position")
    .eq("country_code", code)
    .order("position");
  if (error)
    throw new Error(`[e2e:l2b] reading the rail order of ${code} failed: ${error.message}`);
  return data ?? [];
}

/** DB truth (J4): how many market rows the roster's total must name. */
export async function countCountries(): Promise<number> {
  const { count, error } = await adminClient()
    .from("countries")
    .select("code", { count: "exact", head: true });
  if (error) throw new Error(`[e2e:l2b] counting markets failed: ${error.message}`);
  return count ?? 0;
}

/**
 * R-LT13 — DESTRUCTION FAILS LOUDLY. A silent catch is the defect class behind
 * the leaked OPEN scratch markets that crowded page 1 of both rosters: the
 * roster orders open markets FIRST, so one unreaped fixture displaces a real
 * row. Every step is checked and every failure THROWS with the step named:
 *
 *   close the market → every row that holds it (`removeScratchMarketRows`, the one
 *   remover: its ads, texts, places deepest-first with the anchor last, rail order,
 *   scoped roles, settings, screening rows) → the country row → the read after it.
 *
 * Only ever called on a USER-ASSIGNED code.
 */
export async function destroyCountry(code: string) {
  if (!isUserAssigned(code)) throw new Error(`[e2e:l2b] refusing to destroy ${code}`);
  // INC-1586: a market being destroyed is no longer one this process holds (a failed removal's row is
  // the stale one the maker reaps).
  handedOut.delete(code);
  const supabase = adminClient();
  const fail = (step: string, message: string) => {
    throw new Error(`[e2e:l2b] destroying ${code} failed at ${step}: ${message}`);
  };

  // CLOSE FIRST: a market that is still open outlives a partial failure as a
  // roster row ahead of every real market.
  const closed = await supabase.from("countries").update({ is_active: false }).eq("code", code);
  if (closed.error) fail("close", closed.error.message);

  // INC-1475: every row that holds the market's registry row in place goes before it, by the one remover.
  await removeScratchMarketRows(supabase, code);

  const row = await supabase.from("countries").delete().eq("code", code);
  if (row.error) fail("country row", row.error.message);

  const left = await readCountry(code);
  if (left !== null) fail("verification", "the market row still stands after the delete");
}
