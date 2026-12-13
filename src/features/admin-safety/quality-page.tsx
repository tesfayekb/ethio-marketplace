import { CARD_SURFACE } from "@/components/layout/surface";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { TableActions } from "@/components/shell/table-actions";
import { LoadingState } from "@/components/ui/loading-state";
import { useLanguageName } from "@/i18n/language-name";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { cn } from "@/lib/utils";

import { SafetyTabs } from "./safety-tabs";
import {
  languageRowsOf,
  runHolds,
  runScore,
  useAdTranslationJobs,
  useScreeningTests,
  type LanguageRow,
  type TestSetKind,
} from "./safety-service";
import { TEST_RUN_STATE_WORDS } from "./test-set-words";

const PAGE_KEY = "ethio.admin.safety.quality.pageSize";
const TABLE_ID = "admin-safety-quality";
const LOCKED = ["language"];

/**
 * Lane LQ — Admin › AI and safety › Quality: read only, for every viewer of the sets' reader. One
 * row for each language and market: the newest closed test run's verdict, right answers of total
 * and share, and the newest closed attack run's verdict, right answers, share and holds held,
 * each with its time.
 */
export function SafetyQualityPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  return (
    <div data-testid="admin-section-safetyQuality" className="min-w-0 space-y-6">
      <TableActions testid="safety-quality-header" title={t("admin.safety.quality.title")} />
      <SafetyTabs active="quality" />
      <section
        data-testid="safety-quality-about"
        aria-labelledby="safety-quality-about-title"
        className={cn(CARD_SURFACE, "min-w-0 space-y-2 p-4 text-sm")}
      >
        <h2 id="safety-quality-about-title" className="font-semibold text-foreground">
          {t("admin.safety.about.title")}
        </h2>
        <ul className="list-disc space-y-1 ps-5 text-muted-foreground">
          <li>{t("admin.safety.about.noTraining")}</li>
          <li>{t("admin.safety.about.testSet")}</li>
          <li>{t("admin.safety.about.sealed")}</li>
        </ul>
      </section>
      {error === null || error === undefined ? null : (
        <FailureNotice error={error} testid="safety-quality-permissions-error" size="line" />
      )}
      {!loading && mayCall({ door: "admin_screening_tests" }) ? <QualityBody /> : null}
      {!loading && mayCall({ door: "admin_ad_translation_jobs" }) ? <AdTranslationCounts /> : null}
    </div>
  );
}

function QualityBody() {
  const { t, tv, language } = useI18n();
  const nameOf = useLanguageName();
  const tests = useScreeningTests(true);
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);
  const rows = tests.data === undefined ? undefined : languageRowsOf(tests.data);
  const num = (value: number) => formatNumber(value, language);

  const cell = (row: LanguageRow, kind: TestSetKind) => {
    const run = row[kind]?.last ?? null;
    const id = `safety-quality-${row.language}-${row.country}-${kind}`;
    if (run === null)
      return (
        <span className="text-muted-foreground" data-testid={id}>
          {t("admin.safety.quality.noRun")}
        </span>
      );
    const score = runScore(run);
    const holds = runHolds(run);
    return (
      <div className="min-w-0 space-y-1 text-sm" data-testid={id}>
        <p className="font-medium" data-testid={`${id}-state`}>
          {t(TEST_RUN_STATE_WORDS[run.state])}
        </p>
        <p data-testid={`${id}-score`}>
          {tv("admin.safety.quality.score", {
            right: num(score.right),
            total: num(score.total),
            share: formatNumber(Math.round(score.share * 100) / 100, language, "percent"),
          })}
        </p>
        {kind === "attack" ? (
          <p data-testid={`${id}-held`}>
            {tv("admin.safety.quality.held", { held: num(holds.held), holds: num(holds.holds) })}
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground" data-testid={`${id}-when`}>
          {tv("admin.safety.quality.when", {
            when: formatDate("dayTime", run.finishedAt, language),
          })}
        </p>
      </div>
    );
  };

  const allColumns: DataTableColumn<LanguageRow>[] = [
    {
      key: "language",
      header: t("admin.safety.languages.col.language"),
      cell: (row) => <span className="font-medium">{nameOf(row.language)}</span>,
      priority: "primary",
      size: "name",
      card: "title",
    },
    {
      key: "market",
      header: t("admin.safety.languages.col.market"),
      cell: (row) => formatCountryName(row.country, language),
      priority: "primary",
      size: "short",
      card: "sub",
    },
    {
      key: "test",
      header: t("admin.safety.quality.col.test"),
      cell: (row) => cell(row, "test"),
      priority: "secondary",
      size: "text",
    },
    {
      key: "attack",
      header: t("admin.safety.quality.col.attack"),
      cell: (row) => cell(row, "attack"),
      priority: "secondary",
      size: "text",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);

  return (
    <section className="min-w-0 space-y-4">
      <p className="text-sm text-muted-foreground">{t("admin.safety.quality.intro")}</p>
      <DataTable<LanguageRow>
        columns={columns}
        rows={rows ?? []}
        loading={tests.isPending}
        loadingState={<LoadingState testid="safety-quality-loading" label={t("common.loading")} />}
        error={tests.error ?? undefined}
        retry={() => void tests.refetch()}
        rowKey={(row) => `${row.language}|${row.country}`}
        rowTestId={(row) => `safety-quality-row-${row.language}-${row.country}`}
        caption={t("admin.safety.quality.title")}
        guide={{ prefix: "admin.safety.quality", next: { section: "safetyLanguages" } }}
        toolbar={
          <TableToolbar
            testid="safety-quality-toolbar"
            columns={
              <ColumnsButton
                testid="safety-quality-columns"
                columns={allColumns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: LOCKED.includes(column.key),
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
            testid="safety-quality-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={rows?.length}
            onPrevious={() => setPage((current) => Math.max(0, current - 1))}
            onNext={() => setPage((current) => current + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-quality-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.quality.empty")}
          </p>
        }
      />
    </section>
  );
}

/**
 * Stage 2 C2 — the ad translation queue's counts (cursor-stage2-b9's `admin_ad_translation_jobs`):
 * translated, waiting or in progress, and failed after three tries, with the failed ones by
 * language. Counts only: no ad, no text and no person. A failed read says so and offers a retry.
 */
function AdTranslationCounts() {
  const { t, tv, language } = useI18n();
  const nameOf = useLanguageName();
  const jobs = useAdTranslationJobs(true);
  const num = (value: number) => formatNumber(value, language);
  return (
    <section className="min-w-0 space-y-2" data-testid="safety-quality-ads">
      <h2 className="text-base font-semibold">{t("admin.safety.quality.ads.title")}</h2>
      {jobs.isPending ? (
        <LoadingState testid="safety-quality-ads-loading" label={t("common.loading")} />
      ) : jobs.error !== null ? (
        <FailureNotice
          error={jobs.error}
          testid="safety-quality-ads-error"
          size="line"
          onRetry={() => void jobs.refetch()}
        />
      ) : (
        <div className="space-y-1 text-sm">
          <p data-testid="safety-quality-ads-done">
            {tv("admin.safety.quality.ads.done", {
              count: num(jobs.data.byState.done + jobs.data.byState.same),
            })}
          </p>
          <p data-testid="safety-quality-ads-waiting">
            {tv("admin.safety.quality.ads.waiting", {
              count: num(jobs.data.byState.queued + jobs.data.byState.claimed),
            })}
          </p>
          <p data-testid="safety-quality-ads-failed">
            {tv("admin.safety.quality.ads.stopped", { count: num(jobs.data.byState.failed) })}
          </p>
          {jobs.data.failedByLanguage.length === 0 ? null : (
            <ul className="space-y-1" data-testid="safety-quality-ads-languages">
              {jobs.data.failedByLanguage.map((row) => (
                <li key={row.language} data-testid={`safety-quality-ads-language-${row.language}`}>
                  {tv("admin.safety.quality.ads.language", {
                    language: nameOf(row.language),
                    count: num(row.count),
                  })}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default SafetyQualityPage;
