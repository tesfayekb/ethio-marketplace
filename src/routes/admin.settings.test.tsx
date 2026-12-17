import { describe, expect, it } from "vitest";

import { sectionAt } from "@/components/shell/admin-nav-layer";
import { ADMIN_SECTIONS } from "@/features/admin/sections";
import { Route } from "@/routes/admin.settings";

describe("Admin's Settings route (LS3B, INC-1658)", () => {
  it("ASRT-1 the page is no admin section, so the /admin layout asks its own gate and nothing more; it asks not to be indexed uf:A43.1", () => {
    // The layout's deep-link guard asks a section's permission only for a path a section owns.
    expect(sectionAt(ADMIN_SECTIONS, "/admin/settings")).toBeNull();
    // The route adds no guard, no strings layer and no acts of its own: the layout's are all.
    expect(Route.options.beforeLoad).toBeUndefined();
    expect(Route.options.staticData).toBeUndefined();
    const head = (Route.options.head as () => { meta: Record<string, string>[] })();
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex" });
  });
});
