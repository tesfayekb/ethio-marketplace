import { readFile } from "node:fs/promises";

import { expect, test } from "./fixtures";
import { signInStaff } from "./helpers/staff-factor";
import { chooseFilter } from "./helpers/filters";

import { en } from "../src/i18n/locales/en";
import { geometryDump, grantRole } from "./helpers/categories";
import {
  actionsOf,
  awaitConsole,
  awaitRoster,
  countCountries,
  countryRow,
  destroyCountry,
  findRow,
  openEditor,
  openVerb,
  readAnchor,
  readCountry,
  readRootOrder,
  rowMenu,
  scratchCountryCode,
  scratchCountryName,
  seedCountry,
  verb,
} from "./helpers/countries";
import {
  awaitGuardedOutcome,
  expectNoHorizontalOverflow,
  gotoReady,
  stepUpIfPrompted,
  switchUser,
  signInJobSuperAdmin,
  waitForHydration,
} from "./helpers/ui";
import { expectActionsInsideCell } from "./helpers/row-actions";
import { leaseUser } from "./helpers/users";

/**
 * LOCATIONS ERA L2b-C1 — THE COUNTRIES CONSOLE (CO-1..CO-8).
 *
 * Identity: the pooled job super admin for consumers (J9). Fixtures: scratch
 * markets whose codes come from the ISO USER-ASSIGNED ranges (J1), seeded or
 * created before the surface is acted on (J7), destroyed in `finally` (J3).
 * Truth: the service client, never a rendered summary (J4). Anchors: structure
 * and testids, never English text, and tones by `data-tone` (J5).
 *
 * The 249-row ISO seed (L2b-S) is NOT assumed: staging carries it only after
 * the operator applies that migration, so every roster claim is `>= 6`.
 */

const MARKETS_HEADER = [
  "country_code",
  "name_en",
  "is_active",
  "unit_system",
  "currency_code",
  "display_order",
  "root_order",
  "action",
].join(",");

test.describe("L2b countries console", () => {
  test("CO-1 gating: a plain user is refused; the roster, its toolbar and the header's transfer group render for an admin", async ({
    page,
  }) => {
    const plain = await leaseUser();
    await switchUser(page, plain.email, plain.password);
    await page.goto("/admin/countries");
    await waitForHydration(page);
    await expect(page.getByTestId("country-search")).toHaveCount(0);
    await expect(page.getByTestId("country-create-open")).toHaveCount(0);

    const admin = await leaseUser();
    await grantRole(admin.id, "admin");
    await signInStaff(page, admin);
    await gotoReady(page, "/admin/countries");

    await awaitRoster(page);
    const toolbar = page.getByTestId("data-table-toolbar");
    await expect(toolbar).toBeVisible();
    await expect(toolbar.getByTestId("country-toolbar")).toBeVisible();
    // Bundle 11 B1 — the markets file's Export and Import are the header's actions.
    await expect(page.getByTestId("country-header").getByTestId("country-transfer")).toBeVisible();
  });

  test("CO-2 roster: every market renders, the two open ones carry the open tone, search and the status filter narrow, on the agreed toolbar", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/countries");
    await awaitConsole(page);

    // R-LT13 — EVERY MARKET RENDERS is a COUNT against DB truth (J4), never a
    // page-1 sighting: the roster orders OPEN markets first, so its first page is
    // whatever the catalog and other runs' fixtures make it (J6). The unfiltered
    // pagination total must name the number of market rows the service client
    // counts, and it is read BEFORE any needle narrows the roster.
    // INC-586 — the page read its total ONCE; a scratch market another test
    // created or removed after that read kept the two apart for the whole wait.
    // Each try now reads the database, reloads the roster, reads its total and
    // the database again: a try whose two counts differ saw a write in between
    // and does not count; one whose counts agree must show that total.
    await expect
      .poll(
        async () => {
          const before = await countCountries();
          await page.reload();
          await waitForHydration(page);
          const range = page.getByTestId("country-pagination-range");
          await expect(range).toHaveText(/[1-9]/, { timeout: 10000 });
          const digits = ((await range.innerText()).match(/\d+/g) ?? []).map(Number);
          const after = await countCountries();
          return before === after && Math.max(...digits, 0) === after;
        },
        { timeout: 20000 },
      )
      .toBe(true);

    // Search is the anchor: Ethiopia is located through the box, then its tone.
    await awaitRoster(page);
    await expect(countryRow(page, "ET").getByTestId("country-ET-status")).toHaveAttribute(
      "data-tone",
      "secondary",
    );

    // The closed filter (in the Filters panel) then hides every open one, and
    // shows as a chip that clears it.
    await page.getByTestId("country-search").fill("");
    await chooseFilter(page, "country-filters", "country-status-filter", "closed");
    await expect(countryRow(page, "ET")).toHaveCount(0);
    await expect(countryRow(page, "US")).toHaveCount(0);
    await expect(page.getByTestId("country-filters-count")).toHaveText("1");
    await expect(page.getByTestId("country-chips-chip-status")).toBeVisible();

    // Bundle 11 B1 — the agreed toolbar, asserted on structure, never on words:
    // search, then Filters and Columns; the legend under it; no select left on
    // the row (the page size is the footer's).
    const toolbar = page.getByTestId("country-toolbar");
    const order = await toolbar.evaluate((node) =>
      Array.from(node.querySelectorAll("[data-testid]"))
        .map((child) => child.getAttribute("data-testid") ?? "")
        .filter((id) => ["country-search", "country-filters", "country-columns"].includes(id)),
    );
    expect(order).toEqual(["country-search", "country-filters", "country-columns"]);
    await expect(toolbar.locator("select")).toHaveCount(0);
    await expect(
      page.getByTestId("data-table-toolbar").getByTestId("country-legend"),
    ).toBeVisible();
    await expect(page.getByTestId("country-pagination-size")).toBeVisible();
    await page.getByTestId("country-chips-clear").click();
    await expect(page.getByTestId("country-chips-chip-status")).toHaveCount(0);
    await expectNoHorizontalOverflow(page);
  });

  test("CO-3 creation is absent from the header; the countries file is the only creation path", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/countries");
    await awaitRoster(page);
    await expect(page.getByTestId("country-create-open")).toHaveCount(0);
    await expect(page.getByTestId("country-import")).toBeVisible();
  });

  test("CO-4 open and close: opening publishes the market's tree, closing takes it away", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const code = await scratchCountryCode();

    try {
      await seedCountry(code);
      await gotoReady(page, "/admin/countries");
      await awaitRoster(page);

      // A closed market is not published: the public tree refuses it.
      expect((await page.request.get(`/api/locations/${code}`)).status()).toBe(404);

      await openVerb(page, code, "open", code);
      await expect(page.getByTestId("country-active-dialog")).toBeVisible({ timeout: 20000 });
      await page.getByTestId("country-active-confirm").click();
      await awaitGuardedOutcome(
        page,
        secret,
        {
          poll: async () => (await readCountry(code))?.is_active === true,
          describe: `CO-4: countries.is_active = true for ${code}`,
        },
        { timeout: 30000 },
      );
      await expect
        .poll(async () => (await readCountry(code))?.is_active, { timeout: 20000 })
        .toBe(true);
      expect((await readAnchor(code))?.is_active).toBe(true);

      const published = await page.request.get(`/api/locations/${code}`);
      expect(published.status()).toBe(200);
      const body = (await published.json()) as { nodes?: { slug: string; level: string }[] };
      expect(body.nodes?.[0]?.level).toBe("country");

      await openVerb(page, code, "close", code);
      await page.getByTestId("country-active-confirm").click();
      await awaitGuardedOutcome(
        page,
        secret,
        {
          poll: async () => (await readCountry(code))?.is_active === false,
          describe: `CO-4: countries.is_active = false for ${code}`,
        },
        { timeout: 30000 },
      );
      await expect
        .poll(async () => (await readCountry(code))?.is_active, { timeout: 20000 })
        .toBe(false);
      await expect
        .poll(async () => (await page.request.get(`/api/locations/${code}`)).status(), {
          timeout: 20000,
        })
        .toBe(404);
    } finally {
      await destroyCountry(code);
    }
  });

  test("CO-5 profile round trip: units, currency and order are saved and read back", async ({
    page,
  }) => {
    const { secret } = await signInJobSuperAdmin(page);
    const code = await scratchCountryCode();

    try {
      await seedCountry(code);
      await gotoReady(page, "/admin/countries");
      await awaitRoster(page);

      await findRow(page, code, code);
      await openEditor(page, code);
      await page.getByTestId("country-editor-unit").selectOption("imperial");
      await page.getByTestId("country-editor-currency").fill("GBP");
      await page.getByTestId("country-editor-order").fill("7");
      await page.getByTestId("country-editor-save").click();
      await stepUpIfPrompted(page, secret);

      await expect
        .poll(async () => (await readCountry(code))?.unit_system, { timeout: 20000 })
        .toBe("imperial");
      const row = await readCountry(code);
      expect(row?.currency_code).toBe("GBP");
      expect(row?.display_order).toBe(7);
    } finally {
      await destroyCountry(code);
    }
  });

  // INC-1343 — the rail dialog lists every ACTIVE ROOT category and its save sends the whole list;
  // the door refuses the list when any id in it is no longer an active root. A test beside this one
  // that seeds or removes a root category (a folder, a postable category) between the dialog's read
  // and the save made it refuse, so this test runs in the serial pass, where none runs beside it.
  test(
    "CO-6 rail order: two roots are stored in position order, and the reset removes every row",
    { tag: "@global-state" },
    async ({ page }) => {
      const { secret } = await signInJobSuperAdmin(page);
      const code = await scratchCountryCode();

      try {
        await seedCountry(code);
        await gotoReady(page, "/admin/countries");
        await awaitRoster(page);

        await openVerb(page, code, "rail-order", code);
        await expect(page.getByTestId("country-rail-dialog")).toBeVisible({ timeout: 20000 });
        // A market with no order of its own says it follows the global one.
        await expect(page.getByTestId("country-rail-global")).toBeVisible();

        // INC-284 — the rail rows as (id, name) pairs; the pair to invert is the
        // first ADJACENT pair of REFERENCE roots (names not `e2e-`). Their rows are
        // read, never edited: the order rows belong to the scratch country.
        const readRows = async () =>
          await page.getByTestId("country-rail-list").evaluate((root) =>
            [...root.querySelectorAll("[data-testid]")]
              .map((node) => ({
                testid: node.getAttribute("data-testid") ?? "",
                text: (node.textContent ?? "").trim(),
              }))
              .filter((row) => /^country-rail-[0-9a-f-]{36}$/.test(row.testid))
              .map((row) => ({
                id: row.testid.slice("country-rail-".length),
                name: row.text.replace(/^\d+\.\s*/, ""),
              })),
          );
        const referencePair = (rows: { id: string; name: string }[]) => {
          const isRef = (name: string) => !name.toLowerCase().startsWith("e2e-");
          for (let i = 0; i + 1 < rows.length; i += 1) {
            const a = rows[i]!;
            const b = rows[i + 1]!;
            if (isRef(a.name) && isRef(b.name)) return [a.id, b.id] as const;
          }
          return null;
        };
        let pair = referencePair(await readRows());

        if (pair) {
          const inverted = async (first: string, second: string) => {
            const stored = await readRootOrder(code);
            const pos = (id: string) => stored.find((row) => row.category_id === id)?.position;
            const p1 = pos(first);
            const p2 = pos(second);
            return p1 !== undefined && p2 !== undefined && p2 < p1;
          };
          const saveSwap = async (first: string) => {
            await page.getByTestId(`country-rail-down-${first}`).click();
            await page.getByTestId("country-rail-save").click();
            await stepUpIfPrompted(page, secret);
          };
          const notARoot = page
            .getByTestId("country-verb-error")
            .filter({ hasText: en["admin.countries.error.notARoot"] });
          // Either the stored order inverts, or the door refuses notARoot.
          const outcome = async (first: string, second: string) => {
            let result = "pending" as "inverted" | "notARoot" | "pending";
            await expect
              .poll(
                async () => {
                  if (await inverted(first, second)) result = "inverted";
                  else if (await notARoot.isVisible()) result = "notARoot";
                  return result as "inverted" | "notARoot" | "pending";
                },
                { timeout: 20000 },
              )
              .not.toBe("pending");
            return result as "inverted" | "notARoot" | "pending";
          };

          await saveSwap(pair[0]);
          if ((await outcome(pair[0], pair[1])) === "notARoot") {
            console.log("CO-6: retry after notARoot (a sibling's scratch root vanished)");
            await page.keyboard.press("Escape");
            await openVerb(page, code, "rail-order", code);
            await expect(page.getByTestId("country-rail-dialog")).toBeVisible({ timeout: 20000 });
            pair = referencePair(await readRows());
            if (!pair)
              throw new Error("CO-6: no adjacent reference roots after the notARoot retry");
            await saveSwap(pair[0]);
            if ((await outcome(pair[0], pair[1])) === "notARoot") {
              throw new Error("CO-6: the rail save refused notARoot twice");
            }
          }
          // Relative, never absolute: a sibling's scratch root may cascade away.
          expect(await inverted(pair[0], pair[1])).toBe(true);
          await openVerb(page, code, "rail-order", code);
        } else {
          // Fewer than two ACTIVE ROOTS is a legitimate catalog state: there is
          // nothing to swap, so only the list itself is asserted and the reset
          // below still proves the door's empty-is-reset law.
          await expect(page.getByTestId("country-rail-list")).toBeVisible();
        }

        // The reset saves an EMPTY list: the market carries no order of its own.
        await page.getByTestId("country-rail-reset").click();
        await stepUpIfPrompted(page, secret);
        await expect
          .poll(async () => (await readRootOrder(code)).length, { timeout: 20000 })
          .toBe(0);
      } finally {
        await destroyCountry(code);
      }
    },
  );

  test("CO-7 transfer: the markets file round-trips through the header's Import and the undo puts it back", async ({
    page,
  }) => {
    // Preview, commit and a refused undo are three step-up round trips: this one
    // test carries its own budget rather than the suite's default (J5).
    test.setTimeout(180_000);
    const { secret } = await signInJobSuperAdmin(page);
    const code = await scratchCountryCode();

    try {
      await gotoReady(page, "/admin/countries");
      await awaitRoster(page);
      // Bundle 11 B1 — the markets file's buttons are the header's actions.
      const header = page.getByTestId("country-header");
      await expect(header.getByTestId("country-export")).toBeVisible();
      await expect(header.getByTestId("country-import")).toBeVisible();

      await header.getByTestId("country-import").click();
      await expect(
        page
          .getByTestId("country-import-dialog")
          .getByRole("heading", { name: en["admin.countries.import.title"] }),
      ).toBeVisible({ timeout: 20000 });

      const body = [
        MARKETS_HEADER,
        [code, scratchCountryName(code), "false", "metric", "USD", "0", "", "upsert"].join(","),
      ].join("\n");
      await page.getByTestId("country-import-countries").setInputFiles({
        name: "countries.csv",
        mimeType: "text/csv",
        buffer: Buffer.from(body, "utf-8"),
      });
      await page.getByTestId("country-import-preview").click();
      await expect(page.getByTestId("country-import-counts")).toBeVisible({ timeout: 20000 });
      // A PREVIEW WRITES NOTHING (F5).
      expect(await readCountry(code)).toBeNull();

      await page.getByTestId("country-import-confirm").click();
      await stepUpIfPrompted(page, secret);
      await expect(page.getByTestId("country-import-applied")).toBeVisible({ timeout: 20000 });
      expect((await readCountry(code))?.is_active).toBe(false);

      // THE UNDO PUTS IT BACK (INC-206): the market created by this batch was
      // born with its anchor place, and the undo now takes BOTH away, so the
      // roster is exactly as it was before the file was applied.
      await page.getByTestId("country-import-undo").click();
      await stepUpIfPrompted(page, secret);
      await expect.poll(async () => await readCountry(code), { timeout: 30000 }).toBeNull();
      expect(await readAnchor(code)).toBeNull();
    } finally {
      await destroyCountry(code);
    }
  });

  test("CO-8 geometry: nothing overflows and every verb is reachable in both twins", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/countries");
    await awaitRoster(page);

    const scroller = await page.evaluate(() => {
      const node = document.querySelector('[data-testid="data-table-scroller"]');
      return node === null
        ? null
        : { scrollWidth: node.scrollWidth, clientWidth: node.clientWidth };
    });
    if (scroller !== null) {
      expect(
        scroller.scrollWidth,
        `roster scroller overflows\n${await geometryDump(page, "CO-8 scroller")}`,
      ).toBeLessThanOrEqual(scroller.clientWidth);
    }
    await expectNoHorizontalOverflow(page);

    await findRow(page, "ET", "eth");
    await openEditor(page, "ET");
    await expect(verb(page, "close")).toBeVisible();
    await expect(verb(page, "rail-order")).toBeVisible();
    const boxes = await page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      return {
        width,
        boxes: [...document.querySelectorAll('[data-testid^="country-verb-"]')].map((node) => {
          const box = node.getBoundingClientRect();
          return { left: Math.round(box.left), right: Math.round(box.right) };
        }),
      };
    });
    for (const box of boxes.boxes) {
      expect(
        box.left,
        `verb starts off-screen\n${await geometryDump(page, "CO-8 box")}`,
      ).toBeGreaterThanOrEqual(0);
      expect(
        box.right,
        `verb ends off-screen\n${await geometryDump(page, "CO-8 box")}`,
      ).toBeLessThanOrEqual(boxes.width);
    }
    await page.getByTestId("country-dialog-cancel").click();
  });

  test("CO-9 the row's actions and the Columns button: Edit and the menu's market verbs, a hidden column remembered", async ({
    page,
  }) => {
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/countries");
    await awaitRoster(page);
    // INC-542 — Edit and the three-dots stay inside their own cell.
    await expectActionsInsideCell(actionsOf(page, "ET"));

    // The menu carries the editor's verbs for this row: Ethiopia is open, so
    // Close market and Rail order; Rail order opens its dialog.
    await rowMenu(page, "ET", "rail-order");
    await expect(page.getByTestId("country-rail-dialog")).toBeVisible({ timeout: 20000 });
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("country-rail-dialog")).toHaveCount(0);
    await actionsOf(page, "ET").getByTestId("country-actions-ET-more").click();
    await expect(page.getByTestId("country-actions-ET-more-close")).toBeVisible();
    await expect(page.getByTestId("country-actions-ET-more-open")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("country-actions-ET-menu")).toHaveCount(0);

    // Columns hides "units" for this table, and a reload keeps it hidden.
    await expect(countryRow(page, "ET").getByTestId("country-ET-units")).toBeVisible();
    await page.getByTestId("country-columns").click();
    await expect(page.getByTestId("country-columns-name")).toBeDisabled();
    await page.getByTestId("country-columns-units").click();
    await page.keyboard.press("Escape");
    await expect(countryRow(page, "ET").getByTestId("country-ET-units")).toHaveCount(0);
    await gotoReady(page, "/admin/countries");
    await awaitRoster(page);
    await expect(
      countryRow(page, "ET").getByTestId("country-ET-units"),
      "CO-9: the hidden column came back after a reload",
    ).toHaveCount(0);
    await page.getByTestId("country-columns").click();
    await page.getByTestId("country-columns-units").click();
    await page.keyboard.press("Escape");
    await expect(countryRow(page, "ET").getByTestId("country-ET-units")).toBeVisible();
  });

  /** CO-10's scratch market: removed in a hook, which a body timeout does not skip (J3). */
  const co10Markets: string[] = [];
  test.afterEach(async () => {
    for (const code of co10Markets.splice(0)) await destroyCountry(code);
  });

  test("CO-10 Export saves the markets file, never scoped by the roster's search: every market, a closed one included, under the file's own header uf:A23.8", async ({
    page,
  }) => {
    const code = await scratchCountryCode();
    co10Markets.push(code);
    await seedCountry(code);
    await signInJobSuperAdmin(page);
    await gotoReady(page, "/admin/countries");
    await awaitRoster(page);
    const header = page.getByTestId("country-header");
    await expect(header.getByTestId("country-transfer-scope")).toHaveText(
      `${en["admin.countries.transfer.scope"]} ·`,
    );
    await findRow(page, code);
    await expect(countryRow(page, "ET")).toHaveCount(0);

    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 30000 }),
      header.getByTestId("country-export").click(),
    ]);
    const text = (await readFile(await download.path(), "utf8")).replace(/^\uFEFF/, "");
    const [first = "", ...lines] = text.split(/\r?\n/).filter((line) => line !== "");
    // The export carries the template's columns without its `action` column.
    expect(first).toBe(MARKETS_HEADER.replace(/,action$/, ""));
    const codes = lines.map((line) => line.split(",")[0]);
    expect(codes, "the file left out an open market the search hid").toContain("ET");
    const own = lines.filter((line) => line.split(",")[0] === code);
    expect(own, "the file left out the closed scratch market").toHaveLength(1);
    expect(own[0]).toContain(scratchCountryName(code));
    await expect(page.getByTestId("country-export-error")).toHaveCount(0);
  });
});
