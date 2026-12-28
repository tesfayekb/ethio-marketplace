import { describe, expect, it } from "vitest";

import {
  categoryPath,
  isCurrentAmong,
  isCurrentAt,
  menuAtOf,
  panelAt,
  panelOf,
  parseMenuAt,
} from "./menu-current";

const at = (pathname: string, hash = "") => ({ pathname, hash });

describe("MCU-1 one current-item rule for every menu (R1d-c)", () => {
  it("Home is current on / and only there", () => {
    expect(isCurrentAt({ path: "/" }, at("/"))).toBe(true);
    expect(isCurrentAt({ path: "/" }, at("/c/vehicles"))).toBe(false);
    expect(isCurrentAt({ path: "/" }, at("/account"))).toBe(false);
  });
  it("a path is current on itself and beneath it, never on a sibling sharing its prefix", () => {
    expect(isCurrentAt({ path: "/admin/users" }, at("/admin/users"))).toBe(true);
    expect(isCurrentAt({ path: "/admin/users" }, at("/admin/users/42"))).toBe(true);
    expect(isCurrentAt({ path: "/admin/users" }, at("/admin/users-import"))).toBe(false);
    expect(isCurrentAt({}, at("/admin/users"))).toBe(false);
  });
  it("an anchored item needs the path and the hash exactly", () => {
    expect(
      isCurrentAt({ path: "/settings", hash: "security" }, at("/settings", "security"), true),
    ).toBe(true);
    expect(isCurrentAt({ path: "/settings" }, at("/settings", "security"), true)).toBe(false);
    expect(isCurrentAt({ path: "/settings" }, at("/settings"), true)).toBe(true);
  });
  it("a category's page is its own path", () => {
    expect(isCurrentAt({ path: categoryPath("vehicles") }, at("/c/vehicles"))).toBe(true);
    expect(isCurrentAt({ path: categoryPath("vehicles") }, at("/c/vehicles-parts"))).toBe(false);
  });
});

describe("among one menu's rows the longest matching path is the current one (INC-1661)", () => {
  const rows = [
    { path: "/my-listings" },
    { path: "/my-listings/notifications" },
    { path: "/my-listings/settings" },
    { path: "/post" },
    {},
  ];
  const current = (pathname: string, hash = "") =>
    rows.filter((row) => isCurrentAmong(row, rows, at(pathname, hash))).map((row) => row.path);

  it("MCU-2 a row is not current on a page a deeper row of its menu owns; it stays current on its own page and on a page beneath it that no row owns", () => {
    expect(current("/my-listings")).toEqual(["/my-listings"]);
    expect(current("/my-listings/notifications")).toEqual(["/my-listings/notifications"]);
    expect(current("/my-listings/settings")).toEqual(["/my-listings/settings"]);
    expect(current("/my-listings/3b241101-e2bb-4255-8caf-4136c566a962")).toEqual(["/my-listings"]);
    expect(current("/my-listings/notifications-old")).toEqual(["/my-listings"]);
    expect(current("/account")).toEqual([]);
  });
  it("MCU-3 an anchored row and the row of its page are still told apart by the hash, one at a time", () => {
    const account = [
      { path: "/account" },
      { path: "/settings", hash: "security" },
      { path: "/settings" },
    ];
    const of = (pathname: string, hash = "") =>
      account.filter((row) => isCurrentAmong(row, account, at(pathname, hash)));
    expect(of("/settings")).toEqual([{ path: "/settings" }]);
    expect(of("/settings", "security")).toEqual([{ path: "/settings", hash: "security" }]);
    expect(of("/account/saved")).toEqual([{ path: "/account" }]);
  });
  it("MCU-5 a row that owns a page at its own address is the current one there, never the row above it (INC-1756)", () => {
    const rows = [{ path: "/account" }, { path: "/help", owns: "/account/requests" }];
    const of = (pathname: string) =>
      rows.filter((row) => isCurrentAmong(row, rows, at(pathname))).map((row) => row.path);
    expect(of("/account/requests")).toEqual(["/help"]);
    expect(of("/help")).toEqual(["/help"]);
    expect(of("/account")).toEqual(["/account"]);
  });
  it("MCU-4 two rows of one path and no anchor both answer yes: the fault is the list's, and the census names it", () => {
    const twice = [{ path: "/my-listings" }, { path: "/my-listings" }];
    expect(twice.filter((row) => isCurrentAmong(row, twice, at("/my-listings")))).toHaveLength(2);
  });
});

describe("useMenuAt's place (turn C2, D263/D271)", () => {
  const match = (pathname: string) => ({ routeId: `/r${pathname}`, pathname });
  it("MA-U1: while a navigation is pending, the chosen page is the mark's place", () => {
    const key = menuAtOf({
      status: "pending",
      location: { pathname: "/settings", hash: "#security" },
      matches: [{ routeId: "__root__", pathname: "/" }, match("/account")],
    });
    expect(parseMenuAt(key)).toEqual({ pathname: "/settings", hash: "security" });
    expect(isCurrentAt({ path: "/settings", hash: "security" }, parseMenuAt(key), true)).toBe(true);
    expect(isCurrentAt({ path: "/account" }, parseMenuAt(key))).toBe(false);
  });
  it("MA-U2: once settled, the shown page is the place (the frame's page)", () => {
    const key = menuAtOf({
      status: "idle",
      location: { pathname: "/settings", hash: "" },
      matches: [{ routeId: "__root__", pathname: "/" }, match("/account")],
    });
    expect(parseMenuAt(key)).toEqual({ pathname: "/account", hash: "" });
  });
  it("MA-U3: a cancelled choice brings the old place back — the next state names it again", () => {
    const shown = [{ routeId: "__root__", pathname: "/" }, match("/account")];
    const chosen = menuAtOf({
      status: "pending",
      location: { pathname: "/settings", hash: "" },
      matches: shown,
    });
    const back = menuAtOf({
      status: "idle",
      location: { pathname: "/account", hash: "" },
      matches: shown,
    });
    expect(parseMenuAt(chosen).pathname).toBe("/settings");
    expect(parseMenuAt(back).pathname).toBe("/account");
    // A page no route matched commits the root alone: the location names it.
    expect(
      parseMenuAt(
        menuAtOf({
          status: "idle",
          location: { pathname: "/nope", hash: "" },
          matches: [{ routeId: "__root__", pathname: "/" }],
        }),
      ).pathname,
    ).toBe("/nope");
  });
});

describe("panelOf — the one section rule (turn C fix 1, INC-359)", () => {
  it("PO-U1: the posting pages and /my-listings belong to My Listings", () => {
    for (const p of ["/post", "/post/abc", "/my-listings", "/my-listings/x"])
      expect(panelOf(p), p).toBe("my-listings");
    expect(panelOf("/poster")).toBeNull();
  });
  it("PO-U2: account, settings and admin; the feed and sign-in own no section", () => {
    expect(panelOf("/account")).toBe("account");
    expect(panelOf("/settings/x")).toBe("account");
    expect(panelOf("/admin/users")).toBe("admin");
    for (const p of ["/", "/c/cars", "/auth"]) expect(panelOf(p), p).toBeNull();
  });

  it("PO-U4: Help's page and the pages beneath it are the Account's Help for a signed-in person and nobody's section for a visitor (INC-1756; DEC-747)", () => {
    for (const page of ["/help", "/help/", "/help/contact", "/help/confirm"]) {
      expect(panelOf(page, true), page).toBe("account");
      expect(panelOf(page), page).toBeNull();
      expect(panelAt(page, "marketplace", true), page).toBe("account");
      expect(panelAt(page, "marketplace"), page).toBe("marketplace");
    }
    // A page whose name only starts like Help's is not beneath it.
    expect(panelOf("/helpers", true)).toBeNull();
    // The Account's Help row is the current one on each of them and on the requests it owns.
    const rows = [{ path: "/account" }, { path: "/help", owns: "/account/requests" }];
    for (const pathname of ["/help", "/help/contact", "/help/confirm", "/account/requests"])
      expect(
        rows.filter((row) => isCurrentAmong(row, rows, { pathname, hash: "" })),
        pathname,
      ).toEqual([{ path: "/help", owns: "/account/requests" }]);
  });

  it("PO-U3: panelAt — a path's own section wins; where no route owns one, the choice", () => {
    expect(panelAt("/account", "marketplace")).toBe("account");
    expect(panelAt("/post/42", "marketplace")).toBe("my-listings");
    expect(panelAt("/", "marketplace")).toBe("marketplace");
    expect(panelAt("/c/cars", "my-listings")).toBe("my-listings");
    expect(panelAt("/l/some-ad", "marketplace")).toBe("marketplace");
  });
});
