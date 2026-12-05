import { createFileRoute } from "@tanstack/react-router";

import { SafetyDialsPage } from "@/features/admin-safety/dials-page";
import { pageHead } from "@/lib/page-head";

/** Stage 2 screens, part A — Admin › AI and safety › Dials, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/dials")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.safety.dials.title",
        null,
        "Dials — ethio.com Admin",
        "Automatic screening dials in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyDialsPage,
});
