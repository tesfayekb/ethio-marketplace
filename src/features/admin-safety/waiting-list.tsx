import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";

import { CodeList } from "./code-list";
import { safetyExceptionsKey } from "./safety-service";
import { fetchWaitingItems, type WaitingItem } from "./waiting-service";

export type WaitingAction = "release" | "refuse";

export const WAITING_ACTION_WORDS = {
  release: {
    name: "admin.safety.exceptions.waiting.release",
    body: "admin.safety.exceptions.waiting.release.body",
  },
  refuse: {
    name: "admin.safety.exceptions.waiting.refuse",
    body: "admin.safety.exceptions.waiting.refuse.body",
  },
} as const satisfies Record<WaitingAction, { name: MessageKey; body: MessageKey }>;

/** Why an item waits (`why`); a word this list does not hold is drawn as it came. */
const WHY_WORDS = {
  failed: "admin.safety.exceptions.waiting.why.failed",
  stopped: "admin.safety.exceptions.waiting.why.stopped",
  doubt: "admin.safety.exceptions.waiting.why.doubt",
} as const satisfies Record<string, MessageKey>;

const PREFIX = "safety-exceptions-waiting";

/**
 * lovable-lset3 (INC-1793, INC-1794, DEC-758) — THE MESSAGES AND QUESTIONS THAT WAIT FOR A PERSON,
 * oldest first, with Release and Refuse for a person who may decide. A message's row holds no word
 * of it: "Read the message" opens its conversation through the reading door, for a person who may
 * read conversations. A question's row shows the part that waits and its ad. The decision is asked
 * by the page's one confirmation, with its reason.
 */
export function WaitingList({
  mayDecide,
  mayOpenAd,
  mayRead,
  onDecide,
}: {
  mayDecide: boolean;
  mayOpenAd: boolean;
  /** May open a conversation through the reading door. */
  mayRead: boolean;
  onDecide: (row: WaitingItem, action: WaitingAction) => void;
}) {
  const { t, tv, language } = useI18n();
  const [hidden, toggleColumn] = useHiddenColumns(PREFIX);
  const [offset, setOffset] = useState(0);
  const [previous, setPrevious] = useState<number[]>([]);
  const query = useQuery({
    queryKey: safetyExceptionsKey("waiting", offset),
    queryFn: () => fetchWaitingItems(offset),
  });
  /** The row's name for its menu: the ad's title, or the message's place. */
  const nameOf = (row: WaitingItem) =>
    row.kind === "question"
      ? (row.title ?? t("admin.safety.exceptions.waiting.question"))
      : row.seq === null
        ? t("admin.safety.exceptions.waiting.message")
        : tv("admin.inbox.reports.placeMessage", { number: row.seq });
  const columns: DataTableColumn<WaitingItem>[] = [
    {
      key: "item",
      header: t("admin.safety.exceptions.col.item"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => {
        const why = ownValue(WHY_WORDS, row.why);
        return (
          <div className="min-w-0 space-y-1 break-words">
            <p className="font-medium" data-testid={`${PREFIX}-kind-${row.id}`}>
              {t(
                row.kind === "message"
                  ? "admin.safety.exceptions.waiting.message"
                  : "admin.safety.exceptions.waiting.question",
              )}
              {row.kind === "question" && row.title !== null ? (
                <>
                  {": "}
                  <CutText text={row.title} />
                </>
              ) : null}
            </p>
            {row.kind === "question" && row.text !== null ? (
              <p className="whitespace-pre-wrap" data-testid={`${PREFIX}-text-${row.id}`}>
                {row.text}
              </p>
            ) : null}
            <p data-testid={`${PREFIX}-why-${row.id}`}>{why === undefined ? row.why : t(why)}</p>
            {row.kind === "message" && row.conversation !== null ? (
              mayRead ? (
                <Link
                  to="/admin/inbox/conversations"
                  search={{ c: row.conversation }}
                  data-testid={`${PREFIX}-read-${row.id}`}
                  className="inline-flex min-h-11 items-center text-primary underline"
                >
                  {t("admin.inbox.decisions.readMessage")}
                </Link>
              ) : row.seq === null ? null : (
                <p>{tv("admin.inbox.reports.placeMessage", { number: row.seq })}</p>
              )
            ) : null}
            {row.kind === "question" && row.listingId !== null && mayOpenAd ? (
              <Link
                to="/admin/listings/$listingId"
                params={{ listingId: row.listingId }}
                data-testid={`${PREFIX}-ad-${row.id}`}
                className="inline-flex min-h-11 items-center text-primary underline"
              >
                {t("admin.safety.exceptions.openAd")}
              </Link>
            ) : null}
          </div>
        );
      },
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
      cell: (row) => formatDate("dayTime", row.since, language),
    },
    {
      key: "codes",
      header: t("admin.safety.exceptions.col.codes"),
      priority: "primary",
      size: "text",
      cell: (row) => <CodeList codes={row.codes} />,
    },
  ];
  const title = t("admin.safety.exceptions.waiting.title");
  const empty = t("admin.safety.exceptions.waiting.empty");
  return (
    <section data-testid={PREFIX} className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-wrap items-baseline gap-3">
        <TableActions testid={`${PREFIX}-header`} title={title} level="h2" />
        {query.data === undefined ? null : (
          <p data-testid={`${PREFIX}-total`} className="text-sm text-muted-foreground">
            {tv("admin.safety.exceptions.total", { count: query.data.total })}
          </p>
        )}
        {query.data?.rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">{empty}</p>
        ) : null}
      </div>
      <DataTable<WaitingItem>
        caption={title}
        columns={visibleColumns(columns, hidden, ["item"])}
        guide={{ prefix: "admin.safety.exceptions.waiting", next: { section: "safety" } }}
        rows={query.data === undefined ? [] : [...query.data.rows]}
        rowKey={(row) => row.id}
        rowTestId={(row) => `${PREFIX}-row-${row.id}`}
        cardUntil="lg"
        toolbar={
          <TableToolbar
            testid={`${PREFIX}-toolbar`}
            columns={
              <ColumnsButton
                testid={`${PREFIX}-columns`}
                columns={columns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: column.key === "item",
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        loading={query.isLoading}
        loadingState={<LoadingState testid={`${PREFIX}-loading`} label={t("common.loading")} />}
        error={query.error}
        errorState={title}
        retry={() => void query.refetch()}
        emptyState={
          <p data-testid={`${PREFIX}-empty`} className="text-sm text-muted-foreground">
            {empty}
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
                  testid={`${PREFIX}-actions-${row.id}`}
                  name={nameOf(row)}
                  more={(["release", "refuse"] as const).map((action) => ({
                    key: action,
                    label: t(WAITING_ACTION_WORDS[action].name),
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
