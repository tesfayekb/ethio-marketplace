import { readFileSync } from "node:fs";

import { expect, test, type Locator, type Page, type Response } from "@playwright/test";

import { am } from "../../src/i18n/locales/am";
import { en } from "../../src/i18n/locales/en";

import { assertSsrHealthy } from "../fixtures";
import {
  adminClient,
  authApiKey,
  authFetch,
  jwtClaim,
  STATE_FILE,
  type E2ESuperAdmin,
  type E2EUser,
} from "../global-setup";

import {
  assertInjectedIdentity,
  injectSession,
  passwordGrant,
  supabaseNamesIn,
  waitForStoredSession,
  type PersistedSession,
} from "./session";
import { inBrowserClient } from "./browser-client";
import { totp, totpStep } from "./totp";
import { expectValueHeld, watchValue } from "./value-drift";
import { errorText } from "../../src/lib/error-text";
import { ADMIN_SECTIONS, sectionGroupId } from "../../src/features/admin/sections";
import { flaggedPattern, type PatternTag } from "../../scripts/lib/pattern";

/**
 * CF-HELPERS-7 — the one way the e2e harness builds a RegExp from text: the template is RegExp
 * source, every `${part}` string (a catalog value, a name) is escaped — scripts/lib/pattern.ts,
 * INC-1102's helper. `matcher("i")\`^${label}$\``.
 */
export function matcher(flags = ""): PatternTag {
  return flaggedPattern(flags);
}

/**
 * U0j-3 — the hamburger's accessible name in EITHER catalog, so rail helpers
 * work in an Amharic shell too.
 */
export function openMenuPattern() {
  return matcher()`^(${en["shell.openMenu"]}|${am["shell.openMenu"]})$`;
}

/** Lifted verbatim from smoke-auth-i18n.spec.ts (P1-c). */
export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const el = document.documentElement;
    return { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth };
  });
  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}

/**
 * INC-384 — NO BOX IS READ WHILE AN ANIMATION RUNS. Waits until every running
 * animation or transition with a finite end has finished; infinite ones
 * (spinners) are ignored and a cancelled one counts as finished.
 * INC-1328 — two frames pass before the animations are listed: a transition the
 * browser starts on its next style update (WebKit, after a pointer moves) is not
 * yet in the list at the call, and SAP-4 proves it is awaited.
 */
export async function settled(page: Page) {
  await page.evaluate(async () => {
    for (let frame = 0; frame < 2; frame += 1)
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const finite = document.getAnimations().filter((a) => {
      const end = a.effect?.getComputedTiming().endTime;
      return a.playState === "running" && typeof end === "number" && Number.isFinite(end);
    });
    await Promise.all(finite.map((a) => a.finished.catch(() => undefined)));
  });
}

/**
 * Turn S6-4 — CONTENT THAT ARRIVES LATE OVER THE NETWORK. A section or a photo that lands after
 * the page drew moves what is under it, and the browser's scroll anchoring follows: a test that
 * measures "the page does not move" must start from a page that has stopped growing. Waits until
 * the target's box, the document's height and the scroll read the same twice, half a second apart
 * — a bounded wait (`timeout`), polled, never a fixed sleep. `settled` waits for animations,
 * `layoutBoxes` for two frames; this waits for the network's late parts.
 */
export async function stillPage(
  target: Locator,
  { what = "the page", timeout = 30_000 }: { what?: string; timeout?: number } = {},
) {
  let last = "";
  await expect
    .poll(
      async () => {
        const now = JSON.stringify(
          await target.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            const { scrollHeight } = element.ownerDocument.documentElement;
            return [rect.x, rect.y, rect.width, rect.height, scrollHeight, window.scrollY];
          }),
        );
        const same = now === last;
        last = now;
        return same;
      },
      { intervals: [500], timeout, message: `${what} never stopped moving` },
    )
    .toBe(true);
}

/** A box as Playwright's boundingBox() gives it: viewport pixels of the main frame. */
export type LayoutBox = { x: number; y: number; width: number; height: number };

/**
 * INC-940 — A LAYOUT IS READ WHOLE, ONCE IT HAS STOPPED MOVING. Every box a test compares is read
 * in ONE frame (one page.evaluate over every target), after settled(page), and the read is taken
 * again two animation frames later; the boxes are returned only when the two reads agree and every
 * target is drawn. A box read one by one can come from before a late part arrived and its
 * neighbour from after it (AP-36: the Location box grew between two reads when the still map's
 * code arrived). Targets are Locators, so a box inside a card, a tab by its position or a list's
 * items read as the test names them; each must match exactly one element. The poll's value names
 * the boxes still moving or missing, so a timeout says which.
 */
export async function layoutBoxes<K extends string>(
  targets: Readonly<Record<K, Locator>>,
  { timeout = 10_000 }: { timeout?: number } = {},
): Promise<Record<K, LayoutBox>> {
  const entries = Object.entries(targets) as Array<[K, Locator]>;
  const firstEntry = entries[0];
  if (firstEntry === undefined) throw new Error("layoutBoxes: no targets");
  const page = firstEntry[1].page();
  await settled(page);
  let boxes: Record<K, LayoutBox> | null = null;
  await expect
    .poll(
      async () => {
        const handles = await Promise.all(entries.map(([, locator]) => locator.elementHandle()));
        try {
          const read = await page.evaluate(async (elements) => {
            const take = () =>
              elements.map((element) => {
                if (element === null || element.getClientRects().length === 0) return null;
                if (getComputedStyle(element).visibility === "hidden") return null;
                const rect = element.getBoundingClientRect();
                return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
              });
            const before = take();
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            );
            return { before, after: take() };
          }, handles);
          const missing = entries.filter((_, index) => read.after[index] === null);
          const moving = entries.filter(
            (_, index) => JSON.stringify(read.before[index]) !== JSON.stringify(read.after[index]),
          );
          if (missing.length > 0 || moving.length > 0)
            return `missing: ${missing.map(([name]) => name).join(", ") || "none"}; moving: ${moving.map(([name]) => name).join(", ") || "none"}`;
          boxes = Object.fromEntries(
            entries.map(([name], index) => [name, read.after[index]]),
          ) as Record<K, LayoutBox>;
          return "settled";
        } finally {
          await Promise.all(handles.map((handle) => handle?.dispose()));
        }
      },
      { timeout, message: "every box drawn and still over two frames (INC-940)" },
    )
    .toBe("settled");
  if (boxes === null) throw new Error("layoutBoxes: the boxes settled but were not kept");
  return boxes;
}

/** Lifted verbatim from smoke-auth-i18n.spec.ts (P1-c hydration race fix). */
export async function fillUntilStable(input: Locator, value: string, fieldName: string) {
  await expect(input, `${fieldName} field is not editable`).toBeEditable();

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    await input.fill("");
    await input.fill(value);

    try {
      await expect(input, `${fieldName} fill attempt ${attempt} did not stick`).toHaveValue(value, {
        timeout: 500,
      });
      // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: deliberate wall-clock wait (rate-limit / session-expiry semantics), grandfathered pending a truth poll
      await input.page().waitForTimeout(150);
      await expect(input, `${fieldName} was cleared after fill attempt ${attempt}`).toHaveValue(
        value,
        { timeout: 500 },
      );
      return;
    } catch (error) {
      // HELPER-WAIT LAW: exhaustion rethrows the NAMED per-attempt assertion
      // error ("<field> fill attempt 5 did not stick" / "was cleared after").
      if (attempt === 5) throw error;
      // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: deliberate wall-clock wait (rate-limit / session-expiry semantics), grandfathered pending a truth poll
      await input.page().waitForTimeout(150);
    }
  }
}

/**
 * Cold-start SSR serves interactive-LOOKING markup before React attaches. A
 * click on that markup lands on a handler-less element and silently does
 * nothing — the failure then surfaces as a timed-out assertion downstream.
 *
 * This is a readiness signal, NOT a retry: it waits for React to have attached
 * props to a real control, which is the moment the page genuinely becomes
 * interactive. The original P1-c version keyed off input[type=email], which
 * only exists on /auth; the shell put interactive chrome on every route, so the
 * probe now accepts any attached control.
 */
/**
 * INC-085f — READINESS IS AN EXPLICIT CONTRACT, never an inference from
 * framework internals. The app sets `data-app-ready="1"` on <html> in a root
 * effect once React has hydrated; this polls THAT. The old gate polled
 * React's `__reactProps$` markers (a dev-era heuristic), so under the
 * production build "not yet hydrated" and "crashed during hydration" were
 * indistinguishable — 24 failures with blank snapshots and no server errors.
 */
export async function waitForHydration(page: Page) {
  try {
    await page.waitForSelector('html[data-app-ready="1"]', {
      state: "attached",
      timeout: 15000,
    });
  } catch {
    const ssrMarker = await page
      .locator("[data-ssr-error]")
      .count()
      .then((n) => (n > 0 ? "present" : "absent"))
      .catch(() => "absent");
    throw new Error(
      `app never declared ready — SSR marker ${ssrMarker}, likely client crash; see [client-error] lines`,
    );
  }
}

/**
 * Navigate and wait for the page to be genuinely interactive.
 *
 * DEC-018 — the SSR error page is no longer detected here: the CENTRAL
 * document-response guard in e2e/fixtures.ts owns the retry (once) and the
 * NAMED second-hit failure for every page of every test. gotoReady only
 * DELEGATES: it waits for any in-flight recovery reload and re-raises the
 * guard's named error at the navigation instead of letting it surface 60 s
 * later as an unrelated element-not-found.
 */
/**
 * DEC-045b PART D — THE RENDER INVARIANT (class rule, not one bug's patch).
 *
 * A stringified object, an undefined slot or a NaN reaching the SCREEN is a
 * defect of the same family as "[object Object]" in the options column. Every
 * navigation and every twin-row assertion checks the rendered body text for
 * those three tokens and fails with a dump naming what was on the page.
 *
 * INC-796: the first line also names WHERE the token is (nearest data-testids,
 * the element, the text around it) — the token can sit past the first 2 000
 * characters, and the failure report shows fewer lines than that.
 */
export async function assertNoStringifiedLeak(page: Page, where: string) {
  const body = await page.evaluate(() => document.body.innerText ?? "");
  const leak = ["[object Object]", "NaN"].find((token) => body.includes(token));
  const undefinedToken = /(^|[\s>[("'])undefined([\s<\])"'.,:;!?]|$)/.test(body)
    ? "undefined"
    : undefined;
  const found = leak ?? undefinedToken;
  if (found === undefined) return;
  const place = await page.evaluate((token) => {
    const undefinedRe = /(^|[\s>[("'])undefined([\s<\])"'.,:;!?]|$)/;
    const indexIn = (text: string): number => {
      if (token !== "undefined") return text.indexOf(token);
      const m = undefinedRe.exec(text);
      return m === null ? -1 : m.index + m[1].length;
    };
    const around = (text: string, at: number): string => {
      const start = Math.max(0, at + Math.floor(token.length / 2) - 60);
      return text.slice(start, start + 120);
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const own = (node.textContent ?? "").replace(/\s+/g, " ");
      const at = indexIn(own);
      if (at < 0) continue;
      const ids: string[] = [];
      for (let el = node.parentElement; el !== null && ids.length < 3; el = el.parentElement) {
        const id = el.getAttribute("data-testid");
        if (id !== null) ids.push(id);
      }
      return {
        a: ids.length > 0 ? ids.join(" < ") : "no data-testid",
        b: node.parentElement?.tagName.toLowerCase() ?? "no element",
        c: around(own, at),
      };
    }
    const text = document.body.innerText ?? "";
    return {
      a: "spans elements",
      b: "spans elements",
      c: around(text, Math.max(0, indexIn(text))),
    };
  }, found);
  throw new Error(
    `[render-leak] ${where} rendered “${found}” at ${place.a} (${place.b}): “${place.c}”\n${body.slice(0, 2000)}`.trimEnd(),
  );
}

export async function gotoReady(page: Page, path: string) {
  await page.goto(path);
  await assertSsrHealthy(page);
  await waitForHydration(page);
  await assertNoStringifiedLeak(page, `gotoReady(${path})`);
}

/**
 * INC-1411, INC-1384 — /dev/style, read once its late part is there. The page's FIRST section is
 * the theme grid (`style-sage-grid`, thousands of pixels of cards), which mounts when the theme
 * data's on-demand download ends (SageGrid, src/routes/dev.style.tsx) — after the page drew and
 * hydrated. Everything below it then moves: a click lands where a control was a moment before (the
 * row menu never opens), a scroll the test read is clamped to a new height (the page "scrolled").
 * Returns when the grid is drawn and its box, the document's height and the scroll read the same
 * twice (`stillPage`). Every test that acts on a control of this page opens it here.
 */
export async function gotoStyle(page: Page) {
  await gotoReady(page, "/dev/style");
  const grid = page.getByTestId("style-sage-grid");
  await expect(grid, "/dev/style: the theme grid never drew").toBeVisible({ timeout: 20_000 });
  await stillPage(grid, { what: "/dev/style" });
}

/**
 * INC-809: the wizard saves a change only after a two-second debounce
 * (use-draft.ts DEBOUNCE_MS). A test waits for the saved state before it
 * reads database truth or navigates after a wizard change. change() sets
 * "unsaved" synchronously, so this wait cannot pass on a stale "saved".
 */
export async function awaitDraftSaved(page: Page, timeout = 20_000) {
  await expect(page.getByTestId("post-save-state")).toHaveAttribute("data-state", "saved", {
    timeout,
  });
}

/**
 * The shell moved the signed-in controls (identity, profile, settings, sign
 * out) into the header account menu. Opening it is now a prerequisite for
 * asserting any of them.
 */
export async function openAccountMenu(page: Page, label: string = en["shell.accountMenu"]) {
  await waitForHydration(page);
  const trigger = page.getByRole("button", { name: label });
  await trigger.waitFor({ state: "visible", timeout: 15000 });
  await trigger.click();
  return trigger;
}

/** Signed-in identity + the sign-out affordance, both inside the account menu. */
export async function expectSignedIn(page: Page, displayName: string) {
  const trigger = await openAccountMenu(page);
  // INC-084g — anchor on the testid, not the accessible name: the menu item
  // carries an icon and renders in the ACTIVE catalog, so an English-literal
  // role lookup goes blind in an Amharic shell (and was the shard-2 red).
  await expect(page.getByTestId("account-menu-sign-out")).toBeVisible({
    timeout: 15000,
  });
  // The identity now renders in TWO places (the trigger span and the menu
  // label), so scope the assertion to the opened menu's label — one element,
  // same intent: the signed-in user's identity is shown (INC-032).
  await expect(page.getByTestId("account-menu-identity")).toContainText(displayName);
  // Leave the page as we found it so later interactions are not blocked.
  await page.keyboard.press("Escape");
  await expect(trigger).toBeVisible();
}

/** Sign out through the account menu. `labels` allows the Amharic pass. */
export async function signOutViaMenu(page: Page, labels: { accountMenu?: string } = {}) {
  await openAccountMenu(page, labels.accountMenu ?? en["shell.accountMenu"]);
  await page.getByTestId("account-menu-sign-out").click();
}

/** Viewport branch: below md the rail lives in the Sheet drawer. */
export function isMobile(page: Page) {
  return (page.viewportSize()?.width ?? 1280) < 768;
}

/** Below 768 the menu is the ☰ overlay (`rail-menu`). */
export function menuIsOverlay(page: Page) {
  return (page.viewportSize()?.width ?? 1280) < 768;
}

/** C2b.5 — the element that says "signed in" at THIS viewport. */
export function signedInMarker(page: Page) {
  return isMobile(page) ? page.getByTestId("bottom-bar-account") : page.getByTestId("account-menu");
}

/** C2b.5 — the sign-in affordance at THIS viewport. */
export function signInMarker(page: Page) {
  return isMobile(page)
    ? page.getByTestId("bottom-bar-sign-in")
    : page.locator('header a[href="/auth"], header a[href^="/auth?"]');
}

type PanelKey = "marketplace" | "my-listings" | "account" | "admin";
const BAR_ITEM: Record<PanelKey, string> = {
  marketplace: "bottom-bar-home",
  "my-listings": "bottom-bar-my-listings",
  account: "bottom-bar-account",
  admin: "bottom-bar-admin",
};
const PANEL_LABEL: Record<PanelKey, keyof typeof en> = {
  marketplace: "panel.marketplace",
  "my-listings": "panel.myListings",
  account: "panel.account",
  admin: "panel.admin",
};

/** C2b.5 — switch panel at THIS viewport: tabs from md, the bar below. */
export async function openPanel(page: Page, id: PanelKey) {
  await waitForHydration(page);
  if (!isMobile(page)) {
    await page.getByTestId(`panel-tab-${id}`).click();
    return;
  }
  await page.getByTestId(BAR_ITEM[id]).click();
}

/**
 * C2b.5 (turn-5 addition) — the panel is OFFERED at THIS viewport, without
 * opening it: from md its tab is visible; below md the bottom bar lists it.
 */
export async function expectPanelOffered(page: Page, id: PanelKey) {
  if (!isMobile(page)) {
    await expect(page.getByTestId(`panel-tab-${id}`)).toBeVisible({ timeout: 15000 });
    return;
  }
  await expect(page.getByTestId(BAR_ITEM[id])).toBeVisible({ timeout: 15000 });
}

/** C2b.5 — the active panel at THIS viewport. */
export async function expectActivePanel(page: Page, id: PanelKey) {
  if (!isMobile(page)) {
    await expect(page.getByTestId(`panel-tab-${id}`)).toHaveAttribute("aria-selected", "true");
    return;
  }
  await expect(page.getByTestId(BAR_ITEM[id])).toHaveAttribute("aria-current", "page");
}

/**
 * U0j-2 — opens the rail's sign-out affordance for THIS viewport and returns
 * the scope it lives in. Strict-mode safe: never a page-wide locator.
 *
 * FLAKE CLASS (2026-08-17): under parallel runners the drawer occasionally did
 * not open on the first click (two isolated mobile reds against 245 passes).
 * The contract is now hydration-gated and owns ONE bounded retry — assertions
 * are never given looser timeouts as a substitute.
 */
export async function openRailScope(page: Page) {
  await waitForHydration(page);
  if (menuIsOverlay(page)) {
    // U0j-3 — LOCALE-AGNOSTIC. The hamburger carries no testid (census:
    // app-header.tsx labels it with t("shell.openMenu") only, and that file is
    // outside this task's scope), so match its aria-label against BOTH
    // catalogs — an Amharic shell must reach the same control.
    const hamburger = page.getByRole("button", { name: openMenuPattern() });
    await expect(hamburger, "hamburger never became interactive").toBeEnabled({ timeout: 15000 });

    const drawer = page.getByTestId("rail-menu");
    await hamburger.click();

    try {
      await expect(drawer).toBeVisible({ timeout: 3000 });
    } catch {
      // INC-082 addendum: slowness is NOT failure. If the dialog is MOUNTED it
      // is opening/animating — keep waiting, never re-click (that would toggle
      // it shut). Only a genuinely absent dialog means the click did not take.
      if ((await drawer.count()) > 0) {
        await expect(drawer, "drawer mounted but never became visible after 13s").toBeVisible({
          timeout: 10000,
        });
      } else {
        console.log("[e2e] drawer open retried");
        await hamburger.click();
        await expect(drawer, "drawer did not open after one retry").toBeVisible({ timeout: 10000 });
      }
    }

    // Settled, not merely present: the menu's item region holds a real control.
    // eslint-disable-next-line no-restricted-syntax -- C2f.3: the menu has one responsive instance and this selects its first real control
    await expect(drawer.getByTestId("rail-scroll").locator("a, button").first()).toBeVisible({
      timeout: 10000,
    });
    return drawer;
  }
  const rail = page.getByTestId("app-rail");
  await expect(rail).toBeVisible();
  return rail;
}

/** Which locator `adminMenuRow` hands its reader: the section's own row, or its group's row. */
export type AdminMenuRowKind = "row" | "group";

/**
 * INC-1503, THE ONE READER of an admin section's menu row (`rail-item-ad-<id>`, and its group's
 * `admin-group-<groupId>`), where the menu draws it: below 768 px in the drawer, whose groups hold
 * their rows in place; from 768 px a grouped section's row is in its group's side panel, which the
 * group's row opens by hover (D240), never in the rail. Derived from `ADMIN_SECTIONS` and
 * `sectionGroupId`, so a section that moves group moves the reading. Offered or not, the reading
 * is made where the row would be, once the menu has drawn its admin rows: `read` is handed the
 * group's row (kind "group", grouped sections from 768 px, when the menu draws the group) and the
 * section's row (kind "row"); a reader that asserts "not offered" asserts `toHaveCount(0)` on the
 * row. The panel is left shut and the drawer closed afterwards, unless `leave` is false (a click
 * that navigates leaves them itself). CF-MENUROW-1 refuses any other spec reading these testids.
 */
export async function adminMenuRow(
  page: Page,
  sectionId: string,
  read: (row: Locator, kind: AdminMenuRowKind) => Promise<void>,
  options: { leave?: boolean } = {},
): Promise<void> {
  const leave = options.leave ?? true;
  const section = ADMIN_SECTIONS.find((entry) => entry.id === sectionId);
  if (!section) throw new Error(`[e2e:menu] ADMIN_SECTIONS holds no section ${sectionId}`);
  const groupId = sectionGroupId(section);
  const rowTestId = `rail-item-ad-${sectionId}`;
  const scope = await openRailScope(page);
  await expect
    .poll(
      () => scope.locator('[data-testid^="rail-item-ad-"], [data-testid^="admin-group-"]').count(),
      { timeout: 15000 },
    )
    .toBeGreaterThan(0);
  if (menuIsOverlay(page) || !groupId) {
    await read(scope.getByTestId(rowTestId), "row");
    if (leave && menuIsOverlay(page)) await page.keyboard.press("Escape");
    return;
  }
  // From 768 px a grouped section's row is in its group's side panel, never in the rail.
  await expect(scope.getByTestId(rowTestId)).toHaveCount(0);
  const group = scope.getByTestId(`admin-group-${groupId}`);
  if ((await group.count()) === 0) {
    // None of the group's sections is offered, so the row is drawn nowhere.
    await read(page.getByTestId(rowTestId), "row");
    return;
  }
  await read(group, "group");
  await group.hover();
  const panel = page.getByTestId("submenu-panel");
  await expect(panel).toBeVisible();
  await read(panel.getByTestId(rowTestId), "row");
  if (leave) {
    await page.mouse.move(900, 700);
    await expect(page.getByTestId("submenu-panel")).toHaveCount(0);
  }
}

/**
 * THE ONE sign-out path for the suite (U0k). ONE CLICK: the affordance itself
 * performs the hard reset — there is no confirmation dialog any more. Resolves
 * only on the achieved state: URL "/", no account menu, sign-in link visible.
 *
 * INC-121 (b/c) LAW — A SHELL HELPER IS LOCALE-AGNOSTIC. The suite now runs
 * flows in an Amharic shell (the device ★), where every English accessible
 * name goes blind. The header's sign-in affordance carries no testid, so the
 * locale-free anchor is its destination (`a[href="/auth"]`, or the same page with its query:
 * the link carries the page the visitor was on, D11, Lovable 10a, PR #104 — so the address is
 * matched with or without `?`); the `labels` option stays for callers that want to assert a
 * specific rendered label.
 */
export async function signOutViaUi(page: Page, labels: { signIn?: string } = {}) {
  if (isMobile(page)) {
    await waitForHydration(page);
    await page.getByTestId("account-menu").click();
    await page.getByTestId("account-menu-sign-out").click();
  } else {
    // From 768 the rail's Sign out is named when open.
    await page.getByTestId("app-rail").getByTestId("rail-sign-out").click();
  }

  await page.waitForURL(/\/$/, { timeout: 15000 });
  await expect(page.getByTestId("account-menu")).toHaveCount(0);
  const signInLink = labels.signIn
    ? page.getByRole("link", { name: labels.signIn })
    : signInMarker(page);
  await expect(signInLink, "sign-in affordance never returned after sign-out").toBeVisible({
    timeout: 15000,
  });
}

/** INC-121 (c) — the /auth fields, anchored on ids, not on localised labels. */
export function authFields(page: Page) {
  return {
    email: page.locator("#auth-email"),
    password: page.locator("#auth-password"),
    // The form's only submit control; the "create an account" toggle, the
    // resend button and the OAuth slots are all type="button".
    submit: page.locator('main form button[type="submit"]'),
  };
}

/**
 * Drives the real sign-in form and resolves only when the session is
 * established and persisted — callers may navigate immediately.
 *
 * INC-068: the helper used to return on the CLICK, so callers raced the token
 * exchange. It now terminates on the achieved state: the post-sign-in route
 * ("/" — src/routes/auth.tsx navigates there on password success), the header's
 * authenticated-only account menu, and the persisted `sb-<ref>-auth-token`
 * localStorage entry written by @supabase/supabase-js.
 */
export async function signIn(
  page: Page,
  email: string,
  password: string,
  opts: { uiLogin?: boolean } = {},
) {
  // IE-1r PART D — DEC-041 AMENDMENT: THE REAL DOOR, ALWAYS.
  // `signIn` (and therefore `switchUser` and `mintPrivateSuperAdmin`) drives
  // the product's own form unconditionally: injection belongs to the POOL path
  // alone (`signInJobSuperAdmin`), which is where DEC-041 put it. The
  // `E2E_UI_LOGIN` knob is now INERT here and stays in ci.yml /
  // nightly-e2e.yml only until a harness DEC deletes it. `opts.uiLogin` is
  // kept in the signature so INC-120 callers read unchanged.
  void opts;

  await page.goto("/auth");
  await waitForHydration(page);

  const { email: emailInput, password: passwordInput, submit } = authFields(page);

  // INC-121 (c): the door must be OPEN before we type — a form still resolving
  // the signed-out branch is a wait, never a sleep (DEC-027).
  try {
    await expect(emailInput, "sign-in form did not render on /auth").toBeEditable({
      timeout: 15000,
    });
  } catch (error) {
    // [auth-dump] (the house's way, INC-623's [country-dump]): what the page held
    // when the form did not render. Key names only, never values.
    let dump: string;
    try {
      const local = await supabaseNamesIn(page);
      const facts = await page.evaluate(() => {
        const session: string[] = [];
        for (let i = 0; i < window.sessionStorage.length; i++) {
          const key = window.sessionStorage.key(i);
          if (key !== null) session.push(key);
        }
        const deactivated = document.querySelector('[data-testid="auth-deactivated"]');
        return {
          accountMenu: document.querySelectorAll('[data-testid="account-menu"]').length,
          authEmail: document.querySelectorAll("#auth-email").length,
          title: document.title,
          h1: document.querySelector("h1")?.textContent ?? null,
          sessionKeys: session,
          deactivated: deactivated ? deactivated.textContent : null,
        };
      });
      dump = JSON.stringify({ url: page.url(), ...facts, localSb: local });
    } catch (dumpError) {
      dump = `url=${page.url()} dump failed: ${String(dumpError)}`;
    }
    if (error instanceof Error) {
      error.message = `${error.message}\n[auth-dump] ${dump}`;
      throw error;
    }
    throw new Error(`${errorText(error)}\n[auth-dump] ${dump}`);
  }

  // INC-1413: the trail of every write to the e-mail field starts before it is filled.
  await watchValue(emailInput);
  await fillUntilStable(emailInput, email, "email");
  await fillUntilStable(passwordInput, password, "password");

  await expectValueHeld(emailInput, email, "email");
  await expect(passwordInput).toHaveValue(password);

  await submit.click();

  // 1. The route the auth screen navigates to on password success.
  await page.waitForURL(/\/$/, { timeout: 15000 });
  // 2. Authoritative signed-in signal: the account menu trigger renders ONLY on
  //    the authenticated branch of app-header (stable testid, no hover/open
  //    prerequisite), unlike the signed-out "Sign in" link whose absence is
  //    also true mid-render.
  await expect(signedInMarker(page)).toBeVisible({ timeout: 15000 });
  // 3. Belt: the session is persisted, so a full navigation rehydrates it.
  await waitForStoredSession(page);
}

/**
 * Submits credentials and returns; makes NO claim about the outcome — for
 * expected-failure and outcome-agnostic paths. For flows that must END signed
 * in, use signIn.
 */
export async function attemptSignIn(page: Page, email: string, password: string) {
  await page.goto("/auth");
  await waitForHydration(page);

  const { email: emailInput, password: passwordInput, submit } = authFields(page);

  // U0j-2 precondition: a missing sign-in form must fail HERE, not later as a
  // confusing fill timeout.
  await expect(emailInput, "sign-in form did not render on /auth").toBeEditable({ timeout: 15000 });

  await fillUntilStable(emailInput, email, "email");
  await fillUntilStable(passwordInput, password, "password");

  await expect(emailInput).toHaveValue(email);
  await expect(passwordInput).toHaveValue(password);

  await submit.click();
}

/**
 * Signed out = no account menu anywhere. (Pre-shell this asserted the absence
 * of a header sign-out button; the account menu is that button's successor and
 * only renders on the authenticated branch, so the guarantee is identical.)
 */
export async function expectSignedOut(page: Page) {
  await expect(signedInMarker(page)).toHaveCount(0);
  await expect(signInMarker(page)).toBeVisible({ timeout: 15000 });
}

/**
 * DEC-029 — SESSION INJECTION PATH. `signInAs*` persona helpers all funnel
 * here, so the fast path lives here and their signatures never change: a
 * node-side password grant is injected as the persisted `sb-<ref>-auth-token`
 * BEFORE the first navigation, then the SAME signed-in assertion the UI path
 * ends on is made. Auth specs (e2e/auth-*.spec.ts) and `E2E_UI_LOGIN=1` never
 * reach it — see e2e/helpers/session.ts for the law and the revert knob.
 */
export async function signInViaSession(page: Page, email: string, password: string) {
  const session = await passwordGrant(email, password);
  await injectSession(page, session);
  await gotoReady(page, "/");
  // INC-120b: identity BEFORE anything else — a persona mix-up must name both
  // ids here, not surface later as an inexplicable permission assertion.
  await assertInjectedIdentity(page, session);
  await expect(signedInMarker(page)).toBeVisible({ timeout: 15000 });
  await waitForStoredSession(page);
}

/**
 * INC-074 — /auth is NOT a sign-in form for an authenticated session (U0j
 * guard redirects it away), so a second `signIn` while still signed in hangs
 * on the email field until the test times out. CLASS RULE: multi-user E2E
 * never navigates to /auth while signed in — it signs out first, or uses a
 * fresh browser context.
 *
 * IE-1r PART D (DEC-041 amendment) — `switchUser` no longer branches on
 * session injection: it signs out through the UI and signs back in through the
 * real form, every time. Injection lives on the POOL path alone.
 */
export async function switchUser(
  page: Page,
  email: string,
  password: string,
  opts: { uiLogin?: boolean } = {},
) {
  await gotoReady(page, "/");

  // Auth state must be SETTLED before branching — after a navigation/redirect
  // the header renders its auth branch asynchronously; an instantaneous count
  // is a race (INC-074 addendum).
  await page.waitForFunction(
    ([enSignIn, amSignIn]) => {
      const accountMenu = document.querySelector('[data-testid="account-menu"]');
      if (accountMenu && accountMenu.isConnected) return true;
      for (const link of document.querySelectorAll("a")) {
        const text = link.textContent?.trim() ?? "";
        if (text === enSignIn || text === amSignIn) return true;
      }
      return false;
    },
    [en["auth.signIn"], am["auth.signIn"]],
    { timeout: 15000 },
  );

  const signedIn = await page.getByTestId("account-menu").count();
  if (signedIn > 0) {
    await signOutViaUi(page);
  }
  await signIn(page, email, password, opts);
}

/**
 * U1g — STEP-UP FIXTURE.
 *
 * Every sensitive admin mutation now demands an AAL2 session (U1f), so the
 * legacy specs must enroll a factor and step up before they mutate anything.
 * Enrolls TOTP through Settings (the same steps MF-1 drives) and returns the
 * secret so the caller can answer later gate prompts.
 */
export async function enrollAndStepUp(page: Page): Promise<string> {
  await gotoReady(page, "/settings");
  await page.getByTestId("mfa-enroll").click();
  await expect(page.getByTestId("mfa-qr")).toBeVisible({ timeout: 15000 });
  const secret = await page.getByTestId("mfa-secret").inputValue();
  expect(secret.length, "TOTP secret was not shown").toBeGreaterThan(10);
  await page.getByTestId("mfa-code").fill(totp(secret));
  await page.getByTestId("mfa-verify").click();
  try {
    await expect(page.getByTestId("mfa-status")).toHaveText(en["mfa.statusOn"], { timeout: 20000 });
  } catch (error) {
    const refusal = page.getByTestId("mfa-error");
    const message = (await refusal.isVisible()) ? await refusal.innerText() : "no error shown";
    throw new Error(`${errorText(error)}\nmfa-error: ${message}`, {
      cause: error,
    });
  }
  return secret;
}

/**
 * L4 (DEC-038) — THE JOB-SCOPED IDENTITY POOL.
 *
 * Before L4 every non-enrolment admin test minted a super admin AND drove the
 * whole Settings enrolment flow (~170 TOTP enrolments per run: the auth load
 * and a large share of the wall time). The job's ONE super admin is minted and
 * enrolled once in global setup; this helper only signs it in.
 *
 * L4b — DECLARED IDENTITY LAW. A test that MUTATES its own auth state (enrols
 * or unenrols a factor, deletes factors through the admin API, or starts/ends
 * an impersonation session) must declare itself with the Playwright tag
 * `@private-identity`: it may not borrow the pool, because its mutation would
 * poison every sibling test that shares that identity. `signInJobSuperAdmin`
 * reads `test.info().tags`; a tagged test gets a PRIVATE mint (the pre-L4 path,
 * kept as `mintPrivateSuperAdmin`: fresh user, super_admin grant, enrol-in-
 * session), an untagged test gets the pool. `scripts/check-identity-tags.sh`
 * enforces the law statically, so the tag can never silently go missing.
 *
 * L5 / DEC-041 — SESSION REUSE. Setup signs the pool in and verifies its factor
 * IN NODE, so the AAL2 session is already on disk: this helper injects it before
 * the first navigation and reads AAL2 back from the client. No UI sign-in and no
 * per-test code. `stepUpIfPrompted(page, secret)` still answers any freshness
 * re-prompt once the 10-minute token window lapses.
 *
 * L5b — DEC-041 LIVE IN CI: the pool path injects UNCONDITIONALLY. The
 * `E2E_UI_LOGIN=1` revert knob and the in-browser elevation remain only on the
 * `mintPrivateSuperAdmin` path (`@private-identity` tests drive the real door).
 */
export type JobSuperAdmin = {
  user: { id: string; email: string; password: string; displayName: string };
  secret: string;
};

/**
 * L5c — the identity for THIS worker slot. `test.info().parallelIndex` is
 * Playwright's stable 0-based worker slot, so two concurrent tests can never
 * select the same identity (INC-168). A pool smaller than the live worker count
 * wraps by modulo rather than crashing, and says so.
 */
export function pooledSuperAdmin(): E2ESuperAdmin {
  const state = JSON.parse(readFileSync(STATE_FILE, "utf8")) as E2EUser;
  const pool = state.superAdmins ?? [];
  if (pool.length === 0) {
    throw new Error("[e2e:pool] the state file carries no pooled super admin — setup did not run.");
  }
  let index = 0;
  try {
    index = test.info().parallelIndex;
  } catch {
    index = 0;
  }
  const slot = index % pool.length;
  if (slot !== index) {
    console.log(
      `[e2e:pool] parallelIndex ${index} exceeds pool size ${pool.length}; using ${slot}`,
    );
  }
  return pool[slot]!;
}

/**
 * L4b PART B — AAL2 PARITY, in the browser, through the app's own client.
 * L5: RETIRED on the injection path (the node session is already AAL2); this
 * remains only for the `E2E_UI_LOGIN=1` revert knob, which drives the real door.
 * `challengeAndVerify` is exactly what the step-up gate calls, so the session
 * the test inherits is byte-for-byte the state the old enrol-in-session helper
 * left behind (direct-RPC tests such as RP-4 and TR-6 depend on it).
 */
async function elevateInBrowser(page: Page, pool: E2ESuperAdmin): Promise<void> {
  if ((await readAal(page)) === "aal2") return;

  // L4c PART A — ELEVATION RACE: the pooled sign-in resolves before the
  // in-browser client has necessarily materialised its session, so a
  // challengeAndVerify fired immediately races it and flakes with
  // "Auth session missing!". Poll getSession() (≤10s, 250ms) until the
  // session is there; a failure names the poll's last state.
  let lastSessionState = "unread";
  const sessionDeadline = Date.now() + 10_000;
  let hasSession = false;
  while (Date.now() < sessionDeadline) {
    lastSessionState = await inBrowserClient(page, async (client) => {
      const { data, error } = await client.auth.getSession();
      if (error) return `error: ${error.message}`;
      return data.session ? `session:${data.session.user.id}` : "null";
    });
    if (lastSessionState.startsWith("session:")) {
      hasSession = true;
      break;
    }
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: deliberate wall-clock poll interval (session materialisation), grandfathered
    await page.waitForTimeout(250);
  }
  if (!hasSession) {
    throw new Error(
      `[e2e:pool] in-browser session never appeared before elevation ` +
        `(10s poll @250ms, last state: ${lastSessionState})`,
    );
  }

  let lastError: string | null = null;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    lastError = await inBrowserClient(
      page,
      async (client, [factorId, code]) => {
        const { error } = await client.auth.mfa.challengeAndVerify({
          factorId: factorId!,
          code: code!,
        });
        return error?.message ?? null;
      },
      [pool.factorId, totp(pool.secret)] as const,
    );
    if (lastError === null) break;
    // A code already spent inside this 30s window is refused; the next
    // window's code is a legitimate retry, never a weakened assertion.
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: deliberate wall-clock wait (TOTP window semantics), grandfathered
    await page.waitForTimeout(8000);
  }
  if (lastError !== null) {
    throw new Error(
      `[e2e:pool] in-browser TOTP elevation failed: ${lastError} ` +
        `(session poll last state: ${lastSessionState})`,
    );
  }
  // READ-BACK: the achieved level, from the client, never inferred.
  await expectAal2(page);
  console.log(`[e2e:pool] AAL2 read-back for ${pool.id}: currentLevel = aal2`);
}

/**
 * L4b PART B — a pooled identity may hold at most one ACTIVE impersonation
 * session (begin_impersonation refuses a second), so a test that crashed
 * mid-session would poison every later borrower. On acquire we end whatever is
 * still open, through the same `end_impersonation(p_session)` RPC the banner
 * calls, and say so.
 */
async function endActiveImpersonation(page: Page): Promise<void> {
  const ended = await inBrowserClient(page, async (client) => {
    const active = await client.rpc("get_active_impersonation");
    if (active.error) return `error:get_active_impersonation: ${active.error.message}`;
    const rows = (active.data ?? []) as { id?: string }[];
    const id = Array.isArray(rows) ? rows[0]?.id : undefined;
    if (!id) return null;
    const { error } = await client.rpc("end_impersonation", { p_session: id });
    return error ? `error:${error.message}` : id;
  });
  if (ended && ended.startsWith("error:")) {
    throw new Error(`[e2e:pool] ending a stale impersonation session failed: ${ended.slice(6)}`);
  }
  if (ended) console.log(`[e2e:pool] ended a stale impersonation session (${ended}) on acquire.`);
}

/**
 * L4b PART C — the PRIVATE mint: the pre-L4 path, kept for tests tagged
 * `@private-identity` (they mutate their own auth state and must own it).
 */
export async function mintPrivateSuperAdmin(page: Page): Promise<JobSuperAdmin> {
  const { createUser, adminClient } = await import("./users");
  const user = await createUser({ confirmed: true });
  const supabase = adminClient();
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", "super_admin")
    .single();
  if (roleError || !role) {
    throw new Error(`[e2e:pool] role super_admin not found: ${roleError?.message ?? "no row"}`);
  }
  const { error } = await supabase
    .from("user_roles")
    .insert({ user_id: user.id, role_id: role.id, scope_type: "global" });
  if (error) throw new Error(`[e2e:pool] granting super_admin failed: ${error.message}`);

  await switchUser(page, user.email, user.password);
  await waitForHydration(page);
  const secret = await enrollAndStepUp(page);
  return { user, secret };
}

/** True when the running test declared itself under the identity law. */
function declaresPrivateIdentity(): boolean {
  try {
    return test.info().tags.includes("@private-identity");
  } catch {
    // Outside a running test (a setup/helper probe): the pool is the default.
    return false;
  }
}

/**
 * L5c (DEC-041 amended) — SESSION PER TEST, MINTED IN NODE.
 *
 * L5 stored ONE AAL2 session in the state file and every test injected it. Two
 * failure classes followed: concurrent borrowers of the same session revoked
 * each other's tokens on refresh (INC-168), and the stored session's challenge
 * aged out, so the app answered a step-up with "verification expired"
 * (INC-169). Now each test builds its OWN session for its OWN slot identity:
 * password grant → challenge → verify with that identity's secret → assert
 * `aal2` on the returned access token. Nothing is persisted, nothing is reused,
 * and the DB challenge row is refreshed by every test's verify, so direct-RPC
 * step-up tests (RP-4, TR-6) are fresh by construction.
 */
/** authFetch's refusal of a challenge at 500 (e2e/global-setup.ts names the status only in its text). */
const CHALLENGE_500 = /^\[e2e:setup\] POST \/factors\/[^/\s]+\/challenge failed \(500\): /;

export type Aal2Identity = {
  email: string;
  password: string;
  factorId: string;
  /** The factor's base32 secret. */
  secret: string;
  /** Names the identity in the run log and the failures ("slot 0", "staff <id>"). */
  label: string;
};

/**
 * Cursor bundle 6 (K1) — THE ONE NODE MINT OF AN AAL2 SESSION for an account that holds a
 * verified factor: the pool's `freshAal2Session` and the staff helper (e2e/helpers/staff-factor.ts) both
 * call it. The identity is named by `label`.
 */
export async function aal2Session(pool: Aal2Identity): Promise<PersistedSession> {
  const grant = await authFetch("/token?grant_type=password", {
    method: "POST",
    body: { email: pool.email, password: pool.password },
  });
  const accessToken = grant["access_token"];
  if (typeof accessToken !== "string") {
    throw new Error(`[e2e:pool] password grant for ${pool.label} returned no access token.`);
  }

  let verified: Record<string, unknown> | null = null;
  let lastError = "";
  // DEC-488: the first challenge and verify go at once. The auth server CI pins (supabase/auth
  // v2.197.0, `verifyTOTPFactor`) keeps no record of a used code step; only a challenge is single-use.
  let challengeRetried = false;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    // A CHALLENGE PER ATTEMPT: a challenge is single-use and short-lived, so a
    // retry never re-presents the previous one (INC-169).
    let challenge: Record<string, unknown>;
    try {
      challenge = await authFetch(`/factors/${pool.factorId}/challenge`, {
        method: "POST",
        accessToken,
      });
    } catch (error) {
      // DEC-480 (INC-1303): the server's unexplained 500 on a challenge is retried once, with a
      // fresh challenge, printed here and counted by the auth capture; any other refusal, or a
      // second 500, ends the mint.
      if (challengeRetried || attempt === 3 || !CHALLENGE_500.test(errorText(error))) throw error;
      challengeRetried = true;
      console.log(`[e2e:setup] challenge 500 on attempt ${attempt} for ${pool.label}`);
      continue;
    }
    const challengeId = challenge["id"];
    if (typeof challengeId !== "string") {
      throw new Error(`[e2e:pool] TOTP challenge for ${pool.label} returned no id.`);
    }
    try {
      verified = await authFetch(`/factors/${pool.factorId}/verify`, {
        method: "POST",
        accessToken,
        body: { challenge_id: challengeId, code: totp(pool.secret) },
      });
      break;
    } catch (error) {
      // A refused verify is retried with a fresh challenge and the code of that moment, never a
      // weakened assertion; the pinned server does not refuse a code for its step's earlier use.
      lastError = errorText(error);
      console.log(`[e2e:pool] ${pool.label} verify refused on attempt ${attempt}: ${lastError}`);
      if (attempt === 3) break;
      await new Promise((resolve) => setTimeout(resolve, 8000));
    }
  }
  if (!verified) {
    throw new Error(`[e2e:pool] node TOTP verify failed for ${pool.label}: ${lastError}`);
  }

  const token = verified["access_token"];
  const refresh = verified["refresh_token"];
  if (typeof token !== "string" || typeof refresh !== "string") {
    throw new Error(`[e2e:pool] verify for ${pool.label} returned no session tokens.`);
  }
  const level = jwtClaim(token, "aal");
  if (level !== "aal2") {
    throw new Error(`[e2e:pool] ${pool.label} session is not aal2 after verify (aal=${level}).`);
  }
  const expiresIn = typeof verified["expires_in"] === "number" ? verified["expires_in"] : 3600;
  console.log(`[e2e:pool] ${pool.label} minted a fresh aal2 session in node (${pool.email})`);
  return {
    access_token: token,
    refresh_token: refresh,
    token_type: typeof verified["token_type"] === "string" ? verified["token_type"] : "bearer",
    expires_in: expiresIn,
    expires_at:
      typeof verified["expires_at"] === "number"
        ? verified["expires_at"]
        : Math.floor(Date.now() / 1000) + expiresIn,
    user: (verified["user"] as Record<string, unknown> | undefined) ?? {},
  };
}

async function freshAal2Session(pool: E2ESuperAdmin): Promise<PersistedSession> {
  return aal2Session({
    email: pool.email,
    password: pool.password,
    factorId: pool.factorId,
    secret: pool.secret,
    label: `slot ${pool.slot}`,
  });
}

/**
 * INC-173 / INC-173b — THE LANGUAGE BASELINE IS THE FRESH-USER STATE.
 *
 * A pooled identity is borrowed by many tests, and one of them may leave
 * `profiles.preferred_language` pointing at a fence or an AM catalog; the next
 * borrower would then read a different UI. INC-173 reset it to `'en'`, which is
 * NOT what a fresh user carries: a brand-new profile's column is NULL, and the
 * runtime resolves the language from the request instead. A row pinned to `en`
 * therefore hid a class of bug the real first-run path can hit.
 *
 * The baseline is now NULL, written with the SERVICE CLIENT as a fixture write
 * (J5 — fixtures are table operations, not product doors; the product door
 * `user_set_preferred_language` takes NULL, but it would spend the slot's
 * `account_pref` dial). What was cleared is logged so a surprising inheritance
 * is visible in the run log.
 *
 * INC-1071 (F1-1) — THE SLOT'S COUNTERS ARE PART OF THE BASELINE. A leased
 * pool account's `rate_limits` rows are deleted when it is reaped
 * (reapPoolAccount: "a shared identity's counters belong to the previous
 * borrower"); the job super admin is never reaped, so its rows outlived every
 * borrower and one lane's borrowers counted on one key (the `account_pref`
 * dial, spent once per borrower by the first page load's language save). The
 * same reset deletes the slot's rows (key = the user id) before each borrower,
 * logged like the language clear. The dial itself stays 60 per hour.
 */
async function resetLanguageBaseline(pool: E2ESuperAdmin): Promise<void> {
  const meters = await adminClient()
    .from("rate_limits")
    .delete({ count: "exact" })
    .eq("key", pool.id);
  if (meters.error) {
    throw new Error(`[e2e:pool] counter baseline clear failed: ${meters.error.message}`);
  }
  if ((meters.count ?? 0) > 0) {
    console.log(
      `[e2e:pool] slot ${pool.slot} counter baseline cleared ${meters.count} rate_limits row(s) (INC-1071)`,
    );
  }

  const { data, error } = await adminClient()
    .from("profiles")
    .select("preferred_language")
    .eq("user_id", pool.id)
    .maybeSingle();
  if (error) throw new Error(`[e2e:pool] language baseline read failed: ${error.message}`);
  const current = data?.preferred_language ?? null;
  if (current === null) return;

  const cleared = await adminClient()
    .from("profiles")
    .update({ preferred_language: null })
    .eq("user_id", pool.id);
  if (cleared.error) {
    throw new Error(`[e2e:pool] language baseline clear failed: ${cleared.error.message}`);
  }
  console.log(
    `[e2e:pool] slot ${pool.slot} language baseline cleared ${current} \u2192 null (INC-173b)`,
  );
}

export async function signInJobSuperAdmin(page: Page): Promise<JobSuperAdmin> {
  if (declaresPrivateIdentity()) return mintPrivateSuperAdmin(page);

  const pool = pooledSuperAdmin();
  const user = {
    id: pool.id,
    email: pool.email,
    password: pool.password,
    displayName: pool.displayName,
  };

  // DEC-041 (L5b/L5c): the pool path ALWAYS injects — no UI sign-in, no
  // in-browser elevation — and the session it injects is minted for THIS test
  // alone, in node, from THIS worker slot's identity. The E2E_UI_LOGIN knob and
  // elevateInBrowser belong to mintPrivateSuperAdmin (the real door) alone.
  const session = await freshAal2Session(pool);
  await resetLanguageBaseline(pool);
  await injectSession(page, session);
  await gotoReady(page, "/");
  await assertInjectedIdentity(page, session);
  await expect(signedInMarker(page)).toBeVisible({ timeout: 15000 });
  await waitForHydration(page);
  // READ-BACK from the client: the injected session really is AAL2.
  await expectAal2(page);

  await endActiveImpersonation(page);
  return { user, secret: pool.secret };
}

/**
 * Answers the StepUpGate modal IF it opened; a no-op when the session is
 * already AAL2. Never weakens an assertion — it only supplies the code the
 * gate asks for.
 *
 * INC-618 (bundle 14 turn 1) — `typed: true` types the code key by key, as a
 * person does, and reads the field back before submitting: a field that loses
 * its focus after one character (the preview sheet stole it on every
 * keystroke) holds one digit and the test says so. The default stays `fill()`.
 */
export async function stepUpIfPrompted(
  page: Page,
  secret: string,
  options: { typed?: boolean } = {},
) {
  const modal = page.getByTestId("step-up-modal");
  try {
    await modal.waitFor({ state: "visible", timeout: 5000 });
  } catch {
    // HELPER-WAIT LAW exception, declared: exhaustion here is a legitimate
    // OUTCOME (the session is already AAL2 and no gate opened), not a silent
    // failure — the caller's own assertions cover the mutation that follows.
    return;
  }
  const field = page.getByTestId("step-up-code");
  if (options.typed === true) {
    const code = totp(secret);
    await field.pressSequentially(code);
    await expect(field, "the step-up code did not keep every typed digit").toHaveValue(code);
  } else {
    await field.fill(totp(secret));
  }
  await page.getByTestId("step-up-submit").click();
  await expect(modal).toBeHidden({ timeout: 20000 });
  // The client's AAL flips asynchronously after verification — settle on the
  // achieved state, never on the click (U1g-2).
  await expectAal2(page);
}

/**
 * INC-620 (bundle 14 turn 2) — MAKE THE NEXT GUARDED ACTION ASK. Step-up
 * freshness is read from the session token (INC-167; mfa-service.isStepUpFresh):
 * a verified factor, the aal2 claim, and the token's newest totp verification
 * inside the window. `signInJobSuperAdmin` injects a session verified moments ago,
 * so its guarded actions run without the modal. This helper shortens the CLIENT
 * window of the current document through the DEV/E2E instrument
 * `window.__ethioStepUp` (MF-7's precedent; compiled out of production builds,
 * INC-621): the next guarded action finds no fresh step-up and opens the modal.
 * The server's window is not touched, so the code the modal collects is
 * accepted. A navigation drops the instrument: call it after the last
 * navigation before the action. It replaces `clearStepUpFreshness`, which wrote
 * a local stamp nothing has read since INC-167.
 */
export async function staleStepUpOnClient(page: Page): Promise<void> {
  await page.evaluate(() => {
    (window as unknown as { __ethioStepUp?: { windowMs: number } }).__ethioStepUp = {
      windowMs: 1,
    };
  });
}

/**
 * INC-620 — A test that answers the modal with the identity `signInJobSuperAdmin`
 * has just verified in node reads `totpStep()` as that call returns, and waits
 * here for the next step before it types, so the code it types is one the factor
 * has not used. The auth server CI pins (supabase/auth v2.197.0,
 * `verifyTOTPFactor`) keeps no record of a used step and accepts that code again,
 * so the wait guards no refusal measured there (INC-1325 owns keeping or removing
 * it). A clock boundary, polled — never a fixed sleep; the test's timeout grows by
 * the wait (at most one step).
 */
export async function afterTotpStep(spentStep: number): Promise<void> {
  const stepMs = 30_000;
  const left = (spentStep + 1) * stepMs - Date.now();
  if (left <= 0) return;
  const info = test.info();
  if (info.timeout > 0) info.setTimeout(info.timeout + left + 5_000);
  await expect
    .poll(() => totpStep(), {
      message: `the TOTP step after ${spentStep} did not begin`,
      timeout: left + 5_000,
      intervals: [1_000],
    })
    .toBeGreaterThan(spentStep);
}

/**
 * INC-210 — a guarded action races TWO futures: the outcome the test asserts,
 * and the step-up modal. Waiting on the modal first (`stepUpIfPrompted`) burns
 * its own timeout when the session is already AAL2 and the outcome has already
 * landed; waiting on the outcome first hangs forever when the gate opened. This
 * helper waits for EITHER, answers the modal when it is the one that came, and
 * then keeps waiting for the outcome until the timeout.
 *
 * It never weakens an assertion: the caller's outcome is still awaited in full,
 * and a timeout names which of the two it last saw.
 *
 * The outcome may be a locator OR a DB-truth predicate — many guarded consoles
 * assert database state, not a banner, and those sites deserve the same race.
 */
export type GuardedOutcome = Locator | { poll: () => Promise<boolean>; describe: string };

export async function awaitGuardedOutcome(
  page: Page,
  secret: string,
  outcome: GuardedOutcome,
  { timeout = 30000 }: { timeout?: number } = {},
) {
  const modal = page.getByTestId("step-up-modal");
  const isLocator = typeof (outcome as Locator).isVisible === "function";
  const describe = isLocator ? String(outcome) : (outcome as { describe: string }).describe;
  const reached = async () =>
    isLocator
      ? await (outcome as Locator).isVisible().catch(() => false)
      : await (outcome as { poll: () => Promise<boolean> }).poll().catch(() => false);

  let answered = false;

  // The poller IS the wait (no sleep): each tick reads the outcome first, then
  // answers the gate once if that is what showed up instead.
  await expect
    .poll(
      async () => {
        if (await reached()) return "outcome";
        if (!answered && (await modal.isVisible().catch(() => false))) {
          await page.getByTestId("step-up-code").fill(totp(secret));
          await page.getByTestId("step-up-submit").click();
          await expect(modal).toBeHidden({ timeout: 20000 });
          await expectAal2(page);
          answered = true;
          return (await reached()) ? "outcome" : "step-up answered, still waiting";
        }
        return answered ? "step-up answered, still waiting" : "neither yet";
      },
      {
        timeout,
        message: `[e2e:INC-210] the guarded outcome never arrived within ${timeout} ms — waited on ${describe}`,
      },
    )
    .toBe("outcome");
}

/**
 * The session actually reached AAL2 (read from the DEV client, not inferred).
 *
 * U1g-2: getAuthenticatorAssuranceLevel() resolves to { data: { currentLevel,
 * nextLevel } } — the previous read destructured currentLevel off the envelope
 * and always saw undefined.
 */
export async function readAal(page: Page) {
  return inBrowserClient(page, async (client) => {
    const { data, error } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) throw new Error(`readAal: ${error.message}`);
    return data?.currentLevel ?? null;
  });
}

export async function expectAal2(page: Page) {
  let level: string | null = null;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    level = await readAal(page);
    if (level === "aal2") return;
    // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: deliberate wall-clock wait (rate-limit / session-expiry semantics), grandfathered pending a truth poll
    await page.waitForTimeout(500);
  }
  expect(
    level,
    `the session did not reach aal2 after 5s of polling (last read: ${level ?? "null"})`,
  ).toBe("aal2");
}

/**
 * U1g-4 (B) — THE ONE language-switching interaction for the whole suite.
 *
 * Census: <LanguageSwitcher> renders a dropdown trigger (`language-switcher`)
 * whose label lives in `language-switcher-short` (below md) or
 * `language-switcher-full` (md and up); each menu item now carries
 * `language-option-<code>`. Anchoring on that testid removes the accessible-name
 * drift (both catalogs spell the endonym "አማርኛ", and the item also contains a
 * tick icon), which is what broke the footer/Sign-out test.
 */
/**
 * U2a / INC-084(c) — RESPONSIVE-TWIN LAW for role rows.
 *
 * DataTable renders BOTH twins and hides one by breakpoint, so a bare
 * getByTestId matches a hidden element and every assertion on it fails. Mirrors
 * userRow: card twin at mobile, table row at desktop; returns the VISIBLE one.
 */
export function roleRow(page: Page, roleName: string) {
  return page.getByTestId(isMobile(page) ? `role-row-${roleName}-card` : `role-row-${roleName}`);
}

/** Same twin rule for user rows (lifted from admin-users.spec.ts). */
export function userRow(page: Page, userId: string) {
  return page.getByTestId(isMobile(page) ? `user-row-${userId}-card` : `user-row-${userId}`);
}

/**
 * DEC-367 — THE PAGE SAYS WHEN ITS LANGUAGE IS SETTLED. The i18n provider's account rule
 * (D239) writes `data-lang-settled="1"` on `<html>` when it has run to its end for this
 * session start, or when no one is signed in; a new identity's read removes it. A pick made
 * before it could be replaced by that read (INC-1103), so every pick waits here.
 */
export async function waitForLanguageSettled(page: Page, timeout = 15000): Promise<void> {
  await expect(
    page.locator("html"),
    "the page never said its language was settled (DEC-367)",
  ).toHaveAttribute("data-lang-settled", "1", { timeout });
}

/** `code` is a public language as the switcher lists it, not only the compiled catalogs. */
export async function switchLanguage(page: Page, code: string) {
  await waitForHydration(page);
  await waitForLanguageSettled(page);
  /**
   * INC-1004 — a person opens the switcher only when no menu is open: a click
   * on the trigger while the previous menu is still closing is lost, and the
   * option never shows. The pick waits for that state, and leaves it behind.
   */
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.getByTestId("language-switcher").click();
  await page.getByTestId(`language-option-${code}`).click();
  await expect(page.locator("html")).toHaveAttribute("lang", code, { timeout: 15000 });
  await expect(
    page.getByRole("menu"),
    "the language menu stayed open after a pick (INC-1004)",
  ).toHaveCount(0);
  /**
   * INC-173b — `html[lang]` flips from React state, and the durable record the
   * NEXT page load reads (`localStorage["ethio.lang"]`) is written just after.
   * A navigation issued in that gap boots from the OLD record and the page
   * comes back in the previous language. A pick is a DEVICE choice AND an
   * account sync (D237: the pick stars), so device truth — not the profile
   * row — is what navigation must not race.
   */
  await expect
    .poll(async () => page.evaluate(() => window.localStorage.getItem("ethio.lang")), {
      timeout: 10000,
      message: `the device language record never reached ${code} (INC-173b)`,
    })
    .toBe(code);
}

/**
 * INC-112 — SELF-DESCRIBING FAILURE DUMP for the translations strings page.
 *
 * TR-19 timed out with nothing but a footer snapshot: no phase, no route, no
 * clue whether the roster, the strings list or the stats query had ever
 * resolved. Precedent: describeUserDetail (INC-109). Reads the live query
 * cache through the E2E instrument (`__ethioQueryClient`, VITE_E2E-gated),
 * the presence counts of the page's censused testids, and whether a modal
 * (step-up or the approve-all confirm) is sitting over the surface.
 *
 * J-law: available to EVERY TR test on failure, never a per-test inline read.
 */
export async function describeStringsPage(page: Page): Promise<string> {
  let cache = "(query cache unavailable)";
  try {
    cache = await page.evaluate(() => {
      type Q = {
        queryKey: unknown[];
        state: { status: string; error: unknown; dataUpdatedAt: number; data: unknown };
      };
      const client = (
        window as unknown as {
          __ethioQueryClient?: { getQueryCache: () => { getAll: () => Q[] } };
        }
      ).__ethioQueryClient;
      if (!client) return "(no __ethioQueryClient — not an E2E build?)";
      return client
        .getQueryCache()
        .getAll()
        .filter((q) => {
          const key = q.queryKey.map((part) => String(part)).join("/");
          return (
            key.includes("translation") ||
            key.includes("language") ||
            key.includes("strings") ||
            key.includes("stats")
          );
        })
        .map((q) => {
          const error = q.state.error as { message?: string } | null;
          const data = q.state.data as unknown;
          const length = Array.isArray(data)
            ? data.length
            : data == null
              ? "null"
              : typeof data === "object"
                ? `keys:${Object.keys(data as object).length}`
                : "scalar";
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
  for (const id of [
    "strings-coverage",
    "strings-search",
    "strings-unavailable",
    "approve-all-bar",
    "approve-all-start",
    "approve-all-summary",
    "approve-all-error",
  ]) {
    const count = await page
      .getByTestId(id)
      .count()
      .catch(() => -1);
    present.push(`${id}=${count}`);
  }

  const dialogs: string[] = [];
  for (const id of ["step-up-modal", "approve-all-confirm"]) {
    const visible = await page
      .getByTestId(id)
      .isVisible()
      .catch(() => false);
    dialogs.push(`${id}=${visible ? "open" : "closed"}`);
  }
  const roleDialogs = await page
    .getByRole("dialog")
    .count()
    .catch(() => -1);

  return [
    `[INC-112] url: ${page.url()}`,
    `[INC-112] testids: ${present.join(" ")}`,
    `[INC-112] dialogs: ${dialogs.join(" ")} role=dialog count=${roleDialogs}`,
    `[INC-112] queries:\n${cache || "  (no matching queries)"}`,
  ].join("\n");
}

/**
 * U4g-21 (INC-113) — THE SWITCHER'S OWN DUMP.
 *
 * A published language that is missing from the switcher used to fail as a
 * bare "option not visible": nothing said whether the provider's gate list had
 * arrived, what it contained, or which language was active. This reads the
 * provider's mirrored snapshot (`window.__ethioPublicLanguages`) alongside the
 * rendered options, so the next failure names the seam (gate vs render).
 */
export async function describeSwitcher(page: Page): Promise<string> {
  let snapshot = "(provider snapshot unavailable)";
  try {
    snapshot = await page.evaluate(() => {
      const value = (window as unknown as Record<string, unknown>)["__ethioPublicLanguages"];
      return value === undefined ? "(provider never published a snapshot)" : JSON.stringify(value);
    });
  } catch (error) {
    snapshot = `(snapshot read threw: ${errorText(error)})`;
  }

  // INC-121 (b) — A DUMP NEVER DEPENDS ON AN OPEN MENU. The options live in a
  // Radix portal that exists only while the dropdown is open, so "(none)" here
  // used to read like a missing gate row when the menu was simply closed. The
  // dump now states the menu's state, and falls back to the star controls (the
  // same portal) so the two absences can never be confused again.
  let options = "(options unread)";
  try {
    const trigger = page.getByTestId("language-switcher");
    const menuOpen = (await trigger.count()) > 0 && (await trigger.getAttribute("aria-expanded"));
    const codes = await page
      .locator("[data-testid^='language-option-']")
      .evaluateAll((nodes) =>
        nodes.map((n) => (n.getAttribute("data-testid") ?? "").replace("language-option-", "")),
      );
    const checked = await page
      .locator("[data-testid^='language-option-']")
      .evaluateAll((nodes) =>
        nodes
          .filter((n) => n.getAttribute("aria-checked") === "true")
          .map((n) => (n.getAttribute("data-testid") ?? "").replace("language-option-", "")),
      );
    const state = menuOpen === "true" ? "menu open" : "menu closed (options are portalled)";
    options = `${codes.join(",") || "(none)"} · checked: ${checked.join(",") || "(none)"} · ${state}`;
  } catch (error) {
    options = `(options read threw: ${errorText(error)})`;
  }

  const htmlLang = await page
    .locator("html")
    .getAttribute("lang")
    .catch(() => "(unread)");

  return [
    `[INC-113] url: ${page.url()}`,
    `[INC-113] html lang: ${htmlLang ?? "(none)"}`,
    `[INC-113] provider publicLanguages: ${snapshot}`,
    `[INC-113] rendered options: ${options || "(none)"}`,
  ].join("\n");
}

/**
 * U4j-4 (INC-119) — THE DATA SCOPE'S SHAPE DUMP.
 *
 * A bulk bar that says "(0)" while the server counts 129 used to fail as a
 * bare number assertion. This reads the stats query's own state marker
 * (`data-stats-state`), the bar's count provenance and the first three listed
 * rows, so the next failure names the seam (RPC vs mapping vs render).
 */
export async function describeEntityStats(page: Page): Promise<string> {
  const marker = page.getByTestId("data-stats-state");
  const attrs: string[] = [];
  if ((await marker.count().catch(() => 0)) > 0) {
    for (const name of ["state", "lang", "rows", "untranslated", "total", "error"]) {
      const value = await marker.getAttribute(`data-${name}`).catch(() => null);
      attrs.push(`${name}=${value ?? "(absent)"}`);
    }
  } else {
    attrs.push("(no data-stats-state marker rendered)");
  }

  const bar = page.getByTestId("ai-bulk-start");
  const barText =
    (await bar.count().catch(() => 0)) > 0
      ? // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
        `text=${JSON.stringify(await bar.first().innerText())} countState=${
          // eslint-disable-next-line no-restricted-syntax -- DEC-027 census: locator is already scoped to a single viewport twin (or a non-twin surface); grandfathered pending the twin-helper sweep
          (await bar.first().getAttribute("data-count-state")) ?? "(absent)"
        }`
      : "(no ai-bulk-start rendered)";

  const rows: string[] = [];
  const cells = page.locator("[data-testid^='entity-status-']");
  const count = await cells.count().catch(() => 0);
  for (let index = 0; index < Math.min(count, 3); index += 1) {
    const cell = cells.nth(index);
    const id = (await cell.getAttribute("data-testid")) ?? "(no id)";
    // U4j-5 (INC-119b) — the testid is the COMPOSITE entity identity
    // (`<type>-<id>-<field>`), which is what the list now keys on.
    rows.push(`${id.replace("entity-status-", "")}=${(await cell.innerText()).trim()}`);
  }

  return [
    `[INC-119] stats: ${attrs.join(" ")}`,
    `[INC-119] bulk bar: ${barText}`,
    `[INC-119] first rows: ${rows.length > 0 ? rows.join(" ") : "(none rendered)"}`,
  ].join("\n");
}

/**
 * D104 — a `[data-cut]` element keeps its five-grapheme floor: a short name
 * shows whole; a long one leaves room for its first five graphemes and "…".
 */
export async function expectCutFloor(page: Page, cut: Locator): Promise<void> {
  const reading = await cut.locator("[data-cut-text]").evaluate((element) => {
    const text = element.textContent ?? "";
    const graphemes = Array.from(
      new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
      ({ segment }) => segment,
    );
    const context = document.createElement("canvas").getContext("2d");
    if (!context) throw new Error("expectCutFloor: no canvas context");
    const style = getComputedStyle(element);
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    return {
      text,
      count: graphemes.length,
      overflow: element.scrollWidth - element.clientWidth,
      clientWidth: element.clientWidth,
      floorWidth: context.measureText(`${graphemes.slice(0, 5).join("")}\u2026`).width,
    };
  });
  void page;
  if (reading.count <= 5) {
    expect(reading.overflow, `cut name "${reading.text}" is not whole`).toBeLessThanOrEqual(1);
  } else {
    expect(
      reading.clientWidth,
      `cut name "${reading.text}" is below its five-grapheme floor`,
    ).toBeGreaterThanOrEqual(reading.floorWidth - 1);
  }
}
