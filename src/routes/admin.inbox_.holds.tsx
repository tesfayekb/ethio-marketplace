import { createFileRoute } from "@tanstack/react-router";

import { HoldsPage } from "@/features/admin-inbox/holds-page";
import { holdsSearch } from "@/lib/inbox-search";
import { staffHead } from "@/lib/staff-head";

/** lovable-lx6 (item 7) — Admin › Reports › Holds. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/inbox_/holds")({
  validateSearch: holdsSearch,
  head: () => staffHead("admin.section.inboxHolds.title", "Holds"),
  component: HoldsRoute,
});

function HoldsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <HoldsPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
