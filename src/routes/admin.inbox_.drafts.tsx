import { createFileRoute } from "@tanstack/react-router";

import { DraftsPage } from "@/features/admin-inbox/drafts-page";
import { draftsSearch } from "@/lib/inbox-search";
import { staffHead } from "@/lib/staff-head";

/** lovable-lx7 (item 2) — Admin › Help › Drafted answers. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/inbox_/drafts")({
  validateSearch: draftsSearch,
  head: () => staffHead("admin.section.inboxDrafts.title", "Drafted answers"),
  component: DraftsRoute,
});

function DraftsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <DraftsPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
