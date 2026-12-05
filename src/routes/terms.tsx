import { pageHead } from "@/lib/page-head";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { LegalDocumentPage } from "@/features/legal/legal-document-page";
import { useI18n } from "@/i18n";
import { NoInputSchema } from "@/lib/schemas/server-fns";
import { siteHref } from "@/lib/safe-href";

const termsPageFn = createServerFn({ method: "GET" })
  .validator(NoInputSchema)
  .handler(async () => {
    const { legalPage } = await import("@/server/legal-page");
    return legalPage("terms");
  });

export const Route = createFileRoute("/terms")({
  loader: () => termsPageFn(),
  head: ({ matches }) => {
    const root = matches[0]?.loaderData as { origin?: string } | undefined;
    const url = root?.origin ? siteHref(root.origin, "/terms") : null;
    return {
      meta: [
        ...pageHead(
          "head.site.pattern.title",
          "head.terms.description",
          "legal.kind.terms",
          null,
          "Terms of Service — ethio.com",
        ).meta,
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        ...(url ? [{ property: "og:url", content: url }] : []),
      ],
      links: url ? [{ rel: "canonical", href: url }] : [],
    };
  },
  errorComponent: TermsError,
  component: TermsPage,
});

function TermsPage() {
  const { t } = useI18n();
  return (
    <LegalDocumentPage kind="terms" title={t("legal.kind.terms")} data={Route.useLoaderData()} />
  );
}
function TermsError({ error }: ErrorComponentProps) {
  const { t } = useI18n();
  return <LegalDocumentPage kind="terms" title={t("legal.kind.terms")} data={null} error={error} />;
}
