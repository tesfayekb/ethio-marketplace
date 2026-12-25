import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { badValueWords } from "@/lib/bad-value-words";
import { formatDate } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { SafetyConfirm } from "./safety-confirm";
import { SafetyTabs } from "./safety-tabs";
import {
  REASON_MAX,
  SAFETY_OVERVIEW_KEY,
  SAFETY_WORDS_KEY,
  WORD_BAD_VALUES,
  WORD_REFUSALS,
  setScreeningWord,
  useSafetyOverview,
  useScreeningWords,
  type ScreeningWord,
  type SetScreeningWordInput,
} from "./safety-service";
import { WordEditor } from "./word-editor";
import { AgePhrases } from "./age-phrases";

/** What is open: the add form, or one row's Retire or Bring back. */
type Open = { kind: "add" } | { kind: "retire" | "restore"; row: ScreeningWord } | null;

const PAGE_KEY = "ethio.admin.safety.words.pageSize";
const TABLE_ID = "admin-safety-words";
const LOCKED = ["word"];

/** The refusals after which the list is read again: it no longer says what the door holds. */
const REREAD: readonly MessageKey[] = [
  "admin.safety.words.error.unknownMarket",
  "admin.safety.words.error.unknownWord",
  "admin.safety.words.error.nothingChanged",
];

/**
 * Lane LWORDS (INC-1630) — Admin › AI and safety › Words: the forcing word list. An ad whose text
 * holds an active word always goes to the second judge. The list is PRIVATE: this page writes no
 * word to the console, a notice, an error report or a test id; a success line names the action only.
 */
export function SafetyWordsPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_screening_words" });
  const mayWrite = !loading && mayCall({ door: "admin_set_screening_word" });
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-safetyWords" className="min-w-0 space-y-6">
          <TableActions testid="safety-words-header" title={t("admin.safety.words.title")} />
          <SafetyTabs active="words" />
          {error === null || error === undefined ? null : (
            <FailureNotice error={error} testid="safety-words-permissions-error" size="line" />
          )}
          {mayRead ? <WordsBody guard={guard} mayWrite={mayWrite} /> : null}
          {!loading && mayCall({ door: "admin_age_phrases" }) ? (
            <AgePhrases guard={guard} mayWrite={mayCall({ door: "admin_age_phrase_set" })} />
          ) : null}
        </div>
      )}
    </StepUpGate>
  );
}

function WordsBody({ guard, mayWrite }: { guard: GuardFn; mayWrite: boolean }) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const words = useScreeningWords(true);
  const overview = useSafetyOverview(true);
  const [open, setOpen] = useState<Open>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const show = (next: Open) => {
    setProblem(null);
    setNotice(null);
    setOpen(next);
  };

  const write = async (input: SetScreeningWordInput, done: MessageKey) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => setScreeningWord(input));
      await refreshAfterWrite(queryClient, { queryKey: SAFETY_WORDS_KEY });
      setOpen(null);
      setNotice(t(done));
    } catch (error) {
      // The list is private: nothing of the failed call is logged here.
      const abort = stepUpAbortKey(error);
      if (abort === null) return;
      if (abort !== undefined) {
        setProblem(t(abort));
      } else {
        const refusal = readRefusal(error, WORD_REFUSALS);
        if (REREAD.includes(refusal.key)) {
          await Promise.all([
            refreshAfterWrite(queryClient, { queryKey: SAFETY_WORDS_KEY }),
            ...(refusal.key === "admin.safety.words.error.unknownMarket"
              ? [refreshAfterWrite(queryClient, { queryKey: SAFETY_OVERVIEW_KEY })]
              : []),
          ]);
        }
        const badValue = badValueWords(error, WORD_BAD_VALUES);
        setProblem(
          badValue === null ? refusalText(refusal, t, { max: REASON_MAX }, language) : t(badValue),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    if (!busy) setOpen(null);
  };

  return (
    <>
      {words.isLoading ? (
        <LoadingState testid="safety-words-loading" label={t("common.loading")} />
      ) : words.error ? (
        <FailureNotice
          testid="safety-words-error"
          error={words.error}
          onRetry={() => void words.refetch()}
        />
      ) : words.data ? (
        <>
          {mayWrite ? (
            <div className="flex justify-end">
              <TableActionButton
                data-testid="safety-words-add"
                icon={<Plus />}
                label={t("admin.safety.words.add")}
                onClick={() => show({ kind: "add" })}
              />
            </div>
          ) : null}
          <WordsTable
            rows={words.data}
            mayWrite={mayWrite}
            onAct={(row) => show({ kind: row.active ? "retire" : "restore", row })}
          />
        </>
      ) : null}
      {overview.error ? (
        <FailureNotice
          testid="safety-words-markets-error"
          error={overview.error}
          size="line"
          onRetry={() => void overview.refetch()}
        />
      ) : null}
      {!mayWrite ? (
        <p data-testid="safety-words-read-only" className="text-sm text-muted-foreground">
          {t("admin.safety.words.readOnly")}
        </p>
      ) : null}
      <ActionMessage
        persistent
        role="status"
        testid="safety-words-notice"
        tone="done"
        text={notice}
      />
      {open?.kind === "add" ? (
        <WordEditor
          markets={overview.data?.markets ?? []}
          marketsAnswered={overview.data !== undefined}
          marketsFailed={overview.error !== null}
          busy={busy}
          refusal={problem}
          onCancel={close}
          onSave={(input) => void write(input, "admin.safety.words.added")}
        />
      ) : null}
      {open !== null && open.kind !== "add" ? (
        <SafetyConfirm
          key={`${open.kind}-${open.row.id}`}
          testid={open.kind === "retire" ? "safety-word-retire" : "safety-word-restore"}
          open
          title={t(
            open.kind === "retire"
              ? "admin.safety.words.retireTitle"
              : "admin.safety.words.restoreTitle",
          )}
          body={
            <>
              <span className="block break-words font-medium text-foreground">
                {open.row.word}
                {" · "}
                {open.row.country === null
                  ? t("admin.safety.words.everyMarket")
                  : formatCountryName(open.row.country, language)}
              </span>
              <span className="block">
                {t(
                  open.kind === "retire"
                    ? "admin.safety.words.retireBody"
                    : "admin.safety.words.restoreBody",
                )}
              </span>
              <span className="block">{t("admin.safety.words.reasonNote")}</span>
            </>
          }
          action={t(
            open.kind === "retire"
              ? "admin.safety.words.retireAction"
              : "admin.safety.words.restoreAction",
          )}
          busy={busy}
          refusal={problem}
          onCancel={close}
          onConfirm={(reason) =>
            void write(
              {
                word: open.row.word,
                country: open.row.country,
                active: open.kind === "restore",
                reason,
              },
              open.kind === "retire"
                ? "admin.safety.words.retiredDone"
                : "admin.safety.words.restored",
            )
          }
        />
      ) : null}
    </>
  );
}

function WordsTable({
  rows,
  mayWrite,
  onAct,
}: {
  rows: readonly ScreeningWord[];
  mayWrite: boolean;
  onAct: (row: ScreeningWord) => void;
}) {
  const { t, tv, language } = useI18n();
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);
  const allColumns: DataTableColumn<ScreeningWord>[] = [
    {
      key: "word",
      header: t("admin.safety.words.col.word"),
      cell: (row) => <span className="break-words font-medium">{row.word}</span>,
      priority: "primary",
      size: "text",
      card: "title",
    },
    {
      key: "market",
      header: t("admin.safety.words.col.market"),
      cell: (row) =>
        row.country === null
          ? t("admin.safety.words.everyMarket")
          : formatCountryName(row.country, language),
      priority: "primary",
      size: "text",
    },
    {
      key: "state",
      header: t("admin.safety.words.col.state"),
      cell: (row) =>
        row.retiredAt === null
          ? t("admin.safety.words.active")
          : tv("admin.safety.words.retired", {
              date: formatDate("day", row.retiredAt, language),
            }),
      priority: "secondary",
      size: "text",
    },
    {
      key: "typed",
      header: t("admin.safety.words.col.typed"),
      cell: (row) => formatDate("day", row.createdAt, language),
      priority: "secondary",
      size: "short",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);
  return (
    <section data-testid="safety-words" className="min-w-0 space-y-3">
      <DataTable<ScreeningWord>
        columns={columns}
        rows={[...rows]}
        rowKey={(row) => row.id}
        rowTestId={(row) => `safety-word-${row.id}`}
        caption={t("admin.safety.words.title")}
        guide={{ prefix: "admin.safety.words", next: { section: "safety" } }}
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-words-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.words.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="safety-words-toolbar"
            columns={
              <ColumnsButton
                testid="safety-words-columns"
                columns={allColumns.map((column) => ({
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
        rowActions={
          mayWrite
            ? (row) => (
                <RowActions
                  testid={`safety-word-actions-${row.id}`}
                  name={row.word}
                  more={[
                    row.active
                      ? {
                          key: "retire",
                          label: t("admin.safety.words.retireAction"),
                          onSelect: () => onAct(row),
                        }
                      : {
                          key: "restore",
                          label: t("admin.safety.words.restoreAction"),
                          onSelect: () => onAct(row),
                        },
                  ]}
                />
              )
            : undefined
        }
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="safety-words-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={rows.length}
            onPrevious={() => setPage((current) => Math.max(0, current - 1))}
            onNext={() => setPage((current) => current + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
      />
    </section>
  );
}

export default SafetyWordsPage;
