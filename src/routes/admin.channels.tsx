import { createFileRoute } from "@tanstack/react-router";

import { ChannelsPage } from "@/features/admin-channels/channels-page";
import { channelsSearch } from "@/lib/channels-search";
import { pageHead } from "@/lib/page-head";

/** lovable-lx6 (item 6) — Admin › AI and safety › Our channels. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/channels")({
  validateSearch: channelsSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.siteChannels.title",
        null,
        "Our channels — ethio.com Admin",
        "The site's own channels and their posts, in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChannelsRoute,
});

function ChannelsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ChannelsPage
      search={search}
      onOpen={(channel) => void navigate({ to: ".", search: channel === null ? {} : { channel } })}
    />
  );
}
