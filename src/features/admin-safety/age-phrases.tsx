import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Suspense, useState } from "react";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { TableActions } from "@/components/shell/table-actions";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { RowActions } from "@/components/shell/row-actions";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { useLanguageName } from "@/i18n/language-name";
import { badValueWords } from "@/lib/bad-value-words";
import { readRefusal, refusalText } from "@/lib/refusal";
import { formatCountryName } from "@/lib/reader-locale";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { AGE_KINDS } from "./age-phrase-form";
import { LazyAgePhraseEditor } from "./age-phrase-editor-lazy";
import {
  AGE_PHRASES_KEY,
  AGE_PHRASE_REFUSALS,
  AGE_PHRASE_BAD_VALUES,
  fetchAgePhrases,
  setAgePhrase,
  useSafetyOverview,
  type AgePhrase,
  type SetAgePhraseInput,
} from "./safety-service";
export function AgePhrases({ guard, mayWrite }: { guard: GuardFn; mayWrite: boolean }) {
  const { t, language } = useI18n(),
    languageName = useLanguageName(),
    client = useQueryClient();
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(
    "ethio.admin.safety.agePhrases.pageSize",
  );
  const [hidden, toggleColumn] = useHiddenColumns("admin-safety-age-phrases");
  const read = useQuery({ queryKey: AGE_PHRASES_KEY, queryFn: fetchAgePhrases, retry: false });
  const [open, setOpen] = useState<{ row: AgePhrase | null } | null>(null),
    [busy, setBusy] = useState(false),
    [problem, setProblem] = useState<string | null>(null);
  const overview = useSafetyOverview(open !== null);
  const save = async (input: SetAgePhraseInput) => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      await guard(() => setAgePhrase(input));
      await refreshAfterWrite(client, { queryKey: AGE_PHRASES_KEY });
      setOpen(null);
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort !== null) {
        const bad = badValueWords(error, AGE_PHRASE_BAD_VALUES);
        setProblem(
          abort !== undefined
            ? t(abort)
            : bad !== null
              ? t(bad)
              : refusalText(readRefusal(error, AGE_PHRASE_REFUSALS), t, undefined, language),
        );
      }
    } finally {
      setBusy(false);
    }
  };
  const columns: DataTableColumn<AgePhrase>[] = [
    {
      key: "form",
      header: t("admin.safety.agePhrases.col.form"),
      cell: (row) => <span className="break-words">{row.form}</span>,
      priority: "primary",
      size: "text",
      card: "title",
    },
    {
      key: "language",
      header: t("admin.safety.agePhrases.col.language"),
      cell: (row) => languageName(row.language),
      priority: "primary",
      size: "short",
    },
    {
      key: "kind",
      header: t("admin.safety.agePhrases.col.kind"),
      cell: (row) => {
        const key = ownValue(AGE_KINDS, row.kind);
        return key === undefined ? row.kind : t(key);
      },
      priority: "primary",
      size: "text",
    },
    {
      key: "market",
      header: t("admin.safety.agePhrases.col.market"),
      cell: (row) =>
        row.country === null
          ? t("admin.safety.agePhrases.everyMarket")
          : formatCountryName(row.country, language),
      priority: "secondary",
      size: "text",
    },
    {
      key: "on",
      header: t("admin.safety.agePhrases.col.on"),
      cell: (row) => t(row.on ? "admin.safety.agePhrases.on" : "admin.safety.agePhrases.off"),
      priority: "secondary",
      size: "short",
    },
  ];
  return (
    <section data-testid="age-phrases" className="min-w-0 space-y-3">
      <TableActions
        testid="age-phrases-header"
        title={t("admin.safety.agePhrases.title")}
        level="h2"
      />
      <p className="text-sm text-muted-foreground">{t("admin.safety.agePhrases.body")}</p>
      {read.isPending ? (
        <LoadingState label={t("common.loading")} testid="age-phrases-loading" />
      ) : read.error ? (
        <FailureNotice
          error={read.error}
          onRetry={() => void read.refetch()}
          testid="age-phrases-failed"
        />
      ) : (
        <DataTable
          columns={visibleColumns(columns, hidden, ["form"])}
          rows={read.data}
          rowKey={(row) => row.id}
          rowTestId={(row) => `age-phrase-${row.id}`}
          cardUntil="lg"
          caption={t("admin.safety.agePhrases.title")}
          guide={{ prefix: "admin.safety.agePhrases", next: { section: "safety" } }}
          emptyState={<p data-testid="age-phrases-empty">{t("admin.safety.agePhrases.empty")}</p>}
          toolbar={
            <TableToolbar
              testid="age-phrases-toolbar"
              columns={
                <>
                  <ColumnsButton
                    testid="age-phrases-columns"
                    columns={columns.map((column) => ({
                      key: column.key,
                      label: String(column.header),
                      locked: column.key === "form",
                    }))}
                    hidden={hidden}
                    onToggle={toggleColumn}
                  />
                  {mayWrite ? (
                    <Button
                      variant="outline"
                      size="touch"
                      data-testid="age-phrase-add"
                      onClick={() => {
                        setProblem(null);
                        setOpen({ row: null });
                      }}
                    >
                      {t("admin.safety.agePhrases.add")}
                    </Button>
                  ) : null}
                </>
              }
            />
          }
          page={page}
          pageSize={pageSize}
          pagination={
            <DataTablePagination
              testid="age-phrases-pagination"
              offset={page * pageSize}
              pageSize={pageSize}
              total={read.data.length}
              onPrevious={() => setPage((now) => Math.max(0, now - 1))}
              onNext={() => setPage((now) => now + 1)}
              onPage={setPage}
              pageSizeOptions={pageSizeOptions}
              onPageSize={setPageSize}
            />
          }
          rowActions={
            mayWrite
              ? (row) => (
                  <RowActions
                    testid={`age-phrase-actions-${row.id}`}
                    name={row.form}
                    edit={{
                      label: t("admin.safety.agePhrases.edit"),
                      onSelect: () => {
                        setProblem(null);
                        setOpen({ row });
                      },
                    }}
                  />
                )
              : undefined
          }
        />
      )}
      {overview.error && open !== null ? (
        <FailureNotice
          error={overview.error}
          onRetry={() => void overview.refetch()}
          testid="age-phrases-markets-failed"
        />
      ) : null}
      {open === null ? null : (
        <Suspense fallback={null}>
          <LazyAgePhraseEditor
            key={open.row?.id ?? "new"}
            row={open.row}
            markets={overview.data?.markets ?? []}
            busy={busy}
            problem={problem}
            onClose={() => setOpen(null)}
            onSave={(input) => void save(input)}
          />
        </Suspense>
      )}
    </section>
  );
}
