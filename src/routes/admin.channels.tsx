import { createFileRoute } from "@tanstack/react-router";

import { ChannelsPage } from "@/features/admin-channels/channels-page";
import { channelsSearch } from "@/lib/channels-search";
import { staffHead } from "@/lib/staff-head";

/** lovable-lx6 (item 6) — Admin › AI and safety › Our channels. The /admin layout owns the page's gate (F3). */
export const Route = createFileRoute("/admin/channels")({
  validateSearch: channelsSearch,
  head: () => staffHead("admin.section.siteChannels.title", "Our channels"),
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
