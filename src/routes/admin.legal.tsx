import { staffHead } from "@/lib/staff-head";
import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/features/admin/legal/legal-page";
export const Route = createFileRoute("/admin/legal")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { outcome?: "discarded" | "published"; version?: number } => {
    if (search.outcome === "discarded") return { outcome: "discarded" };
    if (
      search.outcome === "published" &&
      typeof search.version === "number" &&
      Number.isInteger(search.version) &&
      search.version > 0
    )
      return { outcome: "published", version: search.version };
    return {};
  },
  head: () =>
    staffHead("head.admin.legal.title", "Legal documents", "head.admin.legal.description"),
  component: LegalPage,
});
