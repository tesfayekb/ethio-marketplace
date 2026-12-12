import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { NotificationsPage } from "@/features/notices/notifications-page";
import { requireSignedIn } from "@/lib/signed-in-route";

export const Route = createFileRoute("/account_/notifications")({
  ssr: false,
  beforeLoad: async () => {
    await requireSignedIn("/account/notifications");
  },
  head: () => ({
    meta: [
      ...pageHead(
        "head.site.pattern.title",
        "head.notifications.description",
        "nav.notifications",
        null,
        "Notifications — ethio.com",
        "Your notices on ethio.com.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // DEC-258 — this screen shows the member strings layer; the shell's gate loads it first.
  staticData: { strings: ["member"] },
  component: NotificationsPage,
});
