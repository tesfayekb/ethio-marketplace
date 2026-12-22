import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { UnseenNoticesState } from "@/features/notices/use-unseen-notices";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { fill } from "@/lib/fill";
import { ownValue } from "@/lib/own-key";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * Stage 3 (LS3A, DEC-659), LS3B (INC-1659) — each panel's red dot on its name in the top tabs
 * (S6a.9) and the failed mark in its place (S6a.11); the panel band and its switcher draw none. Seams: the shell, the menu's address, the
 * panel switch, the one unseen hook's state and the dropdown's parts (drawn open, so the switcher's
 * list is read without the on-demand overlay). The boxes: the dot is out of the flow (absolute);
 * jsdom measures no box, CI's layout reads do.
 */
const state = vi.hoisted(() => ({
  language: "en" as "en" | "am",
  signedIn: true,
  admin: true,
  panel: "account" as "marketplace" | "my-listings" | "account" | "admin",
  unseen: undefined as UnseenNoticesState,
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({
    auth: { isAuthenticated: state.signedIn, isAdmin: state.admin, permissions: [] },
    activePanel: state.panel,
    panelChoice: state.panel,
  }),
}));
vi.mock("@/components/shell/use-shown-pathname", () => ({
  useMenuAt: () => ({ pathname: "/", hash: "" }),
}));
vi.mock("@/components/shell/use-switch-panel", () => ({ useSwitchPanel: () => vi.fn() }));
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
vi.mock("@/features/notices/use-unseen-notices", async (original) => ({
  ...(await original<typeof import("@/features/notices/use-unseen-notices")>()),
  useUnseenNotices: () => state.unseen,
}));
vi.mock("@/components/ui/dropdown-menu", () => {
  const Part = ({ children }: { children?: ReactNode }) => <>{children}</>;
  return {
    DropdownMenu: Part,
    DropdownMenuTrigger: Part,
    DropdownMenuContent: Part,
    DropdownMenuIcon: Part,
    DropdownMenuRadioGroup: Part,
    DropdownMenuRadioItem: ({
      children,
      onSelect: _onSelect,
      value: _value,
      ...rest
    }: { children?: ReactNode } & Record<string, unknown>) => (
      <div role="menuitemradio" aria-checked="false" {...(rest as object)}>
        {children}
      </div>
    ),
  };
});

const { PanelTabs } = await import("./panel-tabs");
const { PanelHeader } = await import("./panel-header");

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
const PANELS = [
  { id: "account", label: "panel.account" },
  { id: "my-listings", label: "panel.myListings" },
  { id: "admin", label: "panel.admin" },
] as const;
const only = (id: string, count: number) =>
  counts(
    id === "account" ? count : 0,
    id === "my-listings" ? count : 0,
    id === "admin" ? count : 0,
  );

describe("a panel's red dot on its name (LS3A)", () => {
  beforeEach(() => {
    state.language = "en";
    state.signedIn = true;
    state.admin = true;
    state.panel = "account";
    state.unseen = undefined;
  });

  it("PND-1 in the top tabs the panel holding something unseen carries the dot, out of the flow, and its tab is named by the panel and the count (99+ at 100), in English and Amharic; the other tabs keep their names uf:S6a.9", () => {
    for (const language of ["en", "am"] as const)
      for (const { id, label } of PANELS)
        for (const [count, shown] of [
          [1, "1"],
          [99, "99"],
          [100, "99+"],
        ] as const) {
          state.language = language;
          state.unseen = only(id, count);
          const { unmount } = render(<PanelTabs />);
          const name = fill(text("shell.panelUnseen"), {
            panel: words()[label],
            count: shownIn(language, shown),
          });
          const tab = screen.getByRole("tab", { name });
          const dot = screen.getByTestId(`panel-dot-tab-${id}`);
          expect(tab.contains(dot)).toBe(true);
          expect(tab.getAttribute("data-testid")).toBe(`panel-tab-${id}`);
          expect(dot.getAttribute("aria-hidden")).toBe("true");
          expect(dot.className.split(" ")).toContain("absolute");
          // Colour is not the only sign: the count is in the tab's name.
          for (const other of PANELS.filter((panel) => panel.id !== id)) {
            expect(screen.getByRole("tab", { name: words()[other.label] })).toBeTruthy();
            expect(screen.queryByTestId(`panel-dot-tab-${other.id}`)).toBeNull();
          }
          expect(screen.queryByTestId("panel-dot-tab-marketplace")).toBeNull();
          unmount();
        }
  });

  it("PND-2 at 0, while unread, for an Admin count that is null and signed out there is no dot and every tab keeps its name uf:S6a.9", () => {
    for (const unseen of [undefined, counts(0, 0, null), counts(0, 0, 0)]) {
      state.unseen = unseen;
      const { unmount } = render(<PanelTabs />);
      for (const { id, label } of PANELS) {
        expect(screen.getByRole("tab", { name: en[label] })).toBeTruthy();
        expect(screen.queryByTestId(`panel-dot-tab-${id}`)).toBeNull();
        expect(screen.queryByTestId(`panel-dot-failed-tab-${id}`)).toBeNull();
      }
      unmount();
    }
    state.signedIn = false;
    state.unseen = counts(3, 3, 3);
    const { container } = render(<PanelTabs />);
    expect(container.innerHTML).toBe("");
  });

  it("PND-3 the panel band and the switcher's list draw no dot (LS3B, INC-1659): while the panel shown and others hold something unseen the switcher keeps its own name, the title is the panel's name alone and every option keeps its plain name, in English and Amharic uf:S6a.9", () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      state.panel = "my-listings";
      state.unseen = counts(3, 100, 2);
      const { unmount, container } = render(<PanelHeader />);
      expect(screen.getByRole("button", { name: words()["shell.switchPanel"] })).toBeTruthy();
      expect(screen.getByTestId("panel-header-title").textContent).toBe(
        words()["panel.myListings"],
      );
      for (const { label } of PANELS)
        expect(screen.getByRole("menuitemradio", { name: words()[label] })).toBeTruthy();
      expect(container.querySelector('[data-testid^="panel-dot-"]')).toBeNull();
      expect(container.querySelector('[class~="bg-destructive"]')).toBeNull();
      unmount();
    }
  });

  it("PND-4 the band of a panel holding nothing unseen has no dot and its switcher keeps its name, even while another panel holds something uf:S6a.9", () => {
    state.panel = "account";
    state.unseen = counts(0, 4, null);
    const { container } = render(<PanelHeader />);
    expect(screen.getByRole("button", { name: en["shell.switchPanel"] })).toBeTruthy();
    expect(container.querySelector('[data-testid^="panel-dot-"]')).toBeNull();
  });

  it("PND-5 a failed count draws the shared failed mark with its reason on every panel's tab, each named with the panel and that its notifications could not be checked, never a dot; the band draws no mark uf:S6a.11", async () => {
    state.unseen = { kind: "failed", reason: "network", diagnostic: "network" };
    const tabs = render(<PanelTabs />);
    for (const { id, label } of PANELS) {
      const name = fill(en["shell.panelUnseenFailed"], { panel: en[label] });
      const tab = screen.getByRole("tab", { name });
      const mark = screen.getByTestId(`panel-dot-failed-tab-${id}`);
      expect(tab.contains(mark)).toBe(true);
      expect(await failureReasonOf(mark)).toBe("network");
      expect(mark.getAttribute("aria-hidden")).toBe("true");
      expect(screen.queryByTestId(`panel-dot-tab-${id}`)).toBeNull();
    }
    expect(screen.getByRole("tab", { name: en["panel.marketplace"] })).toBeTruthy();
    tabs.unmount();
    // LS3B (INC-1659) — the band says nothing of the count, failed or not: the tab above it does.
    const band = render(<PanelHeader />);
    expect(screen.getByRole("button", { name: en["shell.switchPanel"] })).toBeTruthy();
    expect(band.container.querySelector('[data-testid^="panel-dot-"]')).toBeNull();
  });

  it("PND-6 a panel's number is its notices plus its unread messages: messages alone draw the tab's dot, the two are added, and the sum caps at 99+ (LX1 part 2, INC-1693) uf:S6a.9", () => {
    for (const [notices, messages, shown] of [
      [0, 3, "3"],
      [2, 3, "5"],
      [60, 40, "99+"],
    ] as const) {
      state.unseen = counts(notices, 0, null, { account: messages, selling: 0 });
      const { unmount } = render(<PanelTabs />);
      const name = fill(en["shell.panelUnseen"], { panel: en["panel.account"], count: shown });
      const tab = screen.getByRole("tab", { name });
      expect(tab.contains(screen.getByTestId("panel-dot-tab-account"))).toBe(true);
      // Seller Centre holds nothing: its tab keeps its name and draws no dot.
      expect(screen.queryByTestId("panel-dot-tab-my-listings")).toBeNull();
      unmount();
    }
  });
});
