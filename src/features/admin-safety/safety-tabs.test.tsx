import { cleanup, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BAND_SEGMENT_CURRENT } from "@/components/shell/band-row";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ permissions: [] as string[], language: "en" as "en" | "am" }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "en" ? en : am, key), state.language),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { SafetyTabs, TABS } from "./safety-tabs";

beforeEach(() => {
  state.language = "en";
  state.permissions = [...new Set(TABS.map((tab) => doorPermission(tab.door)))];
});
afterEach(cleanup);

describe("INC-1603 the AI and safety tab row", () => {
  it("SFT-1 the row is one line that scrolls sideways, every link at least 44 px tall uf:A27.17", () => {
    render(<SafetyTabs active="dials" />);
    const list = within(screen.getByTestId("safety-tabs")).getByRole("list");
    expect(list.className).toContain("flex-nowrap");
    expect(list.className).toContain("overflow-x-auto");
    expect(list.className).not.toContain("flex-wrap ");
    for (const link of within(list).getAllByRole("link")) {
      expect(link.className).toContain("min-h-11");
      expect(link.className).toContain("whitespace-nowrap");
    }
  });

  it("SFT-2 the open link alone is the current page, in the breadcrumb's current style uf:A27.17", () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      const words = language === "en" ? en : am;
      render(<SafetyTabs active="dials" />);
      const open = screen.getByRole("link", { name: ownValue(words, "admin.safety.tabs.dials") });
      expect(open).toHaveAttribute("aria-current", "page");
      for (const part of BAND_SEGMENT_CURRENT.split(" ")) expect(open.className).toContain(part);
      const others = screen.getAllByRole("link").filter((link) => link !== open);
      expect(others).toHaveLength(TABS.length - 1);
      for (const link of others) {
        expect(link).not.toHaveAttribute("aria-current");
        expect(link.className).not.toContain("shadow-segment");
      }
      for (const tab of TABS)
        expect(screen.getByTestId(`safety-tab-${tab.id}`)).toHaveAttribute("href", tab.to);
      cleanup();
    }
  });

  it("SFT-3 on load the strip scrolls itself to the open link, never the page uf:A27.17", () => {
    const into = vi.fn();
    const held = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = into;
    const left = vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.getAttribute("data-testid") === "safety-tab-stop" ? 900 : 0;
    });
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    const client = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    try {
      render(<SafetyTabs active="stop" />);
      const list = within(screen.getByTestId("safety-tabs")).getByRole("list");
      expect(list.scrollLeft).toBe(800);
      expect(into).not.toHaveBeenCalled();
    } finally {
      Element.prototype.scrollIntoView = held;
      left.mockRestore();
      width.mockRestore();
      client.mockRestore();
    }
  });

  it("SFT-4 a viewer with one page of the area gets no row", () => {
    state.permissions = [doorPermission("admin_stop_screening")];
    render(<SafetyTabs active="stop" />);
    expect(screen.queryByTestId("safety-tabs")).toBeNull();
  });
});

describe("INC-1606 each page's purpose", () => {
  it("SPL-1 every page of the area draws its purpose line, outside the tab row uf:A27.18", () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      const words = language === "en" ? en : am;
      for (const tab of TABS) {
        render(<SafetyTabs active={tab.id} />);
        const line = screen.getByTestId("safety-purpose");
        expect(line).toHaveTextContent(ownValue(words, tab.purpose) ?? tab.purpose);
        expect(
          within(screen.getByTestId("safety-tabs")).queryByTestId("safety-purpose"),
        ).toBeNull();
        cleanup();
      }
    }
  });

  it("SPL-2 a viewer with one page of the area still reads its purpose, with no row uf:A27.18", () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      state.permissions = [doorPermission("admin_stop_screening")];
      render(<SafetyTabs active="stop" />);
      expect(screen.queryByTestId("safety-tabs")).toBeNull();
      expect(screen.getByTestId("safety-purpose")).toHaveTextContent(
        ownValue(language === "en" ? en : am, "admin.safety.purpose.stop") ?? "",
      );
      cleanup();
    }
  });

  it("SPL-3 each tab link's tooltip is its page's purpose uf:A27.18", () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      const words = language === "en" ? en : am;
      render(<SafetyTabs active="overview" />);
      for (const tab of TABS) {
        expect(
          screen.getByRole("link", { name: ownValue(words, tab.key) ?? tab.key }),
        ).toHaveAttribute("title", ownValue(words, tab.purpose) ?? tab.purpose);
      }
      cleanup();
    }
  });
});
