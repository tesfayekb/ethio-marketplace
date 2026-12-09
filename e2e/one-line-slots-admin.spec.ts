import type { Page } from "@playwright/test";

import { ADMIN_SECTIONS } from "../src/features/admin/sections";

import { expect, test } from "./fixtures";
import { signInStaff } from "./helpers/staff-factor";
import { readAdminSlots, slotFaults } from "./helpers/one-line";
import { parts } from "./helpers/parts";
import { MODES, setMode, type Mode } from "./helpers/sage-look";
import {
  expectNoHorizontalOverflow,
  gotoReady,
  settled,
  switchLanguage,
  waitForHydration,
} from "./helpers/ui";
import { grantRole, leaseUser } from "./helpers/users";

/**
 * INC-957 — admin tables at 360. One line, the ellipsis allowed, the box inside
 * the screen or the table's own scroller. The bottom bar's labels stay fit-whole.
 * Three routes a test, one test a part (INC-1556, `parts()`), so each stays inside the suite's
 * timeout however many sections the registry holds.
 */

const PATHS = ADMIN_SECTIONS.map((section) => section.path);
/** The part's size: three routes, the size OLS-6 to OLS-9 walked before the parts. */
const PART_SIZE = 3;
const total = parts(PATHS, PART_SIZE).length;

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile-360", "the phone width");
  await page.setViewportSize({ width: 360, height: 800 });
});

async function publicLanguages(page: Page): Promise<string[]> {
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.getByTestId("language-switcher").click();
  // The menu's code arrives on demand after the click: until it has drawn, the list is empty and an
  // Escape pressed now is lost, so the menu opens behind the read and stays open (OLS-7, OLS-9 and
  // OLS-10 in the flake ledger). The read waits for the menu's own row, and for it to stop moving.
  await expect(page.getByTestId("language-option-en")).toBeVisible();
  await settled(page);
  const languages = await page
    .locator('[data-testid^="language-option-"]')
    .evaluateAll((els) =>
      els.map((el) => (el.getAttribute("data-testid") ?? "").replace("language-option-", "")),
    );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  expect(languages, "the switcher lists the public languages").toContain("en");
  return languages;
}

async function ensureMode(page: Page, mode: Mode) {
  if ((await page.locator("html").getAttribute("data-mode")) === mode) return;
  await setMode(page, mode);
  await page.reload();
  await waitForHydration(page);
  await expect(page.locator("html")).toHaveAttribute("data-mode", mode);
}

async function walk(page: Page, paths: string[]) {
  const staff = await leaseUser();
  // The admin role's seed does not hold every section (translations, legal,
  // services). A fresh backend then sends those paths back to the landing
  // notice. super_admin is the staff fixture the other admin specs use.
  await grantRole(staff.id, "super_admin");
  await signInStaff(page, staff);
  let languages: string[] = [];
  for (const path of paths) {
    await gotoReady(page, path);
    await expect(page.getByTestId("admin-access-notice")).toHaveCount(0);
    if (languages.length === 0) languages = await publicLanguages(page);
    for (const mode of MODES) {
      await ensureMode(page, mode);
      for (const language of languages) {
        await switchLanguage(page, language);
        const measured = await page.evaluate(readAdminSlots);
        expect(slotFaults(measured), `${path} ${mode} ${language}`).toEqual([]);
        await expectNoHorizontalOverflow(page);
      }
    }
  }
}

// INC-1556 — one test a part: a section added to the registry joins a part, and no test walks
// more than three of them (OLS-10 walked every section added since OLS-9, in one 60-second test).
for (const [index, part] of parts(PATHS, PART_SIZE).entries()) {
  test(`OLS-6 the admin tables stay one line, part ${index + 1} of ${total}`, async ({ page }) => {
    await walk(page, part);
  });
}
