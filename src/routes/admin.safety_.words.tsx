import { createFileRoute } from "@tanstack/react-router";

import { SafetyWordsPage } from "@/features/admin-safety/words-page";
import { pageHead } from "@/lib/page-head";

/** Lane LWORDS (INC-1630) — Admin › AI and safety › Words, a sibling page, not an Overview child. */
export const Route = createFileRoute("/admin/safety_/words")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.safetyWords.title",
        null,
        "Second-judge words — ethio.com Admin",
        "The words that always send an ad to the second judge, in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyWordsPage,
});
