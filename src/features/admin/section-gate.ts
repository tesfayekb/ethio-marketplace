import { doorAsks } from "@/features/permissions/use-may-call";

import { sectionById, type AdminSectionId } from "./sections";

/**
 * PL1 — THE ONE ANSWER to "may a viewer holding these permissions open that section": they hold
 * the permission of the door the section's page reads first (sections.ts names the door, the
 * manifest its permission), or any one of the list a row-resource door asks (`doorAsks`). The admin shell's carrier hands it down as `mayOpenSection`
 * (admin-shell-provider.tsx, its one importer: the admin layout's chunk); the menu's list, a link
 * to another section's page and a Guide's next step all ask it there, and none types or derives a
 * permission of its own. The section list and the carrier's own module stay free of the door map:
 * a public page's Guide reads both.
 */
export function sectionGate(permissions: readonly string[]): (section: AdminSectionId) => boolean {
  return (section) => doorAsks(sectionById(section).door).some((one) => permissions.includes(one));
}
