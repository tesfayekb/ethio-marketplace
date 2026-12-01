import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./fixtures";
import { adPageFixtures } from "./helpers/ad-page";
import { fillOf, isRedFill } from "./helpers/colors";
import { layoutOf } from "./helpers/layout";
import { expectPicturesFit } from "./helpers/pictures";
import { destroyLocation, seedScratchChain } from "./helpers/locations";
import {
  bearerOf,
  completeDraft,
  destroyListingsOf,
  destroyPostableCategory,
  leaseSeller,
  postRoute,
  seedPostableCategory,
  stopPageBeforePurge,
} from "./helpers/posting";
import { withoutEmptyLayers } from "./helpers/shadows";
import {
  gotoReady,
  gotoStyle,
  layoutBoxes,
  settled,
  signInViaSession,
  stillPage,
} from "./helpers/ui";
import { listingPath } from "../src/features/ad-page/address";
import { en } from "../src/i18n/locales/en";

/**
 * CF-DIALOG-1's browser half (turn S6-1, Sage §14, the operator's D268) — every dialog, alert
 * dialog and sheet draws one look from src/components/ui/dialog-look.ts. Measured on /dev/style's
 * specimens (ruling 13) and on Share this ad, in light and dark, at 390 (mobile-360) and at 834
 * and 1440 (desktop-1280). Every colour and shadow is compared with its token through a probe,
 * so the light and dark values are judged alike.
 */
type Mode = "light" | "dark";
const MODES: Mode[] = ["light", "dark"];

function widthsOf(page: Page): number[] {
  return layoutOf(page) === "mobile" ? [390] : [834, 1440];
}

async function openStyle(page: Page, width: number, mode: Mode) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/");
  await page.evaluate(
    (mode) => window.localStorage.setItem("ethio.theme", JSON.stringify({ name: "sage", mode })),
    mode,
  );
  await gotoStyle(page);
  await expect(page.locator("html")).toHaveAttribute("data-mode", mode);
}

/** A token's computed value, read through a probe so it compares like for like. */
async function tokenValue(page: Page, cssVar: string, property: string) {
  return page.evaluate(
    ({ cssVar, property }) => {
      const probe = document.createElement("div");
      probe.style.setProperty(property, `var(${cssVar})`);
      document.body.append(probe);
      const value = getComputedStyle(probe).getPropertyValue(property);
      probe.remove();
      return value;
    },
    { cssVar, property },
  );
}

type Look = {
  radius: [string, string, string, string];
  padding: [string, string, string, string];
  shadow: string;
  background: string;
  color: string;
  fontSize: string;
  fontWeight: string;
};

async function lookOf(locator: Locator): Promise<Look> {
  const look = await locator.evaluate((element) => {
    const s = getComputedStyle(element);
    return {
      radius: [
        s.borderTopLeftRadius,
        s.borderTopRightRadius,
        s.borderBottomRightRadius,
        s.borderBottomLeftRadius,
      ],
      padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft],
      shadow: s.boxShadow,
      background: s.backgroundColor,
      color: s.color,
      fontSize: s.fontSize,
      fontWeight: s.fontWeight,
    } satisfies Look;
  });
  return { ...look, shadow: withoutEmptyLayers(look.shadow) };
}

/** A shadow list's layers, split at its top-level commas. */
function layersOf(shadow: string): string[] {
  const layers: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < shadow.length; i += 1) {
    const ch = shadow[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    else if (ch === "," && depth === 0) {
      layers.push(shadow.slice(start, i).trim());
      start = i + 1;
    }
  }
  layers.push(shadow.slice(start).trim());
  return layers;
}

/** The panel's own look: the dialog radius and padding, the dialog shadow with its ring first. */
async function expectPanel(page: Page, panel: Locator, where: string) {
  const look = await lookOf(panel);
  const bands = (await panel.getAttribute("data-bands")) !== null;
  expect(look.padding, `${where} padding`).toEqual(
    bands ? ["0px", "0px", "0px", "0px"] : ["22px", "24px", "22px", "24px"],
  );
  expect(look.shadow, `${where} shadow`).toBe(
    await tokenValue(page, "--lift-dialog", "box-shadow"),
  );
  const layers = layersOf(look.shadow);
  expect(layers.length, `${where} shadow layers`).toBe(3);
  expect(layers[0], `${where} the first layer is the ring`).toMatch(/ 0px 0px 0px 1px$/);
  expect(look.background, `${where} surface`).toBe(
    await tokenValue(page, bands ? "--background" : "--popover", "background-color"),
  );
  if (bands) {
    const head = panel.locator("[data-panel-head]");
    const body = panel.locator("[data-panel-body]");
    await expect(head).toHaveCount(1);
    expect(await body.count(), `${where} optional body band`).toBeLessThanOrEqual(1);
    expect((await lookOf(head)).background, `${where} header surface`).toBe(
      await tokenValue(page, "--card", "background-color"),
    );
    expect(
      await panel.evaluate((element) => getComputedStyle(element).overflowY),
      `${where} panel does not scroll`,
    ).toBe("hidden");
    if (await body.count()) {
      // The body is one block scroller, the panel's own child (it scrolls in every engine and
      // squeezes no child); its content carries the top and bottom inset, so the cue sticks to
      // the body's true bottom edge.
      const insets = await body.evaluate((element) => {
        const css = getComputedStyle(element);
        const flow = element.firstElementChild;
        return [
          element.parentElement === element.closest("[data-bands]") ? "own child" : "wrapped",
          css.display,
          css.paddingBlockStart,
          css.paddingInlineStart,
          css.paddingBlockEnd,
          css.paddingInlineEnd,
          flow === null ? "" : getComputedStyle(flow).paddingBlockStart,
        ];
      });
      expect(insets, `${where} body insets`).toEqual([
        "own child",
        "block",
        "0px",
        "24px",
        "0px",
        "24px",
        "16px",
      ]);
      expect(
        await body.evaluate((element) => getComputedStyle(element).overflowY),
        `${where} body scrolls`,
      ).toBe("auto");
    }
  }
  const scrim = page.locator("[data-dialog-scrim][data-state='open']");
  await expect(scrim).toHaveCount(1);
  expect(await fillOf(scrim), `${where} scrim`).toBe(
    await tokenValue(page, "--scrim", "background-color"),
  );
  return look;
}

async function expectHeading(page: Page, panel: Locator, where: string) {
  const title = await lookOf(panel.getByRole("heading", { level: 2 }));
  expect([title.fontSize, title.fontWeight], `${where} title`).toEqual(["20px", "800"]);
  const id = await panel.getAttribute("aria-describedby");
  expect(id, `${where} described`).not.toBeNull();
  const text = await lookOf(page.locator(`[id="${id}"]`));
  expect(text.fontSize, `${where} description size`).toBe("14px");
  expect(text.color, `${where} description ink`).toBe(
    await tokenValue(page, "--muted-foreground", "color"),
  );
}

async function expectFooterRule(page: Page, footer: Locator, where: string) {
  expect((await lookOf(footer)).shadow, `${where} footer divider`).toBe(
    await tokenValue(page, "--lift-rule-top", "box-shadow"),
  );
}

async function expectClose(close: Locator, width: number, where: string) {
  const { box } = await layoutBoxes({ box: close });
  const size = width < 768 ? 44 : 40;
  expect([Math.round(box.width), Math.round(box.height)], `${where} close size`).toEqual([
    size,
    size,
  ]);
}

/** The area a fixed panel is laid out in (the viewport without a scrollbar). */
async function clientSize(page: Page) {
  return page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
}

async function open(page: Page, trigger: string, panel: string) {
  await page.getByTestId(trigger).click();
  const opened = page.getByTestId(panel);
  await expect(opened).toBeVisible();
  await settled(page);
  return opened;
}

test.describe("one dialog look (turn S6-1)", () => {
  test("DLG-E1 a dialog: panel, scrim, heading, close, footer, choice rows and a field", async ({
    page,
  }) => {
    for (const width of widthsOf(page))
      for (const mode of MODES) {
        const where = `dialog @ ${width} ${mode}`;
        await openStyle(page, width, mode);
        const panel = await open(page, "style-dialog-open", "style-dialog");
        const look = await expectPanel(page, panel, where);
        expect(look.radius, `${where} radius`).toEqual(["20px", "20px", "20px", "20px"]);
        await expectHeading(page, panel, where);
        await expectClose(page.getByTestId("style-dialog-close"), width, where);
        await expectFooterRule(page, page.getByTestId("style-dialog-footer"), where);
        const chosen = page.getByTestId("style-dialog-choice-spam");
        const other = page.getByTestId("style-dialog-choice-scam");
        const rows = await layoutBoxes({ chosen, other });
        const floor = width < 768 ? 44 : 40;
        expect(rows.chosen.height, `${where} chosen row height`).toBeGreaterThanOrEqual(floor);
        expect(rows.other.height, `${where} row height`).toBeGreaterThanOrEqual(floor);
        const on = await lookOf(chosen);
        expect(on.shadow, `${where} chosen ring`).toBe(
          await tokenValue(page, "--lift-choice-on", "box-shadow"),
        );
        expect(on.background, `${where} chosen fill`).toBe(
          await tokenValue(page, "--nav-pill", "background-color"),
        );
        expect((await lookOf(other)).shadow, `${where} a row not chosen has no ring`).not.toBe(
          on.shadow,
        );
        const field = await lookOf(page.getByTestId("style-dialog-field"));
        expect(field.background, `${where} field fill`).toBe(
          await tokenValue(page, "--field", "background-color"),
        );
        expect(field.shadow, `${where} field inset`).toBe(
          await tokenValue(page, "--lift-field", "box-shadow"),
        );
        await page.keyboard.press("Escape");
        await expect(panel).toBeHidden();
      }
  });

  test("DLG-E2 an alert dialog: the same panel and heading, no close button, a red action", async ({
    page,
  }) => {
    for (const width of widthsOf(page))
      for (const mode of MODES) {
        const where = `alert @ ${width} ${mode}`;
        await openStyle(page, width, mode);
        const panel = await open(page, "style-alert-open", "style-alert");
        const look = await expectPanel(page, panel, where);
        expect(look.radius, `${where} radius`).toEqual(["20px", "20px", "20px", "20px"]);
        await expectHeading(page, panel, where);
        await expect(panel.getByRole("button"), `${where} Cancel and the action only`).toHaveCount(
          2,
        );
        await expectFooterRule(page, page.getByTestId("style-alert-footer"), where);
        const action = await fillOf(page.getByTestId("style-alert-action"));
        expect(isRedFill(action), `${where} the action is red: ${action}`).toBe(true);
        await page.keyboard.press("Escape");
        await expect(panel).toBeHidden();
      }
  });

  test("DLG-E3 a sheet from the end edge and from the bottom: its edge, corners and grabber", async ({
    page,
  }) => {
    for (const width of widthsOf(page))
      for (const mode of MODES) {
        await openStyle(page, width, mode);
        for (const side of ["end", "bottom"] as const) {
          const where = `sheet ${side} @ ${width} ${mode}`;
          const panel = await open(page, `style-sheet-${side}-open`, `style-sheet-${side}`);
          const look = await expectPanel(page, panel, where);
          await expectHeading(page, panel, where);
          await expectClose(page.getByTestId(`style-sheet-${side}-close`), width, where);
          const { sheet } = await layoutBoxes({ sheet: panel });
          const view = await clientSize(page);
          if (side === "end") {
            expect(Math.round(sheet.x + sheet.width), `${where} on the end edge`).toBe(view.width);
            const corner = width >= 640 ? "20px" : "0px";
            expect(look.radius, `${where} corners`).toEqual([corner, "0px", "0px", corner]);
            await expect(panel.locator("[data-dialog-grabber]")).toHaveCount(0);
          } else {
            expect(Math.round(sheet.y + sheet.height), `${where} on the bottom edge`).toBe(
              view.height,
            );
            expect(look.radius, `${where} corners`).toEqual(["20px", "20px", "0px", "0px"]);
            await expect(panel.locator("[data-dialog-grabber]")).toBeVisible();
          }
          await page.keyboard.press("Escape");
          await expect(panel).toBeHidden();
        }
      }
  });

  test("DLG-E5 focus goes in on open and back to the trigger on Escape; the page does not move", async ({
    page,
  }) => {
    const [width = 390] = widthsOf(page);
    await openStyle(page, width, "light");
    for (const [trigger, id, first] of [
      ["style-dialog-open", "style-dialog", "a choice"],
      ["style-sheet-end-open", "style-sheet-end", "the field"],
    ] as const) {
      // INC-1411: the page is opened by gotoStyle, so the theme grid above the specimens is drawn;
      // "before" was once read from the page without it (12468 against 8222 after the open). The
      // trigger's box, the document's height and the scroll read the same twice before it is read.
      await page.getByTestId(trigger).scrollIntoViewIfNeeded();
      await stillPage(page.getByTestId(trigger), { what: id });
      const before = await page.evaluate(() => window.scrollY);
      const { at } = await layoutBoxes({ at: page.getByTestId(trigger) });
      const panel = await open(page, trigger, id);
      const inside = await panel.evaluate((el) => {
        const active = document.activeElement;
        return {
          within: active !== null && el.contains(active),
          field: active?.getAttribute("data-testid") ?? "",
          radio: active?.getAttribute("role") === "radio",
        };
      });
      expect(inside.within, `${id}: the focus is inside`).toBe(true);
      if (first === "the field") expect(inside.field).toBe("style-sheet-end-field");
      else expect(inside.radio, `${id}: the focus is on the chosen choice`).toBe(true);
      expect(await page.evaluate(() => window.scrollY), `${id}: the page did not scroll`).toBe(
        before,
      );
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
      await expect(page.getByTestId(trigger)).toBeFocused();
      const { after } = await layoutBoxes({ after: page.getByTestId(trigger) });
      expect([after.x, after.y], `${id}: the trigger did not move`).toEqual([at.x, at.y]);
    }
  });

  test("DLG-E6 with reduced motion a dialog and a sheet open without a running animation", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const [width = 390] = widthsOf(page);
    await openStyle(page, width, "light");
    for (const [trigger, id] of [
      ["style-dialog-open", "style-dialog"],
      ["style-sheet-bottom-open", "style-sheet-bottom"],
    ] as const) {
      await page.getByTestId(trigger).click();
      const panel = page.getByTestId(id);
      await expect(panel).toBeVisible();
      const durations = await panel.evaluate((el) =>
        getComputedStyle(el)
          .animationDuration.split(",")
          .map((d) => parseFloat(d)),
      );
      expect(
        durations.every((d) => d <= 0.001),
        `${id}: ${durations.join(", ")}`,
      ).toBe(true);
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
    }
  });
});

test.describe("one dialog look on a real surface (turn S6-1)", () => {
  const { scratchSeller, seed, publicIdOf, cleanup } = adPageFixtures();
  test.afterEach(async () => {
    await cleanup();
  });

  test("DLG-E7 Share this ad: a bottom sheet with its grabber below md, a floating dialog from md", async ({
    page,
  }) => {
    const seller = await scratchSeller();
    const ad = await seed(seller);
    const canonical = listingPath(ad.title, await publicIdOf(ad.id));
    for (const width of widthsOf(page)) {
      const where = `share @ ${width}`;
      await page.setViewportSize({ width, height: 900 });
      await gotoReady(page, canonical);
      await page.getByTestId("listing-share-open").click();
      const panel = page.locator("[data-dialog-panel][role='dialog']");
      await expect(panel).toBeVisible();
      await expect(panel).toHaveAttribute("data-bands", "");
      await expect(panel).toHaveAccessibleDescription(en["adPage.share.description"]);
      await settled(page);
      const look = await expectPanel(page, panel, where);
      const grabber = panel.locator("[data-dialog-grabber]");
      if (width < 768) {
        const { sheet } = await layoutBoxes({ sheet: panel });
        expect(Math.round(sheet.y + sheet.height), `${where} on the bottom edge`).toBe(
          (await clientSize(page)).height,
        );
        expect(look.radius.slice(0, 2), `${where} top corners`).toEqual(["20px", "20px"]);
        expect(look.radius.slice(2), `${where} bottom corners`).toEqual(["0px", "0px"]);
        await expect(grabber).toBeVisible();
      } else {
        expect(look.radius, `${where} corners`).toEqual(["20px", "20px", "20px", "20px"]);
        await expect(grabber).toBeHidden();
      }
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
    }
  });

  test(
    "DLG-E9 a small panel opened from state gives the focus back to its opener, by Escape and by its close button",
    { tag: "@webkit" },
    async ({ page }) => {
      // INC-1130 — Share this ad opens from its owner's state (no library trigger): a press on the
      // control (Safari leaves the focus on the page) and a closing by Escape or by the ✕.
      const seller = await scratchSeller();
      const ad = await seed(seller);
      await gotoReady(page, listingPath(ad.title, await publicIdOf(ad.id)));
      const opener = page.getByTestId("listing-share-open");
      const panel = page.locator("[data-dialog-panel][role='dialog']");
      for (const close of ["Escape", "the close button"] as const) {
        await opener.click();
        await expect(panel, `${close}: it opened`).toBeVisible();
        await settled(page);
        if (close === "Escape") await page.keyboard.press("Escape");
        else await panel.getByRole("button", { name: en["common.close"], exact: true }).click();
        await expect(panel, `${close}: it closed`).toBeHidden();
        await expect(opener, `${close}: the focus is not back on its opener`).toBeFocused();
      }
    },
  );
});

/** A screen-sized surface opened from its opener: the one primitive, the focus inside it, the
 *  whole screen (or the 32rem card from md), no running animation under reduced motion, and the
 *  page where it was. */
async function opens(
  page: Page,
  opener: Locator,
  testId: string,
  where: string,
  shape: "screen" | "card",
  reduced: boolean,
  scrims = 1,
) {
  // The page first stops growing, then the opener is brought wholly into view and the page waits
  // again: an opener left at the viewport's edge is scrolled by the click itself, not the dialog.
  await stillPage(opener, { what: where });
  await opener.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await stillPage(opener, { what: where });
  const before = await page.evaluate(() => window.scrollY);
  const { at } = await layoutBoxes({ at: opener });
  await opener.click();
  const panel = page.getByTestId(testId);
  await expect(panel, `${where}: it opened`).toBeVisible({ timeout: 20_000 });
  await settled(page);
  await expect(panel).toHaveAttribute("role", "dialog");
  await expect(panel).toHaveAttribute("data-dialog-panel", "");
  await expect(page.locator("[data-dialog-scrim][data-state='open']")).toHaveCount(scrims);
  expect(
    await panel.evaluate((el) => el.contains(document.activeElement)),
    `${where}: the focus is inside`,
  ).toBe(true);
  const { box } = await layoutBoxes({ box: panel });
  const view = await clientSize(page);
  if (shape === "screen")
    expect(
      [box.x, box.y, Math.round(box.width), Math.round(box.height)],
      `${where}: the whole screen`,
    ).toEqual([0, 0, view.width, view.height]);
  else expect(Math.round(box.width), `${where}: the 32rem card`).toBe(512);
  if (reduced) {
    const durations = await panel.evaluate((el) =>
      getComputedStyle(el)
        .animationDuration.split(",")
        .map((d) => parseFloat(d)),
    );
    expect(
      durations.every((d) => d <= 0.001),
      `${where}: a running animation ${durations.join(", ")}`,
    ).toBe(true);
  }
  expect(await page.evaluate(() => window.scrollY), `${where}: the page scrolled`).toBe(before);
  return { panel, at };
}

/** Escape closes the top layer; the focus is back on the opener, which has not moved. */
async function closesBack(
  page: Page,
  opener: Locator,
  opened: { panel: Locator; at: { x: number; y: number } },
  where: string,
) {
  await page.keyboard.press("Escape");
  await expect(opened.panel, `${where}: Escape did not close it`).toHaveCount(0);
  await expect(opener, `${where}: the focus is not back on its opener`).toBeFocused();
  const { after } = await layoutBoxes({ after: opener });
  expect([after.x, after.y], `${where}: the opener moved`).toEqual([opened.at.x, opened.at.y]);
}

test.describe("the full-screen surfaces on the one primitive (turn S6-4)", () => {
  const { scratchSeller, seed, publicIdOf, seedPhotos, cleanup } = adPageFixtures();
  const sellers: string[] = [];
  const categories: string[] = [];
  const places: string[] = [];
  test.afterEach(async ({ page }) => {
    await stopPageBeforePurge(page);
    for (const sellerId of sellers.splice(0)) await destroyListingsOf(sellerId);
    await cleanup();
    for (const slug of categories.splice(0)) await destroyPostableCategory(slug);
    for (const slug of places.splice(0)) await destroyLocation(slug);
  });

  test(
    "DLG-E8 the photo viewer, the preview and the pin map: Escape closes the top layer only, the focus returns to the opener, the page does not move, reduced motion is respected",
    { tag: "@webkit" },
    async ({ page }) => {
      // Two modes × three surfaces, each opened and closed from a page that first stops growing,
      // after seeding two ads with photos, a category, a place chain and a draft through the route.
      test.setTimeout(300_000);
      const width = layoutOf(page) === "mobile" ? 390 : 1440;
      await page.setViewportSize({ width, height: 900 });

      // Another seller's ad with photos (the viewer on the ad page).
      const other = await scratchSeller();
      const ad = await seed(other);
      await seedPhotos(ad.id);
      const canonical = listingPath(ad.title, await publicIdOf(ad.id));

      // The signed-in seller's own draft at review, with photos (the preview, the viewer over it,
      // and the pin map on the place step).
      const user = await leaseSeller();
      sellers.push(user.id);
      await signInViaSession(page, user.email, user.password);
      const category = await seedPostableCategory();
      categories.push(category.slug);
      const chain = await seedScratchChain("ET");
      places.push(chain.region.slug as string);
      const saved = await postRoute(
        page,
        "/api/listings/draft",
        completeDraft({
          categoryId: category.id,
          cityId: chain.city.id as string,
          title: "e2e dialogs screens",
          step: 7,
        }),
        { token: await bearerOf(page), country: "ET" },
      );
      expect(saved.payload["ok"], JSON.stringify(saved.payload)).toBe(true);
      const listingId = String(saved.payload["listing_id"]);
      await seedPhotos(listingId);

      for (const mode of MODES) {
        const reduced = mode === "dark";
        await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
        await page.evaluate(
          (mode) =>
            window.localStorage.setItem("ethio.theme", JSON.stringify({ name: "sage", mode })),
          mode,
        );

        // The viewer on the ad page.
        await gotoReady(page, canonical);
        await expect(page.locator("html")).toHaveAttribute("data-mode", mode);
        let where = `the viewer @ ${width} ${mode}`;
        const main = page.getByTestId("listing-detail-gallery").getByTestId("gallery-main");
        await closesBack(
          page,
          main,
          await opens(page, main, "gallery-viewer", where, "screen", reduced),
          where,
        );

        // The preview, and the viewer over it: one Escape closes the viewer only.
        await gotoReady(page, `/post/${listingId}`);
        await expect(page.getByTestId("post-step-8")).toBeVisible({ timeout: 20_000 });
        where = `the preview @ ${width} ${mode}`;
        const open = page.getByTestId("post-preview-open");
        const sheet = await opens(page, open, "post-preview-sheet", where, "screen", reduced);
        await expectPicturesFit(page, sheet.panel.getByTestId("gallery-main"));
        const inner = sheet.panel.getByTestId("gallery-main");
        const over = `the viewer over the preview @ ${width} ${mode}`;
        await closesBack(
          page,
          inner,
          await opens(page, inner, "gallery-viewer", over, "screen", reduced, 2),
          over,
        );
        await expect(sheet.panel, `${over}: Escape closed the preview too`).toBeVisible();
        await closesBack(page, open, sheet, where);

        // The pin map on the place step: the whole screen below md, the 32rem card from md.
        await page.locator('[data-testid="post-review-edit"][data-step="6"]').click();
        await expect(page.getByTestId("post-step-6")).toBeVisible({ timeout: 20_000 });
        where = `the pin map @ ${width} ${mode}`;
        const pin = page.getByTestId("post-where-pin-open");
        const shape = width < 768 ? "screen" : "card";
        const map = await opens(page, pin, "post-pin-sheet", where, shape, reduced);
        await expect(map.panel.getByTestId("post-pin-map")).toHaveAttribute("data-ready", "1", {
          timeout: 20_000,
        });
        await closesBack(page, pin, map, where);
      }
    },
  );
});

test.describe("the banded panel's body (Lovable bundle 2)", () => {
  test(
    "DLG-E10 a tall banded panel in a short window: the body alone scrolls, its last control is reached and pressed, the cue takes no room",
    { tag: "@webkit" },
    async ({ page }) => {
      const [width = 390] = widthsOf(page);
      // A short window, so the panel's own height limit holds the body (the board's form is
      // taller): a body that does not scroll leaves its last control under the footer.
      await page.setViewportSize({ width, height: 440 });
      await gotoStyle(page);
      const panel = await open(page, "style-anatomy-form-open", "style-anatomy-form");
      const body = panel.locator("[data-panel-body]");
      const foot = panel.locator("[data-panel-foot]");
      const boxes = await layoutBoxes({ panel, body, foot });
      expect(
        Math.round(boxes.body.y + boxes.body.height),
        "DLG-E10: the body does not end where the footer begins",
      ).toBe(Math.round(boxes.foot.y));
      expect(
        Math.round(boxes.foot.y + boxes.foot.height),
        "DLG-E10: the footer is not inside the panel",
      ).toBeLessThanOrEqual(Math.round(boxes.panel.y + boxes.panel.height));
      // More lies below: the cue shows.
      const cue = panel.locator("[data-scroll-cue]");
      await expect(cue).toBeVisible();
      const tall = await body.evaluate((element) => element.scrollHeight);
      expect(tall, "DLG-E10: the body has nothing to scroll").toBeGreaterThan(
        await body.evaluate((element) => element.clientHeight),
      );
      // The last control is reached and takes the press.
      const last = panel.locator("#board-name-en");
      await last.click();
      await expect(last).toBeFocused();
      // The panel itself has no hidden room: a scroll to a control moves the body alone, never
      // the header out of the panel.
      await last.evaluate((element) => element.scrollIntoView({ block: "center" }));
      expect(
        await panel.evaluate((element) => [
          element.scrollTop,
          element.scrollHeight - element.clientHeight,
        ]),
        "DLG-E10: the panel moved, or has hidden room below its footer",
      ).toEqual([0, 0]);
      // At the end the cue goes, and the content has not moved.
      await body.evaluate((element) => element.scrollTo(0, element.scrollHeight));
      await expect(cue).toHaveCount(0);
      expect(
        await body.evaluate((element) => element.scrollHeight),
        "DLG-E10: the cue took room in the body",
      ).toBe(tall);
    },
  );

  test(
    "DLG-E11 every banded panel of the board: the body has its content's height or scrolls, between the header and the last band, inside the window",
    { tag: "@webkit" },
    async ({ page }) => {
      const [width = 390] = widthsOf(page);
      await page.setViewportSize({ width, height: 700 });
      await gotoStyle(page);
      for (const key of ["question", "form", "actions", "steps", "columns", "filters", "sheet"]) {
        const panel = await open(page, `style-anatomy-${key}-open`, `style-anatomy-${key}`);
        const facts = await panel.evaluate((element) => {
          const head = element.querySelector("[data-panel-head]");
          const body = element.querySelector("[data-panel-body]");
          const foot = element.querySelector("[data-panel-foot]");
          if (head === null || body === null) return null;
          const own = element.getBoundingClientRect();
          const end = foot === null ? own.bottom : foot.getBoundingClientRect().top;
          const box = body.getBoundingClientRect();
          return {
            // WebKit gave a zero-basis body no height: 32 px of padding around hidden content.
            bodyHasHeight: body.clientHeight >= Math.min(body.scrollHeight, 96),
            bodyStartsUnderHeader: Math.abs(box.top - head.getBoundingClientRect().bottom) < 1,
            bodyEndsAtLastBand: Math.abs(box.bottom - end) < 1,
            footerInsidePanel:
              foot === null || foot.getBoundingClientRect().bottom <= own.bottom + 1,
            panelInsideWindow: own.top >= 0 && own.bottom <= window.innerHeight + 1,
            panelHiddenRoom: element.scrollHeight - element.clientHeight,
          };
        });
        expect(facts, `DLG-E11 ${key} @ ${width}`).toEqual({
          bodyHasHeight: true,
          bodyStartsUnderHeader: true,
          bodyEndsAtLastBand: true,
          footerInsidePanel: true,
          panelInsideWindow: true,
          panelHiddenRoom: 0,
        });
        await page.keyboard.press("Escape");
        await expect(panel).toHaveCount(0);
      }
    },
  );
});

/**
 * Lovable bundle 3 (DEC-419, DEC-420) — a table's Filters panel in rows, on the board's own
 * panel (the one `FiltersButton` every table draws). Measured inside a panel as small as the
 * tables' real ones, in both engines: a list that is placed over the panel is squeezed there
 * to a few pixels, and a person sees a search box and no choice.
 */
test.describe("a Filters panel in rows (Lovable bundle 3)", () => {
  /** What a person sees of the open list, measured against the body's own visible box. */
  async function listFacts(panel: Locator, filter: string) {
    return panel.evaluate((element, filter) => {
      const within = (selector: string) => element.querySelector<HTMLElement>(selector);
      const control = within(`[data-testid="${filter}"]`);
      const list = within(`[data-testid="${filter}-list"]`);
      const body = within("[data-panel-body]");
      const foot = within("[data-panel-foot]");
      const row = control?.closest<HTMLElement>("[data-filter-row]") ?? null;
      const popup = list?.closest<HTMLElement>("[data-picker-popup]") ?? null;
      if (!control || !list || !body || !foot || !row || !popup) return null;
      const own = element.getBoundingClientRect();
      const room = body.getBoundingClientRect();
      const rowBox = row.getBoundingClientRect();
      const popupBox = popup.getBoundingClientRect();
      const listBox = list.getBoundingClientRect();
      const top = Math.max(room.top, listBox.top);
      const bottom = Math.min(room.bottom, listBox.bottom);
      const inView = (box: DOMRect) => box.top >= top - 1 && box.bottom <= bottom + 1;
      const options = Array.from(list.querySelectorAll<HTMLElement>('[role="option"]'));
      const search = within(`[data-testid="${filter}-search"]`)?.getBoundingClientRect() ?? null;
      return {
        inTheFlow: !["absolute", "fixed"].includes(getComputedStyle(popup).position),
        underItsRow: popupBox.top >= rowBox.bottom - 1,
        asWideAsItsRow:
          Math.abs(popupBox.left - rowBox.left) <= 1 &&
          Math.abs(popupBox.right - rowBox.right) <= 1,
        rowInView: rowBox.top >= room.top - 1 && rowBox.bottom <= room.bottom + 1,
        searchInView:
          search === null || (search.top >= room.top - 1 && search.bottom <= room.bottom + 1),
        bodyEndsAtFooter: Math.abs(room.bottom - foot.getBoundingClientRect().top) <= 1,
        footerInsidePanel: foot.getBoundingClientRect().bottom <= own.bottom + 1,
        panelInsideWindow: own.top >= 0 && own.bottom <= window.innerHeight + 1,
        choices: options.length,
        choicesInView: options.filter((option) => inView(option.getBoundingClientRect())).length,
      };
    }, filter);
  }

  /**
   * A control low in a scrolling body can lie under the "More below" cue, and the cue appears and
   * goes as the body moves: a press that begins on the control can end on the cue (INC-1252).
   * These tests judge the rows, so a control is brought to the body's middle before its press.
   */
  async function pressClear(control: Locator) {
    await control.evaluate((element) => element.scrollIntoView({ block: "center" }));
    await settled(control.page());
    await control.click();
  }

  test(
    "DLG-E12 a filter row's list opens in the panel's flow under its row with its choices in view above the footer; one press opens another row's list; Escape closes the list, then the panel",
    { tag: "@webkit" },
    async ({ page }) => {
      const [width = 390] = widthsOf(page);
      // A TALL window first: the wide-screen panel opens beside its button with the room the
      // window gives it, and here that room holds the whole list.
      await page.setViewportSize({ width, height: 900 });
      await gotoStyle(page);
      // The dialog parts arrive on idle and draw the Panels section above this one: the page
      // has stopped growing before the panel opens (an open popover follows its button).
      await stillPage(page.getByTestId("style-filters"), { what: "the board" });
      const panel = await open(page, "style-filters", "style-filters-panel");
      // The panel says what it is and what it is about, in both of its forms.
      await expect(panel).toHaveAccessibleName(en["prim.table.filters"]);
      await expect(panel).toHaveAccessibleDescription(en["prim.table.filtersDescription"]);

      const colour = panel.getByTestId("style-filters-colour");
      const size = panel.getByTestId("style-filters-size");
      const colourList = panel.getByTestId("style-filters-colour-list");
      const sizeList = panel.getByTestId("style-filters-size-list");
      // A row's select is named by its row and tells its value.
      await expect(colour).toHaveAccessibleName(/^Colour/);
      await colour.click();
      await expect(colourList).toBeVisible();
      await settled(page);
      const tall = await listFacts(panel, "style-filters-colour");
      expect(tall, `DLG-E12 the open list @ ${width} x 900`).toMatchObject({
        inTheFlow: true,
        underItsRow: true,
        asWideAsItsRow: true,
        rowInView: true,
        searchInView: true,
        bodyEndsAtFooter: true,
        footerInsidePanel: true,
        panelInsideWindow: true,
      });
      // Six choices at once beside "All", or all of them when the list is shorter.
      expect(
        tall?.choicesInView ?? 0,
        `DLG-E12 the choices a person sees @ ${width} x 900`,
      ).toBeGreaterThanOrEqual(Math.min(tall?.choices ?? 0, 6));

      // Several at once (DEC-420): the list stays open and marks each choice.
      await panel.getByTestId("style-filters-colour-Red").click();
      await panel.getByTestId("style-filters-colour-Blue").click();
      await expect(panel.getByTestId("style-filters-colour-Red")).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(panel.getByTestId("style-filters-colour-Blue")).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(colourList).toBeVisible();

      // ONE press on another row's control closes this list and opens that row's.
      await pressClear(size);
      await expect(sizeList).toBeVisible();
      await expect(colourList).toHaveCount(0);
      // One choice closes its list, and the focus stays on the select.
      await panel.getByTestId("style-filters-size-Large").click();
      await expect(sizeList).toHaveCount(0);
      await expect(size).toBeFocused();
      await expect(size).toHaveAccessibleName(/^Size/);
      await expect(size).toHaveText(/Large/);

      // Escape closes the open list first and leaves the focus on its select; then the panel.
      await colour.click();
      await expect(colourList).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(colourList).toHaveCount(0);
      await expect(panel).toBeVisible();
      await expect(colour).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      await expect(page.getByTestId("style-filters-count")).toHaveText("3");

      // A SHORT window: the body scrolls, the footer stays, and the open list's own row is
      // still in view above it — a person sees which filter the list belongs to.
      await page.setViewportSize({ width, height: 560 });
      const short = await open(page, "style-filters", "style-filters-panel");
      await short.getByTestId("style-filters-colour").click();
      await expect(short.getByTestId("style-filters-colour-list")).toBeVisible();
      await settled(page);
      expect(
        await listFacts(short, "style-filters-colour"),
        `DLG-E12 the open list @ ${width} x 560`,
      ).toMatchObject({
        inTheFlow: true,
        underItsRow: true,
        rowInView: true,
        bodyEndsAtFooter: true,
        footerInsidePanel: true,
        panelInsideWindow: true,
      });
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await expect(short).toHaveCount(0);

      // The button anywhere in the window (INC-1271): the page is padded below the board so the
      // Filters button can sit at the window's middle, then at two-thirds of it. Each time the
      // panel is reopened there and the Colour list still shows six choices.
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => {
        document.body.style.paddingBottom = "1200px";
      });
      const button = page.getByTestId("style-filters");
      for (const [label, at] of [
        ["middle", 1 / 2],
        ["low", 2 / 3],
      ] as const) {
        await expect(page.getByTestId("style-filters-panel")).toHaveCount(0);
        await button.evaluate((element, at) => {
          const box = element.getBoundingClientRect();
          window.scrollBy(0, box.top + box.height / 2 - window.innerHeight * at);
        }, at);
        await settled(page);
        const placed = await open(page, "style-filters", "style-filters-panel");
        await placed.getByTestId("style-filters-colour").click();
        await expect(placed.getByTestId("style-filters-colour-list")).toBeVisible();
        await settled(page);
        const facts = await listFacts(placed, "style-filters-colour");
        expect(facts, `DLG-E12 the open list @ ${width} x 900 ${label}`).toMatchObject({
          inTheFlow: true,
          underItsRow: true,
          asWideAsItsRow: true,
          rowInView: true,
          searchInView: true,
          bodyEndsAtFooter: true,
          footerInsidePanel: true,
          panelInsideWindow: true,
        });
        expect(
          facts?.choicesInView ?? 0,
          `DLG-E12 the choices a person sees @ ${width} x 900 ${label}`,
        ).toBeGreaterThanOrEqual(Math.min(facts?.choices ?? 0, 6));
        await page.keyboard.press("Escape");
        await page.keyboard.press("Escape");
        await expect(placed).toHaveCount(0);
      }
    },
  );

  /** What a person sees of an open calendar, measured against the body's own visible box. */
  async function calendarFacts(panel: Locator, box: string) {
    return panel.evaluate((element, box) => {
      const within = (selector: string) => element.querySelector<HTMLElement>(selector);
      const field = within(`[data-testid="${box}"]`);
      const calendar = within(`[data-testid="${box}-calendar"]`);
      const body = within("[data-panel-body]");
      if (!field || !calendar || !body) return null;
      const room = body.getBoundingClientRect();
      const days = Array.from(
        calendar.querySelectorAll<HTMLElement>(`[data-testid^="${box}-day-"]`),
      ).map((day) => day.getBoundingClientRect());
      return {
        underItsBox:
          calendar.getBoundingClientRect().top >= field.getBoundingClientRect().bottom - 1,
        dayColumns: new Set(days.map((day) => Math.round(day.left))).size,
        daysInsideThePanel: days.every(
          (day) => day.left >= room.left - 1 && day.right <= room.right + 1,
        ),
        noSidewaysScroll: body.scrollWidth <= body.clientWidth + 1,
      };
    }, box);
  }

  test(
    "DLG-E13 the fullest Filters panel: each date box's calendar opens inside the panel with its seven days in view, a chosen date is read whole, and a press on another row closes the open list",
    { tag: "@webkit" },
    async ({ page }) => {
      const [width = 390] = widthsOf(page);
      await page.setViewportSize({ width, height: 900 });
      await gotoStyle(page);
      await stillPage(page.getByTestId("style-filters-full"), { what: "the board" });
      const panel = await open(page, "style-filters-full", "style-filters-full-panel");
      const from = panel.getByTestId("style-filters-full-made-from");
      const to = panel.getByTestId("style-filters-full-made-to");
      const inside = {
        underItsBox: true,
        dayColumns: 7,
        daysInsideThePanel: true,
        noSidewaysScroll: true,
      };

      // The two date boxes stand one under the other, each as wide as the row.
      const boxes = await layoutBoxes({ from, to });
      expect(
        Math.round(boxes.to.y),
        "DLG-E13: the To box is not under the From box",
      ).toBeGreaterThanOrEqual(Math.round(boxes.from.y + boxes.from.height));
      expect(Math.round(boxes.to.x), "DLG-E13: the two date boxes do not start together").toBe(
        Math.round(boxes.from.x),
      );

      // From: its calendar is inside the panel; a chosen date is read whole.
      await from.click();
      await expect(panel.getByTestId("style-filters-full-made-from-calendar")).toBeVisible();
      await expect(panel.getByTestId("style-filters-full-made-from-day-2026-11-15")).toBeVisible({
        timeout: 20000,
      });
      await settled(page);
      expect(
        await calendarFacts(panel, "style-filters-full-made-from"),
        `DLG-E13 the From calendar @ ${width}`,
      ).toEqual(inside);
      await panel.getByTestId("style-filters-full-made-from-day-2026-11-15").click();
      await expect(panel.getByTestId("style-filters-full-made-from-calendar")).toHaveCount(0);
      const value = panel.getByTestId("style-filters-full-made-from-value");
      await expect(value).toContainText("2026");
      expect(
        await value.evaluate((element) => element.scrollWidth <= element.clientWidth),
        `DLG-E13: the chosen date is cut in its box @ ${width}`,
      ).toBe(true);

      // To: the calendar that ran out of the panel when the boxes stood side by side.
      await to.click();
      await expect(panel.getByTestId("style-filters-full-made-to-day-2026-11-15")).toBeVisible({
        timeout: 20000,
      });
      await settled(page);
      expect(
        await calendarFacts(panel, "style-filters-full-made-to"),
        `DLG-E13 the To calendar @ ${width}`,
      ).toEqual(inside);
      await to.click();
      await expect(panel.getByTestId("style-filters-full-made-to-calendar")).toHaveCount(0);

      // A press that lands on another row closes the open list: a text box, the switch, a
      // date box.
      const country = panel.getByTestId("style-filters-full-country");
      const countryList = panel.getByTestId("style-filters-full-country-list");
      const seller = panel.getByTestId("style-filters-full-seller");
      await country.click();
      await expect(countryList).toBeVisible();
      await pressClear(seller);
      await expect(countryList).toHaveCount(0);
      await expect(seller).toBeFocused();

      const level = panel.getByTestId("style-filters-full-level");
      const levelList = panel.getByTestId("style-filters-full-level-list");
      const missing = panel.getByTestId("style-filters-full-missing");
      await level.click();
      await expect(levelList).toBeVisible();
      await pressClear(missing);
      await expect(levelList).toHaveCount(0);
      await expect(missing).toHaveAttribute("aria-checked", "true");

      await pressClear(country);
      await expect(countryList).toBeVisible();
      await pressClear(to);
      await expect(countryList).toHaveCount(0);
      await expect(panel.getByTestId("style-filters-full-made-to-calendar")).toBeVisible();
      await to.click();

      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      // What was chosen: one date and the switch.
      await expect(page.getByTestId("style-filters-full-count")).toHaveText("2");
    },
  );
});
