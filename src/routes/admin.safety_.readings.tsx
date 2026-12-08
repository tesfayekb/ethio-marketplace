import { createFileRoute } from "@tanstack/react-router";

import { SafetyReadingsPage } from "@/features/admin-safety/readings-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/safety_/readings")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.safetyReadings.title",
        null,
        "Readings — ethio.com Admin",
        "Screening decisions read again and marked by staff in the ethio.com panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyReadingsPage,
});
