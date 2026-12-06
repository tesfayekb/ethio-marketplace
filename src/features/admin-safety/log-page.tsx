import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { filterDates, filterValues, useTableFilters } from "@/components/shell/table-filters";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { Button } from "@/components/ui/button";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { todayIso } from "@/components/shell/date-day";
import { formatDate } from "@/lib/format";

import { LOG_DECISION_WORDS, useLogColumns } from "./log-columns";
import {
  fetchSafetyLog,
  safetyLogKey,
  type LogFilters,
  type SafetyVerdict,
} from "./safety-service";
import { SafetyTabs } from "./safety-tabs";

const LOCKED = ["when"];
const DECISIONS = ["pass", "reduce", "refuse", "hold"] as const;

export function SafetyLogPage({ ad, onEveryAd }: { ad?: string; onEveryAd: () => void }) {
  const { t, language } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_screening_log" });
  const mayOpenAd = !permissions.loading && permissions.mayCall({ door: "admin_listing_detail" });
  const [hidden, toggleColumn] = useHiddenColumns("safety-log");
  const [offset, setOffset] = useState(0);
  const [previous, setPrevious] = useState<number[]>([]);
  const firstPage = () => {
    setOffset(0);
    setPrevious([]);
  };
  const { filters, ready } = useTableFilters(
    "safety-log",
    [
      {
        kind: "select",
        id: "safety-log-decision",
        chipKey: "decision",
        name: t("admin.safety.log.filter.decision"),
        kept: true,
        choices: { fixed: true },
        options: DECISIONS.map((value) => ({ value, label: t(LOG_DECISION_WORDS[value]) })),
      },
      {
        kind: "dates",
        id: "safety-log-dates",
        chipKey: "dates",
        kept: true,
        fromLabel: t("admin.safety.log.filter.from"),
        toLabel: t("admin.safety.log.filter.to"),
        maxDate: todayIso(),
      },
    ],
    { onAnyChange: firstPage },
  );
  const picked = filterValues(filters, "safety-log-decision")[0];
  const decision = DECISIONS.find((value) => value === picked);
  const { from, to } = filterDates(filters, "safety-log-dates");
  const inputs: LogFilters = {
    ...(ad === undefined ? {} : { ad }),
    ...(decision === undefined ? {} : { decision }),
    ...(from === "" ? {} : { from }),
    ...(to === "" ? {} : { to }),
    offset,
  };
  const query = useQuery({
    queryKey: safetyLogKey(inputs),
    queryFn: () => fetchSafetyLog(inputs),
    enabled: mayRead && ready,
  });
  const facts = useLogColumns(mayOpenAd, query.data?.rows.some((row) => "risk" in row) === true);
  const columns: DataTableColumn<SafetyVerdict>[] = [
    {
      key: "when",
      header: t("admin.safety.log.col.when"),
      priority: "primary",
      size: "date",
      card: "title",
      cell: (row) => formatDate("dayTime", row.at, language),
    },
    ...facts,
  ];
  const title = t("admin.section.safetyLog.title");
  return (
    <div data-testid="admin-section-safetyLog" className="min-w-0 space-y-4">
      <TableActions testid="safety-log-header" title={title} />
      <SafetyTabs active="log" />
      {permissions.error == null ? null : (
        <FailureNotice
          error={permissions.error}
          testid="safety-log-permissions-error"
          size="line"
        />
      )}
      {mayRead ? (
        <>
          <div
            data-testid="safety-log-order"
            className="flex min-w-0 flex-wrap items-center gap-3 text-sm text-muted-foreground"
          >
            <p>{t(ad === undefined ? "admin.safety.log.newest" : "admin.safety.log.oneAd")}</p>
            {ad === undefined ? null : (
              <>
                <CutText text={ad} />
                {mayOpenAd ? (
                  <Link
                    to="/admin/listings/$listingId"
                    params={{ listingId: ad }}
                    data-testid="safety-log-selected-ad"
                    className="inline-flex min-h-11 items-center text-primary underline"
                  >
                    {t("admin.safety.exceptions.openAd")}
                  </Link>
                ) : null}
                <Button variant="outline" data-testid="safety-log-every-ad" onClick={onEveryAd}>
                  {t("admin.safety.log.everyAd")}
                </Button>
              </>
            )}
          </div>
          <DataTable<SafetyVerdict>
            caption={title}
            columns={visibleColumns(columns, hidden, LOCKED)}
            guide={{ prefix: "admin.safety.log", next: { section: "safetyExceptions" } }}
            serverPage={{
              rows: query.data?.rows,
              busy: query.isFetching,
              first: previous.length === 0,
              onFirst: firstPage,
            }}
            rowKey={(row) => row.id}
            rowTestId={(row) => `safety-log-row-${row.id}`}
            cardUntil="lg"
            loading={query.isLoading || !ready}
            loadingState={<LoadingState testid="safety-log-loading" label={t("common.loading")} />}
            error={query.error}
            errorState={t("admin.safety.log.read")}
            retry={() => void query.refetch()}
            emptyState={
              <p data-testid="safety-log-empty" className="text-sm text-muted-foreground">
                {t("admin.safety.log.empty")}
              </p>
            }
            keyset={{
              hasPrevious: previous.length > 0,
              hasNext: query.data?.more === true,
              busy: query.isFetching,
              onPrevious: () => {
                const last = previous.at(-1);
                if (last === undefined) return;
                setOffset(last);
                setPrevious((pages) => pages.slice(0, -1));
              },
              onNext: () => {
                if (query.data === undefined || query.data.rows.length === 0) return;
                setPrevious((pages) => [...pages, offset]);
                setOffset(offset + query.data.rows.length);
              },
            }}
            toolbar={
              <TableToolbar
                testid="safety-log-toolbar"
                filters={<FiltersButton testid="safety-log-filters" filters={filters} />}
                chips={<FilterChips testid="safety-log-chips" filters={filters} />}
                columns={
                  <ColumnsButton
                    testid="safety-log-columns"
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
          />
        </>
      ) : null}
    </div>
  );
}
