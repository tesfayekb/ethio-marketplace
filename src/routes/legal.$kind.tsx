import {
  createFileRoute,
  notFound,
  redirect,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { LegalDocumentPage } from "@/features/legal/legal-document-page";
import { SCRATCH_KIND, shapedCountries, signedInOnlyKind } from "@/features/legal/legal-kinds";
import { useI18n } from "@/i18n";
import { isE2E } from "@/lib/env-flags";
import { safeReturnPath } from "@/lib/return-path";
import { LegalScratchInputSchema } from "@/lib/schemas/server-fns";
import { legalDocName } from "@/features/legal/legal-kinds";

const scratchPageFn = createServerFn({ method: "GET" })
  .validator(LegalScratchInputSchema)
  .handler(async ({ data }) => {
    if (!isE2E) throw new Error("legal scratch page: not an E2E build");
    const { legalPage } = await import("@/server/legal-page");
    const countryCodes = shapedCountries(data.countries);
    const [global, ...countries] = await Promise.all([
      legalPage(data.kind),
      ...countryCodes.map((code) => legalPage(data.kind, code)),
    ]);
    return { global, countries: countryCodes.map((code, i) => ({ code, data: countries[i] })) };
  });

/**
 * Bundle 22 turn 3 — the test seam. /legal/terms and /legal/privacy move (301) to their pages; a scratch
 * kind (e2e-…) is served only by the E2E build (DEC-018), unindexed; anything else is not found.
 * Foundations turn 1 (D236): a publishing-class kind (publishing, e2e-pub-…) is signed-in only and is
 * served only by the signed-in route /legal/publishing — here it is not found.
 */
export const Route = createFileRoute("/legal/$kind")({
  validateSearch: (search: Record<string, unknown>): { countries: string[] } => ({
    countries: shapedCountries(search.country),
  }),
  loaderDeps: ({ search }) => ({ countries: shapedCountries(search.countries) }),
  loader: async ({ params, deps }) => {
    if (params.kind === "terms" || params.kind === "privacy")
      throw redirect({ href: safeReturnPath(`/${params.kind}`), statusCode: 301 });
    if (!isE2E || !SCRATCH_KIND.test(params.kind) || signedInOnlyKind(params.kind))
      throw notFound();
    return scratchPageFn({ data: { kind: params.kind, countries: deps.countries } });
  },
  head: ({ params }) => ({
    meta: [
      { title: `${params.kind} — ethio.com` },
      { name: "description", content: "A test legal document." },
      { property: "og:title", content: `${params.kind} — ethio.com` },
      { property: "og:description", content: "A test legal document." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  errorComponent: LegalKindError,
  component: LegalKindPage,
});

/** D6 — the document's name in the reader's words, never the address word. */
function useKindTitle(kind: string): string {
  const { t, language } = useI18n();
  return kind === "publishing"
    ? t("legal.kind.publishing")
    : legalDocName({ kind, country_code: null }, t, language);
}

function LegalKindPage() {
  const { kind } = Route.useParams();
  const title = useKindTitle(kind);
  const answer = Route.useLoaderData();
  return (
    <LegalDocumentPage
      kind={kind}
      title={title}
      data={answer.global ?? null}
      sections={answer.countries.map((section) => ({
        countryCode: section.code,
        data: section.data,
      }))}
    />
  );
}
function LegalKindError({ error }: ErrorComponentProps) {
  const { kind } = Route.useParams();
  const title = useKindTitle(kind);
  return <LegalDocumentPage kind={kind} title={title} data={null} error={error} />;
}
