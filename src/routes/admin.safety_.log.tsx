import { createFileRoute } from "@tanstack/react-router";

import { SafetyLogPage } from "@/features/admin-safety/log-page";
import { pageHead } from "@/lib/page-head";
import { safetyLogSearch } from "@/lib/safety-log-search";

export const Route = createFileRoute("/admin/safety_/log")({
  validateSearch: safetyLogSearch,
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "admin.section.safetyLog.title",
        null,
        "Decision log — ethio.com Admin",
        "Recorded screening verdicts and outcomes in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SafetyLogRoute,
});

function SafetyLogRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SafetyLogPage
      key={search.ad ?? ""}
      {...(search.ad === undefined ? {} : { ad: search.ad })}
      onEveryAd={() => void navigate({ to: ".", search: {} })}
    />
  );
}
