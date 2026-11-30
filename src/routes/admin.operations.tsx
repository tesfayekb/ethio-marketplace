import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";

import { AdminOperationsPage } from "@/features/admin-operations/operations-page";

/**
 * L5 (D1) — Admin › Services › Operations: the incident pauses and the scheduled jobs. The /admin
 * layout owns the `services:view` gate and the AdminShellProvider; this file renders the body only.
 */
export const Route = createFileRoute("/admin/operations")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.operations.title",
        null,
        "Operations — ethio.com Admin",
        "Operations in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminOperationsPage,
});
