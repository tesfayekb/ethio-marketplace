import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n, type MessageKey } from "@/i18n";
import { dateFormatter } from "@/lib/format";
import { jobNeedsAttention, OUTCOME_KEY, PAUSE_KEY, type JobHealth } from "@/lib/job-health";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { fill, readRefusal, refusalText } from "@/lib/refusal";

import { JOB_NAME_KEY } from "./job-names";
import { JOBS_HEALTH_KEY, resumeJob, useJobsHealth } from "./jobs-query";
import { PAUSE_REFUSALS } from "./pauses-service";

type Notice = { text: string; tone: "done" | "error" } | null;

const PAGE_SIZE_STORAGE_KEY = "ethio.admin.operations.jobs.pageSize";
const TABLE_ID = "admin-operations-jobs";
const LOCKED = ["job", "action"];

/**
 * L5 Part B (D5) — THE SCHEDULED JOBS: one DataTable row per registered job, in the door's order:
 * its name, its state (paused, sent but unanswered, late, on time — the first that applies), its
 * last run, and Resume on a paused row for a caller `mayResume` allows (admin_job_resume, through
 * the page's guard). A failed read is the failure notice with Retry, never an empty table.
 *
 * INC-1598 — above the table, one line names the jobs the menu's mark points at, while any does.
 *
 * Testids: `admin-operations-jobs`, `admin-operations-jobs-marked`, rows `admin-operations-job-<job>`, Resume
 * `admin-operations-job-resume-<job>`, `admin-operations-jobs-loading`,
 * `admin-operations-jobs-error`, `admin-operations-jobs-notice`.
 */
export function JobsTable({
  guard,
  mayRead,
  mayResume,
}: {
  guard: GuardFn;
  mayRead: boolean;
  mayResume: boolean;
}) {
  const { t, tv, language } = useI18n();
  const queryClient = useQueryClient();
  const jobs = useJobsHealth(mayRead);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } =
    useKeptPage(PAGE_SIZE_STORAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);

  const when = (iso: string) => dateFormatter("dayTimeNumeric", language).format(new Date(iso));
  const nameOf = (job: string) => {
    const key = ownValue(JOB_NAME_KEY, job);
    return key === undefined ? job : t(key);
  };
  const stateOf = (row: JobHealth): string => {
    if (row.paused !== null) {
      return tv("admin.screening.job.paused", {
        time: when(row.paused.since),
        reason: t(PAUSE_KEY[row.paused.reason]),
      });
    }
    if (row.dispatchedUnclaimed) return t("admin.operations.jobs.state.unanswered");
    if (row.overdue) return t("admin.operations.jobs.state.overdue");
    return t("admin.operations.jobs.state.ok");
  };
  const lastOf = (row: JobHealth): string => {
    if (row.last === null) return t("admin.operations.jobs.never");
    if (row.last.outcome === "not_configured") return t("admin.screening.job.notConfigured");
    return tv("admin.operations.jobs.last", {
      outcome: t(OUTCOME_KEY[row.last.outcome]),
      time: when(row.last.finishedAt ?? row.last.startedAt),
    });
  };

  const resume = async (job: string) => {
    setBusy(job);
    setNotice(null);
    let answer: "done" | "notPaused";
    try {
      answer = await guard(() => resumeJob(job));
    } catch (error) {
      setBusy(null);
      const abort = stepUpAbortKey(error);
      if (abort === null) return;
      if (abort !== undefined) {
        setNotice({ text: t(abort), tone: "error" });
        return;
      }
      noteFailure("[operations] resume refused", error);
      setNotice({
        text: refusalText(readRefusal(error, PAUSE_REFUSALS), t, undefined, language),
        tone: "error",
      });
      return;
    }
    setBusy(null);
    const key: MessageKey =
      answer === "done"
        ? "admin.operations.jobs.resume.done"
        : "admin.operations.jobs.resume.notPaused";
    setNotice({ text: t(key), tone: "done" });
    await refreshAfterWrite(queryClient, { queryKey: JOBS_HEALTH_KEY });
  };

  const allColumns: DataTableColumn<JobHealth>[] = [
    {
      key: "job",
      header: t("admin.operations.jobs.col.job"),
      cell: (row) => <span className="break-words">{nameOf(row.job)}</span>,
      priority: "primary",
      size: "name",
      card: "title",
    },
    {
      key: "state",
      header: t("admin.operations.jobs.col.state"),
      cell: (row) => <span className="break-words">{stateOf(row)}</span>,
      priority: "primary",
      size: "text",
    },
    {
      key: "last",
      header: t("admin.operations.jobs.col.last"),
      cell: (row) => <span className="break-words">{lastOf(row)}</span>,
      priority: "secondary",
      size: "text",
    },
    {
      key: "action",
      header: t("admin.screening.job.action.resume"),
      cell: (row) =>
        row.paused !== null && mayResume ? (
          <Button
            type="button"
            variant="outline"
            size="touch"
            disabled={busy !== null}
            data-testid={`admin-operations-job-resume-${row.job}`}
            onClick={() => void resume(row.job)}
          >
            {t("admin.screening.job.action.resume")}
          </Button>
        ) : null,
      priority: "primary",
      size: "control",
      card: "foot",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);
  const rows = jobs.data ?? [];
  // INC-1598 — the menu's mark on Operations is raised by these jobs (the mark's own rule,
  // jobNeedsAttention, over this same read): the page names them, so the mark leads somewhere.
  const marked = rows.filter(jobNeedsAttention).map((row) => nameOf(row.job));

  return (
    <section data-testid="admin-operations-jobs" className="min-w-0 space-y-3">
      <TableActions
        testid="admin-operations-jobs-header"
        level="h2"
        title={t("admin.operations.jobs.title")}
      />
      {marked.length > 0 ? (
        <p
          data-testid="admin-operations-jobs-marked"
          className="break-words text-sm text-foreground"
        >
          {tv("admin.operations.jobs.marked", { jobs: marked.join(", ") })}
        </p>
      ) : null}
      <DataTable<JobHealth>
        columns={columns}
        rows={rows}
        rowKey={(row) => row.job}
        rowTestId={(row) => `admin-operations-job-${row.job}`}
        caption={t("admin.operations.jobs.title")}
        guide={{ prefix: "admin.operations.jobs", next: { section: "ai" } }}
        cardUntil="lg"
        loading={jobs.isLoading}
        loadingState={
          <LoadingState
            testid="admin-operations-jobs-loading"
            label={t("common.loading")}
            className="text-sm"
          />
        }
        error={jobs.error}
        retry={() => void jobs.refetch()}
        errorState={
          <p
            role="alert"
            data-testid="admin-operations-jobs-error"
            className="text-sm text-destructive"
          >
            {t("admin.operations.jobs.error")}
          </p>
        }
        emptyState={
          // Only a read that answered says the list is empty; a read that never ran says nothing.
          jobs.data === undefined ? null : (
            <p className="text-muted-foreground" data-testid="admin-operations-jobs-empty">
              {t("admin.operations.jobs.empty")}
            </p>
          )
        }
        toolbar={
          <TableToolbar
            testid="admin-operations-jobs-toolbar"
            columns={
              <ColumnsButton
                testid="admin-operations-jobs-columns"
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
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="admin-operations-jobs-pagination"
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
      <ActionMessage
        persistent
        role="status"
        testid="admin-operations-jobs-notice"
        tone={notice?.tone ?? "done"}
        text={notice?.text ?? null}
        className={notice?.tone === "error" ? undefined : "text-foreground"}
      />
    </section>
  );
}

export default JobsTable;
