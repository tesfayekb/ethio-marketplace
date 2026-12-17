import { render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * LS3B (INC-1658) — Admin's Settings page (A43.1, A43.2): its title, and under the section's
 * heading the line that these choices are the person's own, with the link to the control page only
 * for a holder of that page's permission. The section has its own states test
 * (notice-settings.test.tsx); here, its panel and what the page hands it.
 */
const state = vi.hoisted(() => ({
  may: true,
  loading: false,
  error: null as unknown,
  asked: [] as unknown[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@/features/permissions/use-may-call", () => ({
  useMayCall: () => ({
    mayCall: (target: unknown) => {
      state.asked.push(target);
      return state.may;
    },
    loading: state.loading,
    error: state.error,
  }),
}));
vi.mock("@/features/notices/notice-settings", () => ({
  NoticeSettings: ({ panel, intro }: { panel: string; intro?: ReactNode }) => (
    <section data-testid="notice-settings-stub" data-panel={panel}>
      {intro}
    </section>
  ),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { AdminSettingsPage } from "./admin-settings-page";

beforeEach(() => {
  state.may = true;
  state.loading = false;
  state.error = null;
  state.asked = [];
});

describe("Admin's Settings page (LS3B, INC-1658)", () => {
  for (const width of [360, 768, 1280])
    it(`ASET-1 at ${width} px the page is titled Settings and its first section is the Admin panel's Notifications uf:A43.1`, () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      render(<AdminSettingsPage />);
      const page = screen.getByTestId("admin-settings-page");
      expect(within(page).getByRole("heading", { level: 1 })).toHaveTextContent(
        en["settings.title"],
      );
      expect(en["settings.title"]).toBe("Settings");
      expect(within(page).getByTestId("notice-settings-stub")).toHaveAttribute(
        "data-panel",
        "admin",
      );
    });

  it("ASET-2 under the heading the scope line says the choices are the person's own; a holder of the control page's permission gets the link to it, by that page's own door uf:A43.2", () => {
    render(<AdminSettingsPage />);
    const line = screen.getByTestId("notice-settings-scope");
    expect(screen.getByTestId("notice-settings-stub")).toContainElement(line);
    expect(line).toHaveTextContent(en["notices.settings.scope"]);
    expect(
      within(line).getByRole("link", { name: en["notices.settings.openControl"] }),
    ).toHaveAttribute("href", "/admin/notices");
    expect(state.asked).toEqual([{ door: "admin_notice_matrix" }]);
  });

  it("ASET-3 a person without that permission, or whose permissions are still read, reads the scope line with no link; a failed permission read is said as a failure, never as no permission uf:A43.2", async () => {
    state.may = false;
    const without = render(<AdminSettingsPage />);
    expect(screen.getByTestId("notice-settings-scope")).toHaveTextContent(
      en["notices.settings.scope"],
    );
    expect(screen.queryByRole("link")).toBeNull();
    without.unmount();
    state.may = true;
    state.loading = true;
    const reading = render(<AdminSettingsPage />);
    expect(screen.queryByRole("link")).toBeNull();
    reading.unmount();
    state.loading = false;
    state.may = false;
    state.error = readFailed("route 503", 503);
    render(<AdminSettingsPage />);
    await waitFor(() =>
      expect(screen.getByTestId("admin-settings-permissions-error")).toHaveAttribute(
        "data-failure-class",
        "server 503",
      ),
    );
    expect(screen.queryByRole("link")).toBeNull();
  });
});
