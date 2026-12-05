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
import { useI18n } from "@/i18n";
import { badValueWords } from "@/lib/bad-value-words";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { PolicyEditor } from "./policy-editor";
import { POLICY_KIND_WORDS, POLICY_WORDS } from "./policy-words";
import { SafetyTabs } from "./safety-tabs";
import {
  POLICY_BAD_VALUES,
  POLICY_REFUSALS,
  REASON_MAX,
  SAFETY_OVERVIEW_KEY,
  SAFETY_POLICY_KEY,
  setSafetyPolicy,
  useSafetyOverview,
  useSafetyPolicy,
  type SafetyPolicyEntry,
  type SetSafetyPolicyInput,
} from "./safety-service";

type ActiveEditor = { entry: SafetyPolicyEntry | null } | null;

const PAGE_KEY = "ethio.admin.safety.policy.pageSize";
const TABLE_ID = "admin-safety-policy";
const LOCKED = ["code", "kind"];

export function SafetyPolicyPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_screening_policy" });
  const mayWrite = !loading && mayCall({ door: "admin_set_screening_policy" });
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-safety-policy" className="min-w-0 space-y-6">
          <TableActions testid="safety-policy-header" title={t("admin.safety.policy.title")} />
          <SafetyTabs active="policy" />
          {error === null || error === undefined ? null : (
            <FailureNotice error={error} testid="safety-policy-permissions-error" size="line" />
          )}
          {mayRead ? <PolicyBody guard={guard} mayWrite={mayWrite} /> : null}
        </div>
      )}
    </StepUpGate>
  );
}

function PolicyBody({ guard, mayWrite }: { guard: GuardFn; mayWrite: boolean }) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const policy = useSafetyPolicy(true);
  const overview = useSafetyOverview(true);
  const [active, setActive] = useState<ActiveEditor>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const open = (entry: SafetyPolicyEntry | null) => {
    setProblem(null);
    setNotice(null);
    setActive({ entry });
  };

  const write = async (input: SetSafetyPolicyInput) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => setSafetyPolicy(input));
      await refreshAfterWrite(queryClient, { queryKey: SAFETY_POLICY_KEY });
      setActive(null);
      setNotice(t("admin.safety.policy.done"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === null) return;
      if (abort !== undefined) {
        setProblem(t(abort));
      } else {
        const refusal = readRefusal(error, POLICY_REFUSALS);
        if (refusal.key === "admin.safety.policy.error.unknownMarket") {
          await Promise.all([
            refreshAfterWrite(queryClient, { queryKey: SAFETY_POLICY_KEY }),
            refreshAfterWrite(queryClient, { queryKey: SAFETY_OVERVIEW_KEY }),
          ]);
        }
        const badValue = badValueWords(error, POLICY_BAD_VALUES);
        setProblem(
          badValue === null ? refusalText(refusal, t, { max: REASON_MAX }, language) : t(badValue),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {policy.isLoading ? (
        <LoadingState testid="safety-policy-loading" label={t("common.loading")} />
      ) : policy.error ? (
        <FailureNotice
          testid="safety-policy-error"
          error={policy.error}
          onRetry={() => void policy.refetch()}
        />
      ) : policy.data ? (
        <>
          {mayWrite ? (
            <div className="flex justify-end">
              <TableActionButton
                data-testid="safety-policy-add"
                icon={<Plus />}
                label={t("admin.safety.policy.add")}
                onClick={() => open(null)}
              />
            </div>
          ) : null}
          <PolicyTable entries={policy.data} mayWrite={mayWrite} onEdit={open} />
        </>
      ) : null}
      {overview.error ? (
        <FailureNotice
          testid="safety-policy-markets-error"
          error={overview.error}
          size="line"
          onRetry={() => void overview.refetch()}
        />
      ) : null}
      {!mayWrite ? (
        <p data-testid="safety-policy-read-only" className="text-sm text-muted-foreground">
          {t("admin.safety.policy.readOnly")}
        </p>
      ) : null}
      <ActionMessage
        persistent
        role="status"
        testid="safety-policy-notice"
        tone="done"
        text={notice}
      />
      {active !== null ? (
        <PolicyEditor
          key={active.entry?.code ?? "add"}
          entry={active.entry}
          entries={policy.data ?? []}
          markets={overview.data?.markets ?? []}
          marketsAnswered={overview.data !== undefined}
          marketsFailed={overview.error !== null}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            if (!busy) setActive(null);
          }}
          onSave={(input) => void write(input)}
        />
      ) : null}
    </>
  );
}

function PolicyTable({
  entries,
  mayWrite,
  onEdit,
}: {
  entries: readonly SafetyPolicyEntry[];
  mayWrite: boolean;
  onEdit: (entry: SafetyPolicyEntry) => void;
}) {
  const { t, language } = useI18n();
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);
  const allColumns: DataTableColumn<SafetyPolicyEntry>[] = [
    {
      key: "code",
      header: t("admin.safety.policy.col.code"),
      cell: (row) => {
        const words = ownValue(POLICY_WORDS, row.code);
        return (
          <div className="min-w-0 space-y-1">
            <span className="break-words font-medium">
              {words === undefined ? row.code : t(words)}
            </span>
            <code className="block break-words text-xs text-muted-foreground">{row.code}</code>
            {row.code === "provider_block" ? (
              <p
                data-testid="safety-policy-provider-fixed"
                className="text-xs text-muted-foreground"
              >
                {t("admin.safety.policy.providerFixed")}
              </p>
            ) : null}
          </div>
        );
      },
      priority: "primary",
      size: "text",
      card: "title",
    },
    {
      key: "kind",
      header: t("admin.safety.policy.col.kind"),
      cell: (row) => t(POLICY_KIND_WORDS[row.kind]),
      priority: "primary",
      size: "text",
    },
    {
      key: "market",
      header: t("admin.safety.policy.col.market"),
      cell: (row) =>
        row.country === null
          ? t("admin.safety.policy.everyMarket")
          : formatCountryName(row.country, language),
      priority: "secondary",
      size: "text",
    },
    {
      key: "active",
      header: t("admin.safety.policy.col.active"),
      cell: (row) => t(row.active ? "admin.safety.policy.active" : "admin.safety.policy.retired"),
      priority: "secondary",
      size: "short",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);
  return (
    <section data-testid="safety-policy" className="min-w-0 space-y-3">
      <DataTable<SafetyPolicyEntry>
        columns={columns}
        rows={[...entries]}
        rowKey={(row) => row.code}
        rowTestId={(row) => `safety-policy-${row.code}`}
        caption={t("admin.safety.policy.title")}
        guide={{ prefix: "admin.safety.policy", next: { section: "safety" } }}
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-policy-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.policy.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="safety-policy-toolbar"
            columns={
              <ColumnsButton
                testid="safety-policy-columns"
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
        rowActions={(row) => (
          <RowActions
            testid={`safety-policy-actions-${row.code}`}
            name={row.code}
            edit={
              mayWrite && row.code !== "provider_block"
                ? { label: t("admin.safety.policy.editAction"), onSelect: () => onEdit(row) }
                : undefined
            }
          />
        )}
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="safety-policy-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={entries.length}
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

export default SafetyPolicyPage;
