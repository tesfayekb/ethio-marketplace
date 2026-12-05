import { createFileRoute } from "@tanstack/react-router";

import { SafetyStopPage } from "@/features/admin-safety/stop-page";
import { pageHead } from "@/lib/page-head";

/** A top-level section so a holder of the stop alone can open it without the Overview's permission. */
export const Route = createFileRoute("/admin/safety-stop")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.safety.stop.title",
        null,
        "Emergency stop — ethio.com Admin",
        "Stop automatic screening decisions in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyStopPage,
});
