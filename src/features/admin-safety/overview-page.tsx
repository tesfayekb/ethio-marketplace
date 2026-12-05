import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import { CARD_SURFACE } from "@/components/layout/surface";
import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { dateFormatter, formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { relativeTime } from "@/lib/relative-time";

import { BAND_KEY, DECISION_KEY, STAGE_KEY } from "./overview-words";
import {
  useSafetyOverview,
  type DecisionCount,
  type FailedJob,
  type JobsWaitingRow,
  type SafetyOverview,
  type Waiting,
} from "./safety-service";

/**
 * Stage 2 screens, part A (A2) — ADMIN › AI AND SAFETY › OVERVIEW. It draws what
 * `admin_screening_overview` answers and nothing it does not; it has no control. The /admin layout
 * owns the page's gate (the section's door); the read runs only when that door may be called. A
 * failed read is the one failure notice, handed the read's own failure. Today's AI spend is the AI
 * page's: a link there, never its read here (decision 3).
 *
 * Testids: `admin-section-safety`, `safety-overview-loading`, `safety-overview-error`,
 * `safety-overview-<tile>`, `safety-overview-market-<country>`, `safety-overview-waiting`,
 * `safety-overview-failed`, `safety-overview-failed-<job>`, `safety-overview-failed-more-<job>`,
 * `safety-overview-ai-link`.
 */
export function SafetyOverviewPage() {
  const { t } = useI18n();
  const { mayCall, loading } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_screening_overview" });
  const overview = useSafetyOverview(mayRead);
  return (
    <div data-testid="admin-section-safety" className="min-w-0 space-y-6">
      <TableActions testid="safety-header" title={t("admin.section.safety.title")} />
      {overview.isLoading || loading ? (
        <LoadingState testid="safety-overview-loading" label={t("common.loading")} />
      ) : overview.error ? (
        <FailureNotice
          testid="safety-overview-error"
          error={overview.error}
          onRetry={() => void overview.refetch()}
        />
      ) : overview.data ? (
        <OverviewBody overview={overview.data} />
      ) : null}
    </div>
  );
}

function Tile({ testid, label, children }: { testid: string; label: string; children: ReactNode }) {
  return (
    <div data-testid={testid} className={`${CARD_SURFACE} min-w-0 space-y-1 p-4`}>
      <h2 className="text-sm text-muted-foreground">{label}</h2>
      <div className="min-w-0 break-words text-lg font-semibold text-foreground">{children}</div>
    </div>
  );
}

function OverviewBody({ overview }: { overview: SafetyOverview }) {
  const { t, tv, language } = useI18n();
  const number = (value: number) => formatNumber(value, language);
  const word = (map: Readonly<Record<string, Parameters<typeof t>[0]>>, value: string) => {
    const key = ownValue(map, value);
    return key === undefined ? value : t(key);
  };
  const ago = (seconds: number) =>
    relativeTime(new Date(Date.now() - seconds * 1000).toISOString(), language);
  const waitingText = (row: Waiting) =>
    row.oldestSeconds === null || row.count === 0
      ? number(row.count)
      : tv("admin.safety.overview.waitingOldest", {
          count: number(row.count),
          oldest: ago(row.oldestSeconds),
        });
  const decisionsText = (rows: readonly DecisionCount[]) =>
    rows.length === 0
      ? t("admin.safety.overview.noDecisions")
      : rows.map((row) => `${word(DECISION_KEY, row.decision)} ${number(row.count)}`).join(" · ");
  const onOff = (on: boolean) => t(on ? "admin.safety.overview.on" : "admin.safety.overview.off");

  return (
    <div className="min-w-0 space-y-6">
      <section className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Tile testid="safety-overview-switch-site" label={t("admin.safety.overview.siteSwitch")}>
          {overview.siteSwitch === null
            ? t("admin.safety.overview.notSet")
            : onOff(overview.siteSwitch)}
        </Tile>
        <Tile testid="safety-overview-pass-marks" label={t("admin.safety.overview.passMarks")}>
          {t(
            overview.passMarksSet
              ? "admin.safety.overview.passMarksSet"
              : "admin.safety.overview.passMarksUnset",
          )}
        </Tile>
        <Tile testid="safety-overview-held" label={t("admin.safety.overview.held")}>
          {waitingText(overview.held)}
        </Tile>
        <Tile testid="safety-overview-appeals" label={t("admin.safety.overview.appeals")}>
          {waitingText(overview.appealsForPerson)}
        </Tile>
        <Tile testid="safety-overview-decided-1d" label={t("admin.safety.overview.decided1d")}>
          {decisionsText(overview.decided1d)}
        </Tile>
        <Tile testid="safety-overview-decided-7d" label={t("admin.safety.overview.decided7d")}>
          {decisionsText(overview.decided7d)}
        </Tile>
        <Tile testid="safety-overview-share" label={t("admin.safety.overview.share")}>
          {overview.automaticShare7d === null
            ? t("admin.safety.overview.shareNone")
            : tv("admin.safety.overview.shareValue", {
                percent: formatNumber(Math.round(overview.automaticShare7d * 1000) / 10, language),
                automatic: number(overview.automatic7d),
                person: number(overview.person7d),
              })}
        </Tile>
        <Tile testid="safety-overview-blocked" label={t("admin.safety.overview.blocked")}>
          {number(overview.blocked1d)}
        </Tile>
        <Tile testid="safety-overview-spend" label={t("admin.safety.overview.spend")}>
          <Link
            to="/admin/ai"
            data-testid="safety-overview-ai-link"
            className="inline-flex min-h-11 items-center text-base text-primary underline"
          >
            {t("admin.safety.overview.spendLink")}
          </Link>
        </Tile>
      </section>

      <section data-testid="safety-overview-markets" className="min-w-0 space-y-2">
        <h2 className="text-base font-semibold">{t("admin.safety.overview.markets")}</h2>
        {overview.markets.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("admin.safety.overview.noMarkets")}</p>
        ) : (
          <ul className="flex min-w-0 flex-wrap gap-2">
            {overview.markets.map((market) => (
              <li
                key={market.country}
                data-testid={`safety-overview-market-${market.country}`}
                data-on={market.on ? "1" : "0"}
                className={`${CARD_SURFACE} px-3 py-2 text-sm`}
              >
                {tv("admin.safety.overview.marketState", {
                  market: market.country,
                  state: onOff(market.on),
                })}
              </li>
            ))}
          </ul>
        )}
      </section>

      <WaitingTable rows={overview.jobsWaiting} />
      <FailedTable
        total={overview.jobsFailed.count}
        rows={overview.jobsFailed.rows}
        when={(iso) => dateFormatter("dayTimeNumeric", language).format(new Date(iso))}
      />
    </div>
  );
}

function WaitingTable({ rows }: { rows: readonly JobsWaitingRow[] }) {
  const { t, language } = useI18n();
  const word = (map: Readonly<Record<string, Parameters<typeof t>[0]>>, value: string) => {
    const key = ownValue(map, value);
    return key === undefined ? value : t(key);
  };
  const columns: DataTableColumn<JobsWaitingRow>[] = [
    {
      key: "stage",
      header: t("admin.safety.overview.col.stage"),
      cell: (row) => word(STAGE_KEY, row.stage),
      priority: "primary",
      size: "text",
      card: "title",
    },
    {
      key: "band",
      header: t("admin.safety.overview.col.band"),
      cell: (row) => word(BAND_KEY, row.band),
      priority: "primary",
      size: "text",
    },
    {
      key: "count",
      header: t("admin.safety.overview.col.count"),
      cell: (row) => formatNumber(row.count, language),
      priority: "primary",
      size: "short",
    },
  ];
  return (
    <section className="min-w-0 space-y-3">
      <TableActions
        testid="safety-overview-waiting-header"
        level="h2"
        title={t("admin.safety.overview.waiting")}
      />
      <DataTable<JobsWaitingRow>
        columns={columns}
        rows={[...rows]}
        rowKey={(row) => `${row.stage}|${row.band}`}
        rowTestId={(row) => `safety-overview-waiting-${row.stage}-${row.band}`}
        caption={t("admin.safety.overview.waiting")}
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-overview-waiting-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.overview.waitingNone")}
          </p>
        }
      />
    </section>
  );
}

function FailureText({ job }: { job: FailedJob }) {
  const { t } = useI18n();
  const [whole, setWhole] = useState(false);
  return (
    <div className="min-w-0 space-y-1">
      <p
        data-testid={`safety-overview-failed-text-${job.jobId}`}
        className={whole ? "whitespace-pre-wrap break-words" : "truncate"}
      >
        {job.failure}
      </p>
      {job.failure.length > 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="touch"
          aria-expanded={whole}
          data-testid={`safety-overview-failed-more-${job.jobId}`}
          onClick={() => setWhole((open) => !open)}
        >
          {t(whole ? "admin.safety.overview.failureLess" : "admin.safety.overview.failureMore")}
        </Button>
      ) : null}
    </div>
  );
}

function FailedTable({
  total,
  rows,
  when,
}: {
  total: number;
  rows: readonly FailedJob[];
  when: (iso: string) => string;
}) {
  const { t, tv, language } = useI18n();
  const word = (value: string) => {
    const key = ownValue(STAGE_KEY, value);
    return key === undefined ? value : t(key);
  };
  const columns: DataTableColumn<FailedJob>[] = [
    {
      key: "stage",
      header: t("admin.safety.overview.col.stage"),
      cell: (row) => word(row.stage),
      priority: "primary",
      size: "text",
      card: "title",
    },
    {
      key: "failure",
      header: t("admin.safety.overview.col.failure"),
      cell: (row) => <FailureText job={row} />,
      priority: "primary",
      size: "text",
    },
    {
      key: "tries",
      header: t("admin.safety.overview.col.tries"),
      cell: (row) => formatNumber(row.tries, language),
      priority: "secondary",
      size: "short",
    },
    {
      key: "at",
      header: t("admin.safety.overview.col.at"),
      cell: (row) => when(row.at),
      priority: "secondary",
      size: "date",
    },
  ];
  return (
    <section data-testid="safety-overview-failed" className="min-w-0 space-y-3">
      <TableActions
        testid="safety-overview-failed-header"
        level="h2"
        title={tv("admin.safety.overview.failed", { count: formatNumber(total, language) })}
      />
      <DataTable<FailedJob>
        columns={columns}
        rows={[...rows]}
        rowKey={(row) => row.jobId}
        rowTestId={(row) => `safety-overview-failed-${row.jobId}`}
        caption={t("admin.safety.overview.failedCaption")}
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-overview-failed-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.overview.failedNone")}
          </p>
        }
      />
    </section>
  );
}

export default SafetyOverviewPage;
