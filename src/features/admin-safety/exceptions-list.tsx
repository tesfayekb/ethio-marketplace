import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";

import { CodeList } from "./code-list";
import {
  fetchHeldExceptions,
  fetchPersonAppeals,
  safetyExceptionsKey,
  type ExceptionKind,
  type ExceptionsPage,
  type HeldException,
  type PersonAppeal,
} from "./safety-service";

export type ExceptionRow = HeldException | PersonAppeal;
export type ExceptionAction = "release" | "refuse" | "uphold" | "overturn";

export const EXCEPTION_ACTION_WORDS = {
  release: {
    name: "admin.safety.exceptions.release",
    body: "admin.safety.exceptions.release.body",
  },
  refuse: {
    name: "admin.safety.exceptions.refuse",
    body: "admin.safety.exceptions.refuse.body",
  },
  uphold: {
    name: "admin.safety.exceptions.uphold",
    body: "admin.safety.exceptions.uphold.body",
  },
  overturn: {
    name: "admin.safety.exceptions.overturn",
    body: "admin.safety.exceptions.overturn.body",
  },
} as const satisfies Record<ExceptionAction, { name: MessageKey; body: MessageKey }>;

/** The two independent server pages keep their totals outside the keyset pager. */
export function ExceptionsList({
  kind,
  mayDecide,
  mayOpenAd,
  onDecide,
}: {
  kind: ExceptionKind;
  mayDecide: boolean;
  mayOpenAd: boolean;
  onDecide: (row: ExceptionRow, action: ExceptionAction) => void;
}) {
  const { t, tv, language } = useI18n();
  const [hidden, toggleColumn] = useHiddenColumns(`safety-exceptions-${kind}`);
  const [offset, setOffset] = useState(0);
  const [previous, setPrevious] = useState<number[]>([]);
  const query = useQuery<ExceptionsPage<ExceptionRow>>({
    queryKey: safetyExceptionsKey(kind, offset),
    queryFn: () => (kind === "held" ? fetchHeldExceptions(offset) : fetchPersonAppeals(offset)),
  });
  const title = t(
    kind === "held"
      ? "admin.safety.exceptions.held.title"
      : "admin.safety.exceptions.appeals.title",
  );
  const prefix = `safety-exceptions-${kind}`;
  const columns: DataTableColumn<ExceptionRow>[] = [
    {
      key: "ad",
      header: t(
        kind === "held" ? "admin.safety.exceptions.col.ad" : "admin.safety.exceptions.col.appeal",
      ),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => (
        <div className="min-w-0 space-y-1 break-words">
          <p className="font-medium">
            {"title" in row ? (
              <CutText text={row.title} />
            ) : (
              t(
                row.level === 1
                  ? "admin.safety.exceptions.appeal.level1"
                  : "admin.safety.exceptions.appeal.level2",
              )
            )}
          </p>
          <p>
            {"title" in row
              ? t(
                  row.severe
                    ? "admin.safety.exceptions.held.severe"
                    : "admin.safety.exceptions.held.review",
                )
              : row.sentence}
          </p>
          {mayOpenAd ? (
            <Link
              to="/admin/listings/$listingId"
              params={{ listingId: row.listingId }}
              data-testid={`${prefix}-ad-${row.listingId}`}
              className="inline-flex min-h-11 items-center text-primary underline"
            >
              {t("admin.safety.exceptions.openAd")}
            </Link>
          ) : null}
          <Link
            to="/admin/safety/log"
            search={{ ad: row.listingId }}
            data-testid={`${prefix}-verdicts-${row.listingId}`}
            className="inline-flex min-h-11 items-center text-primary underline"
          >
            {t("admin.safety.exceptions.verdicts")}
          </Link>
        </div>
      ),
    },
    {
      key: "market",
      header: t("admin.safety.exceptions.col.market"),
      priority: "secondary",
      size: "text",
      cell: (row) => formatCountryName(row.country, language),
    },
    {
      key: "at",
      header: t("admin.safety.exceptions.col.at"),
      priority: "secondary",
      size: "date",
      cell: (row) => formatDate("dayTime", "heldAt" in row ? row.heldAt : row.askedAt, language),
    },
    {
      key: "codes",
      header: t("admin.safety.exceptions.col.codes"),
      priority: "primary",
      size: "text",
      cell: (row) => <CodeList codes={row.codes} />,
    },
  ];
  return (
    <section data-testid={prefix} className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-wrap items-baseline gap-3">
        <TableActions testid={`${prefix}-header`} title={title} level="h2" />
        {query.data === undefined ? null : (
          <p data-testid={`${prefix}-total`} className="text-sm text-muted-foreground">
            {tv("admin.safety.exceptions.total", {
              count: query.data.total,
            })}
          </p>
        )}
        {query.data?.rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t(
              kind === "held"
                ? "admin.safety.exceptions.held.empty"
                : "admin.safety.exceptions.appeals.empty",
            )}
          </p>
        ) : null}
      </div>
      <DataTable<ExceptionRow>
        caption={title}
        columns={visibleColumns(columns, hidden, ["ad"])}
        guide={{
          prefix:
            kind === "held" ? "admin.safety.exceptions.held" : "admin.safety.exceptions.appeals",
          next: { section: "safety" },
        }}
        rows={query.data === undefined ? [] : [...query.data.rows]}
        rowKey={(row) => ("appealId" in row ? row.appealId : row.listingId)}
        rowTestId={(row) => `${prefix}-row-${"appealId" in row ? row.appealId : row.listingId}`}
        cardUntil="lg"
        toolbar={
          <TableToolbar
            testid={`${prefix}-toolbar`}
            columns={
              <ColumnsButton
                testid={`${prefix}-columns`}
                columns={columns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: column.key === "ad",
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        loading={query.isLoading}
        loadingState={<LoadingState testid={`${prefix}-loading`} label={t("common.loading")} />}
        error={query.error}
        errorState={title}
        retry={() => void query.refetch()}
        emptyState={
          <p data-testid={`${prefix}-empty`} className="text-sm text-muted-foreground">
            {t(
              kind === "held"
                ? "admin.safety.exceptions.held.empty"
                : "admin.safety.exceptions.appeals.empty",
            )}
          </p>
        }
        keyset={{
          hasPrevious: previous.length > 0,
          hasNext:
            query.data !== undefined &&
            query.data.rows.length > 0 &&
            offset + query.data.rows.length < query.data.total,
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
        rowActions={
          mayDecide
            ? (row) => (
                <RowActions
                  testid={`${prefix}-actions-${"appealId" in row ? row.appealId : row.listingId}`}
                  name={
                    "title" in row
                      ? row.title
                      : t(
                          row.level === 1
                            ? "admin.safety.exceptions.appeal.level1"
                            : "admin.safety.exceptions.appeal.level2",
                        )
                  }
                  more={(kind === "held"
                    ? (["release", "refuse"] as const)
                    : (["uphold", "overturn"] as const)
                  ).map((action) => ({
                    key: action,
                    label: t(EXCEPTION_ACTION_WORDS[action].name),
                    tone: action === "refuse" ? "danger" : "neutral",
                    onSelect: () => onDecide(row, action),
                  }))}
                />
              )
            : undefined
        }
      />
    </section>
  );
}
