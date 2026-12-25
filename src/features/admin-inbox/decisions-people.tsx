import { useCallback } from "react";

import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import type { DecisionsSearch } from "@/lib/inbox-search";
import { ownValue } from "@/lib/own-key";

import { useDecisionFilters } from "./decision-filters";
import { CheckedLine, useDecisionReview, type ReviewTarget } from "./decision-review";
import { CodeWord, PersonLink, ShowMore } from "./inbox-bits";
import { decisionsKey, fetchAccountDecisions, type AccountDecision } from "./inbox-service";
import { DECISION_WORDS, UNDO_WORDS } from "./inbox-words";
import { ReasonWord } from "./reason-word";

/** A decision's `kind.outcome`, the key its words and its undo are listed by. */
const wordKey = (row: AccountDecision) => `${row.kind}.${row.outcome ?? ""}`;

/**
 * AI decisions, People: each decision the AI made about a person by itself, in words by its kind
 * and outcome, the quoted words for the two under-18 kinds, the reason's word and when; the model
 * and the rules' version in the row's details. A row not checked yet offers the two acts to a
 * person who may decide about a person's standing.
 */
export function DecisionsPeople({
  search,
  onSearch,
  guard,
}: {
  search: DecisionsSearch;
  onSearch: (next: DecisionsSearch) => void;
  guard: GuardFn;
}) {
  const { t, language } = useI18n();
  const { mayCall } = useMayCall();
  const mayReview = mayCall({ door: "admin_ai_decision_review", resource: "standing" });
  const mayOpenPerson = mayCall({ door: "admin_get_user" });
  const { filters, input } = useDecisionFilters("inbox-decisions-people", search, onSearch);
  const { against, reviewed } = input;
  const read = useCallback(
    (mark: string | null) => fetchAccountDecisions({ against, reviewed }, mark),
    [against, reviewed],
  );
  const list = useNoticePages(decisionsKey("people", input), read);
  const review = useDecisionReview(guard);
  const none = t("admin.inbox.none");
  const targetOf = (row: AccountDecision): ReviewTarget => ({
    kind: row.kind,
    item: row.id,
    name: row.personName ?? t("admin.inbox.noName"),
    undo: ownValue(UNDO_WORDS, wordKey(row)) ?? null,
  });
  const columns: DataTableColumn<AccountDecision>[] = [
    {
      key: "person",
      header: t("admin.inbox.case.person"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => (
        <PersonLink
          id={row.person}
          name={row.personName}
          mayOpen={mayOpenPerson}
          testid={`inbox-decision-person-${row.id}`}
        />
      ),
    },
    {
      key: "decision",
      header: t("admin.inbox.decisions.col.decision"),
      priority: "primary",
      size: "text",
      cell: (row) => (
        <div className="min-w-0 space-y-1" data-testid={`inbox-decision-words-${row.id}`}>
          <p className="font-medium">
            <CodeWord code={wordKey(row)} words={DECISION_WORDS} />
          </p>
          {(row.kind === "minor" || row.kind === "minor_appeal") && row.quote !== null ? (
            <p className="min-w-0 break-words text-sm">
              <q>{row.quote}</q>
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "reason",
      header: t("admin.inbox.reports.col.reason"),
      priority: "secondary",
      size: "text",
      cell: (row) => <ReasonWord code={row.reason} />,
    },
    {
      key: "at",
      header: t("admin.inbox.decisions.col.at"),
      priority: "secondary",
      size: "date",
      cell: (row) => (
        <span className="tabular-nums">{formatDate("dayTime", row.at, language)}</span>
      ),
    },
    {
      key: "checked",
      header: t("admin.inbox.decisions.col.checked"),
      priority: "primary",
      size: "text",
      cell: (row) => (
        <CheckedLine
          reviewed={row.reviewed}
          agree={row.agree}
          note={row.reviewNote}
          target={targetOf(row)}
        />
      ),
    },
    {
      key: "model",
      header: t("admin.inbox.decisions.col.model"),
      priority: "detail",
      size: "short",
      cell: (row) => row.model ?? none,
    },
    {
      key: "version",
      header: t("admin.inbox.decisions.col.version"),
      priority: "detail",
      size: "short",
      cell: (row) => row.version ?? none,
    },
  ];
  return (
    <>
      {review.pieces}
      <DataTable<AccountDecision>
        caption={t("admin.inbox.decisions.view.people")}
        columns={columns}
        guide={{ prefix: "admin.inbox.decisions.people", next: { section: "inboxReports" } }}
        serverPage={{
          rows: list.loading || list.error !== undefined ? undefined : list.items,
          busy: list.moreLoading,
          first: true,
          onFirst: () => undefined,
        }}
        rowKey={(row) => `${row.kind}:${row.id}`}
        rowTestId={(row) => `inbox-decision-row-${row.id}`}
        cardUntil="lg"
        loading={list.loading}
        loadingState={<LoadingState testid="inbox-decisions-loading" label={t("common.loading")} />}
        error={list.error}
        errorState={t("admin.inbox.decisions.read")}
        retry={list.onRetry}
        emptyState={
          <p data-testid="inbox-decisions-empty" className="text-sm text-muted-foreground">
            {t("admin.inbox.decisions.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-decisions-toolbar"
            filters={<FiltersButton testid="inbox-decisions-filters" filters={filters} />}
            chips={<FilterChips testid="inbox-decisions-chips" filters={filters} />}
          />
        }
        rowActions={mayReview ? (row) => review.actions(targetOf(row), row.reviewed) : undefined}
        pagination={
          <ShowMore
            testid="inbox-decisions-more"
            next={list.next}
            busy={list.moreLoading}
            onMore={list.onMore}
          />
        }
      />
    </>
  );
}

export default DecisionsPeople;
