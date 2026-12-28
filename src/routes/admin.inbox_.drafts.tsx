import { createFileRoute } from "@tanstack/react-router";

import { DraftsPage } from "@/features/admin-inbox/drafts-page";
import { draftsSearch } from "@/lib/inbox-search";
import { pageHead } from "@/lib/page-head";

/** lovable-lx7 (item 2) — Admin › Help › Drafted answers. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/inbox_/drafts")({
  validateSearch: draftsSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.inboxDrafts.title",
        null,
        "Drafted answers — ethio.com Admin",
        "The AI's drafted answers, in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DraftsRoute,
});

function DraftsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <DraftsPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
