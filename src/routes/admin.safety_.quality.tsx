import { createFileRoute } from "@tanstack/react-router";

import { SafetyQualityPage } from "@/features/admin-safety/quality-page";
import { pageHead } from "@/lib/page-head";

/** Lane LQ — Admin › AI and safety › Quality, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/quality")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.safety.quality.title",
        null,
        "Quality — ethio.com Admin",
        "Screening test scores by language in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyQualityPage,
});
