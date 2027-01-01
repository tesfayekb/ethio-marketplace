import { createFileRoute } from "@tanstack/react-router";

import { SafetyStopPage } from "@/features/admin-safety/stop-page";
import { staffHead } from "@/lib/staff-head";

/** A top-level section so a holder of the stop alone can open it without the Overview's permission. */
export const Route = createFileRoute("/admin/safety-stop")({
  head: () => staffHead("admin.safety.stop.title", "Emergency stop"),
  component: SafetyStopPage,
});
