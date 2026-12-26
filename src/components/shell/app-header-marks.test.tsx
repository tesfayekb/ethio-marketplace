import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { failureReasonOf } from "@/test/failure-reason";

/**
 * RAIL-AF-4 (L5 part 2, INC-1407, ruling 3 decision 1) — below 768 the ☰ carries the menu's marks:
 * the grey marker with its reason when a read failed, otherwise the red dot when one is raised;
 * their words are its description, and its name stays the open-menu words. Seams: the shell, the
 * router, the admin navigation layer's store.
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  layer: null as null | {
    useNavAlerts: () => ReadonlyMap<string, unknown>;
    MenuMarks: (props: { id: string }) => ReactNode;
  },
  marks: new Map<string, unknown>() as ReadonlyMap<string, unknown>,
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    auth: { isAuthenticated: true, permissions: [] },
    authLoading: false,
    user: null,
    requestSignOut: vi.fn(),
    navOpen: false,
    setNavOpen: vi.fn(),
    signingOut: false,
    searchOpen: false,
    setSearchOpen: vi.fn(),
  }),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => () => {},
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { href: "/admin", pathname: "/admin", search: {} }, matches: [] }),
  Link: ({ children, ...rest }: { children: ReactNode } & Record<string, unknown>) => (
    <a {...(rest as object)}>{children}</a>
  ),
}));
vi.mock("@/components/shell/admin-nav-layer", async (original) => ({
  ...(await original<typeof import("@/components/shell/admin-nav-layer")>()),
  useAdminNav: () => state.layer,
}));
vi.mock("@/features/admin/nav-alerts", () => ({ useNavAlerts: () => state.marks }));
vi.mock("@/components/language-switcher", () => ({ LanguageSwitcher: () => null }));
vi.mock("@/components/shell/theme-toggle", () => ({ ThemeToggle: () => null }));
vi.mock("@/components/brand/logo", () => ({ Logo: () => null }));

const { AppHeader } = await import("./app-header");
const { MenuButtonMarks } = await import("@/features/admin/menu-button-marks");

const withMarks = (marks: [string, unknown][]) => {
  state.marks = new Map(marks);
  state.layer = { useNavAlerts: () => state.marks, MenuMarks: MenuButtonMarks };
};

describe("the ☰'s marks", () => {
  beforeEach(() => {
    state.language = "en";
    state.layer = null;
  });

  it("RAIL-AF-4 the ☰ draws the failed marker over a raised one, the red dot otherwise, its words described and its name unchanged uf:A1.8", async () => {
    withMarks([
      ["legalReview", { state: "raised" }],
      ["jobsAttention", { state: "failed", reason: "server", diagnostic: "server 503" }],
    ]);
    const first = render(<AppHeader />);
    const button = screen.getByRole("button", { name: en["shell.openMenu"] });
    expect(button).toHaveAccessibleName(en["shell.openMenu"]);
    expect(button).toHaveAccessibleDescription(en["admin.nav.alert.failed"]);
    expect(await failureReasonOf(screen.getByTestId("menu-alert-failed"))).toBe("server");
    expect(screen.queryByTestId("menu-alert")).toBeNull();
    first.unmount();

    state.language = "am";
    withMarks([["legalReview", { state: "raised" }]]);
    const second = render(<AppHeader />);
    const amButton = screen.getByRole("button", { name: am["shell.openMenu"] });
    expect(amButton).toHaveAccessibleDescription(am["admin.nav.alert.legalReview"]);
    expect(screen.getByTestId("menu-alert")).toBeInTheDocument();
    expect(screen.queryByTestId("menu-alert-failed")).toBeNull();
    second.unmount();

    state.language = "en";
    state.layer = null;
    render(<AppHeader />);
    const plain = screen.getByRole("button", { name: en["shell.openMenu"] });
    expect(plain).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByTestId("menu-alert")).toBeNull();
    expect(screen.queryByTestId("menu-alert-failed")).toBeNull();
  });
});
