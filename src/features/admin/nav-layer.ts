import { provideAdminNav, type AdminNavLayer } from "@/components/shell/admin-nav-layer";
import { doorPermission, isRowResourceDoor } from "@/features/permissions/use-may-call";

import { MenuButtonMarks } from "./menu-button-marks";
import { useNavAlerts } from "./nav-alerts";
import { ADMIN_NAV_ITEMS } from "./rail-items";
import { ADMIN_GROUPS, ADMIN_SECTIONS, groupForSection } from "./sections";

/**
 * INC-1042 (housekeeping turn 4) — THE ADMIN NAVIGATION LAYER: what the shell shows of
 * the admin sections (src/components/shell/admin-nav-layer.ts), derived from
 * sections.ts and never a second list. It rides the admin layout's chunk, never a
 * public page's first download (BC-16).
 */
export const ADMIN_NAV_LAYER: AdminNavLayer = {
  items: ADMIN_NAV_ITEMS,
  sections: ADMIN_SECTIONS.map((section) => ({
    path: section.path,
    titleKey: section.titleKey,
    ...("navKey" in section ? { navKey: section.navKey } : {}),
    // lovable-lx2 part 2a (decision C) — the layout's guard compares ONE permission: a section
    // whose door asks any one of several carries the console's own entry here, and its route
    // declares the door as an act (route-acts.ts), which turns away a person with no desk.
    permission: isRowResourceDoor(section.door)
      ? doorPermission("admin_case_counts")
      : doorPermission(section.door),
    group: groupForSection(section),
  })),
  groups: Object.values(ADMIN_GROUPS),
  useNavAlerts,
  MenuMarks: MenuButtonMarks,
};

// The router runs the admin layout's chunk before it draws an admin page, so the shell
// holds the layer in that page's first render.
provideAdminNav(ADMIN_NAV_LAYER);
