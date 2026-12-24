import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { parseDay } from "@/components/shell/date-day";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { useRetryFailed } from "@/components/shell/use-retry-failed";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";

import type { FxRateRow } from "./monetisation-service";
import { MONETISATION_ANCHORS } from "./monetisation-order";
import { RatesRemoveDialog } from "./rates-remove-dialog";
import { RatesSetDialog } from "./rates-set-dialog";
import { useFxRates } from "./use-monetisation";

/**
 * L5A2 (ruling 6) — EXCHANGE RATES: one row for each currency the staff reader `admin_fx_rates`
 * lists, in the answer's order — the service's rate with its day, the hand rate with its note,
 * the applied rate. A currency is its code, as data; a rate is the stored number with every digit
 * it has (never rounded to a currency's minor unit); a missing cell is empty, never a zero.
 *
 * Its own read: a failure is this section's, with Retry, and the page's other sections stand.
 * The page draws the section only for a caller who may call the reader; Set by hand and Remove
 * only for a caller who may call their doors (F3: convenience — each door checks again), and both
 * pass the page's second sign-in guard. Remove is offered only on a row that holds a hand rate.
 * Its Guide is `admin.rates`, on the page's own anchor, with Operations as the next step.
 */
const LOCKED = ["currency"];

type Dialog =
  | { kind: "none" }
  | { kind: "set"; currency: string; openedBy: string }
  | { kind: "remove"; currency: string; openedBy: string };

export function RatesSection({
  maySet,
  mayClear,
  settling,
  guard,
}: {
  maySet: boolean;
  mayClear: boolean;
  settling: boolean;
  guard: GuardFn;
}) {
  const { t, tv, language } = useI18n();
  const query = useFxRates();
  const retryFailed = useRetryFailed();
  const [dialog, setDialog] = useState<Dialog>({ kind: "none" });
  const rows = query.data?.currencies ?? [];
  const idOf = (row: FxRateRow) => `fx-rate-${row.currency}`;
  const rate = (value: number) => formatNumber(value, language, "exact");
  /** A stored day ("YYYY-MM-DD") as its own calendar day, never through UTC. */
  const dayText = (day: string) => formatDate("day", parseDay(day) ?? day, language);
  const chosen =
    dialog.kind === "none" ? null : (rows.find((row) => row.currency === dialog.currency) ?? null);

  // The newest day the service gave any listed currency a rate for; null when it gave none.
  const newest = rows.reduce<string | null>(
    (best, row) =>
      row.service !== null && (best === null || row.service.day > best) ? row.service.day : best,
    null,
  );
  const answerDay = query.data?.day ?? null;
  const noSource = rows.length > 0 && newest === null;
  const stale = newest !== null && answerDay !== null && newest < answerDay;

  const columns: DataTableColumn<FxRateRow>[] = [
    {
      key: "currency",
      header: t("admin.rates.column.currency"),
      priority: "primary",
      size: "short",
      card: "title",
      cell: (row) => (
        <span className="font-medium" data-testid={`${idOf(row)}-currency`}>
          {row.currency}
        </span>
      ),
    },
    {
      key: "service",
      header: t("admin.rates.column.service"),
      priority: "primary",
      size: "short",
      card: "meta",
      cell: (row) => (
        <span className="text-sm tabular-nums" data-testid={`${idOf(row)}-service`}>
          {row.service === null ? "" : rate(row.service.perUsd)}
        </span>
      ),
    },
    {
      key: "day",
      header: t("admin.rates.column.day"),
      priority: "secondary",
      size: "date",
      card: "meta",
      cell: (row) => (
        <span className="text-sm" data-testid={`${idOf(row)}-day`}>
          {row.service === null ? "" : dayText(row.service.day)}
        </span>
      ),
    },
    {
      key: "hand",
      header: t("admin.rates.column.hand"),
      priority: "primary",
      size: "name",
      card: "sub",
      cell: (row) =>
        row.hand === null ? (
          <span data-testid={`${idOf(row)}-hand`} />
        ) : (
          <span className="grid min-w-0 gap-0.5">
            <span className="text-sm tabular-nums" data-testid={`${idOf(row)}-hand`}>
              {rate(row.hand.perUsd)}
            </span>
            {row.hand.note === null ? null : (
              <span
                className="min-w-0 break-words text-xs text-muted-foreground"
                data-testid={`${idOf(row)}-note`}
              >
                {row.hand.note}
              </span>
            )}
          </span>
        ),
    },
    {
      key: "applied",
      header: t("admin.rates.column.applied"),
      priority: "primary",
      size: "short",
      card: "meta",
      cell: (row) => (
        <span className="text-sm tabular-nums" data-testid={`${idOf(row)}-applied`}>
          {row.applied === null ? "" : rate(row.applied.perUsd)}
        </span>
      ),
    },
  ];

  const [hidden, toggleColumn] = useHiddenColumns("admin-monetisation-rates");
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(
    "ethio.admin.monetisation.rates.pageSize",
  );
  const shown = visibleColumns(columns, hidden, LOCKED);

  return (
    <>
      <section data-testid="monetisation-rates" className="min-w-0 space-y-3">
        <TableActions
          testid="monetisation-rates-header"
          title={t("admin.rates.title")}
          level="h2"
        />
        {noSource ? (
          <p className="text-sm text-muted-foreground" data-testid="monetisation-rates-no-source">
            {t("admin.rates.noSource")}
          </p>
        ) : null}
        {stale ? (
          <p className="text-sm text-muted-foreground" data-testid="monetisation-rates-stale">
            {tv("admin.rates.stale", { date: dayText(newest) })}
          </p>
        ) : null}
        <DataTable<FxRateRow>
          columns={shown}
          rows={rows}
          rowKey={(row) => row.currency}
          rowTestId={idOf}
          caption={t("admin.rates.title")}
          cardUntil="lg"
          guide={{
            prefix: "admin.rates",
            anchor: MONETISATION_ANCHORS.rates,
            next: { section: "operations" },
          }}
          loading={query.isLoading}
          loadingState={
            <LoadingState label={t("admin.monetisation.loading")} className="text-sm" />
          }
          error={query.error}
          retry={retryFailed}
          errorState={
            <p role="alert" className="text-sm text-destructive">
              {t("admin.monetisation.error")}
            </p>
          }
          emptyState={
            <p className="text-sm text-muted-foreground" data-testid="monetisation-rates-empty">
              {t("admin.rates.empty")}
            </p>
          }
          toolbar={
            <TableToolbar
              testid="monetisation-rates-toolbar"
              columns={
                <ColumnsButton
                  testid="monetisation-rates-columns"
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
          rowActions={(row) => (
            <RowActions
              testid={`fx-rate-actions-${row.currency}`}
              name={row.currency}
              edit={
                maySet
                  ? {
                      label: t("admin.rates.set"),
                      disabled: settling,
                      onSelect: () =>
                        setDialog({ kind: "set", currency: row.currency, openedBy: "row-click" }),
                    }
                  : undefined
              }
              remove={
                mayClear && row.hand !== null
                  ? {
                      label: t("admin.rates.remove"),
                      disabled: settling,
                      onSelect: () =>
                        setDialog({
                          kind: "remove",
                          currency: row.currency,
                          openedBy: "row-click",
                        }),
                    }
                  : undefined
              }
            />
          )}
          page={page}
          pageSize={pageSize}
          pagination={
            <DataTablePagination
              testid="monetisation-rates-pagination"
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
      {chosen !== null && dialog.kind === "set" ? (
        <RatesSetDialog
          key={`set-${chosen.currency}`}
          row={chosen}
          guard={guard}
          openedBy={dialog.openedBy}
          onClose={() => setDialog({ kind: "none" })}
        />
      ) : null}
      {chosen !== null && dialog.kind === "remove" ? (
        <RatesRemoveDialog
          key={`remove-${chosen.currency}`}
          currency={chosen.currency}
          guard={guard}
          openedBy={dialog.openedBy}
          onClose={() => setDialog({ kind: "none" })}
        />
      ) : null}
    </>
  );
}

export default RatesSection;
