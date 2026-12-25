import { useCallback } from "react";

import { DataTable, type DataTableColumn } from "@/components/shell/data-table";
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
import { useI18n } from "@/i18n";
import {
  REPORT_KINDS,
  REPORT_STATES,
  type ReportKind,
  type ReportState,
  type ReportsSearch,
} from "@/lib/inbox-search";

import { CodeWord, DueTime } from "./inbox-bits";
import { InboxFrame } from "./inbox-frame";
import { fetchReports, reportsKey, type ReportListRow } from "./inbox-service";
import { REPORT_KIND_WORDS, REPORT_STATE_WORDS } from "./inbox-words";
import { ReasonWord } from "./reason-word";
import { ReportView } from "./report-view";
import { useInboxPages } from "./use-inbox-pages";

/** The columns that always show: the row's name and what it is. */
const LOCKED = ["person", "kind"];

type Props = {
  search: ReportsSearch;
  onSearch: (next: ReportsSearch) => void;
  onOpen: (id: string | null) => void;
};

/**
 * lovable-lx2 part 2a — REPORTS: the standing desk's cases (repeated breaches, a reported message,
 * a person who may be under 18) that need a person's decision. What it is about and the state live
 * in the address; a case opens in place (`?case=`).
 */
export function ReportsPage(props: Props) {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_standing_cases" });
  return (
    <div data-testid="admin-section-inboxReports" className="min-w-0 space-y-4">
      <InboxFrame
        section="inboxReports"
        tab="reports"
        mayRead={mayRead}
        permissionsError={permissions.error}
        header={
          <TableActions
            testid="inboxReports-header"
            title={t("admin.section.inboxReports.title")}
          />
        }
      >
        {(guard) => <ReportsBody {...props} guard={guard} />}
      </InboxFrame>
    </div>
  );
}

function ReportsBody({ search, onSearch, onOpen, guard }: Props & { guard: GuardFn }) {
  if (search.case !== undefined)
    return (
      // Another report starts afresh: a choice made for one person never stands on another's.
      <ReportView key={search.case} id={search.case} guard={guard} onBack={() => onOpen(null)} />
    );
  return <ReportsList search={search} onSearch={onSearch} />;
}

function ReportsList({
  search,
  onSearch,
}: {
  search: ReportsSearch;
  onSearch: (next: ReportsSearch) => void;
}) {
  const { t } = useI18n();
  const { filters } = useTableFilters("inbox-reports", [
    {
      kind: "select",
      id: "inbox-reports-kind",
      chipKey: "kind",
      name: t("admin.inbox.reports.col.kind"),
      choices: { fixed: true },
      kept: false,
      options: REPORT_KINDS.map((value) => ({ value, label: t(REPORT_KIND_WORDS[value]) })),
      allLabel: t("admin.inbox.all"),
      addressValue: search.kind === undefined ? [] : [search.kind],
      onAddress: (next) => {
        const { kind: _old, ...rest } = search;
        const kind = REPORT_KINDS.find((value) => value === next[0]);
        onSearch(kind === undefined ? rest : { ...rest, kind });
      },
    },
    {
      kind: "select",
      id: "inbox-reports-state",
      chipKey: "state",
      name: t("admin.inbox.reports.col.state"),
      choices: { fixed: true },
      kept: false,
      options: REPORT_STATES.map((value) => ({ value, label: t(REPORT_STATE_WORDS[value]) })),
      allLabel: t("admin.inbox.all"),
      addressValue: search.state === undefined ? [] : [search.state],
      onAddress: (next) => {
        const { state: _old, ...rest } = search;
        const state = REPORT_STATES.find((value) => value === next[0]);
        onSearch(state === undefined ? rest : { ...rest, state });
      },
    },
  ]);
  const kind: ReportKind | null =
    REPORT_KINDS.find((value) => value === filterValues(filters, "inbox-reports-kind")[0]) ?? null;
  const state: ReportState | null =
    REPORT_STATES.find((value) => value === filterValues(filters, "inbox-reports-state")[0]) ??
    null;
  const read = useCallback(
    (mark: string | null) => fetchReports({ kind, state }, mark),
    [kind, state],
  );
  const list = useInboxPages(reportsKey({ kind, state }), read);
  const [hidden, toggleColumn] = useHiddenColumns("inbox-reports");
  const columns: DataTableColumn<ReportListRow>[] = [
    {
      key: "person",
      header: t("admin.inbox.case.person"),
      priority: "primary",
      size: "name",
      card: "title",
      cell: (row) => (
        <div className="min-w-0 space-y-1">
          <CutText text={row.personName ?? t("admin.inbox.noName")} />
          {row.appeal ? (
            <p data-testid={`inbox-report-appeal-${row.id}`} className="text-xs font-medium">
              {t("admin.inbox.reports.appeal")}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      key: "kind",
      header: t("admin.inbox.reports.col.kind"),
      priority: "primary",
      size: "text",
      cell: (row) => <CodeWord code={row.kind} words={REPORT_KIND_WORDS} />,
    },
    {
      key: "reason",
      header: t("admin.inbox.reports.col.reason"),
      priority: "secondary",
      size: "text",
      cell: (row) => <ReasonWord code={row.reason} />,
    },
    {
      key: "state",
      header: t("admin.inbox.reports.col.state"),
      priority: "secondary",
      size: "short",
      cell: (row) => <CodeWord code={row.state} words={REPORT_STATE_WORDS} />,
    },
    {
      key: "due",
      header: t("admin.inbox.support.col.due"),
      priority: "primary",
      size: "date",
      cell: (row) => <DueTime at={row.dueAt} waiting={row.state !== "closed"} />,
    },
  ];
  return (
    <DataTable<ReportListRow>
      caption={t("admin.section.inboxReports.title")}
      columns={visibleColumns(columns, hidden, LOCKED)}
      guide={{ prefix: "admin.inbox.reports", next: { section: "inboxDecisions" } }}
      serverPage={list.serverPage}
      keyset={list.keyset}
      rowKey={(row) => row.id}
      rowTestId={(row) => `inbox-report-row-${row.id}`}
      rowHref={(row) => ({ to: "/admin/inbox/reports", search: { ...search, case: row.id } })}
      cardUntil="lg"
      loading={list.loading}
      loadingState={<LoadingState testid="inbox-reports-loading" label={t("common.loading")} />}
      error={list.error}
      errorState={t("admin.inbox.reports.read")}
      retry={list.onRetry}
      emptyState={
        <p data-testid="inbox-reports-empty" className="text-sm text-muted-foreground">
          {t("admin.inbox.reports.empty")}
        </p>
      }
      toolbar={
        <TableToolbar
          testid="inbox-reports-toolbar"
          columns={
            <ColumnsButton
              testid="inbox-reports-columns"
              columns={columns.map((column) => ({
                key: column.key,
                label: String(column.header),
                locked: LOCKED.includes(column.key),
              }))}
              hidden={hidden}
              onToggle={toggleColumn}
            />
          }
          filters={<FiltersButton testid="inbox-reports-filters" filters={filters} />}
          chips={<FilterChips testid="inbox-reports-chips" filters={filters} />}
        />
      }
    />
  );
}

export default ReportsPage;
