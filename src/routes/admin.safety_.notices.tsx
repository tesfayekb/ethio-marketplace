import { createFileRoute } from "@tanstack/react-router";

import { SafetyNoticesPage } from "@/features/admin-safety/notices-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/safety_/notices")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.safetyNotices.title",
        null,
        "Notices — ethio.com Admin",
        "Screening notices for staff in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyNoticesPage,
});
