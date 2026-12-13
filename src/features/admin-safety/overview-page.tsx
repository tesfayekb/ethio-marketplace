import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { CARD_SURFACE } from "@/components/layout/surface";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { LoadingState } from "@/components/ui/loading-state";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { dateFormatter, formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { relativeTime } from "@/lib/relative-time";

import { BAND_KEY, DECISION_KEY, FAILURE_KEY, STAGE_KEY } from "./overview-words";
import { SafetyTabs } from "./safety-tabs";
import { StartHere } from "./start-here";
import {
  useSafetyOverview,
  type DecisionCount,
  type FailedJob,
  type JobsWaitingRow,
  type SafetyOverview,
  type Waiting,
} from "./safety-service";

/** Stage 2 screens, part A — ADMIN › AI AND SAFETY › OVERVIEW. */
export function SafetyOverviewPage() {
  const { t } = useI18n();
  const { mayCall, loading } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_screening_overview" });
  const overview = useSafetyOverview(mayRead);
  return (
    <div data-testid="admin-section-safety" className="min-w-0 space-y-6">
      <TableActions testid="safety-header" title={t("admin.section.safety.title")} />
      <SafetyTabs active="overview" />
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

function mappedWord(
  map: Readonly<Record<string, MessageKey>>,
  value: string,
  t: (key: MessageKey) => string,
): string {
  const key = ownValue(map, value);
  return key === undefined ? value : t(key);
}

function Decisions({ rows }: { rows: readonly DecisionCount[] }) {
  const { t, tv, language } = useI18n();
  if (rows.length === 0) return <p>{t("admin.safety.overview.noDecisions")}</p>;
  return (
    <ul className="space-y-1 text-base font-normal">
      {rows.map((row) => (
        <li key={row.decision} data-testid={`safety-overview-decision-${row.decision}`}>
          {tv("admin.safety.overview.decisionCount", {
            decision: mappedWord(DECISION_KEY, row.decision, t),
            count: formatNumber(row.count, language),
          })}
        </li>
      ))}
    </ul>
  );
}

function OverviewBody({ overview }: { overview: SafetyOverview }) {
  const { t, tv, language } = useI18n();
  const number = (value: number) => formatNumber(value, language);
  const ago = (seconds: number) =>
    relativeTime(new Date(Date.now() - seconds * 1000).toISOString(), language);
  const waitingText = (row: Waiting) =>
    row.oldestSeconds === null || row.count === 0
      ? number(row.count)
      : tv("admin.safety.overview.waitingOldest", {
          count: number(row.count),
          oldest: ago(row.oldestSeconds),
        });
  const onOff = (on: boolean) => t(on ? "admin.safety.overview.on" : "admin.safety.overview.off");

  return (
    <div className="min-w-0 space-y-6">
      <StartHere overview={overview} />
      <section className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Tile testid="safety-overview-switch-site" label={t("admin.safety.overview.marketsOn")}>
          {overview.markets.length === 0
            ? t("admin.safety.overview.noMarkets")
            : tv("admin.safety.overview.marketsOnCount", {
                on: number(overview.markets.filter((market) => market.on).length),
                total: number(overview.markets.length),
              })}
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
          <Decisions rows={overview.decided1d} />
        </Tile>
        <Tile testid="safety-overview-decided-7d" label={t("admin.safety.overview.decided7d")}>
          <Decisions rows={overview.decided7d} />
        </Tile>
        <Tile testid="safety-overview-share" label={t("admin.safety.overview.share")}>
          {overview.automaticShare7d === null
            ? t("admin.safety.overview.shareNone")
            : tv("admin.safety.overview.shareValue", {
                percent: formatNumber(overview.automaticShare7d, language, "percent"),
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
                  market: formatCountryName(market.country, language),
                  state: onOff(market.on),
                })}
              </li>
            ))}
          </ul>
        )}
      </section>

      <WaitingCards
        rows={overview.jobsWaiting}
        anyMarketOn={overview.markets.some((market) => market.on)}
      />
      <FailedTable
        total={overview.jobsFailed.count}
        rows={overview.jobsFailed.rows}
        when={(iso) => dateFormatter("dayTimeNumeric", language).format(new Date(iso))}
      />
    </div>
  );
}

function orderOf(map: Readonly<Record<string, MessageKey>>, value: string): number {
  const keys = Object.keys(map);
  const found = keys.indexOf(value);
  return found === -1 ? keys.length : found;
}

function WaitingCards({
  rows,
  anyMarketOn,
}: {
  rows: readonly JobsWaitingRow[];
  anyMarketOn: boolean;
}) {
  const { t, tv, language } = useI18n();
  const { mayCall } = useMayCall();
  const ordered = rows
    .map((row, index) => ({ row, index }))
    .sort(
      (a, b) =>
        orderOf(STAGE_KEY, a.row.stage) - orderOf(STAGE_KEY, b.row.stage) ||
        orderOf(BAND_KEY, a.row.band) - orderOf(BAND_KEY, b.row.band) ||
        a.index - b.index,
    );
  const stages = new Map<string, JobsWaitingRow[]>();
  for (const { row } of ordered) stages.set(row.stage, [...(stages.get(row.stage) ?? []), row]);
  return (
    <section data-testid="safety-overview-waiting" className="min-w-0 space-y-3">
      <TableActions
        testid="safety-overview-waiting-header"
        level="h2"
        title={t("admin.safety.overview.waiting")}
      />
      {anyMarketOn || ordered.length === 0 ? null : (
        <p data-testid="safety-overview-waiting-person" className="min-w-0 text-sm">
          {t("admin.safety.overview.waitingPerson")}{" "}
          {mayCall({ door: "admin_screening_queue" }) ? (
            <Link
              to="/admin/screening"
              data-testid="safety-overview-queue-link"
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              {t("admin.section.screening.title")}
            </Link>
          ) : null}
        </p>
      )}
      {ordered.length === 0 ? (
        <p data-testid="safety-overview-waiting-empty" className="text-sm text-muted-foreground">
          {t("admin.safety.overview.waitingNone")}
        </p>
      ) : (
        <ul className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[...stages].map(([stage, bands]) => (
            <li
              key={stage}
              data-testid={`safety-overview-waiting-stage-${stage}`}
              className={`${CARD_SURFACE} min-w-0 space-y-2 p-4`}
            >
              <h3 className="text-sm font-semibold">{mappedWord(STAGE_KEY, stage, t)}</h3>
              <ul className="space-y-1 text-sm">
                {bands.map((row) => (
                  <li
                    key={row.band}
                    data-testid={`safety-overview-waiting-${row.stage}-${row.band}`}
                  >
                    {tv("admin.safety.overview.waitingBand", {
                      band: mappedWord(BAND_KEY, row.band, t),
                      count: formatNumber(row.count, language),
                    })}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const FAILED_PAGE_KEY = "ethio.admin.safety.overview.failed.pageSize";
const FAILED_TABLE_ID = "admin-safety-overview-failed";
const FAILED_LOCKED = ["stage", "failure"];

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
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(FAILED_PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(FAILED_TABLE_ID);
  const allColumns: DataTableColumn<FailedJob>[] = [
    {
      key: "stage",
      header: t("admin.safety.overview.col.stage"),
      cell: (row) => mappedWord(STAGE_KEY, row.stage, t),
      priority: "primary",
      size: "text",
      card: "title",
    },
    {
      key: "failure",
      header: t("admin.safety.overview.col.failure"),
      cell: (row) => (
        <span
          data-testid={`safety-overview-failed-text-${row.jobId}`}
          className="min-w-0 break-words"
        >
          {row.failure === null
            ? t("admin.safety.overview.failureNoneRecorded")
            : mappedWord(FAILURE_KEY, row.failure, t)}
        </span>
      ),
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
  const columns = visibleColumns(allColumns, hidden, FAILED_LOCKED);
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
        guide={{ prefix: "admin.safety.overview.failed", next: { section: "safety" } }}
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-overview-failed-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.overview.failedNone")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="safety-overview-failed-toolbar"
            columns={
              <ColumnsButton
                testid="safety-overview-failed-columns"
                columns={allColumns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: FAILED_LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="safety-overview-failed-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={rows.length}
            onPrevious={() => setPage((current) => Math.max(0, current - 1))}
            onNext={() => setPage((current) => current + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
      />
    </section>
  );
}

export default SafetyOverviewPage;
