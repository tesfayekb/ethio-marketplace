import { createFileRoute } from "@tanstack/react-router";

import { SafetyNoticesPage } from "@/features/admin-safety/notices-page";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/safety_/notices")({
  head: () => staffHead("nav.notifications", "Notifications"),
  component: SafetyNoticesPage,
});
