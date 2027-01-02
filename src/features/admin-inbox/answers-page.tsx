import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import { VIEW_LINK_ACTIVE } from "@/components/shell/menu-current";
import { BAND_SEGMENT_CURRENT } from "@/components/shell/band-row";
import { noteFailure } from "@/components/shell/failure-reason";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { useOpenMarkets } from "@/components/shell/location-data";
import { useTableFilters } from "@/components/shell/table-filters";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton } from "@/components/shell/table-actions";
import { TableActions } from "@/components/shell/table-actions";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { ActionMessage } from "@/components/ui/action-message";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { BASE_LANGUAGE, useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { formatDate, formatNumber } from "@/lib/format";
import type { AnswersSearch } from "@/lib/inbox-search";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

import { AnswerDelete, AnswerEditor, type AnswerAsk, type AnswerInput } from "./answer-editor";
import { AnswerPlaceEditor } from "./answer-place-editor";
import { InboxFrame } from "./inbox-frame";
import { ANSWER_REFUSALS, inboxRefusal } from "./inbox-refusals";
import {
  ANSWERS_KEY,
  HELP_TOPICS_KEY,
  deleteDeskAnswer,
  fetchDeskAnswers,
  fetchHelpTopics,
  placeDeskAnswer,
  setDeskAnswer,
  topicName,
  type DeskAnswer,
} from "./inbox-service";
import { MarketNames } from "./market-names";
import type { NoteAsk } from "./note-editor";
import { NotesTable } from "./notes-table";
import { SuggestedTable } from "./suggested-table";
import { TopicsTable, type TopicAsk } from "./topics-table";
import { TopicsUnread } from "./topics-unread";

/** The columns that always show: the row's name and what it is. */
const LOCKED = ["question", "language"];
/** Left out until turned on in Columns, so that the others keep their room. */
const OFF_AT_FIRST = ["order", "approved"];

/**
 * lovable-lx2 part 2a — APPROVED ANSWERS: the answers of the Contact page's common questions,
 * which the AI assistant may also give. One row for each question in each language; add a
 * question (in English first), add a language, change, switch off, delete. Deleting removes every
 * language of the question.
 *
 * lovable-lx6 (item 4) — TWO VIEWS KEPT IN THE ADDRESS: Answers (at first) and Topics (`?view=`).
 * Answers gains each answer's place on the Help page (its topic or "Staff only, not on the Help
 * page", its order and its markets), a filter by topic (`?topic=`) and "Change placement", which
 * sets the place once for all the languages of a question. Topics is topics-table.tsx.
 *
 * lovable-lx7 (items 3 and 4) — TWO MORE VIEWS: Suggested (`?view=suggested`,
 * suggested-table.tsx) and Notes (`?view=notes`, notes-table.tsx, with Add note).
 */
const VIEWS = [
  ["answers", "admin.inbox.answers.view.answers"],
  ["topics", "admin.inbox.answers.view.topics"],
  ["suggested", "admin.inbox.suggested.view"],
  ["notes", "admin.inbox.notes.view"],
] as const;

export function AnswersPage({
  search,
  onSearch,
}: {
  search: AnswersSearch;
  onSearch: (next: AnswersSearch) => void;
}) {
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_desk_answers" });
  const [ask, setAsk] = useState<AnswerAsk | null>(null);
  const [topicAsk, setTopicAsk] = useState<TopicAsk | null>(null);
  const [noteAsk, setNoteAsk] = useState<NoteAsk | null>(null);
  const { t, publicLanguages } = useI18n();
  const maySet = mayRead && permissions.mayCall({ door: "admin_desk_answer_set" });
  const maySetTopic = mayRead && permissions.mayCall({ door: "admin_help_topic_set" });
  const maySetNote = mayRead && permissions.mayCall({ door: "admin_desk_note_set" });
  const view = search.view ?? "answers";
  const topicsView = view === "topics";
  const { markets } = useOpenMarkets();
  const marketCodes = markets.map((market) => market.code);
  const views = (
    <nav
      aria-label={t("admin.section.inboxAnswers.title")}
      data-testid="inbox-answers-views"
      className="min-w-0"
    >
      <ul className="flex min-w-0 flex-nowrap gap-2 overflow-x-auto">
        {VIEWS.map(([one, name]) => (
          <li key={one} className="shrink-0">
            <Link
              to="/admin/inbox/answers"
              search={one === "answers" ? {} : { view: one }}
              activeOptions={VIEW_LINK_ACTIVE}
              data-testid={`inbox-answers-view-${one}`}
              aria-current={view === one ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium",
                view === one
                  ? BAND_SEGMENT_CURRENT
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {t(name)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
  return (
    <div data-testid="admin-section-inboxAnswers" className="min-w-0 space-y-4">
      <InboxFrame
        section="inboxAnswers"
        tab="answers"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={
          <TableActions testid="inboxAnswers-header" title={t("admin.section.inboxAnswers.title")}>
            {topicsView ? (
              maySetTopic ? (
                <TableActionButton
                  data-testid="inbox-topics-new"
                  icon={<Plus />}
                  label={t("admin.inbox.topics.new")}
                  variant="default"
                  onClick={() => setTopicAsk({ topic: null })}
                />
              ) : null
            ) : view === "notes" ? (
              maySetNote ? (
                <TableActionButton
                  data-testid="inbox-notes-new"
                  icon={<Plus />}
                  label={t("admin.inbox.notes.new")}
                  variant="default"
                  onClick={() => setNoteAsk({ mode: "new" })}
                />
              ) : null
            ) : view === "suggested" ? null : maySet ? (
              <TableActionButton
                data-testid="inbox-answers-new"
                icon={<Plus />}
                label={t("admin.inbox.answers.new")}
                variant="default"
                onClick={() => setAsk({ mode: "new" })}
              />
            ) : null}
          </TableActions>
        }
      >
        {(guard) =>
          topicsView ? (
            <TopicsTable
              guard={guard}
              ask={topicAsk}
              setAsk={setTopicAsk}
              scope={views}
              languages={publicLanguages.map((row) => row.code)}
              markets={marketCodes}
            />
          ) : view === "suggested" ? (
            <SuggestedTable
              guard={guard}
              scope={views}
              search={search}
              onSearch={onSearch}
              markets={marketCodes}
            />
          ) : view === "notes" ? (
            <NotesTable
              guard={guard}
              ask={noteAsk}
              setAsk={setNoteAsk}
              scope={views}
              markets={marketCodes}
            />
          ) : (
            <AnswersBody
              guard={guard}
              ask={ask}
              setAsk={setAsk}
              scope={views}
              search={search}
              onSearch={onSearch}
              markets={marketCodes}
            />
          )
        }
      </InboxFrame>
    </div>
  );
}

function AnswersBody({
  guard,
  ask,
  setAsk,
  scope,
  search,
  onSearch,
  markets,
}: {
  guard: GuardFn;
  ask: AnswerAsk | null;
  setAsk: (next: AnswerAsk | null) => void;
  /** The page's view choice, the toolbar's first place. */
  scope: ReactNode;
  search: AnswersSearch;
  onSearch: (next: AnswersSearch) => void;
  /** The site's markets, by code, for the placement editor. */
  markets: readonly string[];
}) {
  const { t, language, publicLanguages } = useI18n();
  const languageName = useLanguageName();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const maySet = mayCall({ door: "admin_desk_answer_set" });
  const mayDelete = mayCall({ door: "admin_desk_answer_delete" });
  const mayPlace = mayCall({ door: "admin_desk_answer_place" });
  const query = useQuery({ queryKey: ANSWERS_KEY, queryFn: fetchDeskAnswers, retry: false });
  // The topics name each answer's place and feed the filter; their failed read is said above the list.
  const topicsQuery = useQuery({
    queryKey: HELP_TOPICS_KEY,
    queryFn: fetchHelpTopics,
    retry: false,
  });
  const topics = topicsQuery.data ?? [];
  const topicLabel = (key: string) => {
    const known = topics.find((one) => one.key === key);
    return known === undefined ? key : topicName(known, language, BASE_LANGUAGE);
  };
  const [removing, setRemoving] = useState<DeskAnswer | null>(null);
  /** The key whose place is being changed, once for all its languages. */
  const [placing, setPlacing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const answers = query.data ?? [];
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage("inbox-answers");
  // A topic the address names and the read does not hold is no filter.
  const topic =
    search.topic !== undefined && topics.some((one) => one.key === search.topic)
      ? search.topic
      : null;
  const { filters } = useTableFilters(
    "inbox-answers",
    // The page's readers hold the topics' door: the filter is always the toolbar's (TBF-1).
    [
      {
        kind: "select" as const,
        id: "inbox-answers-topic",
        chipKey: "topic",
        name: t("admin.inbox.answers.filter.topic"),
        choices: { fixed: true as const },
        kept: false,
        options: topics.map((one) => ({
          value: one.key,
          label: topicName(one, language, BASE_LANGUAGE),
        })),
        allLabel: t("admin.inbox.answers.filter.allTopics"),
        addressValue: topic === null ? [] : [topic],
        onAddress: (next: string[]) => {
          const { topic: _old, ...rest } = search;
          const [chosen] = next;
          onSearch(chosen === undefined ? rest : { ...rest, topic: chosen });
          setPage(0);
        },
      },
    ],
  );
  const shown = topic === null ? answers : answers.filter((row) => row.topic === topic);

  /** Runs one write; a refusal stands in the open dialog, and a row that is gone reads the list again. */
  const run = async (write: () => Promise<void>, close: () => void) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(write);
      await refreshAfterWrite(client, { queryKey: ANSWERS_KEY });
      close();
      setNotice(t("admin.inbox.answers.done"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] answer save failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = inboxRefusal(error, ANSWER_REFUSALS, t, language);
        setProblem(refusal.words);
        if (refusal.code === "unknownKey" || refusal.code === "nothingChanged")
          await refreshAfterWrite(client, { queryKey: ANSWERS_KEY });
      }
    } finally {
      setBusy(false);
    }
  };
  const save = (input: AnswerInput) =>
    void run(
      () => setDeskAnswer(input),
      () => setAsk(null),
    );
  /** The site's languages a question has no answer in yet. */
  const missing = (key: string) =>
    publicLanguages
      .map((row) => row.code)
      .filter((code) => !answers.some((row) => row.key === key && row.language === code));

  /** Change, Switch off or on and Add a language: the acts of the door that sets an answer. */
  const changeActs = (row: DeskAnswer) => {
    if (!maySet) return {};
    const others = missing(row.key);
    return {
      edit: {
        label: t("admin.inbox.answers.change"),
        onSelect: () => {
          setProblem(null);
          setAsk({ mode: "change", answer: row });
        },
      },
      more: [
        {
          key: "toggle",
          label: t(row.on ? "admin.inbox.answers.switchOff" : "admin.inbox.answers.switchOn"),
          disabled: busy,
          onSelect: () =>
            void run(
              () => setDeskAnswer({ ...row, on: !row.on }),
              () => undefined,
            ),
        },
        ...(mayPlace
          ? [
              {
                key: "place",
                label: t("admin.inbox.answers.placement"),
                onSelect: () => {
                  setProblem(null);
                  setPlacing(row.key);
                },
              },
            ]
          : []),
        ...(others.length === 0
          ? []
          : [
              {
                key: "language",
                label: t("admin.inbox.answers.addLanguage"),
                onSelect: () => {
                  setProblem(null);
                  setAsk({ mode: "language", key: row.key, languages: others });
                },
              },
            ]),
      ],
    };
  };
  const [hidden, toggleColumn] = useHiddenColumns("inbox-answers", OFF_AT_FIRST);

  const columns: DataTableColumn<DeskAnswer>[] = [
    {
      key: "question",
      header: t("admin.inbox.answers.col.question"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => <CutText text={row.question} />,
    },
    {
      key: "language",
      header: t("admin.inbox.support.col.language"),
      priority: "primary",
      size: "short",
      cell: (row) => languageName(row.language),
    },
    {
      key: "answer",
      header: t("admin.inbox.answers.col.answer"),
      priority: "secondary",
      size: "text",
      cell: (row) => <CutText text={row.answer} />,
    },
    {
      key: "topic",
      header: t("admin.inbox.answers.col.topic"),
      priority: "secondary",
      size: "name",
      cell: (row) =>
        row.topic === null ? (
          t("admin.inbox.answers.placement.staffOnly")
        ) : (
          <CutText text={topicLabel(row.topic)} />
        ),
    },
    {
      key: "order",
      header: t("admin.inbox.answers.col.order"),
      priority: "detail",
      size: "short",
      cell: (row) => <span className="tabular-nums">{formatNumber(row.sort, language)}</span>,
    },
    {
      key: "markets",
      header: t("admin.inbox.answers.col.markets"),
      priority: "detail",
      size: "name",
      cell: (row) => <MarketNames codes={row.countries} />,
    },
    {
      key: "on",
      header: t("admin.inbox.answers.col.on"),
      priority: "primary",
      size: "short",
      cell: (row) => (
        <span data-testid={`inbox-answer-state-${row.key}-${row.language}`}>
          {t(row.on ? "admin.inbox.answers.isOn" : "admin.inbox.answers.isOff")}
        </span>
      ),
    },
    {
      key: "approved",
      header: t("admin.inbox.answers.col.approved"),
      priority: "detail",
      size: "date",
      cell: (row) =>
        [
          row.approvedByName,
          row.approvedAt === null ? null : formatDate("dayTime", row.approvedAt, language),
        ]
          .filter((part): part is string => part !== null)
          .join(" · ") || t("admin.inbox.none"),
    },
  ];
  return (
    <>
      <ActionMessage testid="inbox-answers-notice" tone="done" text={notice} />
      <TopicsUnread topics={topicsQuery} />
      <DataTable<DeskAnswer>
        caption={t("admin.section.inboxAnswers.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.answers", next: { section: "inbox" } }}
        rows={shown}
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="inbox-answers-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={shown.length}
            onPrevious={() => setPage((value) => Math.max(0, value - 1))}
            onNext={() => setPage((value) => value + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
        rowKey={(row) => `${row.key}:${row.language}`}
        rowTestId={(row) => `inbox-answer-row-${row.key}-${row.language}`}
        cardUntil="lg"
        loading={query.isPending}
        loadingState={<LoadingState testid="inbox-answers-loading" label={t("common.loading")} />}
        error={query.error}
        errorState={t("admin.inbox.answers.read")}
        retry={() => void query.refetch()}
        emptyState={
          <p data-testid="inbox-answers-empty" className="text-sm text-muted-foreground">
            {t("admin.inbox.answers.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-answers-toolbar"
            scope={scope}
            filters={<FiltersButton testid="inbox-answers-filters" filters={filters} />}
            chips={<FilterChips testid="inbox-answers-chips" filters={filters} />}
            columns={
              <ColumnsButton
                testid="inbox-answers-columns"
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
        actionsWidth="w-44"
        // Each act is gated by its own door: changeActs by the one that sets, Delete by the one that
        // deletes; a person with neither meets no menu (RowActions draws none).
        rowActions={(row) => (
          <RowActions
            testid={`inbox-answer-actions-${row.key}-${row.language}`}
            name={row.question}
            {...changeActs(row)}
            remove={
              mayDelete
                ? {
                    label: t("admin.inbox.answers.deleteGo"),
                    onSelect: () => {
                      setProblem(null);
                      setRemoving(row);
                    },
                  }
                : undefined
            }
          />
        )}
      />
      {ask === null && placing === null ? (
        // A switch's refusal has no dialog to stand in: it is said above the table's end.
        <ActionMessage testid="inbox-answers-problem" tone="error" text={problem} />
      ) : ask === null ? null : (
        <AnswerEditor
          ask={ask}
          taken={answers.map((row) => row.key)}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setAsk(null);
          }}
          onSave={save}
        />
      )}
      {placing === null ? null : (
        <AnswerPlaceEditor
          key={placing}
          answers={answers.filter((row) => row.key === placing)}
          topics={topics}
          markets={markets}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setPlacing(null);
          }}
          onSave={(input) =>
            void run(
              () => placeDeskAnswer(input),
              () => setPlacing(null),
            )
          }
        />
      )}
      {removing === null ? null : (
        <AnswerDelete
          question={removing.question}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setRemoving(null);
          }}
          onConfirm={() =>
            void run(
              () => deleteDeskAnswer(removing.key),
              () => setRemoving(null),
            )
          }
        />
      )}
    </>
  );
}

export default AnswersPage;
