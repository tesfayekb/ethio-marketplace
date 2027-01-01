import { createFileRoute } from "@tanstack/react-router";

import { SafetyLogPage } from "@/features/admin-safety/log-page";
import { staffHead } from "@/lib/staff-head";
import { safetyLogSearch } from "@/lib/safety-log-search";

export const Route = createFileRoute("/admin/safety_/log")({
  validateSearch: safetyLogSearch,
  head: () => staffHead("admin.section.safetyLog.title", "Decision log"),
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
