import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatNumber } from "@/lib/format";

import { LIMITS_HOURS, useLimitsReached, windowUnit, type LimitReached } from "./limits-query";

const PAGE_SIZE_STORAGE_KEY = "ethio.admin.operations.limits.pageSize";
const TABLE_ID = "admin-operations-limits";
const LOCKED = ["limit", "reached"];

/**
 * Stage 5 (lane L5R, DEC-880) — THE LIMITS REACHED: one DataTable row per limit the site counted
 * in the last day, in the route's order (the most reached first): the limit as it is stored, what
 * it allows, how many visitors or accounts were counted, how many used all of it, and the highest
 * count. Counts only; nobody is named. A failed read is the failure notice with Retry, never an
 * empty table. INC-2050: the page leads with "reached"; the route's `over` is not drawn.
 *
 * Testids: `admin-operations-limits`, `admin-operations-limits-note`, rows
 * `admin-operations-limit-<action>`, `admin-operations-limits-loading`,
 * `admin-operations-limits-error`, `admin-operations-limits-empty`.
 */
export function LimitsTable({ mayRead }: { mayRead: boolean }) {
  const { t, tv, language } = useI18n();
  const limits = useLimitsReached(mayRead);
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } =
    useKeptPage(PAGE_SIZE_STORAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);

  const count = (value: number) => formatNumber(value, language);
  const allowedOf = (row: LimitReached): string => {
    const [unit, many] = windowUnit(row.window);
    return tv("admin.operations.limits.allowed", {
      count: count(row.limit),
      window: tv(unit, offered({ n: count(many) })),
    });
  };

  const allColumns: DataTableColumn<LimitReached>[] = [
    {
      key: "limit",
      header: t("admin.operations.limits.col.limit"),
      cell: (row) => <span className="break-all">{row.action}</span>,
      priority: "primary",
      size: "name",
      card: "title",
    },
    {
      key: "allowed",
      header: t("admin.operations.limits.col.allowed"),
      cell: (row) => <span className="break-words">{allowedOf(row)}</span>,
      priority: "secondary",
      size: "text",
    },
    {
      key: "keys",
      header: t("admin.operations.limits.col.keys"),
      cell: (row) => count(row.keys),
      priority: "secondary",
      size: "text",
    },
    {
      key: "reached",
      header: t("admin.operations.limits.col.reached"),
      cell: (row) => count(row.reached),
      priority: "primary",
      size: "text",
    },
    {
      key: "busiest",
      header: t("admin.operations.limits.col.busiest"),
      cell: (row) => count(row.busiest),
      priority: "secondary",
      size: "text",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);
  const rows = limits.data ?? [];

  return (
    <section data-testid="admin-operations-limits" className="min-w-0 space-y-3">
      <TableActions
        testid="admin-operations-limits-header"
        level="h2"
        title={t("admin.operations.limits.title")}
      />
      <p
        data-testid="admin-operations-limits-note"
        className="break-words text-sm text-muted-foreground"
      >
        {tv("admin.operations.limits.note", { hours: count(LIMITS_HOURS) })}
      </p>
      <DataTable<LimitReached>
        columns={columns}
        rows={rows}
        rowKey={(row) => row.action}
        rowTestId={(row) => `admin-operations-limit-${row.action}`}
        caption={t("admin.operations.limits.title")}
        guide={{ prefix: "admin.operations.limits", next: { section: "errors" } }}
        cardUntil="lg"
        loading={limits.isLoading}
        loadingState={
          <LoadingState
            testid="admin-operations-limits-loading"
            label={t("common.loading")}
            className="text-sm"
          />
        }
        error={limits.error}
        retry={() => void limits.refetch()}
        errorState={
          <p
            role="alert"
            data-testid="admin-operations-limits-error"
            className="text-sm text-destructive"
          >
            {t("admin.operations.limits.error")}
          </p>
        }
        emptyState={
          // Only a read that answered says nothing was counted; a read that never ran says nothing.
          limits.data === undefined ? null : (
            <p className="text-muted-foreground" data-testid="admin-operations-limits-empty">
              {tv("admin.operations.limits.empty", { hours: count(LIMITS_HOURS) })}
            </p>
          )
        }
        toolbar={
          <TableToolbar
            testid="admin-operations-limits-toolbar"
            columns={
              <ColumnsButton
                testid="admin-operations-limits-columns"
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
            testid="admin-operations-limits-pagination"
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
