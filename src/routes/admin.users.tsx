import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";

import { AdminUsersList } from "@/features/admin/users/users-list";

/**
 * U2a / INC-073 law — the role filter lives in the URL, so "View members" on a
 * role can deep-link straight into a preselected list. Search and status stay
 * component state for now (queued in docs/features/admin-roles.md).
 */
export const Route = createFileRoute("/admin/users")({
  head: () => staffHead("admin.section.users.title", "Users"),
  validateSearch: (search: Record<string, unknown>): { role?: string } => {
    const role = typeof search["role"] === "string" ? search["role"].trim() : "";
    return role && role !== "all" ? { role } : {};
  },
  component: AdminUsersPage,
});

/** Bundle 11 G2a — the page's heading is the list's header (TableActions). */
function AdminUsersPage() {
  return (
    <div data-testid="admin-section-users">
      <AdminUsersList />
    </div>
  );
}
