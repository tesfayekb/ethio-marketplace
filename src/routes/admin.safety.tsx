import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";

import { SafetyOverviewPage } from "@/features/admin-safety/overview-page";

/**
 * Stage 2 screens, part A (A2) — Admin › Services › AI and safety: the Overview. The /admin layout
 * owns the page's gate (its section's door, `admin_screening_overview`) and the AdminShellProvider;
 * this file renders the body only.
 */
export const Route = createFileRoute("/admin/safety")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.safety.title",
        null,
        "AI and safety — ethio.com Admin",
        "AI and safety in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyOverviewPage,
});
