import { useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useCallback, useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { useTableFilters } from "@/components/shell/table-filters";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { CutText } from "@/components/ui/cut-text";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import type { DraftsSearch } from "@/lib/inbox-search";
import { formatCountryName } from "@/lib/reader-locale";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { DraftStateLine } from "./draft-bits";
import { DraftOpened } from "./draft-opened";
import { CodeWord } from "./inbox-bits";
import { InboxFrame } from "./inbox-frame";
import { DRAFTS_KEY, draftsKey, fetchDrafts, type DraftRow } from "./inbox-service";
import { DRAFT_MARK_WORDS, DRAFT_USED_WORDS } from "./inbox-words";
import { ListScope } from "./list-scope";
import { PracticeAdd } from "./practice-add";
import { useInboxPages } from "./use-inbox-pages";
import { WriterLevels } from "./writer-levels";

type Props = {
  search: DraftsSearch;
  onSearch: (next: DraftsSearch) => void;
};

/** The columns that always show: the question and its answer. */
const LOCKED = ["question", "answer"];

/** A draft a person can still mark. */
const toCheck = (row: DraftRow) => row.state === "ready" && row.mark === null;

/**
 * lovable-lx7 (item 2) — DRAFTED ANSWERS (`/admin/inbox/drafts`, a page of Help; its door is the
 * list's read, `admin_desk_drafts`): "May it answer alone?" for a reader of the levels
 * (writer-levels.tsx), then the list, and "Add practice questions" (practice-add.tsx) for a
 * person who may add them. After questions are added the page goes to All with Practice
 * questions chosen, where each is seen from the moment it is added.
 */
export function DraftsPage(props: Props) {
  const { t, tv } = useI18n();
  const client = useQueryClient();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_desk_drafts" });
  const mayLevels = mayRead && permissions.mayCall({ door: "admin_desk_writer" });
  const mayAdd = mayRead && permissions.mayCall({ door: "admin_desk_trials_add" });
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  return (
    <div data-testid="admin-section-inboxDrafts" className="min-w-0 space-y-4">
      <InboxFrame
        section="inboxDrafts"
        tab="drafts"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={
          <TableActions testid="inboxDrafts-header" title={t("admin.section.inboxDrafts.title")}>
            {mayAdd ? (
              <TableActionButton
                data-testid="inbox-practice-open"
                icon={<Plus />}
                label={t("admin.inbox.drafts.practice.add")}
                variant="default"
                onClick={() => {
                  setNotice(null);
                  setAdding(true);
                }}
              />
            ) : null}
          </TableActions>
        }
      >
        {(guard) => (
          <>
            {mayLevels ? <WriterLevels guard={guard} /> : null}
            <ActionMessage testid="inbox-practice-notice" tone="done" text={notice} />
            <DraftsList {...props} guard={guard} />
            {adding ? (
              <PracticeAdd
                guard={guard}
                onCancel={() => setAdding(false)}
                onAdded={(count) => {
                  setAdding(false);
                  setNotice(tv("admin.inbox.drafts.practice.done", { count }));
                  props.onSearch({ list: "all", from: "practice" });
                  void refreshAfterWrite(client, { queryKey: DRAFTS_KEY });
                }}
              />
            ) : null}
          </>
        )}
      </InboxFrame>
    </div>
  );
}

/**
 * THE LIST: To check (ready and not marked yet, at first), Checked (always one mark, Right at
 * first) and All, with the filter Questions (practice questions or real requests), all kept in
 * the address. The door's pages one at a time, with no total. A row opens in place; after a mark
 * the next row still to check opens by itself, so that a person can check many in a row. In All,
 * a draft without a ready answer says in words what it is.
 */
function DraftsList({ search, onSearch, guard }: Props & { guard: GuardFn }) {
  const { t, language } = useI18n();
  const languageName = useLanguageName();
  const { mayCall } = useMayCall();
  const mayMark = mayCall({ door: "admin_desk_draft_mark" });
  const mayOpenRequest = mayCall({ door: "admin_cases" });
  const [hidden, toggleColumn] = useHiddenColumns("inbox-drafts");
  const list = search.list ?? "check";
  const mark = list === "check" ? "none" : list === "checked" ? (search.mark ?? "right") : null;
  const trial = search.from === "practice" ? true : search.from === "real" ? false : null;
  const read = useCallback(
    (page: string | null) => fetchDrafts({ mark, trial }, page),
    [mark, trial],
  );
  const pages = useInboxPages(draftsKey({ mark, trial }), read);
  /** The row opened by hand, or (`follow`) the first one still to check, after a mark. */
  const [open, setOpen] = useState<Readonly<{ id: string | null; follow: boolean }>>({
    id: null,
    follow: false,
  });
  const rows = pages.serverPage.rows ?? [];
  const opened = open.id ?? (open.follow ? (rows.find(toCheck)?.id ?? null) : null);
  /** After a mark: the next row still to check on the page as it was drawn, else the first. */
  const advance = (from: string) => {
    const after = rows.slice(rows.findIndex((row) => row.id === from) + 1).find(toCheck);
    setOpen(after === undefined ? { id: null, follow: true } : { id: after.id, follow: false });
  };

  const { filters } = useTableFilters("inbox-drafts", [
    // Checked always names one mark: Right at first.
    ...(list === "checked"
      ? [
          {
            kind: "select" as const,
            id: "inbox-drafts-mark",
            chipKey: "mark",
            name: t("admin.inbox.drafts.filter.mark"),
            choices: { fixed: true as const },
            kept: false,
            options: [
              { value: "wrong", label: t("admin.inbox.draft.mark.wrong") },
              { value: "harmful", label: t("admin.inbox.draft.mark.harmful") },
            ],
            allLabel: t("admin.inbox.draft.mark.right"),
            addressValue: search.mark === undefined ? [] : [search.mark],
            onAddress: (next: string[]) => {
              const { mark: _old, ...rest } = search;
              const [chosen] = next;
              onSearch(
                chosen === "wrong" || chosen === "harmful" ? { ...rest, mark: chosen } : rest,
              );
            },
          },
        ]
      : []),
    {
      kind: "select" as const,
      id: "inbox-drafts-from",
      chipKey: "from",
      name: t("admin.inbox.drafts.filter.from"),
      choices: { fixed: true as const },
      kept: false,
      options: [
        { value: "practice", label: t("admin.inbox.drafts.from.practice") },
        { value: "real", label: t("admin.inbox.drafts.from.real") },
      ],
      allLabel: t("admin.inbox.drafts.from.all"),
      addressValue: search.from === undefined ? [] : [search.from],
      onAddress: (next: string[]) => {
        const { from: _old, ...rest } = search;
        const [chosen] = next;
        onSearch(chosen === "practice" || chosen === "real" ? { ...rest, from: chosen } : rest);
      },
    },
  ]);

  const columns: DataTableColumn<DraftRow>[] = [
    {
      key: "question",
      header: t("admin.inbox.drafts.col.asked"),
      priority: "primary",
      size: "text",
      card: "title",
      cell: (row) => <CutText text={row.question ?? t("admin.inbox.none")} />,
    },
    {
      key: "answer",
      header: t("admin.inbox.drafts.col.drafted"),
      priority: "primary",
      size: "text",
      cell: (row) =>
        row.state === "ready" && row.text !== null ? (
          <CutText text={row.text} />
        ) : (
          <DraftStateLine draft={row} testid={`inbox-draft-cell-${row.id}`} />
        ),
    },
    {
      key: "language",
      header: t("admin.inbox.support.col.language"),
      priority: "detail",
      size: "short",
      cell: (row) => (row.language === null ? t("admin.inbox.none") : languageName(row.language)),
    },
    {
      key: "market",
      header: t("admin.inbox.drafts.col.market"),
      priority: "detail",
      size: "name",
      cell: (row) =>
        row.country === null ? t("admin.inbox.none") : formatCountryName(row.country, language),
    },
    {
      key: "used",
      header: t("admin.inbox.drafts.col.used"),
      priority: "secondary",
      size: "name",
      cell: (row) =>
        row.used === null ? (
          t(
            row.autoSent === null
              ? "admin.inbox.drafts.used.none"
              : "admin.inbox.drafts.used.alone",
          )
        ) : (
          <CodeWord code={row.used} words={DRAFT_USED_WORDS} />
        ),
    },
    {
      key: "mark",
      header: t("admin.inbox.drafts.col.mark"),
      priority: "secondary",
      size: "short",
      cell: (row) => (
        <>
          <span data-testid={`inbox-draft-mark-of-${row.id}`}>
            <CodeWord code={row.mark} words={DRAFT_MARK_WORDS} />
          </span>
          {row.kept ? (
            <span
              data-testid={`inbox-draft-kept-of-${row.id}`}
              className="block text-xs text-muted-foreground"
            >
              {t("admin.inbox.drafts.kept")}
            </span>
          ) : null}
        </>
      ),
    },
  ];

  return (
    <DataTable<DraftRow>
      caption={t("admin.section.inboxDrafts.title")}
      columns={visibleColumns(columns, hidden, LOCKED)}
      guide={{ prefix: "admin.inbox.drafts", next: { section: "inbox" } }}
      serverPage={pages.serverPage}
      keyset={pages.keyset}
      rowKey={(row) => row.id}
      rowTestId={(row) => `inbox-draft-row-${row.id}`}
      cardUntil="lg"
      loading={pages.loading}
      loadingState={<LoadingState testid="inbox-drafts-loading" label={t("common.loading")} />}
      error={pages.error}
      errorState={t("admin.inbox.drafts.read")}
      retry={pages.onRetry}
      emptyState={
        <p data-testid="inbox-drafts-empty" className="text-sm text-muted-foreground">
          {t(
            list === "check"
              ? "admin.inbox.drafts.empty.toCheck"
              : list === "checked"
                ? "admin.inbox.drafts.empty.checked"
                : "admin.inbox.drafts.empty.all",
          )}
        </p>
      }
      toolbar={
        <TableToolbar
          testid="inbox-drafts-toolbar"
          scope={
            <ListScope
              testid="inbox-drafts-scope"
              label={t("admin.section.inboxDrafts.title")}
              value={list}
              options={[
                { value: "check", label: t("admin.inbox.drafts.view.toCheck") },
                { value: "checked", label: t("admin.inbox.drafts.view.checked") },
                { value: "all", label: t("admin.inbox.drafts.view.all") },
              ]}
              onChange={(next) => {
                // The mark belongs to Checked alone; the Questions choice stays.
                const { list: _list, mark: _mark, ...rest } = search;
                setOpen({ id: null, follow: false });
                onSearch(next === "check" ? rest : { ...rest, list: next });
              }}
            />
          }
          filters={<FiltersButton testid="inbox-drafts-filters" filters={filters} />}
          columns={
            <ColumnsButton
              testid="inbox-drafts-columns"
              columns={columns.map((column) => ({
                key: column.key,
                label: String(column.header),
                locked: LOCKED.includes(column.key),
              }))}
              hidden={hidden}
              onToggle={toggleColumn}
            />
          }
          chips={<FilterChips testid="inbox-drafts-chips" filters={filters} />}
        />
      }
      actionsWidth="w-44"
      expandedRow={(row) =>
        row.id === opened ? (
          <DraftOpened
            row={row}
            guard={guard}
            mayMark={mayMark}
            mayOpenRequest={mayOpenRequest}
            onMarked={() => advance(row.id)}
          />
        ) : null
      }
      rowActions={(row) => (
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid={`inbox-draft-open-${row.id}`}
          aria-expanded={row.id === opened}
          onClick={() => setOpen({ id: row.id === opened ? null : row.id, follow: false })}
        >
          {row.id === opened ? t("common.close") : t("admin.inbox.drafts.open")}
        </Button>
      )}
    />
  );
}

export default DraftsPage;
