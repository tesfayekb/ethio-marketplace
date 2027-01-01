import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";
import { LegalEditor } from "@/features/admin/legal/legal-editor";
import { LEGAL_EDITOR_ACTS } from "@/features/legal/legal-editor-acts";
export const Route = createFileRoute("/admin/legal_/edit")({
  validateSearch: (search: Record<string, unknown>): { kind: string; country?: string } => ({
    kind: typeof search.kind === "string" ? search.kind : "",
    ...(typeof search.country === "string" ? { country: search.country } : {}),
  }),
  head: () =>
    staffHead("head.admin.legalDraft.title", "Legal draft", "head.admin.legalDraft.description"),
  // INC-1370 — opens for a viewer who may save or publish a draft (route-acts.ts).
  staticData: { acts: [...LEGAL_EDITOR_ACTS] },
  component: LegalEditorRoute,
});
function LegalEditorRoute() {
  const { kind, country } = Route.useSearch();
  return <LegalEditor kind={kind} country={country} />;
}
