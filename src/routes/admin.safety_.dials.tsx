import { createFileRoute } from "@tanstack/react-router";

import { SafetyDialsPage } from "@/features/admin-safety/dials-page";
import { staffHead } from "@/lib/staff-head";

/** Stage 2 screens, part A — Admin › AI and safety › Dials, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/dials")({
  head: () => staffHead("admin.safety.dials.title", "Dials"),
  component: SafetyDialsPage,
});
