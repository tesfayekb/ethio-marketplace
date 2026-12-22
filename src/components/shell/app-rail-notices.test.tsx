import { render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PanelId } from "@/config/panels.types";
import type { UnseenNoticesState } from "@/features/notices/use-unseen-notices";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { fill } from "@/lib/fill";
import { ownValue } from "@/lib/own-key";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * Stage 3 (LS3A, DEC-659) — each panel's Notifications row (S6b.9): its panel's unseen count beside
 * it, the dot while the rail is folded, the failed mark when the count's read failed. Seams: the
 * shell, the router, the one unseen hook's state, the admin navigation layer's items (one row that
 * counts the Admin panel); the Account and Seller rows are the panels' own (config/panels.ts).
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  panel: "account" as PanelId,
  navOpen: false,
  unseen: undefined as UnseenNoticesState,
  pathname: "/",
  /** RNC-7 — the Admin panel's Notifications row inside a group, in place of the top row. */
  grouped: false,
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      // A key Amharic does not hold yet reads English, as the provider's own fallback does.
      (key: string) => ownValue(state.language === "am" ? am : en, key) ?? ownValue(en, key),
      state.language,
    ),
    language: state.language,
    has: () => true,
    entities: { map: {}, lang: state.language },
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    search: _s,
    params: _p,
    hash: _h,
    activeProps: _a,
    activeOptions: _o,
    ...rest
  }: { to?: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useRouterState: ({ select }: { select?: (state: unknown) => unknown } = {}) =>
    select
      ? select({
          matches: [
            {
              staticData: { adminNav: state.panel === "admin" },
              routeId: state.pathname,
              pathname: state.pathname,
            },
          ],
          location: { pathname: state.pathname, hash: "", href: state.pathname, searchStr: "" },
          resolvedLocation: { pathname: "/", hash: "", href: "/" },
        })
      : {},
  useNavigate: () => vi.fn(),
  useRouter: () => ({ subscribe: () => () => undefined, state: { location: { pathname: "/" } } }),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    navOpen: state.navOpen,
    setNavOpen: vi.fn(),
    user: { id: "u-1", displayName: "Person" },
    auth: { isAuthenticated: true, isAdmin: true, permissions: [] },
    authLoading: false,
    activePanel: state.panel,
    panelChoice: state.panel,
    selectedCategorySlug: null,
  }),
}));
vi.mock("@/components/shell/use-category-glyphs", () => ({
  useCategoryGlyphs: () => ({ settled: true, glyphOf: () => null }),
}));
vi.mock("@/features/notices/use-unseen-notices", async (original) => ({
  ...(await original<typeof import("@/features/notices/use-unseen-notices")>()),
  useUnseenNotices: () => state.unseen,
}));
vi.mock("@/components/shell/admin-nav-layer", async (original) => {
  const mod = await original<typeof import("@/components/shell/admin-nav-layer")>();
  const { Bell, Server } = await import("lucide-react");
  const NOTICES_ROW = {
    id: "ad-notices",
    labelKey: "nav.notifications",
    icon: Bell,
    path: "/admin/safety/notices",
    unseen: "admin",
  } as const;
  return {
    ...mod,
    useAdminNav: () => ({
      items: state.grouped
        ? [
            {
              id: "ad-group-system",
              testid: "admin-group-system",
              labelKey: "admin.nav.group.system",
              icon: Server,
              group: true,
              defaultOpen: true,
              children: [NOTICES_ROW],
            },
          ]
        : [NOTICES_ROW],
      sections: [],
      groups: [],
      useNavAlerts: () => new Map(),
      MenuMarks: () => null,
    }),
  };
});

const { AppRail } = await import("@/components/shell/app-rail");

const counts = (
  account: number,
  selling: number,
  admin: number | null,
  messages: { account: number; selling: number } = { account: 0, selling: 0 },
): UnseenNoticesState => ({
  kind: "counts",
  counts: { account, selling, admin, messages },
});
const ROWS = [
  { panel: "account", row: "rail-item-ac-notifications", label: "panel.account" },
  { panel: "my-listings", row: "rail-item-ml-notifications", label: "panel.myListings" },
  { panel: "admin", row: "rail-item-ad-notices", label: "panel.admin" },
] as const;
const words = () => (state.language === "am" ? am : en);
const text = (key: "shell.panelUnseen" | "shell.panelUnseenFailed") =>
  ownValue(words(), key) ?? en[key];

describe("each panel's Notifications row (LS3A)", () => {
  beforeEach(() => {
    state.language = "en";
    state.panel = "account";
    state.navOpen = false;
    state.unseen = undefined;
    state.pathname = "/";
    state.grouped = false;
  });

  it("RNC-7 a group whose Notifications row is out of sight carries the dot and names the panel and the count, so the dot leads to the notices; the failed mark when the count could not be read; no dot at 0; in the phone menu, where the row is in sight, the row carries the count and the group no dot, in English and Amharic (LS3B, INC-1659) uf:S6b.9", async () => {
    state.panel = "admin";
    state.grouped = true;
    for (const language of ["en", "am"] as const) {
      state.language = language;
      state.navOpen = false;
      state.unseen = counts(4, 4, 2);
      const drawn = language === "am" ? amNumber(2) : "2";
      const name = `${words()["admin.nav.group.system"]} — ${fill(text("shell.panelUnseen"), {
        panel: words()["panel.admin"],
        count: drawn,
      })}`;
      const rail = render(<AppRail />);
      const group = screen.getByTestId("admin-group-system");
      const dot = group.querySelector('[data-testid="rail-group-dot"]');
      expect(dot?.getAttribute("aria-hidden")).toBe("true");
      expect(group.getAttribute("aria-label")).toBe(name);
      // From 768 px the group's rows are in its side panel, never in the rail.
      expect(screen.queryByTestId("rail-item-ad-notices")).toBeNull();
      expect(group.querySelector('[data-testid="rail-count"]')).toBeNull();
      rail.unmount();

      state.unseen = counts(4, 4, 0);
      const quiet = render(<AppRail />);
      const plain = screen.getByTestId("admin-group-system");
      expect(plain.querySelector('[data-testid="rail-group-dot"]')).toBeNull();
      expect(plain.getAttribute("aria-label")).toBe(words()["admin.nav.group.system"]);
      quiet.unmount();

      state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
      const failed = render(<AppRail />);
      const unread = screen.getByTestId("admin-group-system");
      const mark = unread.querySelector<HTMLElement>('[data-testid="rail-alert-failed"]');
      if (mark === null) throw new Error("no failed mark on the group");
      expect(await failureReasonOf(mark)).toBe("network");
      expect(unread.querySelector('[data-testid="rail-group-dot"]')).toBeNull();
      expect(unread.getAttribute("aria-label")).toBe(
        `${words()["admin.nav.group.system"]} — ${fill(text("shell.panelUnseenFailed"), {
          panel: words()["panel.admin"],
        })}`,
      );
      failed.unmount();

      // The phone menu holds a group's rows in place: the row says its count, the group nothing.
      state.navOpen = true;
      state.unseen = counts(4, 4, 2);
      const menu = render(<AppRail />);
      const row = screen.getAllByTestId("rail-item-ad-notices")[0];
      if (row === undefined) throw new Error("no Notifications row in the phone menu");
      expect(row.querySelector('[data-testid="rail-count"]')?.textContent).toBe(drawn);
      const head = row.closest("li")?.parentElement?.closest("li");
      expect(head?.querySelector('[data-testid="rail-group-dot"]')).toBeNull();
      menu.unmount();
    }
  });

  it("RNC-6 one row is current: on the Seller Centre's Settings and Notifications pages the page's own row alone, never My listings above it (INC-1661); on an ad's page, My listings uf:S23.2", () => {
    state.panel = "my-listings";
    const currentAt = (pathname: string) => {
      state.pathname = pathname;
      const { unmount } = render(<AppRail />);
      const rows = ["ml-listings", "ml-notifications", "ml-settings"].filter(
        (id) => screen.getByTestId(`rail-item-${id}`).getAttribute("aria-current") === "page",
      );
      unmount();
      return rows;
    };
    expect(currentAt("/my-listings/settings")).toEqual(["ml-settings"]);
    expect(currentAt("/my-listings/notifications")).toEqual(["ml-notifications"]);
    expect(currentAt("/my-listings")).toEqual(["ml-listings"]);
    expect(currentAt("/my-listings/3b241101-e2bb-4255-8caf-4136c566a962")).toEqual(["ml-listings"]);
  });

  it("RNC-1 the row of the Account, Seller Centre and Admin panel carries its own panel's count beside it (99+ at 100) and in its name, in English and Amharic uf:S6b.9", () => {
    for (const language of ["en", "am"] as const)
      for (const { panel, row, label } of ROWS)
        for (const [count, shown] of [
          [1, "1"],
          [99, "99"],
          [100, "99+"],
        ] as const) {
          state.language = language;
          state.panel = panel;
          // Only this panel holds something: the other panels' counts must not reach its row.
          state.unseen = counts(
            panel === "account" ? count : 0,
            panel === "my-listings" ? count : 0,
            panel === "admin" ? count : 0,
          );
          const { unmount } = render(<AppRail />);
          const item = screen.getByTestId(row);
          const drawn =
            language === "am" ? shown.replace(/\d+/, (n) => amNumber(Number(n))) : shown;
          expect(item.querySelector('[data-testid="rail-count"]')?.textContent).toBe(drawn);
          expect(item.getAttribute("aria-label")).toBe(
            `${words()["nav.notifications"]} — ${fill(text("shell.panelUnseen"), {
              panel: words()[label],
              count: drawn,
            })}`,
          );
          unmount();
        }
  });

  it("RNC-2 at 0, while unread, and for an Admin panel that is null the row draws no count and keeps its own name uf:S6b.9", () => {
    for (const unseen of [undefined, counts(0, 0, null), counts(0, 0, 0)])
      for (const { panel, row } of ROWS) {
        state.panel = panel;
        state.unseen = unseen;
        const { unmount } = render(<AppRail />);
        const item = screen.getByTestId(row);
        expect(item.querySelector('[data-testid="rail-count"]')).toBeNull();
        expect(item.querySelector('[data-testid="rail-alert-failed"]')).toBeNull();
        expect(item.getAttribute("aria-label")).toBe(en["nav.notifications"]);
        unmount();
      }
  });

  it("RNC-3 another panel's count never reaches a row: Account's row stays plain while only Seller Centre holds something uf:S6b.9", () => {
    state.unseen = counts(0, 5, 2);
    render(<AppRail />);
    const item = screen.getByTestId("rail-item-ac-notifications");
    expect(item.querySelector('[data-testid="rail-count"]')).toBeNull();
  });

  it("RNC-4 a failed count draws the shared failed mark on the row with its reason and names it, never a count, in the rail and in the phone menu uf:S6b.9 uf:S6a.11", async () => {
    for (const navOpen of [false, true])
      for (const { panel, row, label } of ROWS) {
        state.panel = panel;
        state.navOpen = navOpen;
        state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
        const { unmount } = render(<AppRail />);
        const item = screen.getAllByTestId(row)[0];
        if (item === undefined) throw new Error(`no ${row}`);
        const mark = item.querySelector<HTMLElement>('[data-testid="rail-alert-failed"]');
        if (mark === null) throw new Error(`no failed mark on ${row}`);
        expect(await failureReasonOf(mark)).toBe("network");
        expect(item.querySelector('[data-testid="rail-count"]')).toBeNull();
        expect(item.getAttribute("aria-label")).toBe(
          `${en["nav.notifications"]} — ${fill(en["shell.panelUnseenFailed"], { panel: en[label] })}`,
        );
        unmount();
      }
  });

  it("RNC-5 a folded rail draws the dot on the row's icon in the count's place; an open rail draws no such dot uf:S6b.9", async () => {
    state.panel = "my-listings";
    state.unseen = counts(0, 3, null);
    const open = render(<AppRail />);
    const row = () => screen.getByTestId("rail-item-ml-notifications");
    expect(row().querySelector('[data-testid="rail-count-dot"]')).toBeNull();
    expect(row().querySelector('[data-testid="rail-count"]')?.textContent).toBe("3");
    open.unmount();
    document.documentElement.setAttribute("data-rail", "collapsed");
    try {
      render(<AppRail />);
      await waitFor(() =>
        expect(row().querySelector('[data-testid="rail-count-dot"]')).not.toBeNull(),
      );
      expect(
        row().querySelector('[data-testid="rail-count-dot"]')?.getAttribute("aria-hidden"),
      ).toBe("true");
      // The row's name still carries the count: the dot is not the only sign.
      expect(row().getAttribute("aria-label")).toContain("3");
    } finally {
      document.documentElement.removeAttribute("data-rail");
    }
  });
  it("RNC-8 the Messages row of Account and of Seller Centre carries its panel's unread messages alone (99+ at 100) and the Notifications row its notices alone; none at 0; a failed read is the failed mark on both rows (LX1 part 2, INC-1693) uf:S6b.10", async () => {
    const MESSAGE_ROWS = [
      {
        panel: "account",
        row: "rail-item-ac-messages",
        notices: "rail-item-ac-notifications",
        label: "panel.account",
      },
      {
        panel: "my-listings",
        row: "rail-item-ml-messages",
        notices: "rail-item-ml-notifications",
        label: "panel.myListings",
      },
    ] as const;
    for (const { panel, row, notices, label } of MESSAGE_ROWS) {
      state.panel = panel;
      for (const [count, shown] of [
        [1, "1"],
        [99, "99"],
        [100, "99+"],
      ] as const) {
        const messages = {
          account: panel === "account" ? count : 0,
          selling: panel === "my-listings" ? count : 0,
        };
        // The panel's notices are 2: the Messages row must not carry them, nor the other way.
        state.unseen = counts(2, 2, null, messages);
        const { unmount } = render(<AppRail />);
        const item = screen.getByTestId(row);
        expect(item.querySelector('[data-testid="rail-count"]')?.textContent).toBe(shown);
        expect(item.getAttribute("aria-label")).toBe(
          `${en["nav.messages"]} — ${fill(en["shell.panelUnseen"], { panel: en[label], count: shown })}`,
        );
        expect(
          screen.getByTestId(notices).querySelector('[data-testid="rail-count"]')?.textContent,
        ).toBe("2");
        unmount();
      }
      state.unseen = counts(2, 2, null);
      const quiet = render(<AppRail />);
      expect(screen.getByTestId(row).querySelector('[data-testid="rail-count"]')).toBeNull();
      expect(screen.getByTestId(row).getAttribute("aria-label")).toBe(en["nav.messages"]);
      quiet.unmount();
      state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
      const failed = render(<AppRail />);
      for (const id of [row, notices]) {
        const mark = screen
          .getByTestId(id)
          .querySelector<HTMLElement>('[data-testid="rail-alert-failed"]');
        if (mark === null) throw new Error(`no failed mark on ${id}`);
        expect(await failureReasonOf(mark)).toBe("network");
        expect(screen.getByTestId(id).querySelector('[data-testid="rail-count"]')).toBeNull();
      }
      failed.unmount();
    }
  });
});

function amNumber(n: number): string {
  return new Intl.NumberFormat("am").format(n);
}
