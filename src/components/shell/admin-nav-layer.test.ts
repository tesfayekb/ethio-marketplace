import { describe, expect, it } from "vitest";

import { ADMIN_NAV_LAYER } from "@/features/admin/nav-layer";
import { doorPermission } from "@/features/permissions/use-may-call";

import { sectionAt } from "./admin-nav-layer";

/**
 * Admin menu by relation — `sectionAt` answers the LONGEST path that is the pathname or a prefix
 * of it followed by "/", whatever the list's order: `/admin/safety/dials` is the Dials section,
 * never the Overview at `/admin/safety`. The admin gate (src/routes/admin.tsx) and the crumbs
 * read it.
 */
describe("NAVL — the section that owns a pathname", () => {
  const overview = { id: "overview", path: "/admin/safety" };
  const dials = { id: "dials", path: "/admin/safety/dials" };

  it("NAVL-1 two overlapping paths, listed in both orders, answer the longest", () => {
    for (const list of [
      [overview, dials],
      [dials, overview],
    ]) {
      expect(sectionAt(list, "/admin/safety/dials")?.id).toBe("dials");
      expect(sectionAt(list, "/admin/safety/dials/x")?.id).toBe("dials");
      expect(sectionAt(list, "/admin/safety")?.id).toBe("overview");
      expect(sectionAt(list, "/admin/safety/other")?.id).toBe("overview");
      expect(sectionAt(list, "/admin/safety-stop")).toBeNull();
      expect(sectionAt(list, "/admin")).toBeNull();
    }
  });

  it("NAVL-2 the admin gate asks the Dials and Policy pages' own reader doors", () => {
    expect(sectionAt(ADMIN_NAV_LAYER.sections, "/admin/safety/dials")?.permission).toBe(
      doorPermission("admin_screening_dials"),
    );
    expect(sectionAt(ADMIN_NAV_LAYER.sections, "/admin/safety/policy")?.permission).toBe(
      doorPermission("admin_screening_policy"),
    );
    expect(sectionAt(ADMIN_NAV_LAYER.sections, "/admin/safety")?.permission).toBe(
      doorPermission("admin_screening_overview"),
    );
  });

  it("NAVL-3 the crumbs' section carries the menu's word", () => {
    expect(sectionAt(ADMIN_NAV_LAYER.sections, "/admin/safety/dials")?.navKey).toBe(
      "admin.safety.tabs.dials",
    );
    expect(sectionAt(ADMIN_NAV_LAYER.sections, "/admin/listings")?.navKey).toBeUndefined();
  });
});
