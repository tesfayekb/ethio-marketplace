import { useQuery } from "@tanstack/react-query";

import { PageShell } from "@/components/layout/page-shell";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";

import { GENERAL_REASON, sellerWords } from "./seller-words";
import {
  readScreeningReasons,
  SCREENING_REASONS_KEY,
  type ScreeningReason,
} from "./screening-reasons";

/**
 * Stage 2 part C (DEC-440) — WHY AN AD IS REFUSED. The public reader names only codes; every
 * sentence is our fixed catalogue wording. Rules come first, then edits. A code added later gets
 * the general sentence and no fix line; a severe or unknown kind is never drawn.
 */
export function WhyRefusedPage() {
  const { t } = useI18n();
  const query = useQuery({ queryKey: SCREENING_REASONS_KEY, queryFn: readScreeningReasons });
  return (
    <PageShell as="main" width="reading" data-testid="why-refused-page" className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-foreground">{t("whyRefused.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("whyRefused.intro")}</p>
      </header>
      {query.isPending ? (
        <LoadingState
          label={t("common.loading")}
          shape="rows"
          rows={5}
          testid="why-refused-loading"
        />
      ) : query.isError ? (
        <FailureNotice
          error={query.error}
          testid="why-refused-error"
          subject={t("whyRefused.title")}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <ReasonGroups rows={query.data} />
      )}
      <p className="text-sm text-foreground">{t("whyRefused.whatYouCanDo")}</p>
    </PageShell>
  );
}

function ReasonGroups({ rows }: { rows: readonly ScreeningReason[] }) {
  const { t } = useI18n();
  const rules = rows.filter((row) => row.kind === "rule");
  const fixable = rows.filter((row) => row.kind === "fixable");
  if (rules.length + fixable.length === 0)
    return (
      <p data-testid="why-refused-empty" className="text-sm text-muted-foreground">
        {t("common.empty")}
      </p>
    );
  return (
    <div className="space-y-6">
      <ReasonSection kind="rule" title={t("whyRefused.rules")} rows={rules} />
      <ReasonSection kind="fixable" title={t("whyRefused.fixable")} rows={fixable} />
    </div>
  );
}

function ReasonSection({
  kind,
  title,
  rows,
}: {
  kind: "rule" | "fixable";
  title: string;
  rows: readonly ScreeningReason[];
}) {
  if (rows.length === 0) return null;
  return (
    <section
      data-testid={kind === "rule" ? "why-refused-rules" : "why-refused-fixable"}
      aria-labelledby={`why-refused-${kind}-title`}
    >
      <h2 id={`why-refused-${kind}-title`} className="text-lg font-semibold text-foreground">
        {title}
      </h2>
      <ul className="mt-3 space-y-4">
        {rows.map((row) => (
          <ReasonRow key={row.code} row={row} />
        ))}
      </ul>
    </section>
  );
}

function ReasonRow({ row }: { row: ScreeningReason }) {
  const { t } = useI18n();
  const words = sellerWords(row.code);
  return (
    <li data-testid="why-refused-reason" className="min-w-0 space-y-1">
      <p className="text-sm font-medium text-foreground">{t(words?.reason ?? GENERAL_REASON)}</p>
      {words === null ? null : <p className="text-sm text-muted-foreground">{t(words.fix)}</p>}
    </li>
  );
}
