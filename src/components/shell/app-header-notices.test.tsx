import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import type { UnseenNoticesState } from "@/features/notices/use-unseen-notices";

/**
 * LB item 1 — the header's notices bell (S6a.7). Seams: the shell, the router, the one unseen hook
 * (its state; the hook's own form, unseenMark, is the real one). From md: the link's classes (the
 * width rule jsdom cannot measure; CI's layout reads measure the boxes).
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  signedIn: true,
  authLoading: false,
  unseen: undefined as UnseenNoticesState,
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    auth: { isAuthenticated: state.signedIn, permissions: [] },
    authLoading: state.authLoading,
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

const bell = (name: string) => screen.getByRole("link", { name });
const amNumber = (n: number) => new Intl.NumberFormat("am").format(n);

describe("the notices bell (LB item 1)", () => {
  beforeEach(() => {
    state.language = "en";
    state.signedIn = true;
    state.authLoading = false;
    state.unseen = undefined;
  });

  it("UNB-1 at 0 the bell is the word alone, links to the Notifications page and shows from md (hidden at 360, shown at 768 and 1280) uf:S6a.7", () => {
    state.unseen = { kind: "count", count: 0 };
    render(<AppHeader />);
    const link = bell("Notifications");
    expect(link.getAttribute("href")).toBe("/account/notifications");
    expect(link.className.split(" ")).toEqual(expect.arrayContaining(["hidden", "md:inline-flex"]));
    expect(screen.queryByTestId("header-notices-count")).toBeNull();
  });

  it("UNB-2 1, 99 and 100 draw 1, 99 and 99+ inside the link's name, in English uf:S6a.7", () => {
    for (const [count, shown] of [
      [1, "1"],
      [99, "99"],
      [100, "99+"],
    ] as const) {
      state.unseen = { kind: "count", count };
      const { unmount } = render(<AppHeader />);
      expect(bell(`Notifications ${shown}`)).toBeTruthy();
      expect(screen.getByTestId("header-notices-count").textContent).toBe(shown);
      unmount();
    }
  });

  it("UNB-3 in Amharic the name is the Amharic word with the reader's numerals, 99+ at 100 uf:S6a.7", () => {
    state.language = "am";
    state.unseen = { kind: "count", count: 100 };
    render(<AppHeader />);
    expect(bell(`${am["nav.notifications"]} ${amNumber(99)}+`)).toBeTruthy();
  });

  it("UNB-4 an unread count draws the bell with no count; the link still works uf:S6a.7", () => {
    state.unseen = undefined;
    render(<AppHeader />);
    expect(bell("Notifications").getAttribute("href")).toBe("/account/notifications");
    expect(screen.queryByTestId("header-notices-count")).toBeNull();
  });

  it("UNB-5 signed out, or while the session is read, there is no bell uf:S6a.7", () => {
    state.signedIn = false;
    state.unseen = { kind: "count", count: 3 };
    const { unmount } = render(<AppHeader />);
    expect(screen.queryByTestId("header-notices")).toBeNull();
    unmount();
    state.authLoading = true;
    render(<AppHeader />);
    expect(screen.queryByTestId("header-notices")).toBeNull();
  });

  it("UNB-6 a failed read draws the shared failed mark in the count's place and names the bell, in English and Amharic uf:S6a.7", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
      const { unmount } = render(<AppHeader />);
      const words = language === "am" ? am : en;
      const link = bell(`${words["nav.notifications"]} — ${words["admin.nav.alert.failed"]}`);
      const mark = screen.getByTestId("header-notices-failed");
      expect(link.contains(mark)).toBe(true);
      expect(await failureReasonOf(mark)).toBe("network");
      expect(mark.getAttribute("data-failure-class")).toBe("network");
      expect(mark.getAttribute("aria-hidden")).toBe("true");
      expect(screen.queryByTestId("header-notices-count")).toBeNull();
      unmount();
    }
  });
});
