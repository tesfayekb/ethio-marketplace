import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { filterValues, useTableFilters } from "@/components/shell/table-filters";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { badValueWords } from "@/lib/bad-value-words";
import { formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { readRefusal, refusalText } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { DialEditor } from "./dial-editor";
import { DialSeal } from "./dial-seal";
import { DIAL_WORDS } from "./dial-words";
import { SafetyTabs } from "./safety-tabs";
import {
  REASON_MAX,
  SAFETY_BAD_VALUES,
  SAFETY_DIALS_KEY,
  SAFETY_REFUSALS,
  sealSafetyDial,
  setSafetyDial,
  useSafetyDials,
  useSafetyOverview,
  type MarketSwitch,
  type SafetyDial,
  type SealSafetyDialInput,
  type SetSafetyDialInput,
} from "./safety-service";

type DialRow = SafetyDial & { own: boolean };
type ActiveWrite = { mode: "set" | "seal"; row: DialRow } | null;
type Notice = { text: string; tone: "done" | "error" } | null;

const PAGE_KEY = "ethio.admin.safety.dials.pageSize";
const TABLE_ID = "admin-safety-dials";
const LOCKED = ["dial", "value"];

/** Every market follows the site's entry until the door answers an entry of its own. */
function dialRows(entries: readonly SafetyDial[], markets: readonly MarketSwitch[]): DialRow[] {
  const rows: DialRow[] = [];
  for (const site of entries.filter((row) => row.country === null)) {
    rows.push({ ...site, own: true });
    for (const market of markets) {
      const own = entries.find((row) => row.dial === site.dial && row.country === market.country);
      rows.push(
        own === undefined
          ? { ...site, country: market.country, own: false }
          : { ...own, own: true },
      );
    }
  }
  for (const orphan of entries.filter(
    (row) =>
      row.country !== null &&
      !entries.some((site) => site.dial === row.dial && site.country === null),
  )) {
    rows.push({ ...orphan, own: true });
  }
  return rows;
}

const MARKET_FILTER = "safety-dials-filter-market";
const SITE = "site";

/** INC-1605 — no choice: every row; Whole site: its rows alone; a market: its rows beside the site's. */
function rowsForMarket(rows: readonly DialRow[], choice: string | undefined): DialRow[] {
  if (choice === undefined) return [...rows];
  if (choice === SITE) return rows.filter((row) => row.country === null);
  return rows.filter((row) => row.country === null || row.country === choice);
}

function dialWords(dial: string) {
  return ownValue(DIAL_WORDS, dial);
}

export function SafetyDialsPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayRead = !loading && mayCall({ door: "admin_screening_dials" });
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-safetyDials" className="min-w-0 space-y-6">
          <TableActions testid="safety-dials-header" title={t("admin.safety.dials.title")} />
          <SafetyTabs active="dials" />
          {error === null || error === undefined ? null : (
            <FailureNotice error={error} testid="safety-dials-permissions-error" size="line" />
          )}
          {mayRead ? (
            <DialsBody
              guard={guard}
              mayWrite={!loading && mayCall({ door: "admin_set_screening_dial" })}
              maySeal={!loading && mayCall({ door: "admin_seal_screening_dial" })}
            />
          ) : null}
        </div>
      )}
    </StepUpGate>
  );
}

function DialsBody({
  guard,
  mayWrite,
  maySeal,
}: {
  guard: GuardFn;
  mayWrite: boolean;
  maySeal: boolean;
}) {
  const { t, language } = useI18n();
  const queryClient = useQueryClient();
  const dials = useSafetyDials(true);
  const overview = useSafetyOverview(true);
  const [active, setActive] = useState<ActiveWrite>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  const failureText = (error: unknown) => {
    const badValue = badValueWords(error, SAFETY_BAD_VALUES);
    if (badValue !== null) return t(badValue);
    return refusalText(readRefusal(error, SAFETY_REFUSALS), t, { max: REASON_MAX }, language);
  };

  const write = async (work: () => Promise<void>, done: MessageKey) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(work);
      await refreshAfterWrite(queryClient, { queryKey: SAFETY_DIALS_KEY });
      setActive(null);
      setNotice({ text: t(done), tone: "done" });
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[safety] dial save failed", error);
      if (abort === null) return;
      if (abort !== undefined) {
        setProblem(t(abort));
      } else {
        const read = readRefusal(error, SAFETY_REFUSALS);
        if (read.key === "admin.safety.dials.error.alreadySealed") {
          await refreshAfterWrite(queryClient, { queryKey: SAFETY_DIALS_KEY });
        }
        setProblem(failureText(error));
      }
    } finally {
      setBusy(false);
    }
  };

  const retryMarkets = () => void overview.refetch();
  const activeEntry = active?.row.numbers === true ? active.row : null;
  const activeWords = active === null ? undefined : dialWords(active.row.dial);
  const activeName =
    active === null ? "" : activeWords?.name === undefined ? active.row.dial : t(activeWords.name);
  const activeHelp = activeWords?.help === undefined ? null : t(activeWords.help);

  return (
    <>
      {dials.isLoading ? (
        <LoadingState testid="safety-dials-loading" label={t("common.loading")} />
      ) : dials.error ? (
        <FailureNotice
          testid="safety-dials-error"
          error={dials.error}
          onRetry={() => void dials.refetch()}
        />
      ) : dials.data ? (
        <DialsTable
          entries={dials.data}
          markets={overview.data?.markets ?? []}
          marketsRead={{
            ready: !overview.isLoading,
            failure: overview.error ?? null,
            retry: retryMarkets,
          }}
          mayWrite={mayWrite}
          maySeal={maySeal}
          onEdit={(row) => {
            setProblem(null);
            setNotice(null);
            setActive({ mode: "set", row });
          }}
          onSeal={(row) => {
            setProblem(null);
            setNotice(null);
            setActive({ mode: "seal", row });
          }}
        />
      ) : null}
      {overview.error ? (
        <FailureNotice
          testid="safety-dials-markets-error"
          error={overview.error}
          size="line"
          onRetry={() => void overview.refetch()}
        />
      ) : null}
      {!mayWrite && !maySeal ? (
        <p data-testid="safety-dials-read-only" className="text-sm text-muted-foreground">
          {t("admin.safety.dials.readOnly")}
        </p>
      ) : null}
      <ActionMessage
        persistent
        role="status"
        testid="safety-dials-notice"
        tone={notice?.tone ?? "done"}
        text={notice?.text ?? null}
      />
      {active?.mode === "set" && activeEntry !== null ? (
        <DialEditor
          key={`${activeEntry.dial}|${activeEntry.country ?? "site"}`}
          entry={activeEntry}
          entries={dials.data ?? []}
          markets={overview.data?.markets ?? []}
          name={activeName}
          help={activeHelp}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            if (!busy) setActive(null);
          }}
          onSave={(input: SetSafetyDialInput) =>
            void write(() => setSafetyDial(input), "admin.safety.dials.done.set")
          }
        />
      ) : null}
      {active?.mode === "seal" && activeEntry !== null ? (
        <DialSeal
          key={activeEntry.dial}
          entry={activeEntry}
          name={activeName}
          help={activeHelp}
          busy={busy}
          refusal={problem}
          onCancel={() => {
            if (!busy) setActive(null);
          }}
          onSeal={(input: SealSafetyDialInput) =>
            void write(() => sealSafetyDial(input), "admin.safety.dials.done.seal")
          }
        />
      ) : null}
    </>
  );
}

function DialsTable({
  entries,
  markets,
  marketsRead,
  mayWrite,
  maySeal,
  onEdit,
  onSeal,
}: {
  entries: readonly SafetyDial[];
  markets: readonly MarketSwitch[];
  marketsRead: { ready: boolean; failure: unknown; retry: () => void };
  mayWrite: boolean;
  maySeal: boolean;
  onEdit: (row: DialRow) => void;
  onSeal: (row: DialRow) => void;
}) {
  const { t, tv, language } = useI18n();
  const { mayCall, loading: permissionsLoading } = useMayCall();
  const mayStop = !permissionsLoading && mayCall({ door: "admin_stop_screening" });
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);
  const { filters } = useTableFilters(
    TABLE_ID,
    [
      {
        kind: "select",
        id: MARKET_FILTER,
        choices: { testid: "safety-dials-filter-markets-error", ...marketsRead },
        chipKey: "market",
        name: t("admin.safety.dials.market"),
        kept: true,
        options: [
          { value: SITE, label: t("admin.safety.dials.wholeSite") },
          ...markets.map((market) => ({
            value: market.country,
            label: formatCountryName(market.country, language),
          })),
        ],
      },
    ],
    { onAnyChange: () => setPage(0) },
  );
  const rows = rowsForMarket(dialRows(entries, markets), filterValues(filters, MARKET_FILTER)[0]);
  const nameOf = (dial: string) => {
    const words = dialWords(dial);
    return words === undefined ? dial : t(words.name);
  };
  const allColumns: DataTableColumn<DialRow>[] = [
    {
      key: "dial",
      header: t("admin.safety.dials.col.dial"),
      cell: (row) => {
        const words = dialWords(row.dial);
        return (
          <div className="min-w-0 space-y-1">
            <span className="break-words font-medium">{nameOf(row.dial)}</span>
            {words === undefined ? null : (
              <div className="space-y-1 text-xs font-normal text-muted-foreground">
                <p>{t(words.help)}</p>
                {row.dial === "auto_decide.listing" && mayStop ? (
                  <Link
                    to="/admin/safety-stop"
                    data-testid="safety-dials-stop-link"
                    className="inline-flex min-h-11 items-center text-primary underline"
                  >
                    {t("admin.safety.dials.stopLink")}
                  </Link>
                ) : null}
              </div>
            )}
          </div>
        );
      },
      priority: "primary",
      size: "text",
      card: "title",
    },
    {
      key: "market",
      header: t("admin.safety.dials.col.market"),
      cell: (row) =>
        row.country === null
          ? t("admin.safety.dials.wholeSite")
          : row.own
            ? tv("admin.safety.dials.marketOwn", {
                market: formatCountryName(row.country, language),
              })
            : formatCountryName(row.country, language),
      priority: "primary",
      size: "text",
    },
    {
      key: "value",
      header: t("admin.safety.dials.col.value"),
      cell: (row) => (
        <div className="min-w-0 space-y-1">
          <p data-testid={`safety-dial-value-${row.dial}-${row.country ?? "site"}`}>
            {!row.sealed
              ? t("admin.safety.dials.unset")
              : !row.numbers
                ? t(row.set ? "admin.safety.dials.set" : "admin.safety.dials.unset")
                : row.isSwitch
                  ? t(row.value === 1 ? "admin.safety.overview.on" : "admin.safety.overview.off")
                  : formatNumber(row.value, language, "exact")}
          </p>
          {row.sealed && row.numbers && !row.isSwitch ? (
            <p className="text-xs text-muted-foreground">
              {tv("admin.safety.dials.sealedLimits", {
                lowest: formatNumber(row.floor, language, "exact"),
                highest: formatNumber(row.ceiling, language, "exact"),
              })}
            </p>
          ) : null}
          {!row.own ? (
            <p
              data-testid={`safety-dial-follows-${row.dial}-${row.country ?? "site"}`}
              className="text-xs text-muted-foreground"
            >
              {t("admin.safety.dials.followsSite")}
            </p>
          ) : null}
          {/* INC-1615 (DEC-464) — a row drawn without an action names why and what to do next. */}
          {row.isSwitch ? (
            <p
              data-testid={`safety-dial-switch-on-stop-${row.dial}-${row.country ?? "site"}`}
              className="text-xs text-muted-foreground"
            >
              {t("admin.safety.dials.switchOnStop")}
            </p>
          ) : null}
          {maySeal && row.country !== null && !row.sealed && row.numbers && !row.isSwitch ? (
            <p
              data-testid={`safety-dial-seal-site-first-${row.dial}-${row.country}`}
              className="text-xs text-muted-foreground"
            >
              {t("admin.safety.dials.sealSiteFirst")}
            </p>
          ) : null}
        </div>
      ),
      priority: "primary",
      size: "text",
    },
    {
      key: "sealed",
      header: t("admin.safety.dials.col.sealed"),
      cell: (row) => t(row.sealed ? "admin.safety.dials.sealed" : "admin.safety.dials.unsealed"),
      priority: "secondary",
      size: "text",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);
  return (
    <section data-testid="safety-dials" className="min-w-0 space-y-3">
      <DataTable<DialRow>
        columns={columns}
        rows={rows}
        rowKey={(row) => `${row.dial}|${row.country ?? "site"}`}
        rowTestId={(row) => `safety-dial-${row.dial}-${row.country ?? "site"}`}
        caption={t("admin.safety.dials.title")}
        guide={{ prefix: "admin.safety.dials", next: { section: "safety" } }}
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-dials-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.dials.empty")}
          </p>
        }
        toolbar={
          <TableToolbar
            testid="safety-dials-toolbar"
            filters={<FiltersButton testid="safety-dials-filters" filters={filters} />}
            chips={<FilterChips testid="safety-dials-chips" filters={filters} />}
            columns={
              <ColumnsButton
                testid="safety-dials-columns"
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
        rowActions={(row) => {
          const words = dialWords(row.dial);
          const name = words === undefined ? row.dial : t(words.name);
          const canEdit = mayWrite && row.sealed && !row.isSwitch && row.numbers;
          const canSeal =
            maySeal && row.country === null && !row.sealed && !row.isSwitch && row.numbers;
          return (
            <RowActions
              testid={`safety-dial-actions-${row.dial}-${row.country ?? "site"}`}
              name={name}
              edit={
                canEdit
                  ? { label: t("admin.safety.dials.editAction"), onSelect: () => onEdit(row) }
                  : undefined
              }
              more={
                canSeal
                  ? [
                      {
                        key: "seal",
                        label: t("admin.safety.dials.sealAction"),
                        onSelect: () => onSeal(row),
                      },
                    ]
                  : undefined
              }
            />
          );
        }}
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="safety-dials-pagination"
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

export default SafetyDialsPage;
