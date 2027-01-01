import { createFileRoute } from "@tanstack/react-router";

import { DecisionsPage } from "@/features/admin-inbox/decisions-page";
import { decisionsSearch } from "@/lib/inbox-search";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/inbox_/decisions")({
  validateSearch: decisionsSearch,
  head: () => staffHead("admin.section.inboxDecisions.title", "AI decisions"),
  component: DecisionsRoute,
});

function DecisionsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <DecisionsPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
