import { createFileRoute } from "@tanstack/react-router";

import { SafetyLanguagesPage } from "@/features/admin-safety/languages-page";
import { pageHead } from "@/lib/page-head";

/** Lane LQ — Admin › AI and safety › Models and languages, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/languages")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.safety.languages.title",
        null,
        "Models and languages — ethio.com Admin",
        "Each language's screening test sets in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyLanguagesPage,
});
