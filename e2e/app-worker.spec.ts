import type { Page, Request } from "@playwright/test";

import { expect, test } from "./fixtures";
import { openAfterTheOneReload, refuseScripts } from "./helpers/on-demand";
import { whilePageLives } from "./helpers/route-guard";
import { gotoReady, settled, waitForHydration } from "./helpers/ui";
import { en } from "../src/i18n/locales/en";

/**
 * REQ-039 (Lovable L7), INC-1415, INC-1416 (cursor bundle C6, Part B) — THE WORKER THE APP STARTS
 * AFTER ITS FIRST PAINT NEVER BREAKS A PAGE THAT IS LEFT WHILE IT LOADS. The root fetches the
 * registrar (`src/lib/sw-register.ts`, its own chunk, through `loadOnce`) when the browser is
 * idle after the first paint (`src/routes/__root.tsx`), and the registrar registers `/sw.js` —
 * or, in the E2E build (`isE2E`, INC-1415: a worker's fetches never reach Playwright's route
 * stubs), refuses and removes any registration of it. These tests hold, release or refuse that
 * chunk's download by its address and leave the page while it is held:
 *
 * - AW-1: the page is left by a full navigation while the download is held;
 * - AW-2: the page is left by an in-app link while the download is held, and the download then ends
 *   on the page that stays;
 * - AW-3: a page left alone downloads the registrar and it runs — a worker this test registered
 *   by hand is the one the E2E build's registrar removes (a positive control: nothing else in the
 *   E2E build shows that the registrar ran, and the registration of the worker itself is read by
 *   src/lib/sw-register.test.ts, where the build's refusal is a parameter);
 * - AW-4: a failed download of the registrar is said through `reportOnDemandFailure` — the shell's
 *   one notice — and the page stays whole.
 *
 * Tagged @webkit: a page's own navigation and a worker's registration are engine behaviour, so
 * the WebKit lane runs them too. No rows: the home page and the terms page as a signed-out
 * visitor sees them.
 */

/** The registrar's chunk, by its address (the build names it `sw-register-<hash>.js`). */
const REGISTRAR_GLOB = "**/assets/sw-register-*.js";
const REGISTRAR = /\/assets\/sw-register-[^/]*\.js(?:\?|$)/;

function isRegistrar(request: Request): boolean {
  return REGISTRAR.test(request.url());
}

/**
 * Holds every download of the registrar until `release()`. The handler ends quietly when its
 * page's document has gone (whilePageLives, INC-934): a page left while it is held has no one
 * left to answer. The first download's request is awaited by the caller through
 * `page.waitForRequest`, which sees the request when it is made, held or not.
 */
async function holdRegistrar(page: Page): Promise<{ release: () => void }> {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    REGISTRAR_GLOB,
    whilePageLives(async (route) => {
      await gate;
      const response = await route.fetch();
      await route.fulfill({ response });
    }),
  );
  return { release };
}

/**
 * What the page's code said that no person should see (an uncaught error, a failed on-demand
 * load), split at each navigation of the main frame: `said()` is what the document now on screen
 * said; `left()` is what a document said while it was being left (a cancelled download or fetch,
 * which WebKit reports as a failure of its own). The tests judge the page reached by `said()` and
 * record `left()` as an annotation, so a leaving page's message is seen in the report and is
 * never mistaken for the page reached (INC-1416).
 */
function watch(page: Page): { said: () => string[]; left: () => string[] } {
  let said: string[] = [];
  const left: string[] = [];
  page.on("framenavigated", (frame) => {
    if (frame !== page.mainFrame()) return;
    left.push(...said);
    said = [];
  });
  page.on("pageerror", (error) => said.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error" && message.text().includes("failed to load"))
      said.push(`console: ${message.text()}`);
  });
  return { said: () => said, left: () => left };
}

/** The leaving pages' messages, into the test's annotations (one per message; never an assertion). */
function noteLeft(left: () => string[]): void {
  for (const line of left())
    test.info().annotations.push({ type: "said-while-left", description: line.slice(0, 200) });
}

/** Every registration of the page's origin, as the page's own code reads them. */
async function registrationCount(page: Page): Promise<number> {
  return page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
}

test.describe("THE APP WORKER — a page left while the worker's code loads (REQ-039, INC-1416)", () => {
  test(
    "AW-1 a page left by a full navigation while the worker's code downloads: the next page loads whole, with no notice and no error",
    { tag: "@webkit" },
    async ({ page }) => {
      const watched = watch(page);
      const hold = await holdRegistrar(page);
      const asked = page.waitForRequest(isRegistrar);
      await gotoReady(page, "/");
      await asked;

      // The download is held, so the page is left in the middle of it.
      await gotoReady(page, "/terms");
      await expect(page).toHaveURL(/\/terms(?:[?#]|$)/);
      await expect(page.getByTestId("footer-terms")).toBeVisible();

      // The next page makes its own idle-time download, which now ends.
      const landed = page.waitForResponse((response) => isRegistrar(response.request()));
      hold.release();
      await landed;
      await settled(page);
      await expect(
        page.getByTestId("on-demand-failed"),
        "no notice on the page reached",
      ).toHaveCount(0);
      expect(watched.said(), "nothing said as an error").toEqual([]);
      noteLeft(watched.left);
    },
  );

  test(
    "AW-2 a page left by an in-app link while the worker's code downloads: the download ends on the page that stays, with no notice and no error",
    { tag: "@webkit" },
    async ({ page }) => {
      const watched = watch(page);
      const hold = await holdRegistrar(page);
      const asked = page.waitForRequest(isRegistrar);
      await gotoReady(page, "/");
      await asked;

      await page.getByTestId("footer-terms").click();
      await expect(page).toHaveURL(/\/terms(?:[?#]|$)/);
      await waitForHydration(page);

      const landed = page.waitForResponse((response) => isRegistrar(response.request()));
      hold.release();
      await landed;
      await settled(page);
      await expect(
        page.getByTestId("on-demand-failed"),
        "no notice on the page reached",
      ).toHaveCount(0);
      await expect(page.getByTestId("footer-terms")).toBeVisible();
      expect(watched.said(), "nothing said as an error").toEqual([]);
      noteLeft(watched.left);
    },
  );

  test(
    "AW-3 a page left alone downloads the worker's code after its first paint and the registrar runs: a worker registered by hand is removed in the E2E build",
    { tag: "@webkit" },
    async ({ page }) => {
      const watched = watch(page);
      // INC-1472 — the first read's own registrar is held, so that the page's code cannot remove the
      // hand-made registration before it is counted (the E2E build's registrar removes every one).
      await holdRegistrar(page);
      await gotoReady(page, "/");
      // A worker of ours, registered as a person's earlier visit would have: the real /sw.js.
      await page.evaluate(async () => {
        await navigator.serviceWorker.register("/sw.js?v=app-worker-spec", { scope: "/" });
        await navigator.serviceWorker.ready;
      });
      expect(
        await registrationCount(page),
        "the worker is registered before the page is read again",
      ).toBe(1);

      // The hold ends with its route, not with a release: the first read's held download goes with
      // the page that asked for it, and the second read's registrar is let through.
      await page.unroute(REGISTRAR_GLOB);

      // The page read again downloads the registrar when the browser is idle; the E2E build's
      // registrar refuses and removes every registration of /sw.js (INC-1415).
      const asked = page.waitForRequest(isRegistrar);
      await gotoReady(page, "/");
      await asked;
      await expect
        .poll(() => registrationCount(page), {
          message: "the registrar ran: the registration of /sw.js is gone",
        })
        .toBe(0);
      expect(watched.said(), "nothing said as an error").toEqual([]);
      noteLeft(watched.left);
    },
  );

  test(
    "AW-4 a failed download of the worker's code is said through the shell's one notice, and the page stays whole",
    { tag: "@webkit" },
    async ({ page }) => {
      const watched = watch(page);
      await refuseScripts(page, (url) => REGISTRAR.test(url));
      await openAfterTheOneReload(page, "/");

      const notice = page.getByTestId("on-demand-failed");
      await expect(notice).toBeVisible();
      await expect(notice).toContainText(en["common.loadFailed"]);
      await expect(page.getByTestId("on-demand-refresh")).toHaveText(en["common.refreshPage"]);
      await expect(page.getByTestId("footer-terms"), "the page stays whole").toBeVisible();
      expect(
        watched.said().some((line) => line.includes("app worker failed to load")),
        `the failure is logged as [client-error] app worker failed to load: ${watched.said().join(" | ")}`,
      ).toBe(true);
    },
  );
});
