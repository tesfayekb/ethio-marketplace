import { describe, expect, it } from "vitest";

import { DOOR_PERMISSIONS, ROW_RESOURCE_DOORS } from "./door-permissions.generated";
import { actsKeyOf, mayOpenPage } from "./route-acts";

/**
 * Cursor bundle C1, fix C (INC-1363) — A ROUTE'S DECLARED ACTS (RAC-1, RAC-2). The key the layout
 * reads is built from the manifest's permissions, and a page opens when the viewer may call any
 * act it declares; the layout's own gate is ADG-5 → ADG-7 (src/routes/admin.test.tsx).
 */
describe("route acts (INC-1363)", () => {
  it("RAC-1 the key names each declared act by the manifest's permission, in order; no acts is empty", () => {
    const enforce = DOOR_PERMISSIONS.admin_edit_listing.permission;
    expect(actsKeyOf([])).toBe("");
    expect(actsKeyOf([{}, { acts: [] }])).toBe("");
    expect(actsKeyOf([{}, { acts: [{ door: "admin_edit_listing" }] }])).toBe(enforce);
    expect(
      actsKeyOf([
        { acts: [{ door: "admin_edit_listing" }] },
        { acts: [{ route: "/api/admin/categories/suggest-icon", method: "POST" }] },
      ]),
    ).toBe(`${enforce},categories:assets`);
  });

  it("RAC-2 a page opens with no acts, with any one the viewer may call, and for an open one; with none of them it does not", () => {
    const enforce = DOOR_PERMISSIONS.admin_edit_listing.permission;
    expect(mayOpenPage("", [])).toBe(true);
    expect(mayOpenPage(enforce, [enforce])).toBe(true);
    expect(mayOpenPage(enforce, ["listings:view"])).toBe(false);
    expect(mayOpenPage(enforce, [])).toBe(false);
    expect(mayOpenPage(`${enforce},categories:assets`, ["categories:assets"])).toBe(true);
    expect(mayOpenPage(`${enforce},categories:assets`, ["listings:view"])).toBe(false);
    // an act on an open route (no permission asked) opens the page for everyone, as useMayCall does
    expect(mayOpenPage(`${enforce},*`, [])).toBe(true);
  });

  // lovable-lx2 part 2a (decision C) — the Support page declares its reader, a row-resource door.
  it("RAC-3 a row-resource act names every permission of its list, and the page opens for any one of them and for no other uf:A43.1", () => {
    const key = actsKeyOf([{ acts: [{ door: "admin_cases" }] }]);
    expect(key).toBe(ROW_RESOURCE_DOORS.admin_cases.join(","));
    for (const one of ROW_RESOURCE_DOORS.admin_cases)
      expect(mayOpenPage(key, [one]), one).toBe(true);
    expect(mayOpenPage(key, ["admin_panel:access", "standing:view", "support:work"])).toBe(false);
    expect(mayOpenPage(key, [])).toBe(false);
    // With the row's resource named, that entry alone.
    expect(actsKeyOf([{ acts: [{ door: "admin_cases", resource: "legal_requests" }] }])).toBe(
      "legal_requests:view",
    );
  });
});
