import { noteFailure } from "@/components/shell/failure-reason";
import { LoadingState } from "@/components/ui/loading-state";
import { readRefusal } from "@/lib/refusal";
import { COUNTRY_REFUSALS } from "./country-refusals";
import { useTableFilters, filterValues } from "@/components/shell/table-filters";
import { Download, Globe, ToggleRight, Upload } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { RowActions } from "@/components/shell/row-actions";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { TipBadge } from "@/components/shell/tip-badge";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { Input } from "@/components/ui/input";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { useI18n, type MessageKey } from "@/i18n";
import { useSettling } from "@/lib/use-settling";
import { downloadRoute } from "@/lib/route-client";

import { COUNTRY_COLUMN_PRIORITIES, filterCountries, type CountryRow } from "./countries-service";
import { CountryEditorDialog } from "./country-editor";
import { ImportCountriesDialog } from "./country-import-dialog";
import { CountryVerbBar } from "./country-verb-bar";
import { CountryActiveDialog, CountryRailOrderDialog } from "./country-verb-dialogs";
import { ADMIN_COUNTRIES_KEY, useAdminCountries, useAdminMarkets } from "./use-countries";
import { CountryMarketPart } from "./country-market-part";
import { MarketFeaturesManyDialog } from "./market-features-many-dialog";
import { marketSummary, type MarketRow } from "./market-readiness";
import { FailureNotice } from "@/components/shell/failure-notice";
import { ownValue } from "@/lib/own-key";
import { useMayCall } from "@/features/permissions/use-may-call";

/**
 * LOCATIONS ERA L2b-C1 — THE COUNTRIES CONSOLE.
 *
 * Gate tier: `countries:view` opens the section (the /admin layout owns it);
 * every write re-checks its own granular permission AND step-up inside the door
 * (F3), so the disabled states below are convenience, never authority.
 *
 * ONE READ, ONE TABLE (the categories/places convention, CT-8): the roster
 * comes from `admin_list_countries` once, the search and status controls sieve
 * it in the browser.
 *
 * Bundle 11 B1 (D118, D128) — on the agreed blocks: the header's actions
 * (TableActions: the markets file's Export and Import — a markets file names its
 * own countries, so it is never scoped); the toolbar (search · Filters with the
 * status · Columns, chips under it); the row's actions (RowActions: Edit, then
 * the three-dots menu with Open or Close market and Rail order — the editor's
 * verb bar keeps them too); the footer's three zones with the page size.
 */
const TABLE_ID = "admin-countries";
const LOCKED = ["name"];

const PAGE_SIZE_STORAGE_KEY = "ethio.admin.countries.pageSize";

type Dialog =
  | { kind: "none" }
  | { kind: "editor"; code: string; openedBy: string }
  | { kind: "active"; code: string }
  | { kind: "rail"; code: string }
  | { kind: "import" }
  | { kind: "many" };

export function AdminCountriesPage() {
  const { t, tv } = useI18n();
  /**
   * INC-558's class (turn G3c) — the editors open on this read and send whole
   * records: their openers wait while it re-reads or a write to it is in flight.
   */
  const settling = useSettling(ADMIN_COUNTRIES_KEY);

  // The GATES MIRROR THE DOORS (E7): each control is switched by the door it calls; Edit by
  // `admin_upsert_country` asked to change a row (PL2: act "update"). The server re-checks each.
  const { mayCall } = useMayCall();
  const mayUpdate = mayCall({ door: "admin_upsert_country", act: "update" });
  const mayRailOrder = mayCall({ door: "admin_set_country_root_order" });
  const mayActivate = mayCall({ door: "admin_set_country_active" });
  const mayImport = mayCall({ route: "/api/admin/locations/import", method: "POST" });
  const mayExport = mayCall({ route: "/api/admin/locations/export", method: "GET" });

  // L5 part 3 — the market column and part are drawn only when the reader is allowed; the
  // verbs and Save only when the door is too. A disallowed read is never drawn as a failure.
  const mayMarkets = mayCall({ door: "admin_markets" });
  const mayMarketWrite = mayCall({ door: "admin_set_market" });
  // INC-1820 — one feature in many markets asks both of its doors.
  const mayFeatures =
    mayMarkets &&
    mayCall({ door: "admin_market_feature_ready" }) &&
    mayCall({ door: "admin_market_feature_set" });

  const query = useAdminCountries();
  const markets = useAdminMarkets({ enabled: mayMarkets });
  const marketByCode = useMemo<Readonly<Record<string, MarketRow>>>(
    () => Object.fromEntries((markets.data ?? []).map((row) => [row.countryCode, row])),
    [markets.data],
  );
  const [search, setSearch] = useState("");
  // Bundle 11 C1 — the page and its size kept in this browser, one hook for every table.
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } =
    useKeptPage(PAGE_SIZE_STORAGE_KEY);
  const [dialog, setDialog] = useState<Dialog>({ kind: "none" });
  const [exporting, setExporting] = useState(false);
  // INC-1280 (D55) — the export route's refusal keeps its own words.
  const [exportError, setExportError] = useState<MessageKey | null>(null);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);

  const roster = useMemo(() => query.data ?? [], [query.data]);
  const byCode = useMemo(() => new Map(roster.map((row) => [row.code, row])), [roster]);
  /** A keystroke sieves, never fetches; deferring keeps typing smooth. */
  const deferredSearch = useDeferredValue(search);
  const { filters: tableFilters } = useTableFilters(
    "admin-countries",
    [
      {
        kind: "select",
        choices: { fixed: true },
        id: "country-status-filter",
        chipKey: "status",
        name: t("admin.countries.filter.status"),
        kept: true,
        options: [
          { value: "open", label: t("admin.countries.filter.openOnly") },
          { value: "closed", label: t("admin.countries.filter.closedOnly") },
        ],
      },
    ],
    { onAnyChange: () => setPage(0) },
  );
  const status = filterValues(tableFilters, "country-status-filter")[0] ?? "";
  const rows = useMemo(
    () => filterCountries(roster, { search: deferredSearch, status }),
    [roster, deferredSearch, status],
  );

  const open = (next: Dialog) => setDialog(next);
  const close = () => setDialog({ kind: "none" });
  const selected = dialog.kind === "editor" ? (byCode.get(dialog.code) ?? null) : null;

  /** The markets file, unscoped: the L1b export route with the live bearer. */
  const runExport = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const answer = await downloadRoute(
        "/api/admin/locations/export?file=countries",
        "countries.csv",
      );
      if (answer.kind !== "answered" || !answer.ok) {
        const read = readRefusal(answer, COUNTRY_REFUSALS);
        setExportError(read.branch === "family" ? read.key : "admin.locations.export.error");
      }
    } catch (error) {
      noteFailure("[countries] export failed", error);
      setExportError("admin.locations.export.error");
    } finally {
      setExporting(false);
    }
  };

  const allColumns: DataTableColumn<CountryRow>[] = [
    {
      key: "name",
      header: t("admin.countries.col.name"),
      priority: COUNTRY_COLUMN_PRIORITIES.name,
      size: "name",
      card: "title",
      cell: (row) => (
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="min-w-0 break-words font-medium">{row.nameEn}</span>
          <span className="text-sm tabular-nums text-muted-foreground">{row.code}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: t("admin.countries.col.status"),
      priority: COUNTRY_COLUMN_PRIORITIES.status,
      size: "short",
      card: "badge",
      cell: (row) => (
        <TipBadge
          variant={row.isActive ? "secondary" : "outline"}
          label={t(row.isActive ? "admin.countries.badge.open" : "admin.countries.badge.closed")}
          tip={t(row.isActive ? "admin.countries.tip.open" : "admin.countries.tip.closed")}
          testid={`country-${row.code}-status`}
        />
      ),
    },
    ...(mayMarkets
      ? [
          {
            key: "market",
            header: t("admin.countries.col.market"),
            priority: COUNTRY_COLUMN_PRIORITIES.market,
            size: "short",
            cell: (row: CountryRow) => {
              if (markets.data === undefined) return <span className="text-sm">—</span>;
              const market = ownValue(marketByCode, row.code);
              const summary = market === undefined ? null : marketSummary(market);
              return (
                <span className="text-sm" data-testid={`country-${row.code}-market`}>
                  {summary === null || summary.status === null
                    ? t("admin.countries.market.none")
                    : `${t(`admin.countries.market.status.${summary.status}` as MessageKey)} · ${tv(
                        "admin.countries.market.passed",
                        {
                          passed: summary.passed,
                          total: summary.total,
                        },
                      )}`}
                </span>
              );
            },
          } satisfies DataTableColumn<CountryRow>,
        ]
      : []),
    {
      key: "places",
      header: t("admin.countries.col.places"),
      priority: COUNTRY_COLUMN_PRIORITIES.places,
      size: "short",
      card: "meta",
      align: "end",
      cell: (row) => (
        <span
          className="text-sm tabular-nums"
          title={t("admin.countries.places.hint")}
          data-testid={`country-${row.code}-places`}
        >
          {`${row.activePlaceCount} / ${row.placeCount}`}
        </span>
      ),
    },
    {
      key: "units",
      header: t("admin.countries.col.units"),
      priority: COUNTRY_COLUMN_PRIORITIES.units,
      size: "short",
      card: "sub",
      cell: (row) => (
        <span className="text-sm" data-testid={`country-${row.code}-units`}>
          {`${t(`admin.countries.unit.${row.unitSystem}` as MessageKey)} · ${row.currencyCode ?? "—"}`}
        </span>
      ),
    },
    {
      key: "rail",
      header: t("admin.countries.col.rail"),
      priority: COUNTRY_COLUMN_PRIORITIES.rail,
      size: "short",
      card: "foot",
      align: "end",
      cell: (row) => (
        <span
          className="text-sm tabular-nums"
          title={t("admin.countries.rail.hint")}
          data-testid={`country-${row.code}-rail`}
        >
          {row.rootOrder.length}
        </span>
      ),
    },
    {
      key: "roles",
      header: t("admin.countries.col.roles"),
      priority: COUNTRY_COLUMN_PRIORITIES.roles,
      size: "short",
      align: "end",
      cell: (row) => (
        <span className="text-sm tabular-nums" title={t("admin.countries.roles.hint")}>
          {row.scopedRoleCount}
        </span>
      ),
    },
    {
      key: "updated",
      header: t("admin.countries.col.updated"),
      priority: COUNTRY_COLUMN_PRIORITIES.updated,
      size: "date",
      cell: (row) => (
        <span className="text-sm">{row.updatedAt === "" ? "—" : row.updatedAt.slice(0, 10)}</span>
      ),
    },
  ];

  const columns = visibleColumns(allColumns, hidden, LOCKED);

  /** Bundle 11 B1 — Edit, then the menu; each door re-checks (F3). */
  const rowActions = (row: CountryRow) => (
    <RowActions
      testid={`country-actions-${row.code}`}
      name={row.nameEn}
      edit={
        mayUpdate
          ? {
              label: t("admin.countries.action.edit"),
              disabled: settling,
              onSelect: () => open({ kind: "editor", code: row.code, openedBy: "row-click" }),
            }
          : undefined
      }
      more={[
        ...(mayActivate
          ? [
              {
                key: row.isActive ? "close" : "open",
                label: t(
                  row.isActive ? "admin.countries.action.close" : "admin.countries.action.open",
                ),
                onSelect: () => open({ kind: "active", code: row.code }),
              },
            ]
          : []),
        ...(mayRailOrder
          ? [
              {
                key: "rail-order",
                label: t("admin.countries.action.railOrder"),
                disabled: settling,
                onSelect: () => open({ kind: "rail", code: row.code }),
              },
            ]
          : []),
      ]}
    />
  );

  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-countries" className="min-w-0 space-y-4">
          {mayMarkets && markets.error ? (
            // D54 — a failed market read is said; the countries still draw.
            <FailureNotice
              error={markets.error}
              testid="country-markets-failed"
              onRetry={() => void markets.refetch()}
            />
          ) : null}
          <TableActions testid="country-header" title={t("admin.section.countries.title")}>
            <div
              data-testid="country-transfer"
              className="flex flex-wrap items-center gap-1.5 md:gap-2"
            >
              {/* A markets file names its own countries: never scoped. */}
              <span
                className="text-sm text-muted-foreground max-md:sr-only"
                data-testid="country-transfer-scope"
              >
                {`${t("admin.countries.transfer.scope")} ·`}
              </span>
              {mayExport ? (
                <TableActionButton
                  data-testid="country-export"
                  disabled={exporting}
                  onClick={() => void runExport()}
                  icon={<Download />}
                  label={
                    exporting
                      ? t("admin.locations.export.busy")
                      : t("admin.locations.export.countries")
                  }
                />
              ) : null}
              {mayImport ? (
                <TableActionButton
                  data-testid="country-import"
                  onClick={() => open({ kind: "import" })}
                  icon={<Upload />}
                  label={t("admin.countries.import.title")}
                />
              ) : null}
              {mayFeatures && markets.data !== undefined ? (
                <TableActionButton
                  data-testid="market-features-many-open"
                  onClick={() => open({ kind: "many" })}
                  icon={<ToggleRight />}
                  label={t("admin.countries.many.title")}
                />
              ) : null}
              {exportError ? (
                <p
                  role="alert"
                  className="w-full text-sm text-destructive"
                  data-testid="country-export-error"
                >
                  {t(exportError)}
                </p>
              ) : null}
            </div>
          </TableActions>

          <DataTable<CountryRow>
            guide={{ prefix: "admin.countries", next: { section: "locations" } }}
            columns={columns}
            rows={rows}
            rowKey={(row) => row.code}
            rowTestId={(row) => `country-${row.code}`}
            caption={t("admin.countries.caption")}
            cardUntil="lg"
            cardLead={() => <Globe />}
            loading={query.isLoading}
            loadingState={<LoadingState label={t("admin.countries.loading")} className="text-sm" />}
            error={query.error}
            retry={() => void query.refetch()}
            errorState={
              <p role="alert" className="text-sm text-destructive">
                {t("admin.countries.error")}
              </p>
            }
            emptyState={
              <p className="text-sm text-muted-foreground">{t("admin.countries.empty")}</p>
            }
            toolbar={
              <>
                <TableToolbar
                  testid="country-toolbar"
                  search={
                    <Input
                      data-testid="country-search"
                      aria-label={t("admin.countries.filter.search")}
                      placeholder={t("admin.countries.searchPlaceholder")}
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(0);
                      }}
                    />
                  }
                  filters={
                    <FiltersButton
                      testid={"country-filters"}
                      resultCount={query.isSuccess ? rows.length : undefined}
                      filters={tableFilters}
                    />
                  }
                  columns={
                    <ColumnsButton
                      testid="country-columns"
                      columns={allColumns.map((column) => ({
                        key: column.key,
                        label: String(column.header),
                        locked: LOCKED.includes(column.key),
                      }))}
                      hidden={hidden}
                      onToggle={toggleColumn}
                    />
                  }
                  chips={<FilterChips testid={"country-chips"} filters={tableFilters} />}
                />
                <p
                  className="basis-full text-xs text-muted-foreground"
                  data-testid="country-legend"
                >
                  {`${t("admin.countries.tip.open")} ${t("admin.countries.tip.closed")}`}
                </p>
              </>
            }
            rowActions={rowActions}
            actionsWidth="w-32"
            page={page}
            pageSize={pageSize}
            pagination={
              <DataTablePagination
                testid="country-pagination"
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

          {selected !== null ? (
            <CountryEditorDialog
              key="country-editor"
              row={selected}
              guard={guard}
              openedBy={dialog.kind === "editor" ? dialog.openedBy : "row-click"}
              onClose={close}
              marketPart={
                mayMarkets && markets.data !== undefined ? (
                  <CountryMarketPart
                    key={(() => {
                      const market = ownValue(marketByCode, selected.code);
                      return `${market?.status ?? ""}|${market?.legalEntity ?? ""}|${market?.defaultLanguage ?? ""}|${market?.timeZone ?? ""}`;
                    })()}
                    row={selected}
                    market={ownValue(marketByCode, selected.code)}
                    mayWrite={mayMarketWrite}
                    guard={guard}
                  />
                ) : null
              }
              verbBar={
                <CountryVerbBar
                  row={selected}
                  mayRailOrder={mayRailOrder}
                  mayActivate={mayActivate}
                  onActive={() => open({ kind: "active", code: selected.code })}
                  onRailOrder={() => open({ kind: "rail", code: selected.code })}
                  settling={settling}
                />
              }
            />
          ) : null}
          {dialog.kind === "active" && byCode.get(dialog.code) !== undefined ? (
            <CountryActiveDialog
              row={byCode.get(dialog.code) as CountryRow}
              guard={guard}
              onClose={close}
            />
          ) : null}
          {dialog.kind === "rail" && byCode.get(dialog.code) !== undefined ? (
            <CountryRailOrderDialog
              row={byCode.get(dialog.code) as CountryRow}
              guard={guard}
              onClose={close}
            />
          ) : null}
          {dialog.kind === "import" ? (
            <ImportCountriesDialog guard={guard} onClose={close} />
          ) : null}
          {dialog.kind === "many" && markets.data !== undefined ? (
            <MarketFeaturesManyDialog markets={markets.data} guard={guard} onClose={close} />
          ) : null}
        </div>
      )}
    </StepUpGate>
  );
}

export default AdminCountriesPage;
