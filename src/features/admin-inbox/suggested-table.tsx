import { useCallback, type ReactNode } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import type { AnswersSearch } from "@/lib/inbox-search";
import { formatCountryName } from "@/lib/reader-locale";

import { PROPOSALS_KEY, fetchProposals, type Proposal } from "./inbox-service";
import { ListScope } from "./list-scope";
import { useSuggestionActs } from "./suggestion-acts";
import { useInboxPages } from "./use-inbox-pages";

/** The columns that always show: the question and the suggested answer. */
const LOCKED = ["question", "answer"];

/**
 * lovable-lx7 (item 3) — SUGGESTED, the third view of Help answers (`admin_desk_proposals`,
 * `support:answers`): answers suggested from what staff told people, the most asked first: the
 * question, the suggested answer, how many people asked, the market (or Every market), the first
 * and the last day. Open (at first), Used or Dropped, kept in the address; the door's pages one
 * at a time, with no total. The acts on an open one are suggestion-acts.tsx.
 */
export function SuggestedTable({
  guard,
  scope,
  search,
  onSearch,
  markets,
}: {
  guard: GuardFn;
  /** The page's view choice, drawn above the list's own. */
  scope: ReactNode;
  search: AnswersSearch;
  onSearch: (next: AnswersSearch) => void;
  /** The site's markets, by code, for the editors. */
  markets: readonly string[];
}) {
  const { t, language } = useI18n();
  const state = search.state ?? "open";
  const [hidden, toggleColumn] = useHiddenColumns("inbox-suggested");
  const read = useCallback((mark: string | null) => fetchProposals(state, mark), [state]);
  const list = useInboxPages([...PROPOSALS_KEY, state], read);
  const acts = useSuggestionActs(guard, markets);
  const columns: DataTableColumn<Proposal>[] = [
    {
      key: "question",
      header: t("admin.inbox.answers.col.question"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => <CutText text={row.question} />,
    },
    {
      key: "answer",
      header: t("admin.inbox.answers.col.answer"),
      priority: "primary",
      size: "text",
      cell: (row) => <CutText text={row.answer} />,
    },
    {
      key: "times",
      header: t("admin.inbox.suggested.col.times"),
      priority: "primary",
      size: "short",
      cell: (row) => <span className="tabular-nums">{formatNumber(row.times, language)}</span>,
    },
    {
      key: "market",
      header: t("admin.inbox.drafts.col.market"),
      priority: "secondary",
      size: "name",
      cell: (row) =>
        row.country === null
          ? t("admin.inbox.topics.everyMarket")
          : formatCountryName(row.country, language),
    },
    {
      key: "first",
      header: t("admin.inbox.suggested.col.first"),
      priority: "detail",
      size: "date",
      cell: (row) => (
        <span className="tabular-nums">{formatDate("day", row.firstAt, language)}</span>
      ),
    },
    {
      key: "last",
      header: t("admin.inbox.suggested.col.last"),
      priority: "secondary",
      size: "date",
      cell: (row) => (
        <span className="tabular-nums">{formatDate("day", row.lastAt, language)}</span>
      ),
    },
  ];
  const EMPTY = {
    open: "admin.inbox.suggested.empty.open",
    taken: "admin.inbox.suggested.empty.taken",
    dropped: "admin.inbox.suggested.empty.dropped",
  } as const satisfies Record<string, MessageKey>;
  return (
    <>
      {acts.above}
      <TableActions
        level="h2"
        testid="inbox-suggested-header"
        title={t("admin.inbox.suggested.view")}
      />
      <DataTable<Proposal>
        caption={t("admin.inbox.suggested.view")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.suggested", next: { section: "inboxAnswers" } }}
        serverPage={list.serverPage}
        keyset={list.keyset}
        rowKey={(row) => row.id}
        rowTestId={(row) => `inbox-suggested-row-${row.id}`}
        cardUntil="lg"
        loading={list.loading}
        loadingState={<LoadingState testid="inbox-suggested-loading" label={t("common.loading")} />}
        error={list.error}
        errorState={t("admin.inbox.suggested.read")}
        retry={list.onRetry}
        emptyState={
          <p data-testid="inbox-suggested-empty" className="text-sm text-muted-foreground">
            {t(EMPTY[state])}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-suggested-toolbar"
            columns={
              <ColumnsButton
                testid="inbox-suggested-columns"
                columns={columns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
            scope={
              <div className="min-w-0 space-y-2">
                {scope}
                <ListScope
                  testid="inbox-suggested-scope"
                  label={t("admin.inbox.suggested.filter.state")}
                  value={state}
                  options={[
                    { value: "open", label: t("admin.inbox.suggested.state.open") },
                    { value: "taken", label: t("admin.inbox.suggested.state.taken") },
                    { value: "dropped", label: t("admin.inbox.suggested.state.dropped") },
                  ]}
                  onChange={(next) => {
                    const { state: _old, ...rest } = search;
                    onSearch(next === "open" ? rest : { ...rest, state: next });
                  }}
                />
              </div>
            }
          />
        }
        actionsWidth="w-24"
        rowActions={(row) => {
          const more = acts.moreOf(row);
          return more === null ? null : (
            <RowActions
              testid={`inbox-suggested-actions-${row.id}`}
              name={row.question}
              more={more}
            />
          );
        }}
      />
      {acts.below}
    </>
  );
}

export default SuggestedTable;
