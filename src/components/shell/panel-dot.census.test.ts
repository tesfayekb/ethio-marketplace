import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

import { PANELS } from "@/config/panels";
import type { NavItem, NoticePanel } from "@/config/panels.types";
import { ADMIN_NAV_ITEMS } from "@/features/admin/rail-items";

/**
 * INC-1659 — DOT-1, ONE PANEL-LEVEL DOT, AND A DOT THAT ALWAYS LEADS TO THE NOTICES. The red dot
 * was drawn twice at panel level (the tab and the side panel's head; below 768 px the menu button
 * and the bottom bar), and Admin's notices sat inside a group, so its dot led to no row in sight.
 *
 * The census holds three things:
 *  1 the panel's mark (`PanelDot`) is drawn by the panel switcher's tabs (from 768 px) and the
 *    bottom bar's items (below it) and by no other source file; the one reader of a panel's count
 *    for a mark (`usePanelDots`) is read by those two and by the menu, for its rows;
 *  2 every menu row that leads to a panel's notices carries that panel's count (`unseen`), each
 *    panel has exactly one such row, and no other row carries a count; LX1 part 2 (INC-1693): the
 *    same of the Messages row of each member panel and its unread messages (`unread`);
 *  3 the row's count and the group's dot (`rail-count`, `rail-group-dot`: a row whose Notifications
 *    row is out of sight) are drawn by the menu alone, the count by its one drawer for the rail's
 *    and a side panel's rows (row-mark.tsx `RowBeside`, INC-1655). What the menu draws for a group is its own
 *    test (RNC-7, app-rail-notices.test.tsx).
 *
 * It MISSES: a red dot drawn by hand with no `PanelDot` and no reader of the count, and a mark
 * reached through a re-export under another name. No allowance lines.
 */
const DOT_FILE = "src/components/shell/panel-dot.tsx";
const PANEL_LEVEL: readonly string[] = [
  "src/components/shell/bottom-bar.tsx",
  "src/components/shell/panel-tabs.tsx",
];
const MENU = "src/components/shell/app-rail.tsx";
/** The menu's one drawer of what stands beside a row's name. */
const BESIDE = "src/components/shell/row-mark.tsx";
/** A panel's notices page: the address its Notifications row opens. */
const NOTICE_PAGES: Readonly<Record<NoticePanel, string>> = {
  account: "/account/notifications",
  selling: "/my-listings/notifications",
  admin: "/admin/safety/notices",
};

type Source = Readonly<{ path: string; text: string }>;
type Row = Readonly<Pick<NavItem, "id" | "path" | "unseen" | "unread">>;
/** LX1 part 2 (INC-1693) — a member panel's inbox: the address its Messages row opens. */
const MESSAGE_PAGES: Readonly<Record<Exclude<NoticePanel, "admin">, string>> = {
  account: "/account/messages",
  selling: "/my-listings/messages",
};

const DRAWS_DOT = /<PanelDot\b|\bPanelDot\b\s*[,}]|\/panel-dot"/;
const READS_COUNT = /\busePanelDots\(/;
const MENU_MARKS = /rail-count"|rail-group-dot"/;

/** The files that draw the panel's mark, outside the mark's own file and the two panel-level places. */
function looseDots(files: readonly Source[]): string[] {
  return files
    .filter((file) => DRAWS_DOT.test(file.text))
    .map((file) => file.path)
    .filter((path) => path !== DOT_FILE && !PANEL_LEVEL.includes(path));
}

/** The files that read a panel's count for a mark, outside the two panel-level places and the menu. */
function looseReaders(files: readonly Source[]): string[] {
  return files
    .filter((file) => READS_COUNT.test(file.text))
    .map((file) => file.path)
    .filter(
      (path) =>
        path !== "src/components/shell/use-panel-dots.ts" &&
        path !== MENU &&
        !PANEL_LEVEL.includes(path),
    );
}

/** The files that draw a row's count or a group's dot, outside the menu and its drawer. */
function looseRowMarks(files: readonly Source[]): string[] {
  return files
    .filter((file) => MENU_MARKS.test(file.text))
    .map((file) => file.path)
    .filter((path) => path !== MENU && path !== BESIDE);
}

const flat = (items: readonly NavItem[]): NavItem[] =>
  items.flatMap((item) => [item, ...flat(item.children ?? [])]);

/** What is wrong with a menu's Messages rows: one with no count, a count on another row, a panel with no row or two. */
function messageResidue(rows: readonly Row[]): string[] {
  const pages = Object.entries(MESSAGE_PAGES) as [Exclude<NoticePanel, "admin">, string][];
  return [
    ...rows.flatMap((row) => {
      const page = pages.find(([, path]) => path === row.path);
      if (page === undefined)
        return row.unread === undefined
          ? []
          : [`${row.id} carries an unread count and leads to no messages`];
      return row.unread === page[0]
        ? []
        : [`${row.id} leads to ${page[0]}'s messages with no count`];
    }),
    ...pages
      .filter(([panel]) => rows.filter((row) => row.unread === panel).length !== 1)
      .map(([panel]) => `${panel} has not exactly one Messages row`),
  ];
}

/** What is wrong with a menu's rows: a notices row with no count, a count on another row, a panel with no row or two; and the same of its Messages rows. */
function rowResidue(rows: readonly Row[]): string[] {
  const pages = Object.entries(NOTICE_PAGES) as [NoticePanel, string][];
  return [
    ...rows.flatMap((row) => {
      const page = pages.find(([, path]) => path === row.path);
      if (page === undefined)
        return row.unseen === undefined
          ? []
          : [`${row.id} carries a count and leads to no notices`];
      return row.unseen === page[0]
        ? []
        : [`${row.id} leads to ${page[0]}'s notices with no count`];
    }),
    ...pages
      .filter(([panel]) => rows.filter((row) => row.unseen === panel).length !== 1)
      .map(([panel]) => `${panel} has not exactly one Notifications row`),
    ...messageResidue(rows),
  ];
}

const FILES: readonly Source[] = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map(
  (path) => ({ path, text: readFileSync(path, "utf8") }),
);
const ROWS: readonly Row[] = [
  ...Object.values(PANELS).flatMap((panel) => flat(panel.items)),
  ...flat(ADMIN_NAV_ITEMS),
];

describe("one panel-level dot, and a dot that leads to the notices (INC-1659)", () => {
  it("DOT-1 the panel's mark is drawn by the switcher's tabs and the bottom bar alone; every row that leads to a panel's notices carries its count, one row a panel; the row's count and the group's dot are the menu's alone", () => {
    const drawers = FILES.filter((file) => DRAWS_DOT.test(file.text)).map((file) => file.path);
    expect([...drawers].sort()).toEqual([...PANEL_LEVEL].sort());
    expect(FILES.some((file) => file.path === DOT_FILE)).toBe(true);
    expect(looseDots(FILES)).toEqual([]);
    expect(looseReaders(FILES)).toEqual([]);
    expect(looseRowMarks(FILES)).toEqual([]);
    const menu = FILES.find((file) => file.path === MENU)?.text ?? "";
    const beside = FILES.find((file) => file.path === BESIDE)?.text ?? "";
    expect(beside).toContain('data-testid="rail-count"');
    expect(menu).toContain("Beside={RowBeside}");
    expect(menu).toContain('data-testid="rail-group-dot"');
    expect(rowResidue(ROWS)).toEqual([]);
    // Admin's row is a top row of its menu, the first: the panel's dot leads to a row in sight.
    expect(ADMIN_NAV_ITEMS[0]?.unseen).toBe("admin");
  });

  it("DOT-2 a planted second place is named: the side panel's head or the menu button drawing the mark, another reader of the count, a row's count drawn outside the menu", () => {
    const planted: Source[] = [
      {
        path: "src/components/shell/panel-header.tsx",
        text: 'import { PanelDot } from "@/components/shell/panel-dot";\n<PanelDot dot={dot} />',
      },
      {
        path: "src/components/shell/app-header.tsx",
        text: "const panelDot = usePanelDots()(activePanel);",
      },
      {
        path: "src/features/account/account-overview.tsx",
        text: '<span data-testid="rail-count">',
      },
      { path: "src/components/shell/panel-tabs.tsx", text: "<PanelDot dot={dot} />" },
      { path: "src/components/shell/app-rail.tsx", text: 'usePanelDots(); "rail-group-dot"' },
      { path: "src/components/shell/use-panel-dots.ts", text: "export type PanelDotState = {};" },
    ];
    expect(looseDots(planted)).toEqual(["src/components/shell/panel-header.tsx"]);
    expect(looseReaders(planted)).toEqual(["src/components/shell/app-header.tsx"]);
    expect(looseRowMarks(planted)).toEqual(["src/features/account/account-overview.tsx"]);
  });

  it("DOT-3 a planted menu is named: a notices row with no count, a count on a row that leads elsewhere, a panel with two rows and a panel with none", () => {
    expect(
      rowResidue([
        { id: "ac-notifications", path: "/account/notifications" },
        { id: "ml-notifications", path: "/my-listings/notifications", unseen: "selling" },
        { id: "ml-second", path: "/my-listings/notifications", unseen: "selling" },
        { id: "ad-audit", path: "/admin/audit", unseen: "admin" },
      ]),
    ).toEqual([
      "ac-notifications leads to account's notices with no count",
      "ad-audit carries a count and leads to no notices",
      "account has not exactly one Notifications row",
      "selling has not exactly one Notifications row",
      "account has not exactly one Messages row",
      "selling has not exactly one Messages row",
    ]);
    expect(
      rowResidue([
        { id: "ac-notifications", path: "/account/notifications", unseen: "account" },
        { id: "ml-notifications", path: "/my-listings/notifications", unseen: "selling" },
        { id: "ad-notices", path: "/admin/safety/notices", unseen: "admin" },
        { id: "ac-messages", path: "/account/messages" },
        { id: "ml-messages", path: "/my-listings/messages", unread: "selling" },
        { id: "ml-second", path: "/my-listings/messages", unread: "selling" },
        { id: "ac-saved", path: "/account/saved", unread: "account" },
      ]),
    ).toEqual([
      "ac-messages leads to account's messages with no count",
      "ac-saved carries an unread count and leads to no messages",
      "selling has not exactly one Messages row",
    ]);
  });
});
