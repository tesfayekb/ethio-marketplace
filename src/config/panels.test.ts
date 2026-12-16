import { describe, expect, it } from "vitest";

import { noticePanelOf, panelOfNotices } from "@/features/notices/notice-panels";
import { en } from "@/i18n/locales/en";

import { PANELS } from "./panels";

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
