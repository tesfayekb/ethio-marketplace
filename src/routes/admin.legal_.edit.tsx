import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { LegalEditor } from "@/features/admin/legal/legal-editor";
import { LEGAL_EDITOR_ACTS } from "@/features/admin/legal/legal-editor-acts";
export const Route = createFileRoute("/admin/legal_/edit")({
  validateSearch: (search: Record<string, unknown>): { kind: string; country?: string } => ({
    kind: typeof search.kind === "string" ? search.kind : "",
    ...(typeof search.country === "string" ? { country: search.country } : {}),
  }),
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.legalDraft.description",
        "head.admin.legalDraft.title",
        null,
        "Legal draft — ethio.com Admin",
        "Write and publish bilingual legal document drafts on ethio.com.",
      ).meta,
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  // INC-1370 — opens for a viewer who may save or publish a draft (route-acts.ts).
  staticData: { acts: [...LEGAL_EDITOR_ACTS] },
  component: LegalEditorRoute,
});
function LegalEditorRoute() {
  const { kind, country } = Route.useSearch();
  return <LegalEditor kind={kind} country={country} />;
}
