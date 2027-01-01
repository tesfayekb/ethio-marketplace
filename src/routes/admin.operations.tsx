import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";

import { AdminOperationsPage } from "@/features/admin-operations/operations-page";

/**
 * L5 (D1) — Admin › Services › Operations: the incident pauses and the scheduled jobs. The /admin
 * layout owns the page's gate and the AdminShellProvider; this file renders the body only.
 */
export const Route = createFileRoute("/admin/operations")({
  head: () => staffHead("admin.section.operations.title", "Operations"),
  component: AdminOperationsPage,
});
