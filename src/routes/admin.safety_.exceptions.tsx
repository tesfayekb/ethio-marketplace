import { createFileRoute } from "@tanstack/react-router";

import { SafetyExceptionsPage } from "@/features/admin-safety/exceptions-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/safety_/exceptions")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.safetyExceptions.title",
        null,
        "Exceptions — ethio.com Admin",
        "Held ads and appeals awaiting a person’s decision in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyExceptionsPage,
});
