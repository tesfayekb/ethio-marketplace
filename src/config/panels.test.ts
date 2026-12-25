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

  it("PNL-5 Account and Seller Centre each hold one Messages row at its own page, the page's one row, with no count beside it (LX1 part 1, INC-1689, INC-1693) uf:S6b.10", () => {
    for (const [panel, id, path] of [
      ["account", "ac-messages", "/account/messages"],
      ["my-listings", "ml-messages", "/my-listings/messages"],
    ] as const) {
      const rows = PANELS[panel].items.filter((item) => item.labelKey === "nav.messages");
      expect(rows).toEqual([expect.objectContaining({ id, path })]);
      expect(rows[0]?.unseen).toBeUndefined();
      expect(rows[0]?.alert).toBeUndefined();
      // The address under `?c=` is the same pathname: the row is the page's one row.
      expect(PANELS[panel].items.filter((item) => item.path === path)).toHaveLength(1);
      expect(panelRowAt(path)?.id).toBe(id);
    }
    const account = PANELS.account.items.map((item) => item.id);
    expect(account.indexOf("ac-messages")).toBeGreaterThan(account.indexOf("ac-saved"));
    expect(account.indexOf("ac-notifications")).toBe(account.indexOf("ac-messages") + 1);
    expect(en["nav.messages"]).toBe("Messages");
  });

  it("PNL-6 My requests is a row of the Account panel right after Notifications, with its page; Help leads to Contact uf:S26.7", () => {
    const account = PANELS.account.items;
    const ids = account.map((item) => item.id);
    expect(ids.indexOf("ac-requests")).toBe(ids.indexOf("ac-notifications") + 1);
    const requests = account.find((item) => item.id === "ac-requests");
    expect(requests).toEqual(
      expect.objectContaining({ labelKey: "nav.requests", path: "/account/requests" }),
    );
    expect(requests?.unread).toBeUndefined();
    expect(requests?.unseen).toBeUndefined();
    expect(en["nav.requests"]).toBe("My requests");
    expect(panelRowAt("/account/requests")?.id).toBe("ac-requests");
    expect(account.find((item) => item.id === "ac-help")).toEqual(
      expect.objectContaining({ labelKey: "nav.help", path: "/contact" }),
    );
    // Contact is a public page: no panel claims it as its own row's page but Account's Help.
    expect(
      Object.values(PANELS).flatMap((panel) =>
        panel.items.filter((item) => item.path === "/contact").map((item) => item.id),
      ),
    ).toEqual(["ac-help"]);
  });

  it("PNL-7 the shop's page has a name in the trail and no row in any menu (lovable-lx2 part 3)", () => {
    expect(panelRowAt("/my-listings/shop")?.labelKey).toBe("nav.shop");
    expect(en["nav.shop"]).toBe(en["shop.title"]);
    expect(
      Object.values(PANELS).flatMap((panel) =>
        panel.items.filter((item) => item.path === "/my-listings/shop"),
      ),
    ).toEqual([]);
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
