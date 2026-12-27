import { createFileRoute } from "@tanstack/react-router";

import { HoldsPage } from "@/features/admin-inbox/holds-page";
import { holdsSearch } from "@/lib/inbox-search";
import { pageHead } from "@/lib/page-head";

/** lovable-lx6 (item 7) — Admin › Reports › Holds. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/inbox_/holds")({
  validateSearch: holdsSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.inboxHolds.title",
        null,
        "Holds — ethio.com Admin",
        "Records kept from erasure, in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: HoldsRoute,
});

function HoldsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <HoldsPage search={search} onSearch={(next) => void navigate({ to: ".", search: next })} />
  );
}
