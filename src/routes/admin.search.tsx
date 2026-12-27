import { createFileRoute } from "@tanstack/react-router";

import { AdminSearchPage } from "@/features/admin-search/search-page";
import { pageHead } from "@/lib/page-head";

/** L5B2 (Stage 5) — Admin › Catalog › Search. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/search")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.search.title",
        null,
        "Search — ethio.com Admin",
        "The rules the site's search reads words by, in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminSearchPage,
});
