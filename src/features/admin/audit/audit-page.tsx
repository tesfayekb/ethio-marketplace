import { LoadingState } from "@/components/ui/loading-state";
import { useTableFilters, filterValues, filterDates } from "@/components/shell/table-filters";
import { History } from "lucide-react";
import { useState } from "react";

import { ChartFrame } from "@/components/shell/chart-frame";
import { ColumnsButton } from "@/components/shell/columns-button";
import { todayIso } from "@/components/shell/date-day";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { DetailPanel } from "@/components/shell/detail-panel";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { StatCard, StatGrid } from "@/components/shell/stat-card";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n";

import type { AuditRow } from "./audit-service";
import { useAuditFacets, useAuditList, useAuditStats } from "./use-audit";
import { dateFormatter } from "@/lib/format";

const TABLE_ID = "admin-audit";
const LOCKED = ["action"];
const PAGE_SIZE_STORAGE_KEY = "ethio.admin.audit.pageSize";

/**
 * U3b (INC-093) — SPARKLINE. A dependency-free 14-day trend drawn inside the
 * bounded ChartFrame: bars normalized to the window max, a 2px baseline tick
 * for zero-days (never empty space), and one accessible label per bar. The
 * stat tiles carry the numbers; this is shape only.
 */
function DayBars({
  size,
  days,
  labelFor,
  name,
}: {
  size: { width: number; height: number };
  /** L12 (INC-1462) — the drawing's accessible name: an image with no name fails the audit. */
  name: string;
  days: { day: string; count: number }[];
  labelFor: (day: string, count: number) => string;
}) {
  const max = Math.max(1, ...days.map((entry) => entry.count));
  const gap = 3;
  const baseline = 2;
  const barWidth =
    days.length > 0 ? Math.max(2, (size.width - gap * days.length) / days.length) : 0;
  return (
    <svg
      data-testid="audit-chart-svg"
      width={size.width}
      height={size.height}
      role="img"
      aria-label={name}
      className="max-w-full"
    >
      {days.map((entry, index) => {
        const scaled = Math.round((entry.count / max) * (size.height - baseline));
        const barHeight = Math.max(scaled, baseline);
        const label = labelFor(entry.day, entry.count);
        return (
          <rect
            key={entry.day}
            x={index * (barWidth + gap)}
            y={size.height - barHeight}
            width={barWidth}
            height={barHeight}
            rx={1}
            aria-label={label}
            className={entry.count > 0 ? "fill-primary" : "fill-muted-foreground/40"}
          >
            <title>{label}</title>
          </rect>
        );
      })}
    </svg>
  );
}

/**
 * U3 — THE AUDIT & SECURITY PAGE.
 *
 * Gate tier: audit_logs:view (moderator and up). The /admin layout owns the
 * panel gate; each RPC re-checks the permission server-side (law F3), so a
 * user without it sees the section's refusal, never a blank table.
 *
 * Bundle 11 G2b (D118, D128, D132) — on the agreed blocks and the agreed look:
 * the page's heading in the header (no header action: the log is read, never
 * written here); the figures and the chart under it; the toolbar (search ·
 * Filters with the action and the entity type as pills and the From and To
 * dates · Columns, the chips under it); one card per event below md (the
 * action, the actor under it, Time and Entity as facts, Details in its footer,
 * the details inside the card when open); the footer's range, page size (kept
 * in this browser) and pages. The server pages the log (`admin_list_audit`).
 */
export function AdminAuditPage() {
  const { t, tv, language } = useI18n();
  const [search, setSearch] = useState("");
  // Bundle 11 C1 — the page and its size kept in this browser, one hook for every table.
  const {
    ready: keptReady,
    page,
    setPage,
    pageSize,
    setPageSize,
    pageSizeOptions,
  } = useKeptPage(PAGE_SIZE_STORAGE_KEY);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);

  const facets = useAuditFacets();
  const today = todayIso();
  const { filters: tableFilters, ready: filtersReady } = useTableFilters(
    "admin-audit",
    [
      {
        kind: "select",
        id: "audit-filter-action",
        choices: {
          testid: "audit-facets-error",
          ready: !facets.isLoading,
          failure: facets.error,
          retry: facets.refetch,
        },
        chipKey: "action",
        name: t("admin.audit.filter.action"),
        kept: true,
        options: (facets.data?.actions ?? []).map((value) => ({ value, label: value })),
      },
      {
        kind: "select",
        id: "audit-filter-entity",
        choices: {
          testid: "audit-facets-error",
          ready: !facets.isLoading,
          failure: facets.error,
          retry: facets.refetch,
        },
        chipKey: "entity",
        name: t("admin.audit.filter.entity"),
        kept: true,
        options: (facets.data?.entityTypes ?? []).map((value) => ({ value, label: value })),
      },
      {
        kind: "dates",
        id: "audit-filter",
        chipKey: "dates",
        kept: true,
        fromLabel: t("admin.audit.filter.from"),
        toLabel: t("admin.audit.filter.to"),
        maxDate: today,
      },
    ],
    { onAnyChange: () => setPage(0) },
  );
  const action = filterValues(tableFilters, "audit-filter-action")[0] ?? "";
  const entityType = filterValues(tableFilters, "audit-filter-entity")[0] ?? "";
  const { from, to } = filterDates(tableFilters, "audit-filter");
  const filters = {
    search,
    action: action === "" ? "all" : action,
    entityType: entityType === "" ? "all" : entityType,
    from,
    to,
    limit: pageSize,
    offset: page * pageSize,
  };
  const list = useAuditList(filters, keptReady && filtersReady);

  const stats = useAuditStats(14);

  const total = list.isSuccess ? list.data.totalCount : undefined;

  const timeFmt = dateFormatter("dayTimeNumeric", language);

  const dayFmt = dateFormatter("dayMonth", language);
  const days = stats.data?.days ?? [];
  const barLabel = (day: string, count: number) =>
    tv("admin.audit.chart.bar", { date: dayFmt.format(new Date(day)), count });
  // Sparse axis labels: first, last, and weekly ticks — never one per bar.
  const dayTicks = days.map((entry, index) =>
    index === 0 || index === days.length - 1 || index % 7 === 0
      ? dayFmt.format(new Date(entry.day))
      : null,
  );

  // INC-548 — the log holds no future events, so no day after today is offered.

  const allColumns: DataTableColumn<AuditRow>[] = [
    {
      key: "time",
      header: t("admin.audit.col.time"),
      priority: "primary",
      size: "date",
      card: "meta",
      cell: (row) => (
        <span className="block min-w-0 break-words tabular-nums text-muted-foreground">
          {timeFmt.format(new Date(row.createdAt))}
        </span>
      ),
    },
    {
      key: "actor",
      header: t("admin.audit.col.actor"),
      priority: "primary",
      size: "name",
      card: "sub",
      cell: (row) => (
        <span className="block truncate text-foreground" title={row.actorName ?? undefined}>
          {row.actorName ?? t("admin.audit.system")}
        </span>
      ),
    },
    {
      key: "action",
      header: t("admin.audit.col.action"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => (
        <span className="block break-all font-medium text-foreground">{row.action}</span>
      ),
    },
    {
      key: "entity",
      header: t("admin.audit.col.entity"),
      priority: "secondary",
      size: "name",
      card: "meta",
      cell: (row) => (
        <span className="block break-all text-muted-foreground">
          {row.entityType}
          {row.entityId ? ` · ${row.entityId.slice(0, 8)}` : ""}
        </span>
      ),
    },
    {
      key: "meta",
      header: t("admin.audit.col.meta"),
      priority: "detail",
      size: "text",
      // The card's Details opens every pair; the raw line stays in the table.
      card: "hide",
      cell: (row) => (
        <span className="block truncate text-xs text-muted-foreground">
          {JSON.stringify(row.meta)}
        </span>
      ),
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);

  const topAction = stats.data?.topActions[0];

  return (
    <div data-testid="admin-audit" className="min-w-0 space-y-4">
      <TableActions testid="audit-header" title={t("admin.audit.title")} />

      <StatGrid testid="audit-stats">
        <StatCard
          testid="audit-stat-24h"
          loading={stats.isPending}
          failed={stats.isError}
          error={stats.error}
          onRetry={() => void stats.refetch()}
          label={t("admin.audit.stat.events24h")}
          value={stats.data?.count24h}
        />
        <StatCard
          testid="audit-stat-7d"
          loading={stats.isPending}
          failed={stats.isError}
          error={stats.error}
          onRetry={() => void stats.refetch()}
          label={t("admin.audit.stat.events7d")}
          value={stats.data?.count7d}
        />
        <StatCard
          testid="audit-stat-impersonations"
          loading={stats.isPending}
          failed={stats.isError}
          error={stats.error}
          onRetry={() => void stats.refetch()}
          label={t("admin.audit.stat.activeImpersonations")}
          value={stats.data?.activeImpersonations}
        />
        <StatCard
          testid="audit-stat-top-action"
          loading={stats.isPending}
          failed={stats.isError}
          error={stats.error}
          onRetry={() => void stats.refetch()}
          label={t("admin.audit.stat.topAction")}
          value={topAction?.action ?? "—"}
          hint={topAction ? String(topAction.count) : undefined}
        />
      </StatGrid>

      <ChartFrame
        testid="audit-chart"
        variant="sparkline"
        title={t("admin.audit.chart.title")}
        description={t("admin.audit.chart.description")}
        loading={stats.isPending}
        error={stats.error}
        onRetry={() => void stats.refetch()}
        empty={days.length === 0}
        footer={
          <div data-testid="audit-chart-labels" className="flex min-w-0 justify-between gap-2">
            {dayTicks
              .map((label, index) => ({ label, index }))
              .filter((tick) => tick.label !== null)
              .map((tick) => (
                <span key={tick.index} className="truncate tabular-nums">
                  {tick.label}
                </span>
              ))}
          </div>
        }
      >
        {(size) => (
          <DayBars
            size={size}
            days={days}
            labelFor={barLabel}
            name={t("admin.audit.chart.title")}
          />
        )}
      </ChartFrame>

      <DataTable<AuditRow>
        guide={{ prefix: "admin.audit", next: { section: "roles" } }}
        columns={columns}
        serverPage={{
          rows: list.data?.rows,
          busy: list.isFetching || list.isPlaceholderData,
          first: page === 0,
          onFirst: () => setPage(0),
        }}
        rowKey={(row) => row.id}
        rowTestId={(row) => `audit-row-${row.id}`}
        caption={t("admin.audit.caption")}
        cardLead={() => <History />}
        loading={list.isLoading || !keptReady}
        loadingState={
          <LoadingState
            label={t("admin.audit.loading")}
            className="text-sm text-muted-foreground"
          />
        }
        error={list.error}
        retry={() => void list.refetch()}
        errorState={<p className="text-sm text-destructive">{t("admin.audit.error")}</p>}
        emptyState={<p className="text-sm text-muted-foreground">{t("admin.audit.empty")}</p>}
        toolbar={
          <TableToolbar
            testid="audit-toolbar"
            search={
              <Input
                data-testid="audit-search"
                value={search}
                placeholder={t("admin.audit.filter.actor")}
                aria-label={t("admin.audit.filter.actor")}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(0);
                }}
              />
            }
            filters={
              <FiltersButton
                testid={"audit-filters"}
                resultCount={total !== undefined && total <= 10000 ? total : undefined}
                filters={tableFilters}
              />
            }
            columns={
              <ColumnsButton
                testid="audit-columns"
                columns={allColumns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
            chips={<FilterChips testid={"audit-chips"} filters={tableFilters} />}
          />
        }
        expandedRow={(row) =>
          row.id === expanded ? (
            <DetailPanel
              testid="audit-detail"
              title={t("admin.audit.detailTitle")}
              pairs={[
                { label: t("admin.audit.col.action"), value: row.action },
                {
                  label: t("admin.audit.col.actor"),
                  value: row.actorName ?? t("admin.audit.system"),
                },
                {
                  label: t("admin.audit.col.entity"),
                  value: `${row.entityType}${row.entityId ? ` · ${row.entityId}` : ""}`,
                },
                ...Object.entries(row.meta).map(([key, value]) => ({
                  label: key,
                  value: typeof value === "string" ? value : JSON.stringify(value),
                })),
              ]}
            />
          ) : null
        }
        rowActions={(row) => (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid={`audit-expand-${row.id}`}
            onClick={() => setExpanded((current) => (current === row.id ? null : row.id))}
          >
            {expanded === row.id ? t("admin.audit.collapse") : t("admin.audit.expand")}
          </Button>
        )}
        pagination={
          <DataTablePagination
            testid="audit-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={total}
            /* INC-129 — admin_list_audit caps the count at 10,001; the raw
               boundary number is never rendered as truth (C7 totalLabel). */
            totalLabel={
              total !== undefined && total > 10000 ? t("admin.audit.total.capped") : undefined
            }
            onPrevious={() => setPage((current) => Math.max(0, current - 1))}
            onNext={() =>
              setPage((current) =>
                total !== undefined && (current + 1) * pageSize < total ? current + 1 : current,
              )
            }
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
      />
    </div>
  );
}

export default AdminAuditPage;
