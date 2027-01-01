import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";

import { knownKind } from "@/features/admin-errors/error-labels";
import { AdminErrorsPage } from "@/features/admin-errors/errors-page";
import { errorsSearch } from "@/lib/errors-search";

/**
 * DEC-474 Part F — the Errors section. The /admin layout owns the permission gate and the
 * AdminShellProvider; this file renders the body only. The window and kind live in the address.
 */
export const Route = createFileRoute("/admin/errors")({
  validateSearch: errorsSearch,
  head: () => staffHead("admin.section.errors.title", "Errors"),
  component: AdminErrorsRoute,
});

function AdminErrorsRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <AdminErrorsPage
      days={search.days}
      kind={knownKind(search.kind)}
      onDays={(days) => void navigate({ to: ".", search: (prev) => ({ ...prev, days }) })}
      onKind={(kind) =>
        void navigate({
          to: ".",
          search: (prev) => ({ days: prev.days, ...(kind === null ? {} : { kind }) }),
        })
      }
    />
  );
}
