import { createFileRoute } from "@tanstack/react-router";

import { ConversationsPage } from "@/features/admin-inbox/conversations-page";
import { conversationsSearch } from "@/lib/inbox-search";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/inbox_/conversations")({
  validateSearch: conversationsSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.inboxConversations.title",
        null,
        "Conversations — ethio.com Admin",
        "Conversations between buyers and sellers, opened by staff with a reason in the ethio.com panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ConversationsRoute,
});

function ConversationsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ConversationsPage
      search={search}
      onOpen={(opened) =>
        void navigate({
          to: ".",
          search: (prev) => {
            const { c: _closed, case: _from, ...rest } = prev;
            return opened === null ? rest : { ...rest, c: opened };
          },
        })
      }
      onEveryone={() => void navigate({ to: ".", search: {} })}
    />
  );
}
