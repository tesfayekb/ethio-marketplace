import { Link } from "@tanstack/react-router";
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
import { formatLanguageName } from "@/lib/language-names";
import { ownValue } from "@/lib/own-key";

import { useDecisionFilters } from "./decision-filters";
import { CheckedLine, useDecisionReview, type ReviewTarget } from "./decision-review";
import { CodeWord, ShowMore } from "./inbox-bits";
import { decisionsKey, fetchMessageDecisions, type MessageDecision } from "./inbox-service";
import { MESSAGE_STATE_WORDS, MESSAGE_UNDO_WORDS } from "./inbox-words";
import { ReasonWord } from "./reason-word";

/**
 * AI decisions, Messages: each message the AI judged: Hidden or Delivered, the rule's word, the
 * language and when, with "Read the message" (the reading door, at the message's conversation).
 * No text of a message is in this list: the door answers none. A row not checked yet offers the
 * two acts to a person who may decide about screening.
 */
export function DecisionsMessages({
  search,
  onSearch,
  guard,
}: {
  search: DecisionsSearch;
  onSearch: (next: DecisionsSearch) => void;
  guard: GuardFn;
}) {
  const { t, tv, language } = useI18n();
  const { mayCall } = useMayCall();
  const mayReview = mayCall({ door: "admin_ai_decision_review", resource: "screening" });
  const mayRead = mayCall({ door: "admin_conversation_open" });
  const { filters, input } = useDecisionFilters("inbox-decisions-messages", search, onSearch);
  const { against, reviewed } = input;
  const read = useCallback(
    (mark: string | null) => fetchMessageDecisions({ against, reviewed }, mark),
    [against, reviewed],
  );
  const list = useNoticePages(decisionsKey("messages", input), read);
  const review = useDecisionReview(guard);
  const none = t("admin.inbox.none");
  const targetOf = (row: MessageDecision): ReviewTarget => ({
    kind: "message",
    item: row.id,
    name: tv("admin.inbox.reports.placeMessage", { number: row.seq }),
    undo: ownValue(MESSAGE_UNDO_WORDS, row.state) ?? null,
  });
  const columns: DataTableColumn<MessageDecision>[] = [
    {
      key: "decision",
      header: t("admin.inbox.decisions.col.decision"),
      priority: "primary",
      size: "short",
      card: "title",
      cell: (row) => (
        <span className="font-medium" data-testid={`inbox-decision-words-${row.id}`}>
          <CodeWord code={row.state} words={MESSAGE_STATE_WORDS} />
        </span>
      ),
    },
    {
      key: "rule",
      header: t("admin.inbox.decisions.col.rule"),
      priority: "primary",
      size: "text",
      cell: (row) => <ReasonWord code={row.code} />,
    },
    {
      key: "language",
      header: t("admin.inbox.support.col.language"),
      priority: "secondary",
      size: "short",
      cell: (row) => (row.language === null ? none : formatLanguageName(row.language, language)),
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
      key: "read",
      header: t("admin.inbox.decisions.col.read"),
      priority: "primary",
      size: "text",
      cardLabel: false,
      cell: (row) =>
        mayRead ? (
          <Link
            to="/admin/inbox/conversations"
            search={{ c: row.conversation }}
            data-testid={`inbox-decision-read-${row.id}`}
            className="inline-flex min-h-11 items-center text-primary underline"
          >
            {t("admin.inbox.decisions.readMessage")}
          </Link>
        ) : (
          tv("admin.inbox.reports.placeMessage", { number: row.seq })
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
      <DataTable<MessageDecision>
        caption={t("admin.inbox.decisions.view.messages")}
        columns={columns}
        guide={{
          prefix: "admin.inbox.decisions.messages",
          next: { section: "inboxConversations" },
        }}
        serverPage={{
          rows: list.loading || list.error !== undefined ? undefined : list.items,
          busy: list.moreLoading,
          first: true,
          onFirst: () => undefined,
        }}
        rowKey={(row) => row.id}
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

export default DecisionsMessages;
