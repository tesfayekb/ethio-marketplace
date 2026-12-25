import { Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";

import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { useTableFilters } from "@/components/shell/table-filters";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { Button } from "@/components/ui/button";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import type { ConversationsSearch } from "@/lib/inbox-search";

import { ConversationView } from "./conversation-view";
import { InboxFrame } from "./inbox-frame";
import { conversationsKey, fetchConversations, type ConversationRow } from "./inbox-service";
import { useInboxPages } from "./use-inbox-pages";

/** The columns that always show: the row's name and what it is. */
const LOCKED = ["ad", "buyer", "seller", "open"];

type Props = {
  search: ConversationsSearch;
  /** Opens a conversation in place, or (null) returns to the list. */
  onOpen: (id: string | null) => void;
  /** Leaves one person's conversations for everyone's. */
  onEveryone: () => void;
};

/**
 * lovable-lx2 part 2a — CONVERSATIONS: who writes to whom, never a word of it. The list answers
 * no text; opening one (`?c=`) asks for a reason first, and the words it then reads live in that
 * view's own state alone. One person's conversations are reached by the address (`?person=`).
 */
export function ConversationsPage(props: Props) {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_conversations" });
  return (
    <div data-testid="admin-section-inboxConversations" className="min-w-0 space-y-4">
      <InboxFrame
        section="inboxConversations"
        tab="conversations"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={
          <TableActions
            testid="inboxConversations-header"
            title={t("admin.section.inboxConversations.title")}
          />
        }
      >
        {(guard) => <ConversationsBody {...props} guard={guard} />}
      </InboxFrame>
    </div>
  );
}

function ConversationsBody({ search, onOpen, onEveryone, guard }: Props & { guard: GuardFn }) {
  // The row a conversation was opened from: its block and its ended mark, which the reading door
  // does not answer. Opened by its address alone, the view has none.
  const [from, setFrom] = useState<ConversationRow | null>(null);
  if (search.c !== undefined)
    return (
      <ConversationView
        // A new conversation starts afresh: nothing read of another stays.
        key={search.c}
        id={search.c}
        row={from?.id === search.c ? from : null}
        caseId={search.case ?? null}
        guard={guard}
        onBack={() => onOpen(null)}
      />
    );
  return (
    <ConversationsList
      person={search.person ?? null}
      onEveryone={onEveryone}
      onOpen={(row) => {
        setFrom(row);
        onOpen(row.id);
      }}
    />
  );
}

function ConversationsList({
  person,
  onEveryone,
  onOpen,
}: {
  person: string | null;
  onEveryone: () => void;
  onOpen: (row: ConversationRow) => void;
}) {
  const { t, language } = useI18n();
  // The ad's public id, typed: held here, never in the address.
  const [typed, setTyped] = useState("");
  const listing = typed.trim() === "" ? null : typed.trim();
  const { filters } = useTableFilters("inbox-conversations", [
    {
      kind: "text",
      id: "inbox-conversations-ad",
      chipKey: "ad",
      name: t("admin.inbox.conversations.filter.ad"),
      value: typed,
      onChange: setTyped,
      placeholder: t("admin.inbox.conversations.filter.adHint"),
      kept: false,
    },
  ]);
  const read = useCallback(
    (mark: string | null) => fetchConversations({ person, listing }, mark),
    [person, listing],
  );
  const list = useInboxPages(conversationsKey({ person, listing }), read);
  const count = (value: number) => (
    <span className="tabular-nums">{formatNumber(value, language, "exact")}</span>
  );
  const name = (value: string | null) => <CutText text={value ?? t("admin.inbox.noName")} />;
  const [hidden, toggleColumn] = useHiddenColumns("inbox-conversations");
  const columns: DataTableColumn<ConversationRow>[] = [
    {
      key: "buyer",
      header: t("admin.inbox.conversations.side.buyer"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => name(row.buyerName),
    },
    {
      key: "seller",
      header: t("admin.inbox.conversations.side.seller"),
      priority: "primary",
      size: "name",
      cell: (row) => name(row.sellerName),
    },
    {
      key: "ad",
      header: t("admin.inbox.conversations.col.ad"),
      priority: "primary",
      size: "text",
      cell: (row) =>
        row.listing === null ? (
          t("admin.inbox.none")
        ) : (
          <Link
            to="/l/$slug"
            params={{ slug: row.listing }}
            data-testid={`inbox-conversation-ad-${row.id}`}
            className="inline-flex min-h-11 max-w-full items-center text-primary underline"
          >
            <CutText text={row.title ?? row.listing} />
          </Link>
        ),
    },
    {
      key: "messages",
      header: t("admin.inbox.conversations.col.messages"),
      priority: "secondary",
      size: "short",
      align: "end",
      cell: (row) => count(row.messages),
    },
    {
      key: "hidden",
      header: t("admin.inbox.conversations.col.hidden"),
      priority: "secondary",
      size: "short",
      align: "end",
      cell: (row) => count(row.hidden),
    },
    {
      key: "last",
      header: t("admin.inbox.conversations.col.last"),
      priority: "primary",
      size: "date",
      cell: (row) => (
        <div className="min-w-0 space-y-1">
          <span className="tabular-nums">
            {formatDate("dayTime", row.lastMessageAt ?? row.at, language)}
          </span>
          {row.ended || row.block !== null ? (
            <p className="flex min-w-0 flex-wrap gap-x-3 text-xs font-medium">
              {row.ended ? (
                <span data-testid={`inbox-conversation-ended-${row.id}`}>
                  {t("admin.inbox.conversations.ended")}
                </span>
              ) : null}
              {row.block !== null ? (
                <span data-testid={`inbox-conversation-blocked-${row.id}`}>
                  {t("admin.inbox.conversations.blocked")}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "open",
      header: t("admin.inbox.conversations.col.open"),
      priority: "primary",
      size: "short",
      cardLabel: false,
      cell: (row) => (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid={`inbox-conversation-open-${row.id}`}
          onClick={() => onOpen(row)}
        >
          {t("admin.inbox.conversations.read")}
        </Button>
      ),
    },
  ];
  return (
    <>
      {person === null ? null : (
        <p
          data-testid="inbox-conversations-person"
          className="flex min-w-0 flex-wrap items-center gap-2 text-sm"
        >
          <span>{t("admin.inbox.conversations.onePerson")}</span>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid="inbox-conversations-everyone"
            onClick={onEveryone}
          >
            {t("admin.inbox.conversations.everyone")}
          </Button>
        </p>
      )}
      <DataTable<ConversationRow>
        caption={t("admin.section.inboxConversations.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.conversations", next: { section: "inboxReports" } }}
        serverPage={list.serverPage}
        keyset={list.keyset}
        rowKey={(row) => row.id}
        rowTestId={(row) => `inbox-conversation-row-${row.id}`}
        cardUntil="lg"
        loading={list.loading}
        loadingState={
          <LoadingState testid="inbox-conversations-loading" label={t("common.loading")} />
        }
        error={list.error}
        errorState={t("admin.inbox.conversations.readList")}
        retry={list.onRetry}
        emptyState={
          <p data-testid="inbox-conversations-empty" className="text-sm text-muted-foreground">
            {t("admin.inbox.conversations.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-conversations-toolbar"
            columns={
              <ColumnsButton
                testid="inbox-conversations-columns"
                columns={columns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
            filters={<FiltersButton testid="inbox-conversations-filters" filters={filters} />}
            chips={<FilterChips testid="inbox-conversations-chips" filters={filters} />}
          />
        }
      />
    </>
  );
}

export default ConversationsPage;
