import { createFileRoute } from "@tanstack/react-router";

import { ReportsPage } from "@/features/admin-inbox/reports-page";
import { reportsSearch } from "@/lib/inbox-search";
import { staffHead } from "@/lib/staff-head";

export const Route = createFileRoute("/admin/inbox_/reports")({
  validateSearch: reportsSearch,
  head: () => staffHead("admin.section.inboxReports.title", "Reports"),
  component: ReportsRoute,
});

function ReportsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <ReportsPage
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
