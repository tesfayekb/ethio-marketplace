import { createFileRoute } from "@tanstack/react-router";

import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { refreshPage } from "@/lib/on-demand-failure";
import { pageHead } from "@/lib/page-head";

/**
 * REQ-039 (Lovable L7) — THE OFFLINE PAGE. The service worker (public/sw.js) stores this page at
 * install and answers it when a page's network read fails; Try again reads the page afresh.
 * Never indexed.
 */
export const Route = createFileRoute("/offline")({
  head: () => ({
    meta: [
      ...pageHead("head.site.pattern.title", "offline.body", "offline.title", null).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OfflinePage,
});

function OfflinePage() {
  const { t } = useI18n();
  return (
    <PageShell as="main" width="narrow" data-testid="offline-page">
      <h1 className="text-xl font-semibold text-foreground">{t("offline.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("offline.body")}</p>
      <Button
        type="button"
        className="mt-6 min-h-11 w-full"
        data-testid="offline-try-again"
        onClick={refreshPage}
      >
        {t("common.tryAgain")}
      </Button>
    </PageShell>
  );
}
