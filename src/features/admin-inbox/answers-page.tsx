import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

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
import { useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { formatDate } from "@/lib/format";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { Plus } from "lucide-react";

import { AnswerDelete, AnswerEditor, type AnswerAsk, type AnswerInput } from "./answer-editor";
import { InboxFrame } from "./inbox-frame";
import { ANSWER_REFUSALS, inboxRefusal } from "./inbox-refusals";
import {
  ANSWERS_KEY,
  deleteDeskAnswer,
  fetchDeskAnswers,
  setDeskAnswer,
  type DeskAnswer,
} from "./inbox-service";

/** The columns that always show: the row's name and what it is. */
const LOCKED = ["question", "language"];

/**
 * lovable-lx2 part 2a — APPROVED ANSWERS: the answers of the Contact page's common questions,
 * which the AI assistant may also give. One row for each question in each language; add a
 * question (in English first), add a language, change, switch off, delete. Deleting removes every
 * language of the question.
 */
export function AnswersPage() {
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_desk_answers" });
  const [ask, setAsk] = useState<AnswerAsk | null>(null);
  const { t } = useI18n();
  const maySet = mayRead && permissions.mayCall({ door: "admin_desk_answer_set" });
  return (
    <div data-testid="admin-section-inboxAnswers" className="min-w-0 space-y-4">
      <InboxFrame
        section="inboxAnswers"
        tab="answers"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={
          <TableActions testid="inboxAnswers-header" title={t("admin.section.inboxAnswers.title")}>
            {maySet ? (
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
        {(guard) => <AnswersBody guard={guard} ask={ask} setAsk={setAsk} />}
      </InboxFrame>
    </div>
  );
}

function AnswersBody({
  guard,
  ask,
  setAsk,
}: {
  guard: GuardFn;
  ask: AnswerAsk | null;
  setAsk: (next: AnswerAsk | null) => void;
}) {
  const { t, language, publicLanguages } = useI18n();
  const languageName = useLanguageName();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const maySet = mayCall({ door: "admin_desk_answer_set" });
  const mayDelete = mayCall({ door: "admin_desk_answer_delete" });
  const query = useQuery({ queryKey: ANSWERS_KEY, queryFn: fetchDeskAnswers, retry: false });
  const [removing, setRemoving] = useState<DeskAnswer | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const answers = query.data ?? [];
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage("inbox-answers");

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

  const [hidden, toggleColumn] = useHiddenColumns("inbox-answers");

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
      <DataTable<DeskAnswer>
        caption={t("admin.section.inboxAnswers.title")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.answers", next: { section: "inbox" } }}
        rows={answers}
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="inbox-answers-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={answers.length}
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
        rowActions={
          maySet || mayDelete
            ? (row) => {
                const others = missing(row.key);
                return (
                  <RowActions
                    testid={`inbox-answer-actions-${row.key}-${row.language}`}
                    name={row.question}
                    {...(maySet
                      ? {
                          edit: {
                            label: t("admin.inbox.answers.change"),
                            onSelect: () => {
                              setProblem(null);
                              setAsk({ mode: "change", answer: row });
                            },
                          },
                        }
                      : {})}
                    {...(mayDelete
                      ? {
                          remove: {
                            label: t("admin.inbox.answers.deleteGo"),
                            onSelect: () => {
                              setProblem(null);
                              setRemoving(row);
                            },
                          },
                        }
                      : {})}
                    more={
                      maySet
                        ? [
                            {
                              key: "toggle",
                              label: t(
                                row.on
                                  ? "admin.inbox.answers.switchOff"
                                  : "admin.inbox.answers.switchOn",
                              ),
                              disabled: busy,
                              onSelect: () =>
                                void run(
                                  () => setDeskAnswer({ ...row, on: !row.on }),
                                  () => undefined,
                                ),
                            },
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
                          ]
                        : []
                    }
                  />
                );
              }
            : undefined
        }
      />
      {ask === null ? (
        // A switch's refusal has no dialog to stand in: it is said above the table's end.
        <ActionMessage testid="inbox-answers-problem" tone="error" text={problem} />
      ) : (
        <AnswerEditor
          ask={ask}
          busy={busy}
          refusal={problem}
          onCancel={() => setAsk(null)}
          onSave={save}
        />
      )}
      {removing === null ? null : (
        <AnswerDelete
          question={removing.question}
          busy={busy}
          refusal={problem}
          onCancel={() => setRemoving(null)}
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
