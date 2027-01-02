import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

import { PANELS } from "@/config/panels";
import type { NavItem } from "@/config/panels.types";
import { ADMIN_NAV_ITEMS } from "@/features/admin/rail-items";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

import { isCurrentAmong, isCurrentAt, type MenuAt, type MenuTarget } from "./menu-current";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1661 — MCR-1, ONE CURRENT ROW IN EVERY MENU. On /my-listings/notifications the menu marked
 * My listings and Notifications at once: a row was current on every page beneath its path, and a
 * second row of the same menu owned one of those pages. This census takes every menu the rail
 * draws from a list (the Seller Centre's, the Account's, and Admin's from its sections) and every
 * fixed page route of the tree, and holds that on each page beneath a row's path exactly one row
 * of that menu is current by the rule the rail reads (`isCurrentAmong`), at the page's own address
 * and at each anchor a row of the menu names.
 *
 * It MISSES: the Marketplace's rows (the category tree, whose pages never nest); a page under a
 * parameter (`$`), which is beneath the same rows as its fixed parent. No allowance lines.
 */
type Rule = (row: MenuTarget, rows: readonly MenuTarget[], at: MenuAt) => boolean;

const everyRow = (items: readonly NavItem[]): NavItem[] =>
  items.flatMap((item) => [item, ...everyRow(item.children ?? [])]);

const MENUS: Readonly<Record<string, readonly MenuTarget[]>> = {
  "my-listings": everyRow(PANELS["my-listings"].items),
  account: everyRow(PANELS.account.items),
  admin: everyRow(ADMIN_NAV_ITEMS),
};

/** `my-listings_.notifications.tsx` → `/my-listings/notifications`; a route with a `$` part is left out. */
const ROUTES = walkFiles(["src/routes"], { ext: ["tsx"], skipTests: true })
  .map(
    (file) =>
      "/" +
      file
        .replace(/^src\/routes\//, "")
        .replace(/\.tsx$/, "")
        .replaceAll("_.", "/")
        .replaceAll(".", "/"),
  )
  .filter((route) => !route.includes("$"));

/** Every page beneath a row of a menu where the rule marks another number of rows than one. */
function residue(
  menus: Readonly<Record<string, readonly MenuTarget[]>>,
  routes: readonly string[],
  rule: Rule,
): string[] {
  const found: string[] = [];
  for (const [menu, rows] of Object.entries(menus)) {
    const hashes = ["", ...rows.flatMap((row) => (row.hash === undefined ? [] : [row.hash]))];
    for (const route of routes) {
      const beneath = rows.some((row) => isCurrentAt(row, { pathname: route, hash: "" }));
      if (!beneath) continue;
      for (const hash of hashes) {
        const at = { pathname: route, hash };
        const count = rows.filter((row) => rule(row, rows, at)).length;
        if (count !== 1) found.push(`${menu} ${route}${hash === "" ? "" : `#${hash}`}: ${count}`);
      }
    }
  }
  return found;
}

/** The rule before INC-1661: each row by itself, anchored where a row of the menu shares its path. */
const eachRowAlone: Rule = (row, rows, at) =>
  isCurrentAt(
    row,
    at,
    rows.some((other) => other.path === row.path && other.hash !== undefined),
  );

describe("one current row in every menu (INC-1661)", () => {
  it("MCR-1 on every fixed page beneath a row's path exactly one row of that menu is current", () => {
    expect(ROUTES).toContain("/my-listings/notifications");
    expect(ROUTES).toContain("/my-listings/settings");
    expect(ROUTES).toContain("/account/notifications");
    expect(ROUTES).toContain("/admin/safety/dials");
    for (const rows of Object.values(MENUS)) expect(rows.length).toBeGreaterThan(3);
    expect(residue(MENUS, ROUTES, isCurrentAmong)).toEqual([]);
  });

  it("MCR-2 the census names the fault it was written for and a planted second row: the old rule marks two rows on a page a deeper row owns, and a second row of one path is refused under the new rule", () => {
    const old = residue(MENUS, ROUTES, eachRowAlone);
    expect(old).toContain("my-listings /my-listings/notifications: 2");
    expect(old).toContain("account /account/notifications: 2");
    const planted = {
      "my-listings": [...(MENUS["my-listings"] ?? []), { path: "/my-listings/settings" }],
    };
    expect(residue(planted, ROUTES, isCurrentAmong)).toEqual([
      "my-listings /my-listings/settings: 2",
    ]);
  });
});

/** A `<Link` that says for itself whether it is the current one and leaves the router its own rule. */
const SAYS_CURRENT =
  /<Link\b(?:(?!<\/?[A-Za-z])(?!activeOptions=)[\s\S])*?aria-current=(?:(?!<\/?[A-Za-z])(?!activeOptions=)[\s\S])*?\n\s*>/;

/** The phone's bottom bar: each link is a whole panel, whose own rule already holds every page beneath its address. */
const WHOLE_PANELS = "src/components/shell/bottom-bar.tsx";

it("MCR-3 a link that says for itself whether it is current takes the router's options of this file, so the router never marks a second one (INC-1812)", () => {
  const files = walkFiles(["src"], { ext: ["tsx"], skipTests: true });
  expect(files.length).toBeGreaterThan(300);
  expect(files.filter((file) => SAYS_CURRENT.test(readFileSync(file, "utf8")))).toEqual([
    WHOLE_PANELS,
  ]);
  const link = (props: string) => `<Link\n  to={to}\n  ${props}\n  className="x"\n>`;
  expect(SAYS_CURRENT.test(link('aria-current={on ? "page" : undefined}'))).toBe(true);
  expect(
    SAYS_CURRENT.test(link("activeOptions={MENU_LINK_ACTIVE}\n  aria-current={on ? 1 : 0}")),
  ).toBe(false);
  expect(SAYS_CURRENT.test(link('data-testid="x"'))).toBe(false);
});
