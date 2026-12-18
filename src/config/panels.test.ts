import { describe, expect, it } from "vitest";

import { noticePanelOf, panelOfNotices } from "@/features/notices/notice-panels";
import { en } from "@/i18n/locales/en";

import { PANELS, panelRowAt } from "./panels";

/** Stage 3 (LS3A, DEC-659) — each member panel's own Notifications row, with its panel's count. */
describe("the panels' Notifications rows (LS3A)", () => {
  it("PNL-1 Account and Seller Centre each hold one Notifications row, at its own page, counting its own panel uf:S6b.9", () => {
    const row = (panel: "account" | "my-listings") =>
      PANELS[panel].items.filter((item) => item.unseen !== undefined);
    expect(row("account")).toEqual([
      expect.objectContaining({
        id: "ac-notifications",
        labelKey: "nav.notifications",
        path: "/account/notifications",
        unseen: "account",
      }),
    ]);
    expect(row("my-listings")).toEqual([
      expect.objectContaining({
        id: "ml-notifications",
        labelKey: "nav.notifications",
        path: "/my-listings/notifications",
        unseen: "selling",
      }),
    ]);
    expect(en["nav.notifications"]).toBe("Notifications");
  });

  it("PNL-2 the Seller row sits right after Messages; Marketplace holds no Notifications row", () => {
    const ids = PANELS["my-listings"].items.map((item) => item.id);
    expect(ids.indexOf("ml-notifications")).toBe(ids.indexOf("ml-messages") + 1);
    expect(PANELS.marketplace.items).toEqual([]);
  });

  it("PNL-4 the Seller Centre's row Seller settings is a top row at its own page, no group is left in a member menu, and the Account's row My settings stays at /settings (LS3B, INC-1658, DEC-702) uf:S23.2", () => {
    const seller = PANELS["my-listings"].items;
    expect(seller.at(-1)).toEqual(
      expect.objectContaining({
        id: "ml-settings",
        labelKey: "settings.seller",
        path: "/my-listings/settings",
      }),
    );
    for (const panel of ["my-listings", "account"] as const)
      expect(PANELS[panel].items.filter((item) => item.children !== undefined)).toEqual([]);
    expect(panelRowAt("/my-listings/settings")?.id).toBe("ml-settings");
    const mine = PANELS.account.items.find((item) => item.id === "ac-settings");
    expect(mine?.path).toBe("/settings");
    expect(mine?.labelKey).toBe("settings.navLabel");
    expect(en["settings.navLabel"]).toBe("My settings");
    expect(en["settings.title"]).toBe("My settings");
    expect(en["settings.seller"]).toBe("Seller settings");
  });

  it("PNL-3 a panel and its notice word map both ways; Marketplace has none", () => {
    expect(noticePanelOf("marketplace")).toBeNull();
    for (const [panel, word] of [
      ["my-listings", "selling"],
      ["account", "account"],
      ["admin", "admin"],
    ] as const) {
      expect(noticePanelOf(panel)).toBe(word);
      expect(panelOfNotices(word)).toBe(panel);
    }
  });
});
