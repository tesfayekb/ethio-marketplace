import { createFileRoute } from "@tanstack/react-router";

import { AdminSearchPage } from "@/features/admin-search/search-page";
import { staffHead } from "@/lib/staff-head";

/** L5B2 (Stage 5) — Admin › Catalog › Search. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/search")({
  head: () => staffHead("admin.section.search.title", "Search"),
  component: AdminSearchPage,
});
