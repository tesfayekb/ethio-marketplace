import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";

import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { filterValues, useTableFilters } from "@/components/shell/table-filters";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { BASE_LANGUAGE, useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { formatDate } from "@/lib/format";
import { INBOX_DESKS, type InboxDesk, type SupportSearch } from "@/lib/inbox-search";

import { caseCountsQuery, type DeskCount } from "./case-counts";
import { CaseView } from "./case-view";
import { CodeWord, DueTime } from "./inbox-bits";
import { InboxFrame } from "./inbox-frame";
import {
  HELP_TOPICS_KEY,
  casesKey,
  fetchCases,
  fetchHelpTopics,
  topicName,
  type CaseRow,
} from "./inbox-service";
import { CASE_KIND_WORDS, CASE_STATE_WORDS, DESK_WORDS } from "./inbox-words";
import { ListScope } from "./list-scope";
import { useInboxPages } from "./use-inbox-pages";
import { TopicsUnread } from "./topics-unread";

/** The columns that always show: the row's name and what it is. */
const LOCKED = ["subject", "owner", "due"];

type Props = {
  search: SupportSearch;
  onSearch: (next: SupportSearch) => void;
  /** Opens a case in place, or (null) returns to the list with its filters. */
  onOpen: (id: string | null) => void;
};

/**
 * lovable-lx2 part 2a — SUPPORT: the letters of the three desks. The desks a reader may see come
 * from `admin_case_counts`, each with its number open; the desk, Closed instead of Open and "only
 * mine" live in the address, and a case opens in place (`?case=`).
 *
 * lovable-lx6 (item 3) — THE TOPIC a person wrote from is a column, and a filter kept in the
 * address (`?topic=`) for a reader who may read the Help topics (`admin_help_topics`): the filter
 * names them and the column says the topic's name. Without that right the topics are never asked:
 * the column alone, by the key's plain form, and no filter.
 */
export function SupportPage(props: Props) {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_cases" });
  return (
    <div data-testid="admin-section-inbox" className="min-w-0 space-y-4">
      <InboxFrame
        section="inbox"
        tab="support"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={<TableActions testid="inbox-header" title={t("admin.section.inbox.title")} />}
      >
        {(guard) => <SupportBody {...props} guard={guard} />}
      </InboxFrame>
    </div>
  );
}

/** The letter desks the counts name, in the site's order. */
function desksOf(counts: readonly DeskCount[]): { desk: InboxDesk; open: number }[] {
  return INBOX_DESKS.flatMap((desk) => {
    const row = counts.find((count) => count.desk === desk);
    return row === undefined ? [] : [{ desk, open: row.open }];
  });
}

function SupportBody({ search, onSearch, onOpen, guard }: Props & { guard: GuardFn }) {
  const { t } = useI18n();
  const counts = useQuery({ ...caseCountsQuery(), retry: false });
  if (search.case !== undefined)
    return (
      // Another case starts afresh: words typed for one person never stand in another's box.
      <CaseView key={search.case} id={search.case} guard={guard} onBack={() => onOpen(null)} />
    );
  if (counts.isPending)
    return <LoadingState testid="inbox-desks-loading" label={t("common.loading")} shape="rows" />;
  if (counts.isError)
    return (
      <FailureNotice
        error={counts.error}
        testid="inbox-desks-failed"
        onRetry={() => void counts.refetch()}
      />
    );
  const desks = desksOf(counts.data);
  const [first] = desks;
  if (first === undefined)
    return (
      <p data-testid="inbox-no-desk" className="text-sm text-muted-foreground">
        {t("admin.inbox.support.noDesk")}
      </p>
    );
  return <SupportList desks={desks} first={first.desk} search={search} onSearch={onSearch} />;
}

function SupportList({
  desks,
  first,
  search,
  onSearch,
}: {
  desks: readonly { desk: InboxDesk; open: number }[];
  /** The desk shown when the address names none (or one the reader may not see). */
  first: InboxDesk;
  search: SupportSearch;
  onSearch: (next: SupportSearch) => void;
}) {
  const { t, tv, language } = useI18n();
  const languageName = useLanguageName();
  const permissions = useMayCall();
  const mayTopics = !permissions.loading && permissions.mayCall({ door: "admin_help_topics" });
  const topics = useQuery({
    queryKey: HELP_TOPICS_KEY,
    queryFn: fetchHelpTopics,
    retry: false,
    enabled: mayTopics,
  });
  const topicRows = mayTopics ? topics.data : undefined;
  // A topic the read does not hold is no filter; while the read is out the address stands.
  const topic =
    !mayTopics || search.topic === undefined
      ? null
      : topicRows === undefined || topicRows.some((one) => one.key === search.topic)
        ? search.topic
        : null;
  const desk = desks.find((one) => one.desk === search.desk)?.desk ?? first;
  const deskLabel = (one: { desk: InboxDesk; open: number }) =>
    tv("admin.inbox.desk.count", { desk: t(DESK_WORDS[one.desk]), count: one.open });
  const firstDesk = desks.find((one) => one.desk === first);
  const { filters } = useTableFilters("inbox-support", [
    // One desk alone draws no choice.
    ...(desks.length < 2 || firstDesk === undefined
      ? []
      : [
          {
            kind: "select" as const,
            id: "inbox-support-desk",
            chipKey: "desk",
            name: t("admin.inbox.support.filter.desk"),
            choices: { fixed: true as const },
            kept: false,
            options: desks
              .filter((one) => one.desk !== first)
              .map((one) => ({ value: one.desk, label: deskLabel(one) })),
            allLabel: deskLabel(firstDesk),
            addressValue: desk === first ? [] : [desk],
            onAddress: (next: string[]) => {
              const chosen = desks.find((one) => one.desk === next[0])?.desk;
              const { desk: _old, ...rest } = search;
              onSearch(chosen === undefined || chosen === first ? rest : { ...rest, desk: chosen });
            },
          },
        ]),
    {
      kind: "select",
      id: "inbox-support-owner",
      chipKey: "owner",
      name: t("admin.inbox.support.filter.owner"),
      choices: { fixed: true },
      kept: false,
      options: [{ value: "mine", label: t("admin.inbox.support.filter.mine") }],
      allLabel: t("admin.inbox.support.filter.everyone"),
      addressValue: search.mine === true ? ["mine"] : [],
      onAddress: (next) => {
        const { mine: _old, ...rest } = search;
        onSearch(next[0] === "mine" ? { ...rest, mine: true } : rest);
      },
    },
    // The topics a reader may read; none read (or no right) draws no choice.
    ...(topicRows === undefined || topicRows.length === 0
      ? []
      : [
          {
            kind: "select" as const,
            id: "inbox-support-topic",
            chipKey: "topic",
            name: t("admin.inbox.support.filter.topic"),
            choices: { fixed: true as const },
            kept: false,
            options: topicRows.map((one) => ({
              value: one.key,
              label: topicName(one, language, BASE_LANGUAGE),
            })),
            allLabel: t("admin.inbox.support.filter.allTopics"),
            addressValue: topic === null ? [] : [topic],
            onAddress: (next: string[]) => {
              const { topic: _old, ...rest } = search;
              const [chosen] = next;
              onSearch(chosen === undefined ? rest : { ...rest, topic: chosen });
            },
          },
        ]),
  ]);
  const closed = search.state === "closed";
  const mine = filterValues(filters, "inbox-support-owner")[0] === "mine";
  const read = useCallback(
    (mark: string | null) => fetchCases({ desk, closed, mine, topic }, mark),
    [desk, closed, mine, topic],
  );
  const list = useInboxPages(casesKey({ desk, closed, mine, topic }), read);
  const [hidden, toggleColumn] = useHiddenColumns("inbox-support");
  const columns: DataTableColumn<CaseRow>[] = [
    {
      key: "subject",
      header: t("admin.inbox.support.col.subject"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => (
        <div className="min-w-0 space-y-1">
          <CutText text={row.subject} />
          {row.summary === null ? null : (
            <p
              data-testid={`inbox-case-summary-${row.id}`}
              className="min-w-0 break-words text-xs text-muted-foreground"
            >
              <span className="font-medium">{t("admin.inbox.support.summary")}</span> {row.summary}
            </p>
          )}
          {row.urgency === "high" || row.unconfirmed ? (
            <p className="flex min-w-0 flex-wrap gap-x-3 text-xs font-medium">
              {row.urgency === "high" ? (
                <span data-testid={`inbox-case-urgent-${row.id}`} className="text-destructive">
                  {t("admin.inbox.support.urgent")}
                </span>
              ) : null}
              {row.unconfirmed ? (
                <span data-testid={`inbox-case-unconfirmed-${row.id}`}>
                  {t("admin.inbox.support.unconfirmed")}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "kind",
      header: t("admin.inbox.support.col.kind"),
      priority: "secondary",
      size: "short",
      cell: (row) => <CodeWord code={row.kind} words={CASE_KIND_WORDS} />,
    },
    {
      key: "topic",
      header: t("admin.inbox.support.col.topic"),
      priority: "secondary",
      size: "name",
      cell: (row) => {
        if (row.topic === null) return t("admin.inbox.none");
        const known = topicRows?.find((one) => one.key === row.topic);
        // A topic the reader may not name (or one the read lacks) is said by its key's plain form.
        return known === undefined ? (
          <code className="font-mono text-xs">{row.topic}</code>
        ) : (
          <CutText text={topicName(known, language, BASE_LANGUAGE)} />
        );
      },
    },
    {
      key: "state",
      header: t("admin.inbox.support.col.state"),
      priority: "secondary",
      size: "short",
      cell: (row) => <CodeWord code={row.state} words={CASE_STATE_WORDS} />,
    },
    {
      key: "language",
      header: t("admin.inbox.support.col.language"),
      priority: "detail",
      size: "short",
      cell: (row) => (row.language === null ? t("admin.inbox.none") : languageName(row.language)),
    },
    {
      key: "owner",
      header: t("admin.inbox.support.col.owner"),
      priority: "primary",
      size: "name",
      cell: (row) =>
        row.owner === null ? (
          t("admin.inbox.support.nobody")
        ) : (
          <CutText text={row.ownerName ?? t("admin.inbox.noName")} />
        ),
    },
    {
      key: "due",
      header: t("admin.inbox.support.col.due"),
      priority: "primary",
      size: "date",
      cell: (row) => <DueTime at={row.dueAt} waiting={row.state !== "closed"} />,
    },
    {
      key: "last",
      header: t("admin.inbox.support.col.last"),
      priority: "secondary",
      size: "date",
      cell: (row) => (
        <span className="tabular-nums">{formatDate("dayTime", row.lastLetterAt, language)}</span>
      ),
    },
  ];
  return (
    <>
      <TopicsUnread topics={topics} />
      <DataTable<CaseRow>
        caption={t("admin.section.inbox.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.support", next: { section: "inboxReports" } }}
        serverPage={list.serverPage}
        keyset={list.keyset}
        rowKey={(row) => row.id}
        rowTestId={(row) => `inbox-case-row-${row.id}`}
        rowHref={(row) => ({ to: "/admin/inbox", search: { ...search, case: row.id } })}
        cardUntil="lg"
        loading={list.loading}
        loadingState={<LoadingState testid="inbox-cases-loading" label={t("common.loading")} />}
        error={list.error}
        errorState={t("admin.inbox.support.read")}
        retry={list.onRetry}
        emptyState={
          <p data-testid="inbox-cases-empty" className="text-sm text-muted-foreground">
            {t(closed ? "admin.inbox.support.emptyClosed" : "admin.inbox.support.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-cases-toolbar"
            scope={
              <ListScope
                testid="inbox-cases-scope"
                label={t("admin.inbox.support.filter.state")}
                value={closed ? "closed" : "open"}
                options={[
                  {
                    value: "open",
                    label: tv("admin.inbox.desk.count", {
                      desk: t("admin.inbox.support.filter.open"),
                      count: desks.find((one) => one.desk === desk)?.open ?? 0,
                    }),
                  },
                  { value: "closed", label: t("admin.inbox.state.closed") },
                ]}
                onChange={(next) => {
                  const { state: _old, ...rest } = search;
                  onSearch(next === "closed" ? { ...rest, state: "closed" } : rest);
                }}
              />
            }
            columns={
              <ColumnsButton
                testid="inbox-cases-columns"
                columns={columns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
            filters={<FiltersButton testid="inbox-cases-filters" filters={filters} />}
            chips={<FilterChips testid="inbox-cases-chips" filters={filters} />}
          />
        }
      />
    </>
  );
}

export default SupportPage;
