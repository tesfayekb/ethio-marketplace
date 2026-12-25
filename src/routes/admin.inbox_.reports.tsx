import { createFileRoute } from "@tanstack/react-router";

import { ReportsPage } from "@/features/admin-inbox/reports-page";
import { reportsSearch } from "@/lib/inbox-search";
import { pageHead } from "@/lib/page-head";

export const Route = createFileRoute("/admin/inbox_/reports")({
  validateSearch: reportsSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.inboxReports.title",
        null,
        "Reports — ethio.com Admin",
        "Reports and repeated breaches that wait for a staff decision in the ethio.com panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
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
