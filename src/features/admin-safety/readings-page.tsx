import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { RowActions } from "@/components/shell/row-actions";
import { filterOn, useTableFilters } from "@/components/shell/table-filters";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { badValueWords } from "@/lib/bad-value-words";
import { formatDate, formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { CodeList } from "./code-list";
import { SafetyConfirm } from "./safety-confirm";
import { SafetyTabs } from "./safety-tabs";
import {
  fetchSafetyReadings,
  markReading,
  safetyReadingsKey,
  MARK_BAD_VALUES,
  MARK_REFUSALS,
  REASON_MAX,
  SAFETY_READINGS_KEY,
  type SafetyReading,
} from "./safety-service";

const PAGE_KEY = "ethio.admin.safety.readings.pageSize";
const SIZES = [25, 50];
const LOCKED = ["ad"];
const PASS_WORDS = {
  rules: "admin.safety.log.pass.rules",
  first: "admin.safety.log.pass.first",
  second: "admin.safety.log.pass.second",
  appeal: "admin.safety.log.pass.appeal",
  person: "admin.safety.log.pass.person",
} as const satisfies Record<SafetyReading["pass"], MessageKey>;
const DECISION_WORDS = {
  pass: "admin.safety.log.decision.pass",
  reduce: "admin.safety.log.decision.reduce",
  refuse: "admin.safety.log.decision.refuse",
  hold: "admin.safety.log.decision.hold",
} as const satisfies Record<NonNullable<SafetyReading["decision"]>, MessageKey>;
const REASON_WORDS = {
  refusal: "admin.safety.readings.reason.refusal",
  disagreement: "admin.safety.readings.reason.disagreement",
  sample: "admin.safety.readings.reason.sample",
} as const satisfies Record<SafetyReading["reason"], MessageKey>;

export function SafetyReadingsPage() {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_screening_readings" });
  const mayOpenAd = !permissions.loading && permissions.mayCall({ door: "admin_listing_detail" });
  const mayMark = !permissions.loading && permissions.mayCall({ door: "admin_mark_reading" });
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-safetyReadings" className="min-w-0 space-y-4">
          <TableActions
            testid="safety-readings-header"
            title={t("admin.section.safetyReadings.title")}
          />
          <SafetyTabs active="readings" />
          {permissions.error == null ? null : (
            <FailureNotice
              error={permissions.error}
              testid="safety-readings-permissions-error"
              size="line"
            />
          )}
          {mayRead ? <ReadingsBody guard={guard} mayOpenAd={mayOpenAd} mayMark={mayMark} /> : null}
        </div>
      )}
    </StepUpGate>
  );
}

/** The table's kept size gates the first read; the door alone supplies rows and total. */
function ReadingsBody({
  guard,
  mayOpenAd,
  mayMark,
}: {
  guard: GuardFn;
  mayOpenAd: boolean;
  mayMark: boolean;
}) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const { page, setPage, pageSize, setPageSize, pageSizeOptions, ready } = useKeptPage(
    PAGE_KEY,
    25,
    SIZES,
  );
  const firstPage = () => setPage(0);
  const { filters, ready: filtersReady } = useTableFilters(
    "safety-readings",
    [
      {
        kind: "switch",
        id: "safety-readings-marked",
        chipKey: "marked",
        name: t("admin.safety.readings.marked"),
        kept: true,
      },
    ],
    { onAnyChange: firstPage },
  );
  const marked = filterOn(filters, "safety-readings-marked");
  const [hidden, toggleColumn] = useHiddenColumns("safety-readings");
  const [active, setActive] = useState<{ row: SafetyReading; mark: "right" | "wrong" } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const input = { marked, limit: pageSize, offset: page * pageSize };
  const query = useQuery({
    queryKey: safetyReadingsKey(input),
    queryFn: () => fetchSafetyReadings(input),
    enabled: ready && filtersReady,
  });
  const none = t("admin.safety.log.none");
  const hasRisk = query.data?.rows.some((row) => "risk" in row) === true;
  const columns: DataTableColumn<SafetyReading>[] = [
    {
      key: "ad",
      header: t("admin.safety.readings.col.ad"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) =>
        mayOpenAd ? (
          <Link
            to="/admin/listings/$listingId"
            params={{ listingId: row.listingId }}
            data-testid={`safety-readings-ad-${row.id}`}
            className="inline-flex min-h-11 items-center text-primary underline"
          >
            <CutText text={row.title} />
          </Link>
        ) : (
          <CutText text={row.title} />
        ),
    },
    {
      key: "market",
      header: t("admin.safety.readings.col.market"),
      priority: "secondary",
      size: "name",
      cell: (row) => formatCountryName(row.country, language),
    },
    {
      key: "pass",
      header: t("admin.safety.readings.col.pass"),
      priority: "primary",
      size: "short",
      cell: (row) => t(ownValue(PASS_WORDS, row.pass) ?? "admin.safety.log.none"),
    },
    {
      key: "decision",
      header: t("admin.safety.readings.col.decision"),
      priority: "primary",
      size: "short",
      cell: (row) =>
        t(
          row.decision === null
            ? "admin.safety.log.decision.none"
            : (ownValue(DECISION_WORDS, row.decision) ?? "admin.safety.log.decision.none"),
        ),
    },
    {
      key: "codes",
      header: t("admin.safety.readings.col.codes"),
      priority: "secondary",
      size: "text",
      cell: (row) => <CodeList codes={row.codes} />,
    },
    {
      key: "reason",
      header: t("admin.safety.readings.col.reason"),
      priority: "secondary",
      size: "short",
      cell: (row) => t(ownValue(REASON_WORDS, row.reason) ?? "admin.safety.log.none"),
    },
    {
      key: "applied",
      header: t("admin.safety.readings.col.applied"),
      priority: "detail",
      size: "date",
      cell: (row) =>
        row.appliedAt === null ? none : formatDate("dayTime", row.appliedAt, language),
    },
    {
      key: "mark",
      header: t("admin.safety.readings.col.mark"),
      priority: "primary",
      size: "text",
      cell: (row) => (
        <div className="min-w-0 space-y-1">
          <p>
            {t(
              row.mark === null
                ? "admin.safety.readings.mark.none"
                : row.mark === "right"
                  ? "admin.safety.readings.mark.right"
                  : "admin.safety.readings.mark.wrong",
            )}
          </p>
          {row.markedAt === null ? null : <p>{formatDate("dayTime", row.markedAt, language)}</p>}
          {row.markedByName === null ? null : (
            <p className="truncate" title={row.markedByName} data-testid="safety-readings-marker">
              {row.markedByName}
            </p>
          )}
        </div>
      ),
    },
    ...(hasRisk
      ? [
          {
            key: "risk",
            header: t("admin.safety.readings.col.risk"),
            priority: "detail" as const,
            size: "short" as const,
            cell: (row: SafetyReading) =>
              row.risk == null ? none : formatNumber(row.risk, language, "exact"),
          },
        ]
      : []),
  ];
  const open = (row: SafetyReading, mark: "right" | "wrong") => {
    setProblem(null);
    setNotice(null);
    setActive({ row, mark });
  };
  const write = async (reason: string) => {
    if (active === null) return;
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => markReading({ verdict: active.row.id, mark: active.mark, reason }));
      await refreshAfterWrite(client, { queryKey: SAFETY_READINGS_KEY });
      setActive(null);
      setNotice(t("admin.safety.readings.done"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[safety] reading act failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = readRefusal(error, MARK_REFUSALS);
        if (refusal.key === "admin.safety.readings.error.unknownReading")
          await refreshAfterWrite(client, { queryKey: SAFETY_READINGS_KEY });
        const bad = badValueWords(error, MARK_BAD_VALUES);
        setProblem(bad === null ? refusalText(refusal, t, { max: REASON_MAX }, language) : t(bad));
      }
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <ActionMessage testid="safety-readings-notice" tone="done" text={notice} />
      <DataTable<SafetyReading>
        caption={t("admin.section.safetyReadings.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.safety.readings", next: { section: "safetyLog" } }}
        serverPage={{
          rows: query.data?.rows,
          busy: query.isFetching,
          first: page === 0,
          onFirst: () => setPage(0),
        }}
        rowKey={(row) => row.id}
        rowTestId={(row) => `safety-readings-row-${row.id}`}
        cardUntil="lg"
        loading={query.isLoading || !ready || !filtersReady}
        loadingState={<LoadingState testid="safety-readings-loading" label={t("common.loading")} />}
        error={query.error}
        errorState={t("admin.safety.readings.read")}
        retry={() => void query.refetch()}
        emptyState={
          <p data-testid="safety-readings-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.readings.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="safety-readings-toolbar"
            filters={<FiltersButton testid="safety-readings-filters" filters={filters} />}
            chips={<FilterChips testid="safety-readings-chips" filters={filters} />}
            columns={
              <ColumnsButton
                testid="safety-readings-columns"
                columns={columns.map((column) => ({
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
        rowActions={
          mayMark
            ? (row) => (
                <RowActions
                  testid={`safety-readings-actions-${row.id}`}
                  name={row.title}
                  more={[
                    {
                      key: "right",
                      label: t("admin.safety.readings.action.right"),
                      onSelect: () => open(row, "right"),
                    },
                    {
                      key: "wrong",
                      label: t("admin.safety.readings.action.wrong"),
                      onSelect: () => open(row, "wrong"),
                    },
                  ]}
                />
              )
            : undefined
        }
        pagination={
          <DataTablePagination
            testid="safety-readings-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={query.isFetching ? undefined : query.data?.total}
            onPrevious={() => setPage((value) => Math.max(0, value - 1))}
            onNext={() => setPage((value) => value + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
      />
      {active === null ? null : (
        <SafetyConfirm
          testid="safety-reading-mark"
          open
          title={t(
            active.mark === "right"
              ? "admin.safety.readings.confirm.right"
              : "admin.safety.readings.confirm.wrong",
          )}
          body={<CutText text={active.row.title} />}
          action={t(
            active.mark === "right"
              ? "admin.safety.readings.action.right"
              : "admin.safety.readings.action.wrong",
          )}
          busy={busy}
          refusal={problem}
          onCancel={() => setActive(null)}
          onConfirm={(reason) => void write(reason)}
        />
      )}
    </>
  );
}
