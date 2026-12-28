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
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { AskOnce } from "./ask-once";
import { NOTE_REFUSALS, inboxRefusal } from "./inbox-refusals";
import { NOTES_KEY, deleteNote, fetchNotes, setNote, type DeskNote } from "./inbox-service";
import { MarketNames } from "./market-names";
import { NoteEditor, type NoteAsk } from "./note-editor";

/** The columns that always show: the note and whether it is on. */
const LOCKED = ["text", "on"];

/**
 * lovable-lx7 (item 4) — NOTES, the fourth view of Help answers (`admin_desk_notes`,
 * `support:answers`): facts only the AI reads when it writes an answer. Each note's text, its
 * markets, whether it is on and when it was set; Add note, Change note, Switch on or off, and
 * Delete note, which asks once. A note's key is made by code and never shown. The whole list is
 * read at once, so the pages work on the rows in hand.
 */
export function NotesTable({
  guard,
  ask,
  setAsk,
  scope,
  markets,
}: {
  guard: GuardFn;
  ask: NoteAsk | null;
  setAsk: (next: NoteAsk | null) => void;
  /** The page's view choice, the toolbar's first place. */
  scope: ReactNode;
  /** The site's markets, by code, for the editor. */
  markets: readonly string[];
}) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const maySet = mayCall({ door: "admin_desk_note_set" });
  const mayDelete = mayCall({ door: "admin_desk_note_delete" });
  const query = useQuery({ queryKey: NOTES_KEY, queryFn: fetchNotes, retry: false });
  const [removing, setRemoving] = useState<DeskNote | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage("inbox-notes");
  const [hidden, toggleColumn] = useHiddenColumns("inbox-notes");
  const notes = query.data ?? [];

  /** Runs one write; a refusal stands in the open dialog, and a row that is gone reads the list again. */
  const run = async (write: () => Promise<void>, close: () => void) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(write);
      await refreshAfterWrite(client, { queryKey: NOTES_KEY });
      close();
      setNotice(t("admin.inbox.answers.done"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] note save failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = inboxRefusal(error, NOTE_REFUSALS, t, language);
        setProblem(refusal.words);
        if (refusal.code === "unknownKey" || refusal.code === "nothingChanged")
          await refreshAfterWrite(client, { queryKey: NOTES_KEY });
      }
    } finally {
      setBusy(false);
    }
  };

  const columns: DataTableColumn<DeskNote>[] = [
    {
      key: "text",
      header: t("admin.inbox.notes.col.text"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => <CutText text={row.text} />,
    },
    {
      key: "markets",
      header: t("admin.inbox.answers.col.markets"),
      priority: "secondary",
      size: "name",
      cell: (row) => <MarketNames codes={row.countries} />,
    },
    {
      key: "on",
      header: t("admin.inbox.answers.col.on"),
      priority: "primary",
      size: "short",
      cell: (row) => (
        <span data-testid={`inbox-note-state-${row.key}`}>
          {t(row.on ? "admin.inbox.answers.isOn" : "admin.inbox.answers.isOff")}
        </span>
      ),
    },
    {
      key: "set",
      header: t("admin.inbox.notes.col.set"),
      priority: "secondary",
      size: "date",
      cell: (row) => (
        <span className="tabular-nums">{formatDate("dayTime", row.setAt, language)}</span>
      ),
    },
  ];

  return (
    <>
      <TableActions level="h2" testid="inbox-notes-header" title={t("admin.inbox.notes.view")} />
      <p data-testid="inbox-notes-intro" className="text-sm text-muted-foreground">
        {t("admin.inbox.notes.intro")}
      </p>
      <ActionMessage testid="inbox-notes-notice" tone="done" text={notice} />
      <DataTable<DeskNote>
        caption={t("admin.inbox.notes.view")}
        columns={visibleColumns(columns, hidden, LOCKED)}
        guide={{ prefix: "admin.inbox.notes", next: { section: "inboxDrafts" } }}
        rows={notes}
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="inbox-notes-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={notes.length}
            onPrevious={() => setPage((value) => Math.max(0, value - 1))}
            onNext={() => setPage((value) => value + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
        rowKey={(row) => row.key}
        rowTestId={(row) => `inbox-note-row-${row.key}`}
        cardUntil="lg"
        loading={query.isPending}
        loadingState={<LoadingState testid="inbox-notes-loading" label={t("common.loading")} />}
        error={query.error}
        errorState={t("admin.inbox.notes.read")}
        retry={() => void query.refetch()}
        emptyState={
          <p data-testid="inbox-notes-empty" className="text-sm text-muted-foreground">
            {t("admin.inbox.notes.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="inbox-notes-toolbar"
            scope={scope}
            columns={
              <ColumnsButton
                testid="inbox-notes-columns"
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
        // Each act is gated by its own door; a person with neither meets no menu.
        rowActions={(row) => (
          <RowActions
            testid={`inbox-note-actions-${row.key}`}
            name={row.text}
            {...(maySet
              ? {
                  edit: {
                    label: t("admin.inbox.notes.change"),
                    onSelect: () => {
                      setProblem(null);
                      setAsk({ mode: "change", note: row });
                    },
                  },
                  more: [
                    {
                      key: "toggle",
                      label: t(
                        row.on ? "admin.inbox.answers.switchOff" : "admin.inbox.answers.switchOn",
                      ),
                      disabled: busy,
                      onSelect: () =>
                        void run(
                          () => setNote({ ...row, on: !row.on }),
                          () => undefined,
                        ),
                    },
                  ],
                }
              : {})}
            remove={
              mayDelete
                ? {
                    label: t("admin.inbox.notes.delete"),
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
      {ask === null && removing === null ? (
        // A switch's refusal has no dialog to stand in: it is said above the table's end.
        <ActionMessage testid="inbox-notes-problem" tone="error" text={problem} />
      ) : ask === null ? null : (
        <NoteEditor
          key={ask.mode === "change" ? ask.note.key : ""}
          ask={ask}
          markets={markets}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setAsk(null);
          }}
          onSave={(input) =>
            void run(
              () => setNote(input),
              () => setAsk(null),
            )
          }
        />
      )}
      {removing === null ? null : (
        <AskOnce
          testid="inbox-note-delete"
          tone="danger"
          title={t("admin.inbox.notes.deleteTitle")}
          body={
            <>
              <p className="min-w-0 break-words font-medium">{removing.text}</p>
              <p>{t("admin.inbox.notes.deleteBody")}</p>
            </>
          }
          action={t("admin.inbox.notes.delete")}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            setProblem(null);
            setRemoving(null);
          }}
          onConfirm={() =>
            void run(
              () => deleteNote(removing.key),
              () => setRemoving(null),
            )
          }
        />
      )}
    </>
  );
}

export default NotesTable;
