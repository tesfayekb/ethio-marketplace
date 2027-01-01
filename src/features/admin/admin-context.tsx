import { createContext, useContext } from "react";

import type { AdminSectionId } from "./sections";

/**
 * The admin shell's permission carrier.
 *
 * The RBAC seam (src/features/permissions) may only be imported by the admin
 * ROUTE chunk and the shell gate (scripts/check-browse-imports.sh). So the
 * route reads permissions once — the same cached read the shell already made —
 * and hands them down here. No new permission fetch exists anywhere.
 */
export type AdminShellValue = {
  /** 'resource:action' slugs held by the signed-in user. */
  permissions: readonly string[];
  /** True when a deep link was refused and the landing must say so. */
  accessDenied: boolean;
  /**
   * PL1 — whether this viewer may open a section's page: they hold the permission of the door
   * that page reads first (sections.ts names the door; the provider resolves it). The ONE answer
   * for the menu's list, a link to another section's page and a Guide's next step: none of them
   * types or derives a permission of its own.
   */
  mayOpenSection: (section: AdminSectionId) => boolean;
  /**
   * lovable-lpw (INC-1788) — a section's page when this viewer may open it, else null: a Guide's
   * next step (guide-next.ts) asks here, so the Guide sheet public pages draw carries no section
   * register.
   */
  sectionPath: (section: AdminSectionId) => string | null;
};

export const AdminShellContext = createContext<AdminShellValue | null>(null);

export function useAdminShell(): AdminShellValue {
  const ctx = useContext(AdminShellContext);
  if (!ctx) throw new Error("useAdminShell must be used within <AdminShellProvider>");
  return ctx;
}

/**
 * P-1c turn (b) (D315) — the same carrier, read by a piece that also draws
 * outside the admin shell (the Guide sheet's body on a seller's or buyer's
 * page): null there, the value inside. Nothing else reads it this way; a
 * piece that only ever draws in the admin uses `useAdminShell`.
 */
export function useAdminShellIfAny(): AdminShellValue | null {
  return useContext(AdminShellContext);
}
