import { describe, expect, it } from "vitest";

import { sectionAt } from "./admin-nav-layer";

/**
 * Admin menu by relation — `sectionAt` answers the LONGEST path that is the pathname or a prefix
 * of it followed by "/", whatever the list's order: `/admin/safety/dials` is the Dials section,
 * never the Overview at `/admin/safety`. The admin gate (src/routes/admin.tsx) and the crumbs
 * read it; NAVL-2 and NAVL-3, which read the admin layer, are in src/features/admin/nav-layer.test.ts
 * (the permission seam stays off the browse path).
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
});
