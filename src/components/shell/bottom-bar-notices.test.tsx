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
 * LB item 2 — the bottom bar's Account dot (S6e.6). The bar draws below md only (360; at 768 and
 * 1280 its md:hidden takes it away); the dot is hidden from assistive reading and the item's name
 * is unchanged. Seams: the shell, the router, the panel switch, the one unseen hook.
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  signedIn: true,
  unseen: undefined as UnseenNoticesState,
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    auth: { isAuthenticated: state.signedIn, isAdmin: false },
    authLoading: false,
    signingOut: false,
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
    select({ location: { pathname: "/", href: "/", search: {}, hash: "" }, matches: [] }),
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
vi.mock("@/components/shell/use-switch-panel", () => ({ useSwitchPanel: () => vi.fn() }));
vi.mock("@/features/notices/use-unseen-notices", () => ({
  useUnseenNotices: () => state.unseen,
}));

const { BottomBar } = await import("./bottom-bar");

describe("the Account dot (LB item 2)", () => {
  beforeEach(() => {
    state.language = "en";
    state.signedIn = true;
    state.unseen = undefined;
  });

  it("UBD-1 1, 99 and 100 draw the dot, hidden from assistive reading, and Account keeps its name, in English and Amharic uf:S6e.6", () => {
    for (const language of ["en", "am"] as const) {
      for (const count of [1, 99, 100]) {
        state.language = language;
        state.unseen = { kind: "count", count };
        const { unmount } = render(<BottomBar />);
        const words = language === "am" ? am : en;
        const item = screen.getByRole("link", { name: words["panel.account"] });
        const dot = screen.getByTestId("bottom-bar-account-dot");
        expect(item.contains(dot)).toBe(true);
        expect(dot.getAttribute("aria-hidden")).toBe("true");
        unmount();
      }
    }
  });

  it("UBD-2 at 0 or unread there is no dot uf:S6e.6", () => {
    for (const unseen of [undefined, { kind: "count", count: 0 }] as const) {
      state.unseen = unseen;
      const { unmount } = render(<BottomBar />);
      expect(screen.getByRole("link", { name: "Account" })).toBeTruthy();
      expect(screen.queryByTestId("bottom-bar-account-dot")).toBeNull();
      unmount();
    }
  });

  it("UBD-3 signed out the bar offers Sign in and no dot; the bar itself is phone-only (md:hidden) uf:S6e.6", () => {
    state.signedIn = false;
    state.unseen = { kind: "count", count: 5 };
    render(<BottomBar />);
    expect(screen.queryByTestId("bottom-bar-account-dot")).toBeNull();
    expect(screen.getByTestId("bottom-bar").className.split(" ")).toContain("md:hidden");
  });

  it("UBD-4 a failed read draws the shared failed mark in the dot's place and names Account, in English and Amharic uf:S6e.6", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
      const { unmount } = render(<BottomBar />);
      const words = language === "am" ? am : en;
      const item = screen.getByRole("link", {
        name: `${words["panel.account"]} — ${words["admin.nav.alert.failed"]}`,
      });
      const mark = screen.getByTestId("bottom-bar-account-failed");
      expect(item.contains(mark)).toBe(true);
      expect(await failureReasonOf(mark)).toBe("network");
      expect(mark.getAttribute("data-failure-class")).toBe("network");
      expect(mark.getAttribute("aria-hidden")).toBe("true");
      expect(screen.queryByTestId("bottom-bar-account-dot")).toBeNull();
      unmount();
    }
  });
});
