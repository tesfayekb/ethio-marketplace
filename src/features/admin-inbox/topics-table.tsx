import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { noteFailure } from "@/components/shell/failure-reason";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { CutText } from "@/components/ui/cut-text";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { BASE_LANGUAGE, useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { CodeWord } from "./inbox-bits";
import { TOPIC_REFUSALS, inboxRefusal } from "./inbox-refusals";
import {
  ANSWERS_KEY,
  HELP_TOPICS_KEY,
  fetchHelpTopics,
  setHelpTopic,
  topicName,
  type HelpTopicInput,
  type HelpTopicRow,
} from "./inbox-service";
import { TOPIC_KIND_WORDS } from "./inbox-words";
import { MarketNames } from "./market-names";
import { TopicEditor } from "./topic-editor";

/** The columns that always show: the row's name and whether it is on. */
const LOCKED = ["name", "on"];

/** What the topic editor is opened for: a topic as it stands, or (null) a new one. */
export type TopicAsk = Readonly<{ topic: HelpTopicRow | null }>;

/**
 * lovable-lx6 (item 4) — THE HELP TOPICS, the second view of Help answers (`admin_help_topics`,
 * `support:answers`): each topic's name in the reader's language (the base language's without
 * one), the kind of request it opens, how many answers stand in it, its markets, its order and
 * whether it is on. Add and change in one editor; a topic is never deleted, it is switched off.
 * The whole list is read at once, so the find box and the pages work on the rows in hand.
 */
export function TopicsTable({
  guard,
  ask,
  setAsk,
  scope,
  languages,
  markets,
}: {
  guard: GuardFn;
  ask: TopicAsk | null;
  setAsk: (next: TopicAsk | null) => void;
  /** The page's view choice, the toolbar's first place. */
  scope: ReactNode;
  /** The site's languages and markets, by code, for the editor. */
  languages: readonly string[];
  markets: readonly string[];
}) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const maySet = mayCall({ door: "admin_help_topic_set" });
  const query = useQuery({ queryKey: HELP_TOPICS_KEY, queryFn: fetchHelpTopics, retry: false });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage("inbox-topics");
  const [hidden, toggleColumn] = useHiddenColumns("inbox-topics");
  const topics = query.data ?? [];
  const nameOf = (row: HelpTopicRow) => topicName(row, language, BASE_LANGUAGE);
  const sought = typed.trim().toLocaleLowerCase(language);
  const rows =
    sought === ""
      ? topics
      : topics.filter((row) => nameOf(row).toLocaleLowerCase(language).includes(sought));

  /** Runs one write; a refusal stands in the open editor, and a list that moved reads again. */
  const save = async (input: HelpTopicInput, close: () => void) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => setHelpTopic(input));
      // The answers name their topics: both lists read again.
      await Promise.all([
        refreshAfterWrite(client, { queryKey: HELP_TOPICS_KEY }),
        refreshAfterWrite(client, { queryKey: ANSWERS_KEY }),
      ]);
      close();
      setNotice(t("admin.inbox.topics.saved"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] topic save failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = inboxRefusal(error, TOPIC_REFUSALS, t, language);
        setProblem(refusal.words);
        if (refusal.code === "nothingChanged")
          await refreshAfterWrite(client, { queryKey: HELP_TOPICS_KEY });
      }
    } finally {
      setBusy(false);
    }
  };

  const columns: DataTableColumn<HelpTopicRow>[] = [
    {
      key: "name",
      header: t("admin.inbox.topics.col.name"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => <CutText text={nameOf(row)} />,
    },
    {
      key: "kind",
      header: t("admin.inbox.topics.col.kind"),
      priority: "secondary",
      size: "name",
      cell: (row) => <CodeWord code={row.kind} words={TOPIC_KIND_WORDS} />,
    },
    {
      key: "answers",
      header: t("admin.inbox.topics.col.answers"),
      priority: "secondary",
      size: "short",
      cell: (row) => <span className="tabular-nums">{formatNumber(row.answers, language)}</span>,
    },
    {
      key: "markets",
      header: t("admin.inbox.topics.col.markets"),
      priority: "detail",
      size: "name",
      cell: (row) => <MarketNames codes={row.countries} />,
    },
    {
      key: "order",
      header: t("admin.inbox.topics.col.order"),
      priority: "detail",
      size: "short",
      cell: (row) => <span className="tabular-nums">{formatNumber(row.sort, language)}</span>,
    },
    {
      key: "on",
      header: t("admin.inbox.topics.col.on"),
      priority: "primary",
      size: "short",
      cell: (row) => (
        <span data-testid={`inbox-topic-state-${row.key}`}>
          {t(row.on ? "admin.inbox.answers.isOn" : "admin.inbox.answers.isOff")}
        </span>
      ),
    },
  ];

  return (
    <>
      <ActionMessage testid="inbox-topics-notice" tone="done" text={notice} />
      <TableActions level="h2" testid="inbox-topics-header" title={t("admin.inbox.topics.title")} />
      <DataTable<HelpTopicRow>
        caption={t("admin.inbox.topics.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.topics", next: { section: "inboxAnswers" } }}
        rows={rows}
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="inbox-topics-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={rows.length}
            onPrevious={() => setPage((value) => Math.max(0, value - 1))}
            onNext={() => setPage((value) => value + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
        rowKey={(row) => row.key}
        rowTestId={(row) => `inbox-topic-row-${row.key}`}
        cardUntil="lg"
        loading={query.isPending}
        loadingState={<LoadingState testid="inbox-topics-loading" label={t("common.loading")} />}
        error={query.error}
        errorState={t("admin.inbox.topics.read")}
        retry={() => void query.refetch()}
        emptyState={
          <p data-testid="inbox-topics-empty" className="text-sm text-muted-foreground">
            {t(sought === "" ? "admin.inbox.topics.empty" : "admin.inbox.topics.noneFound")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-topics-toolbar"
            scope={scope}
            search={
              <Input
                data-testid="inbox-topics-find"
                aria-label={t("admin.inbox.topics.find")}
                placeholder={t("admin.inbox.topics.find")}
                value={typed}
                onChange={(event) => {
                  setTyped(event.target.value);
                  setPage(0);
                }}
              />
            }
            columns={
              <ColumnsButton
                testid="inbox-topics-columns"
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
        rowActions={(row) =>
          maySet ? (
            <RowActions
              testid={`inbox-topic-actions-${row.key}`}
              name={nameOf(row)}
              edit={{
                label: t("admin.inbox.topics.change"),
                onSelect: () => {
                  setProblem(null);
                  setAsk({ topic: row });
                },
              }}
              more={[
                {
                  key: "toggle",
                  label: t(
                    row.on ? "admin.inbox.answers.switchOff" : "admin.inbox.answers.switchOn",
                  ),
                  disabled: busy,
                  onSelect: () =>
                    void save(
                      {
                        key: row.key,
                        names: row.names,
                        kind: row.kind,
                        sort: row.sort,
                        countries: row.countries,
                        on: !row.on,
                      },
                      () => undefined,
                    ),
                },
              ]}
            />
          ) : null
        }
      />
      {ask === null ? (
        // A switch's refusal has no editor to stand in: it is said above the table's end.
        <ActionMessage testid="inbox-topics-problem" tone="error" text={problem} />
      ) : (
        <TopicEditor
          key={ask.topic?.key ?? ""}
          topic={ask.topic}
          taken={topics.map((row) => row.key)}
          languages={languages}
          markets={markets}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setAsk(null);
          }}
          onSave={(input) => void save(input, () => setAsk(null))}
        />
      )}
    </>
  );
}

export default TopicsTable;
