import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { fill } from "@/lib/fill";
import { ownValue } from "@/lib/own-key";
import type { UnseenNoticesState } from "@/features/notices/use-unseen-notices";

/**
 * Stage 3 (LS3A, DEC-659) — the header holds no notices bell (S6a.7); LS3B (INC-1659): the menu
 * button carries no mark of unseen notices either (S6a.10) — below md the bottom bar's item does. Seams: the shell, the router, the one unseen hook's state.
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  signedIn: true,
  authLoading: false,
  panel: "account" as "marketplace" | "my-listings" | "account" | "admin",
  unseen: undefined as UnseenNoticesState,
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    auth: { isAuthenticated: state.signedIn, permissions: [] },
    authLoading: state.authLoading,
    activePanel: state.panel,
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
      // A key Amharic does not hold yet reads English, as the provider's own fallback does.
      (key: string) => ownValue(state.language === "am" ? am : en, key) ?? ownValue(en, key),
      state.language,
    ),
    language: state.language,
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => () => {},
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { href: "/", pathname: "/", search: {} }, matches: [] }),
  Link: ({
    children,
    to,
    ...rest
  }: { children: ReactNode; to: string } & Record<string, unknown>) => (
    <a href={to} {...(rest as object)}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/notices/use-unseen-notices", async (original) => ({
  ...(await original<typeof import("@/features/notices/use-unseen-notices")>()),
  useUnseenNotices: () => state.unseen,
  UnseenNoticesRead: () => null,
}));
vi.mock("@/components/shell/admin-nav-layer", async (original) => ({
  ...(await original<typeof import("@/components/shell/admin-nav-layer")>()),
  useAdminNav: () => null,
}));
vi.mock("@/components/language-switcher", () => ({ LanguageSwitcher: () => null }));
vi.mock("@/components/shell/theme-toggle", () => ({ ThemeToggle: () => null }));
vi.mock("@/components/brand/logo", () => ({ Logo: () => null }));

const { AppHeader } = await import("./app-header");

const counts = (
  account: number,
  selling: number,
  admin: number | null,
  messages: { account: number; selling: number } = { account: 0, selling: 0 },
): UnseenNoticesState => ({
  kind: "counts",
  counts: { account, selling, admin, messages },
});
const words = () => (state.language === "am" ? am : en);
const text = (key: "shell.panelUnseen" | "shell.panelUnseenFailed") =>
  ownValue(words(), key) ?? en[key];
const amNumber = (n: number) => new Intl.NumberFormat("am").format(n);
const menuButton = () => screen.getByRole("button", { name: words()["shell.openMenu"] });

describe("the header's notices (LS3A)", () => {
  beforeEach(() => {
    state.language = "en";
    state.signedIn = true;
    state.authLoading = false;
    state.panel = "account";
    state.unseen = undefined;
  });

  it("UNB-1 there is no notices bell and no link to a Notifications page in the header, signed in with something unseen, at 0, on a failed read and signed out uf:S6a.7", () => {
    for (const unseen of [
      counts(3, 2, 1),
      counts(0, 0, null),
      { kind: "failed", reason: "network", diagnostic: "network" } as const,
      undefined,
    ]) {
      state.unseen = unseen;
      const { unmount } = render(<AppHeader />);
      expect(screen.queryByTestId("header-notices")).toBeNull();
      expect(screen.queryByTestId("header-notices-count")).toBeNull();
      expect(screen.queryByRole("link", { name: /Notifications/ })).toBeNull();
      unmount();
    }
    state.signedIn = false;
    render(<AppHeader />);
    expect(screen.queryByTestId("header-notices")).toBeNull();
  });

  it("UNB-2 the menu button carries no mark of unseen notices (LS3B, INC-1659): no dot, no failed mark and no description, with something unseen in the panel shown, at 100, on a failed read, on Marketplace and while unread, in English and Amharic uf:S6a.10", () => {
    for (const language of ["en", "am"] as const)
      for (const [panel, unseen] of [
        ["my-listings", counts(0, 1, null)],
        ["my-listings", counts(0, 100, null)],
        ["account", counts(5, 5, 5)],
        ["admin", counts(0, 0, 7)],
        ["marketplace", counts(5, 5, 5)],
        ["account", { kind: "failed", reason: "network", diagnostic: "network" }],
        ["account", undefined],
      ] as const) {
        state.language = language;
        state.panel = panel;
        state.unseen = unseen;
        const { unmount, container } = render(<AppHeader />);
        const button = menuButton();
        expect(button.className.split(" ")).toContain("md:hidden");
        expect(button).not.toHaveAccessibleDescription();
        expect(container.querySelector('[data-testid^="panel-dot-"]')).toBeNull();
        expect(button.querySelector('[class~="bg-destructive"]')).toBeNull();
        expect(button.querySelector("[data-failure-class]")).toBeNull();
        unmount();
      }
  });
});
