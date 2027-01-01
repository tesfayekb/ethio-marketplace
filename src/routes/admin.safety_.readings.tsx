import { createFileRoute } from "@tanstack/react-router";

import { SafetyReadingsPage } from "@/features/admin-safety/readings-page";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/safety_/readings")({
  head: () => staffHead("admin.section.safetyReadings.title", "Readings"),
  component: SafetyReadingsPage,
});
