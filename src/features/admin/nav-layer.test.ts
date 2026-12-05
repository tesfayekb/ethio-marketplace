import { describe, expect, it } from "vitest";

import { sectionAt } from "@/components/shell/admin-nav-layer";
import { doorPermission } from "@/features/permissions/use-may-call";

import { ADMIN_NAV_LAYER } from "./nav-layer";

/**
 * Admin menu by relation — the admin layer's sections through `sectionAt`: the gate asks the Dials
 * and Policy pages' own reader doors, and the crumb's section carries the menu's word. Beside the
 * layer, because the permission seam stays off the browse path (scripts/check-browse-imports.sh).
 */
describe("NAVL — the admin layer's sections", () => {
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
