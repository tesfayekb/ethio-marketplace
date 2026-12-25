import { createFileRoute } from "@tanstack/react-router";

import { DecisionsPage } from "@/features/admin-inbox/decisions-page";
import { decisionsSearch } from "@/lib/inbox-search";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/inbox_/decisions")({
  validateSearch: decisionsSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.inboxDecisions.title",
        null,
        "AI decisions — ethio.com Admin",
        "Decisions the AI made by itself, checked by staff in the ethio.com panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DecisionsRoute,
});

function DecisionsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <DecisionsPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
