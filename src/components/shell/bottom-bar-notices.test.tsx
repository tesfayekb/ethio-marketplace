import { cleanup, render, screen } from "@testing-library/react";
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
 * LB item 2, Stage 3 (LS3A, DEC-659) — each panel's dot on its bottom-bar item (S6e.6, S6a.10) and
 * the failed mark in its place (S6a.11). The bar draws below md only (360; at 768 and 1280 its
 * md:hidden takes it away); the dot is hidden from assistive reading and the item's name carries
 * the panel and the count. Seams: the shell, the router, the panel switch, the one unseen hook.
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  signedIn: true,
  admin: false,
  unseen: undefined as UnseenNoticesState,
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    auth: { isAuthenticated: state.signedIn, isAdmin: state.admin },
    authLoading: false,
    signingOut: false,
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
vi.mock("@/features/notices/use-unseen-notices", async (original) => ({
  ...(await original<typeof import("@/features/notices/use-unseen-notices")>()),
  useUnseenNotices: () => state.unseen,
}));

const { BottomBar } = await import("./bottom-bar");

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
const shownIn = (language: "en" | "am", shown: string) =>
  language === "am" ? shown.replace(/\d+/, (n) => amNumber(Number(n))) : shown;

describe("each panel's dot on its bottom-bar item (LB item 2, LS3A)", () => {
  beforeEach(() => {
    state.language = "en";
    state.signedIn = true;
    state.admin = false;
    state.unseen = undefined;
  });

  it("UBD-1 1, 99 and 100 draw the Account dot, hidden from assistive reading, and Account is named by the panel and the count (99+ at 100), in English and Amharic uf:S6e.6 uf:S6a.10", () => {
    for (const language of ["en", "am"] as const) {
      for (const [count, shown] of [
        [1, "1"],
        [99, "99"],
        [100, "99+"],
      ] as const) {
        state.language = language;
        state.unseen = counts(count, 0, null);
        const { unmount } = render(<BottomBar />);
        const item = screen.getByRole("link", {
          name: fill(text("shell.panelUnseen"), {
            panel: words()["panel.account"],
            count: shownIn(language, shown),
          }),
        });
        const dot = screen.getByTestId("bottom-bar-account-dot");
        expect(item.contains(dot)).toBe(true);
        expect(item.getAttribute("data-testid")).toBe("bottom-bar-account");
        expect(dot.getAttribute("aria-hidden")).toBe("true");
        expect(screen.queryByTestId("bottom-bar-my-listings-dot")).toBeNull();
        unmount();
      }
    }
  });

  it("UBD-2 at 0 or unread there is no dot and each item keeps its name uf:S6e.6", () => {
    for (const unseen of [undefined, counts(0, 0, null)]) {
      state.unseen = unseen;
      const { unmount } = render(<BottomBar />);
      expect(screen.getByRole("link", { name: "Account" })).toBeTruthy();
      expect(screen.getByRole("button", { name: en["panel.myListingsShort"] })).toBeTruthy();
      expect(screen.queryByTestId("bottom-bar-account-dot")).toBeNull();
      expect(screen.queryByTestId("bottom-bar-my-listings-dot")).toBeNull();
      unmount();
    }
  });

  it("UBD-3 signed out the bar offers Sign in and no dot; the bar itself is phone-only (md:hidden) uf:S6e.6", () => {
    state.signedIn = false;
    state.unseen = counts(5, 5, 5);
    render(<BottomBar />);
    expect(screen.queryByTestId("bottom-bar-account-dot")).toBeNull();
    expect(screen.queryByTestId("bottom-bar-my-listings-dot")).toBeNull();
    expect(screen.queryByTestId("bottom-bar-admin-dot")).toBeNull();
    expect(screen.getByTestId("bottom-bar").className.split(" ")).toContain("md:hidden");
  });

  it("UBD-4 a failed read draws the shared failed mark in the dot's place on every panel's item and names each, in English and Amharic uf:S6e.6 uf:S6a.11", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      state.admin = true;
      state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
      const { unmount } = render(<BottomBar />);
      for (const [id, role, label] of [
        ["account", "link", "panel.account"],
        ["my-listings", "button", "panel.myListings"],
        ["admin", "link", "panel.admin"],
      ] as const) {
        const item = screen.getByRole(role, {
          name: fill(text("shell.panelUnseenFailed"), { panel: words()[label] }),
        });
        const mark = screen.getByTestId(`bottom-bar-${id}-failed`);
        expect(item.contains(mark)).toBe(true);
        expect(await failureReasonOf(mark)).toBe("network");
        expect(mark.getAttribute("data-failure-class")).toBe("network");
        expect(mark.getAttribute("aria-hidden")).toBe("true");
        expect(screen.queryByTestId(`bottom-bar-${id}-dot`)).toBeNull();
      }
      unmount();
    }
  });

  it("UBD-5 Seller Centre and Admin carry their own panel's dot and count in their name; a panel holding nothing has none uf:S6a.10", () => {
    state.admin = true;
    state.unseen = counts(0, 7, 100);
    render(<BottomBar />);
    const selling = screen.getByRole("button", {
      name: fill(en["shell.panelUnseen"], { panel: en["panel.myListings"], count: "7" }),
    });
    expect(selling.contains(screen.getByTestId("bottom-bar-my-listings-dot"))).toBe(true);
    expect(selling.getAttribute("data-testid")).toBe("bottom-bar-my-listings");
    const admin = screen.getByRole("link", {
      name: fill(en["shell.panelUnseen"], { panel: en["panel.admin"], count: "99+" }),
    });
    expect(admin.contains(screen.getByTestId("bottom-bar-admin-dot"))).toBe(true);
    expect(screen.getByRole("link", { name: en["panel.account"] })).toBeTruthy();
    expect(screen.queryByTestId("bottom-bar-account-dot")).toBeNull();
    // An Admin count that is null (a person who reads no staff notice) is no dot.
    cleanup();
    state.unseen = counts(0, 0, null);
    render(<BottomBar />);
    expect(screen.getByRole("link", { name: en["panel.admin"] })).toBeTruthy();
    expect(screen.queryByTestId("bottom-bar-admin-dot")).toBeNull();
  });

  it("UBD-6 a panel's number is its notices plus its unread messages: Seller Centre's messages alone draw its dot, and the sum caps at 99+ (LX1 part 2, INC-1693) uf:S6a.10", () => {
    for (const [notices, messages, shown] of [
      [0, 4, "4"],
      [1, 4, "5"],
      [99, 1, "99+"],
    ] as const) {
      state.unseen = counts(0, notices, null, { account: 0, selling: messages });
      render(<BottomBar />);
      const selling = screen.getByRole("button", {
        name: fill(en["shell.panelUnseen"], { panel: en["panel.myListings"], count: shown }),
      });
      expect(selling.contains(screen.getByTestId("bottom-bar-my-listings-dot"))).toBe(true);
      expect(screen.queryByTestId("bottom-bar-account-dot")).toBeNull();
      cleanup();
    }
  });
});
