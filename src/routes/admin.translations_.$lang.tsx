import { pageHead } from "@/lib/page-head";
import { createFileRoute } from "@tanstack/react-router";

import {
  AdminTranslationsStringsPage,
  type StringsSearch,
} from "@/features/admin/translations/strings-page";

/**
 * U4b — the per-language strings route. Flat-file nesting like the role and
 * user detail routes: /admin owns the permission gate and the shell provider.
 *
 * INC-073 law: the list's filters live in the URL, so a filtered view is
 * shareable and reproducible. validateSearch is the single parse point.
 */
export const Route = createFileRoute("/admin/translations_/$lang")({
  head: () => ({
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        "head.admin.pattern.description",
        "head.admin.languageStrings.title",
        null,
        "Language strings — ethio.com Admin",
        "Language strings in the ethio.com staff panel.",
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): StringsSearch => ({
    ...(typeof search["status"] === "string" ? { status: search["status"] } : {}),
    ...(search["flagged"] === true || search["flagged"] === "true" ? { flagged: true } : {}),
    ...(typeof search["q"] === "string" && search["q"] !== "" ? { q: search["q"] } : {}),
    // U4d: the Interface | Data scope is a URL filter like the others.
    ...(search["scope"] === "data" ? { scope: "data" } : {}),
    // LTR-1: the language's term list, the third scope choice.
    ...(search["scope"] === "kit" ? { scope: "kit" } : {}),
    // LTR-2: who approved; any other value reads as every text.
    ...(search["mark"] === "ai" || search["mark"] === "person" ? { mark: search["mark"] } : {}),
  }),
  component: AdminTranslationsStringsRoute,
});

function AdminTranslationsStringsRoute() {
  const { lang } = Route.useParams();
  const search = Route.useSearch();
  return <AdminTranslationsStringsPage lang={lang} search={search} />;
}
