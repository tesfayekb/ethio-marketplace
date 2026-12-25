import { createFileRoute } from "@tanstack/react-router";

import { AnswersPage } from "@/features/admin-inbox/answers-page";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/inbox_/answers")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.inboxAnswers.title",
        null,
        "Approved answers — ethio.com Admin",
        "Answers the Contact page shows, kept by staff in the ethio.com panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AnswersPage,
});
