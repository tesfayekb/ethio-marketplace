import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";

import { SafetyOverviewPage } from "@/features/admin-safety/overview-page";

/**
 * Stage 2 screens, part A (A2) — Admin › Services › AI and safety: the Overview. The /admin layout
 * owns the page's gate (its section's door, `admin_screening_overview`) and the AdminShellProvider;
 * this file renders the body only.
 */
export const Route = createFileRoute("/admin/safety")({
  head: () => staffHead("admin.section.safety.title", "AI and safety"),
  component: SafetyOverviewPage,
});
