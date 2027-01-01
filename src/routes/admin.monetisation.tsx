import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";

import { AdminMonetisationPage } from "@/features/admin-monetisation/monetisation-page";

/**
 * P-1b (D290, D295, D303, D311, D312) — Admin › Monetisation. The /admin layout
 * owns the `packages:view` gate; every write re-checks `packages:update` and
 * step-up inside its door (F3).
 */
export const Route = createFileRoute("/admin/monetisation")({
  head: () => staffHead("admin.section.monetisation.title", "Monetisation"),
  component: AdminMonetisationRoute,
});

function AdminMonetisationRoute() {
  return <AdminMonetisationPage />;
}
