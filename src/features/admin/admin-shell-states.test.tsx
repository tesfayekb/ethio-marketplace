import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { failureReasonOf } from "@/test/failure-reason";

/**
 * UF-2 (DEC-493) — the staff rail: the legal section's menu alert (A1.6) and the rail's words in
 * Amharic (A1.7). Seams: the shell, the router, the admin navigation layer's alerts hook; the
 * items are the layer's own (rail-items.ts), the words the real catalogue.
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  alerts: new Map<string, unknown>(),
  navOpen: false,
  permissions: [] as string[],
  items: [] as readonly unknown[],
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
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
    ...rest
  }: { to?: string; children: ReactNode } & Record<string, unknown>) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useRouterState: ({ select }: { select?: (state: unknown) => unknown } = {}) =>
    select
      ? select({
          matches: [{ staticData: { adminNav: true } }],
          location: { pathname: "/admin", hash: "", href: "/admin", searchStr: "" },
          resolvedLocation: { pathname: "/admin", hash: "", href: "/admin" },
        })
      : {},
  useNavigate: () => vi.fn(),
  useRouter: () => ({
    subscribe: () => () => undefined,
    state: { location: { pathname: "/admin" } },
  }),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    navOpen: state.navOpen,
    setNavOpen: vi.fn(),
    user: { id: "u-1", displayName: "Staff" },
    auth: { isAuthenticated: true, permissions: state.permissions },
    authLoading: false,
    activePanel: "admin",
    selectedCategorySlug: null,
  }),
}));
vi.mock("@/components/shell/use-category-glyphs", () => ({
  useCategoryGlyphs: () => ({ settled: true, glyphOf: () => null }),
}));

vi.mock("@/components/shell/admin-nav-layer", async (original) => {
  const mod = await original<typeof import("@/components/shell/admin-nav-layer")>();
  return {
    ...mod,
    useAdminNav: () => ({
      items: state.items,
      sections: [],
      groups: [],
      useNavAlerts: () => state.alerts,
      MenuMarks: () => null,
    }),
  };
});

const { AppRail } = await import("@/components/shell/app-rail");
const { ADMIN_NAV_ITEMS } = await import("./rail-items");
state.items = ADMIN_NAV_ITEMS;

const ALL = ADMIN_NAV_ITEMS.flatMap((item) => [item, ...(item.children ?? [])])
  .map((item) => item.requiredPermission)
  .filter((p): p is string => typeof p === "string");

const LEGAL = (() => {
  const found = ADMIN_NAV_ITEMS.flatMap((item) => [item, ...(item.children ?? [])]).find(
    (item) => item.alert === "legalReview",
  );
  if (found === undefined) throw new Error("no legal alert item");
  return found;
})();
/**
 * INC-1502 — the row that shows Legal's mark on the wide rail: Legal itself when it is a top row, else
 * the group that holds it (its items open in a side panel, so the group's row carries their marks).
 */
const LEGAL_ROW = ADMIN_NAV_ITEMS.find((item) => item.children?.includes(LEGAL)) ?? LEGAL;

describe("the staff rail (UF-2)", () => {
  beforeEach(() => {
    state.language = "en";
    state.alerts = new Map();
    state.navOpen = false;
    state.permissions = ALL;
  });

  it("UFA-1 the row that shows the legal entry carries the review alert in its name while the server raises it, never without uf:A1.6", () => {
    const rail = () => within(screen.getByTestId("app-rail"));
    const { unmount } = render(<AppRail />);
    const alertWords = en["admin.nav.alert.legalReview"];
    expect(rail().queryAllByRole("link", { name: new RegExp(alertWords) })).toHaveLength(0);
    unmount();
    state.alerts = new Map([["legalReview", { state: "raised" }]]);
    render(<AppRail />);
    const marked = rail().getAllByRole("link", {
      name: `${ownValue(en, LEGAL_ROW.labelKey) ?? LEGAL_ROW.labelKey} — ${alertWords}`,
    });
    expect(marked.length).toBeGreaterThan(0);
  });

  it("UFA-2 the staff rail's words are the Amharic catalogue's, none English uf:A1.7", () => {
    state.language = "am";
    state.alerts = new Map([["legalReview", { state: "raised" }]]);
    render(<AppRail />);
    const rail = screen.getByTestId("app-rail");
    const keys = ADMIN_NAV_ITEMS.map((item) => item.labelKey);
    expect(keys.length).toBeGreaterThan(3);
    for (const key of keys) {
      const word = ownValue(am, key);
      expect(word, key).toBeDefined();
      expect(rail.textContent).toContain(word);
      const english = ownValue(en, key);
      if (english !== word && english !== undefined)
        expect(rail.textContent).not.toContain(english);
    }
    expect(
      within(rail).getAllByRole("link", { name: new RegExp(am["admin.nav.alert.legalReview"]) })
        .length,
    ).toBeGreaterThan(0);
  });

  it("RAIL-AF-1 a failed read draws the grey marker with its reason and the failed words, never the red dot uf:A1.8", async () => {
    state.alerts = new Map([
      ["legalReview", { state: "failed", reason: "server", diagnostic: "server 503" }],
    ]);
    render(<AppRail />);
    const rail = within(screen.getByTestId("app-rail"));
    const item = rail.getAllByRole("link", {
      name: `${ownValue(en, LEGAL_ROW.labelKey) ?? LEGAL_ROW.labelKey} — ${en["admin.nav.alert.failed"]}`,
    })[0];
    if (item === undefined) throw new Error("no failed legal entry");
    expect(item).toHaveAttribute("data-alert-failed", "true");
    expect(item).not.toHaveAttribute("data-alert");
    const marker = within(item).getByTestId("rail-alert-failed");
    expect(await failureReasonOf(marker)).toBe("server");
    expect(marker.className).not.toMatch(/destructive/);
    expect(within(item).queryByTestId("rail-alert")).toBeNull();
    expect(
      rail.queryAllByRole("link", { name: new RegExp(en["admin.nav.alert.legalReview"]) }),
    ).toHaveLength(0);
  });

  it("RAIL-AF-2 a raised mark draws as today: the red dot, data-alert and its words uf:A1.6", () => {
    state.alerts = new Map([["legalReview", { state: "raised" }]]);
    render(<AppRail />);
    const rail = within(screen.getByTestId("app-rail"));
    const item = rail.getAllByRole("link", {
      name: `${ownValue(en, LEGAL_ROW.labelKey) ?? LEGAL_ROW.labelKey} — ${en["admin.nav.alert.legalReview"]}`,
    })[0];
    if (item === undefined) throw new Error("no raised legal entry");
    expect(item).toHaveAttribute("data-alert", "true");
    expect(item).not.toHaveAttribute("data-alert-failed");
    expect(within(item).getByTestId("rail-alert")).toBeInTheDocument();
    expect(within(item).queryByTestId("rail-alert-failed")).toBeNull();
  });

  it("RAIL-AF-3 the phone menu's row draws the same failed marker and words, in Amharic too uf:A1.8", async () => {
    state.language = "am";
    state.navOpen = true;
    state.alerts = new Map([
      ["legalReview", { state: "failed", reason: "network", diagnostic: "network" }],
    ]);
    render(<AppRail />);
    const menu = within(within(await screen.findByRole("dialog")).getByTestId("rail-scroll"));
    const item = menu.getAllByRole("link", {
      name: `${ownValue(am, LEGAL.labelKey) ?? LEGAL.labelKey} — ${am["admin.nav.alert.failed"]}`,
    })[0];
    if (item === undefined) throw new Error("no failed legal row");
    expect(await failureReasonOf(within(item).getByTestId("rail-alert-failed"))).toBe("network");
  });
});
