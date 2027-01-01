import { createFileRoute } from "@tanstack/react-router";

import { SafetyQualityPage } from "@/features/admin-safety/quality-page";
import { staffHead } from "@/lib/staff-head";

/** Lane LQ — Admin › AI and safety › Quality, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/quality")({
  head: () => staffHead("admin.safety.quality.title", "Quality"),
  component: SafetyQualityPage,
});
