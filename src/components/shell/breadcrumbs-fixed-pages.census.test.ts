import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { PUBLIC_PAGES, panelRowAt } from "@/config/panels";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1657 — PRW-1, THE FIXED PAGES' CENSUS. The breadcrumbs take the last part of an address for
 * a row's id under a few bases (an ad under /my-listings/, a user under /admin/users/ …). A fixed
 * page that later lands under such a base would be read as an id: /my-listings/notifications was
 * read as an ad and its door answered 400 (FCR-97). This census reads the bases from the
 * breadcrumbs' own patterns and every route file, and holds each fixed route under a base to a
 * row of panels.ts (`panelRowAt`), which is what the breadcrumbs ask before they read an id.
 *
 * It MISSES: a base whose id is read by another form than `^\/<base>\/([^/]+)`; a fixed page
 * the router serves from a splat route. No allowance lines.
 */
const SOURCE = readFileSync("src/components/shell/breadcrumbs.tsx", "utf8");
const BASES = [...SOURCE.matchAll(/\/\^((?:\\\/[a-z-]+)+)\\\/\(\[\^\/\]\+\)/g)].map((match) =>
  (match[1] ?? "").replaceAll("\\/", "/"),
);

/** `my-listings_.notifications.tsx` → `/my-listings/notifications`; a `$` part is a parameter. */
const ROUTES = walkFiles(["src/routes"], { ext: ["tsx"], skipTests: true }).map(
  (file) =>
    "/" +
    file
      .replace(/^src\/routes\//, "")
      .replace(/\.tsx$/, "")
      .replaceAll("_.", "/")
      .replaceAll(".", "/"),
);

describe("the breadcrumbs' fixed pages (INC-1657)", () => {
  it("PRW-1 every fixed route under a base whose last part the breadcrumbs read as an id is a panel row", () => {
    expect(BASES).toContain("/my-listings");
    expect(BASES.length).toBeGreaterThanOrEqual(5);
    const loose = BASES.flatMap((base) =>
      ROUTES.filter((route) => {
        const rest = route.startsWith(base + "/") ? route.slice(base.length + 1) : null;
        return rest !== null && !rest.startsWith("$") && panelRowAt(route) === null;
      }),
    );
    expect(loose).toEqual([]);
  });

  /**
   * INC-1756 — PRW-3: a fixed page has a name in the trail, from its panel's row or PUBLIC_PAGES
   * (Contact and "Why ads are refused" showed "Home" alone). The rest is told apart here, with why.
   */
  const NAMED_ELSEWHERE = new Map([
    ["/index", "the home page is the Home crumb itself"],
    ["/__root", "the frame, not a page"],
    ["/auth", "breadcrumbs.tsx names the sign-in pages (/auth)"],
    ["/auth/callback", "under /auth"],
    ["/auth/reset", "under /auth"],
    ["/offline", "drawn with no connection, outside the frame's trail"],
    ["/contact", "moved to /help (lovable-lx6): a redirect, never drawn"],
    ["/contact/confirm", "moved to /help/confirm (lovable-lx6): a redirect, never drawn"],
  ]);
  it("PRW-3 every fixed page outside the admin has its own name in the trail (INC-1756) uf:S6c.2", () => {
    const named = ROUTES.filter(
      (route) => !route.includes("$") && !/^\/(?:admin|dev)(?:\/|$)/.test(route),
    );
    expect(named.length).toBeGreaterThanOrEqual(25);
    const loose = named.filter(
      (route) =>
        panelRowAt(route) === null &&
        !Object.hasOwn(PUBLIC_PAGES, route) &&
        !NAMED_ELSEWHERE.has(route),
    );
    expect(loose).toEqual([]);
    for (const route of [...NAMED_ELSEWHERE.keys(), ...Object.keys(PUBLIC_PAGES)])
      if (!/^\/legal\/(?:terms|privacy)$/.test(route)) expect(ROUTES, route).toContain(route);
  });

  it("PRW-2 the census sees the page that failed: /my-listings/notifications is a fixed route and a row", () => {
    expect(ROUTES).toContain("/my-listings/notifications");
    expect(panelRowAt("/my-listings/notifications")?.labelKey).toBe("nav.notifications");
    expect(panelRowAt("/my-listings/3b241101-e2bb-4255-8caf-4136c566a962")).toBeNull();
  });
});
