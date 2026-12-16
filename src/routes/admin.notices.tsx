import { createFileRoute } from "@tanstack/react-router";

import { NoticeControlPage } from "@/features/admin-notices/notice-control-page";
import { pageHead } from "@/lib/page-head";

/**
 * Stage 3 (LS3A, DEC-686) — Admin › AI and safety › Notification control. The /admin layout owns
 * the `services:view` gate; each write re-checks `services:manage` and a second factor inside its
 * door (F3).
 */
export const Route = createFileRoute("/admin/notices")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.noticeControl.title",
        null,
        "Notification control — ethio.com Admin",
        "The site-wide notice switches in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NoticeControlPage,
});
