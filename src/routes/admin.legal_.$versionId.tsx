import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";
import { LegalVersionView } from "@/features/admin/legal/legal-version-view";
export const Route = createFileRoute("/admin/legal_/$versionId")({
  // Bundle 22 turn 32 (INC-825) — `translate=1` opens the translation panel.
  validateSearch: (search: Record<string, unknown>): { translate?: "1" } =>
    search.translate === "1" || search.translate === 1 ? { translate: "1" } : {},
  head: () =>
    staffHead(
      "head.admin.legalVersion.title",
      "Legal version",
      "head.admin.legalVersion.description",
    ),
  component: LegalVersionRoute,
});
function LegalVersionRoute() {
  const { versionId } = Route.useParams();
  const { translate } = Route.useSearch();
  return <LegalVersionView versionId={versionId} openTranslation={translate === "1"} />;
}
