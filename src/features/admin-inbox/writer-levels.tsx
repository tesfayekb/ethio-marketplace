import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";

import { Section } from "@/components/layout/section";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { noteFailure } from "@/components/shell/failure-reason";
import { useOpenMarkets } from "@/components/shell/location-data";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { Progress } from "@/components/ui/progress";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatNumber } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { CodeWord } from "./inbox-bits";
import { WRITER_REFUSALS, inboxRefusal } from "./inbox-refusals";
import {
  WRITER_KEY,
  fetchWriter,
  setWriterLevel,
  type WriterLevel,
  type WriterState,
} from "./inbox-service";
import { WRITER_LEVEL_WORDS } from "./inbox-words";
import { LevelEditor } from "./level-editor";
import { barMissing, progressOf } from "./writer-progress";

const LINK = "inline-flex min-h-11 items-center text-primary underline";
/** The columns that always show: the market and the level set for it. */
const LOCKED = ["market", "level"];
const rowId = (row: WriterLevel) => row.country ?? "every";

/**
 * lovable-lx7 (item 2a) — "MAY IT ANSWER ALONE?" (`admin_desk_writer`, `support:answers`): the
 * progress in one line of numbers, each read from the door and none typed here, with a bar for
 * the answers checked; then the levels, Every market first and one row for each market that has
 * its own: the level set, what holds now ("Drafts until enough answers are checked" while a level
 * of Answers alone waits), and Change level (`admin_desk_writer_set`, through the second
 * sign-in). A market's own row can be taken away ("Use every market's"). `barNotMet` says which
 * number is missing, from the same read. One read feeds both parts: its failure is said once,
 * with Retry.
 */
export function WriterLevels({ guard }: { guard: GuardFn }) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const maySet = mayCall({ door: "admin_desk_writer_set" });
  const mayOpenAi = mayCall({ door: "admin_ai_features" });
  const query = useQuery({ queryKey: WRITER_KEY, queryFn: fetchWriter, retry: false });
  const { markets } = useOpenMarkets();
  /** The market the editor is open on (null: every market); undefined while it is closed. */
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  /** Runs one change; a refusal stands in the open editor, or under the table without one. */
  const run = async (state: WriterState, country: string | null, level: string | null) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => setWriterLevel(country, level));
      await refreshAfterWrite(client, { queryKey: WRITER_KEY });
      setEditing(undefined);
      setNotice(t("admin.inbox.answers.done"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] writer level failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = inboxRefusal(error, WRITER_REFUSALS, t, language);
        if (refusal.code === "barNotMet") {
          // Which number is missing, from the read in hand.
          const missing = barMissing(state, Date.now());
          setProblem(tv(missing.key, offered(missing.values)));
        } else setProblem(refusal.words);
        if (refusal.code === "nothingChanged" || refusal.code === "barNotMet")
          await refreshAfterWrite(client, { queryKey: WRITER_KEY });
      }
    } finally {
      setBusy(false);
    }
  };

  const state = query.data;
  const [hidden, toggleColumn] = useHiddenColumns("inbox-writer");
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage("inbox-writer");
  const levels = state?.levels ?? [];
  const columns: DataTableColumn<WriterLevel>[] = [
    {
      key: "market",
      header: t("admin.inbox.drafts.col.market"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) =>
        row.country === null
          ? t("admin.inbox.topics.everyMarket")
          : formatCountryName(row.country, language),
    },
    {
      key: "level",
      header: t("admin.inbox.drafts.col.level"),
      priority: "primary",
      size: "name",
      cell: (row) => <CodeWord code={row.level} words={WRITER_LEVEL_WORDS} />,
    },
    {
      key: "runs",
      header: t("admin.inbox.drafts.col.runs"),
      priority: "primary",
      size: "text",
      cell: (row) => (
        <span data-testid={`inbox-writer-runs-${rowId(row)}`}>
          {row.level === "alone" && row.runs === "draft" ? (
            t("admin.inbox.drafts.runs.waiting")
          ) : (
            <CodeWord code={row.runs} words={WRITER_LEVEL_WORDS} />
          )}
        </span>
      ),
    },
  ];

  return (
    <Section testid="inbox-writer">
      <div className="min-w-0 space-y-3">
        <TableActions
          level="h2"
          testid="inbox-writer-header"
          title={t("admin.inbox.drafts.alone.title")}
        >
          {maySet && state !== undefined ? (
            <TableActionButton
              data-testid="inbox-writer-change"
              icon={<SlidersHorizontal />}
              label={t("admin.inbox.drafts.level.change")}
              onClick={() => {
                setProblem(null);
                setEditing(null);
              }}
            />
          ) : null}
        </TableActions>
        {query.isPending ? (
          <LoadingState testid="inbox-writer-loading" label={t("common.loading")} shape="rows" />
        ) : state === undefined ? (
          <FailureNotice
            error={query.error}
            testid="inbox-writer-failed"
            size="line"
            subject={`${t("admin.inbox.drafts.alone.read")} ${t("admin.inbox.drafts.levels.read")}`}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <>
            <WriterProgressLine state={state} />
            <p data-testid="inbox-writer-feature" className="min-w-0 break-words text-sm">
              {tv("admin.inbox.drafts.alone.feature", {
                feature: t("admin.ai.feature.desk_assistant"),
              })}{" "}
              {mayOpenAi ? (
                <Link to="/admin/ai" data-testid="inbox-writer-ai" className={LINK}>
                  {t("admin.section.ai.title")}
                </Link>
              ) : null}
            </p>
            <ActionMessage testid="inbox-writer-notice" tone="done" text={notice} />
            <DataTable<WriterLevel>
              caption={t("admin.inbox.drafts.levels.caption")}
              columns={visibleColumns(columns, hidden, LOCKED)}
              guide={{ prefix: "admin.inbox.drafts.levels", next: { section: "inboxDrafts" } }}
              rows={[...levels]}
              page={page}
              pageSize={pageSize}
              pagination={
                <DataTablePagination
                  testid="inbox-writer-pagination"
                  offset={page * pageSize}
                  pageSize={pageSize}
                  total={levels.length}
                  onPrevious={() => setPage((value) => Math.max(0, value - 1))}
                  onNext={() => setPage((value) => value + 1)}
                  onPage={setPage}
                  pageSizeOptions={pageSizeOptions}
                  onPageSize={setPageSize}
                />
              }
              rowKey={rowId}
              rowTestId={(row) => `inbox-writer-level-${rowId(row)}`}
              emptyState={null}
              toolbar={
                <TableToolbar
                  testid="inbox-writer-toolbar"
                  columns={
                    <ColumnsButton
                      testid="inbox-writer-columns"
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
              actionsWidth="w-32"
              rowActions={(row) =>
                maySet ? (
                  <RowActions
                    testid={`inbox-writer-actions-${rowId(row)}`}
                    name={
                      row.country === null
                        ? t("admin.inbox.topics.everyMarket")
                        : formatCountryName(row.country, language)
                    }
                    edit={{
                      label: t("admin.inbox.drafts.level.change"),
                      onSelect: () => {
                        setProblem(null);
                        setEditing(row.country);
                      },
                    }}
                    {...(row.country === null
                      ? {}
                      : {
                          more: [
                            {
                              key: "remove",
                              label: t("admin.inbox.drafts.level.remove"),
                              tone: "danger",
                              disabled: busy,
                              onSelect: () => void run(state, row.country, null),
                            },
                          ],
                        })}
                  />
                ) : null
              }
            />
            {editing === undefined ? (
              // A row's own act has no editor to stand in: its refusal is said under the table.
              <ActionMessage testid="inbox-writer-act-problem" tone="error" text={problem} />
            ) : (
              <LevelEditor
                first={editing}
                levels={state.levels}
                markets={markets.map((market) => market.code)}
                busy={busy}
                refusal={problem}
                onCancel={() => {
                  setProblem(null);
                  setEditing(undefined);
                }}
                onSave={(country, level) => void run(state, country, level)}
              />
            )}
          </>
        )}
      </div>
    </Section>
  );
}

/** The progress: the bar for the answers checked, then the four numbers in one line. */
function WriterProgressLine({ state }: { state: WriterState }) {
  const { t, tv, language } = useI18n();
  const progress = progressOf(state, Date.now());
  const n = (value: number) => formatNumber(value, language);
  const checked = tv("admin.inbox.drafts.alone.checked", {
    checked: n(progress.checked),
    needed: n(progress.needed),
  });
  return (
    <div data-testid="inbox-writer-progress" className="min-w-0 space-y-2">
      <Progress data-testid="inbox-writer-bar" value={progress.filled} aria-label={checked} />
      <ul className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
        <li data-testid="inbox-writer-checked">{checked}</li>
        <li data-testid="inbox-writer-right">
          {progress.share === null
            ? tv("admin.inbox.drafts.alone.rightNone", { needed: n(progress.shareNeeded) })
            : tv("admin.inbox.drafts.alone.right", {
                right: n(progress.share),
                needed: n(progress.shareNeeded),
              })}
        </li>
        <li data-testid="inbox-writer-harmful">
          {tv("admin.inbox.drafts.alone.harmful", { count: n(progress.harmful) })}
        </li>
        <li data-testid="inbox-writer-days">
          {tv("admin.inbox.drafts.alone.days", {
            days: n(progress.days),
            needed: n(progress.daysNeeded),
          })}
        </li>
      </ul>
      {state.met ? (
        <p data-testid="inbox-writer-met" className="text-sm font-medium">
          {t("admin.inbox.drafts.alone.met")}
        </p>
      ) : null}
    </div>
  );
}

export default WriterLevels;
