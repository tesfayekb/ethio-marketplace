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
 * Stage 3 (LS3A, DEC-659) — the header holds no notices bell (S6a.7); below md the menu button
 * carries the mark of the panel shown (S6a.10), the failed mark when the count's read failed
 * (S6a.11). Seams: the shell, the router, the one unseen hook's state.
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
  useRouterState: ({ select }: { select: (s: unknown) => unknown }) =>
    select({ location: { href: "/" }, matches: [] }),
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

const counts = (account: number, selling: number, admin: number | null): UnseenNoticesState => ({
  kind: "counts",
  counts: { account, selling, admin },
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

  it("UNB-2 the menu button carries the dot of the panel shown, below md only, keeps its own name and is described by the panel and the count (99+ at 100), in English and Amharic uf:S6a.10", () => {
    for (const language of ["en", "am"] as const)
      for (const [count, shown] of [
        [1, "1"],
        [100, "99+"],
      ] as const) {
        state.language = language;
        state.panel = "my-listings";
        state.unseen = counts(0, count, null);
        const { unmount } = render(<AppHeader />);
        const button = menuButton();
        const dot = screen.getByTestId("panel-dot-menu");
        expect(button.contains(dot)).toBe(true);
        expect(dot.getAttribute("aria-hidden")).toBe("true");
        expect(button.className.split(" ")).toContain("md:hidden");
        expect(button).toHaveAccessibleDescription(
          fill(text("shell.panelUnseen"), {
            panel: words()["panel.myListings"],
            count: language === "am" ? shown.replace(/\d+/, (n) => amNumber(Number(n))) : shown,
          }),
        );
        unmount();
      }
  });

  it("UNB-3 the menu button has no dot while the panel shown holds nothing unseen, on Marketplace, while unread and signed out uf:S6a.10", () => {
    for (const [panel, unseen] of [
      ["account", counts(0, 5, 5)],
      ["marketplace", counts(5, 5, 5)],
      ["account", undefined],
    ] as const) {
      state.panel = panel;
      state.unseen = unseen;
      const { unmount } = render(<AppHeader />);
      expect(screen.queryByTestId("panel-dot-menu")).toBeNull();
      expect(menuButton()).not.toHaveAccessibleDescription();
      unmount();
    }
  });

  it("UNB-4 a failed count draws the shared failed mark on the menu button with its reason, described by the panel and that its notifications could not be checked, in English and Amharic uf:S6a.11", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
      const { unmount } = render(<AppHeader />);
      const button = menuButton();
      const mark = screen.getByTestId("panel-dot-failed-menu");
      expect(button.contains(mark)).toBe(true);
      expect(await failureReasonOf(mark)).toBe("network");
      expect(mark.getAttribute("data-failure-class")).toBe("network");
      expect(mark.getAttribute("aria-hidden")).toBe("true");
      expect(screen.queryByTestId("panel-dot-menu")).toBeNull();
      expect(button).toHaveAccessibleDescription(
        fill(text("shell.panelUnseenFailed"), { panel: words()["panel.account"] }),
      );
      unmount();
    }
  });
});
