import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { enGuide } from "@/i18n/locales/en-guide";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * LS3B (INC-1658) — the Seller Centre's Settings page (S23.2): its title, its Guide and its first
 * section, the Seller panel's Notifications. The section has its own states test
 * (notice-settings.test.tsx); here, only its place and its panel.
 */
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("./notice-settings", () => ({
  NoticeSettings: ({ panel, quiet }: { panel: string; quiet?: boolean }) => (
    <div
      data-testid="notice-settings-stub"
      data-panel={panel}
      data-quiet={String(quiet ?? false)}
    />
  ),
}));
vi.mock("@/components/layout/page-shell", () => ({
  PageShell: ({ children, ...rest }: { children: ReactNode }) => <main {...rest}>{children}</main>,
}));

import { SellerSettingsPage } from "./seller-settings-page";

describe("the Seller Centre's Settings page (LS3B, INC-1658)", () => {
  for (const width of [360, 768, 1280])
    it(`SSET-1 at ${width} px the page is titled Seller settings, carries its Guide, and its first section is the Seller panel's Notifications, with its loading drawn uf:S23.2`, () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      render(<SellerSettingsPage />);
      const page = screen.getByTestId("seller-settings-page");
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(en["settings.seller"]);
      expect(en["settings.seller"]).toBe("Seller settings");
      const guide = screen.getByRole("button", { name: en["prim.guide.open"] });
      expect(guide).toHaveAttribute("data-testid", "sellerSettings-guide");
      expect(guide).toHaveAttribute("aria-haspopup", "dialog");
      const section = screen.getByTestId("notice-settings-stub");
      expect(page).toContainElement(section);
      expect(section).toHaveAttribute("data-panel", "selling");
      // The Seller panel has kinds today: its section draws its loading, never waits unseen.
      expect(section).toHaveAttribute("data-quiet", "false");
    });

  it("SSET-2 the Guide has its words: what the page is, the page, the Notifications part, how, and the next step uf:S23.2", () => {
    for (const key of ["what", "part.page", "part.notifications", "how", "next"])
      expect(ownValue(enGuide, `sellerSettings.guide.${key}`)).toBeTruthy();
    expect(enGuide["sellerSettings.guide.part.notifications"]).toBe(
      "Which notifications reach you, and how.",
    );
  });
});
