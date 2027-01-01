import { useMemo, type ReactNode } from "react";

import { AdminShellContext, type AdminShellValue } from "./admin-context";
import { sectionGate, sectionPathGate } from "./section-gate";

export function AdminShellProvider({
  permissions,
  accessDenied,
  children,
}: Pick<AdminShellValue, "permissions" | "accessDenied"> & { children: ReactNode }) {
  const value = useMemo<AdminShellValue>(
    // PL1 — the carrier answers "may this viewer open that section" (section-gate.ts).
    () => ({
      permissions,
      accessDenied,
      mayOpenSection: sectionGate(permissions),
      sectionPath: sectionPathGate(permissions),
    }),
    [permissions, accessDenied],
  );
  return <AdminShellContext.Provider value={value}>{children}</AdminShellContext.Provider>;
}
