import { useAdminShell } from "./admin-context";
import { ADMIN_SECTIONS, type AdminSection } from "./sections";

/**
 * The sections this user may see. Purely derived from the permissions the
 * admin route already read — this hook never fetches. PL1: the carrier answers which sections
 * (`mayOpenSection`, admin-shell-provider.tsx); no permission is read here.
 */
export function useAdminSections(): {
  sections: AdminSection[];
  can: (permission: string) => boolean;
} {
  const { permissions, mayOpenSection } = useAdminShell();
  const can = (permission: string) => permissions.includes(permission);
  return {
    sections: ADMIN_SECTIONS.filter((section) => mayOpenSection(section.id)),
    can,
  };
}
