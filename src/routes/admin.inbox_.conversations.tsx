import { createFileRoute } from "@tanstack/react-router";

import { ConversationsPage } from "@/features/admin-inbox/conversations-page";
import { conversationsSearch } from "@/lib/inbox-search";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/inbox_/conversations")({
  validateSearch: conversationsSearch,
  head: () => staffHead("admin.section.inboxConversations.title", "Conversations"),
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
