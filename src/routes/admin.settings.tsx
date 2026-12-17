import { createFileRoute } from "@tanstack/react-router";

import { AdminSettingsPage } from "@/features/admin-notices/admin-settings-page";
import { pageHead } from "@/lib/page-head";

/**
 * LS3B (INC-1658) — Admin › Settings: a staff member's own settings. No admin section: the /admin
 * layout's gate (the admin panel's permission and the staff second factor) is all it asks.
 */
export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "settings.title",
        null,
        "Settings — ethio.com Admin",
        "Your own staff settings in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminSettingsPage,
});
