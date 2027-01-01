import { createFileRoute } from "@tanstack/react-router";

import { SupportPage } from "@/features/admin-inbox/support-page";
import { supportSearch } from "@/lib/inbox-search";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/inbox")({
  validateSearch: supportSearch,
  // lovable-lx2 part 2a (decision C) — the page's door asks any one desk's reader: the layout's
  // guard turns away a person with no desk through the declared act (route-acts.ts).
  staticData: { acts: [{ door: "admin_cases" }] },
  head: () => staffHead("admin.section.inbox.title", "Help requests"),
  component: SupportRoute,
});

function SupportRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SupportPage
      search={search}
      onSearch={(next) => void navigate({ to: ".", search: next })}
      onOpen={(opened) =>
        void navigate({
          to: ".",
          search: (prev) => {
            const { case: _closed, ...rest } = prev;
            return opened === null ? rest : { ...rest, case: opened };
          },
        })
      }
    />
  );
}
