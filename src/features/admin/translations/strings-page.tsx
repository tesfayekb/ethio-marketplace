import { LoadingState } from "@/components/ui/loading-state";
import { useTableFilters, filterValues } from "@/components/shell/table-filters";
import { Field } from "@/components/forms/field";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FilterChips, FiltersButton } from "@/components/shell/filter-chips";
import { FilterChoices } from "@/components/shell/filter-choices";
import { PageCard } from "@/components/shell/page-card";
import { RowActions } from "@/components/shell/row-actions";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { PageShell } from "@/components/layout/page-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import type { Translate } from "@/i18n/read-with-values";
import type { MessageKey } from "@/i18n/types";
import { relativeTime } from "@/lib/relative-time";
import { useFollowingDraft } from "@/lib/use-following-draft";
import { useSettling } from "@/lib/use-settling";

import { FailureNotice } from "@/components/shell/failure-notice";
import { AiBulkBar } from "./ai-bulk-bar";
import { ApproveAllBar } from "./approve-bar";
import { uiItemOf } from "./bulk-collect";
import { DataScope } from "./data-scope";
import { HistoryDrawer } from "./history-drawer";
import { KitScope } from "./kit-scope";
import { isOverlong, lengthRatio } from "./pseudo";
import { TransferBar } from "./transfer-bar";
import {
  pickEntityStats,
  serverMessage,
  translationRefusalKey,
  type LanguageRow,
  type ListedTranslationRow,
  type TranslationRow,
  type MarkFilter,
} from "./translations-service";
import {
  useAiTranslate,
  useLanguages,
  useMyTranslatorLanguages,
  useSaveTranslation,
  useSetKeyContext,
  useTranslationStatusAction,
  useUsageMap,
  useEntityTranslationStats,
  useTranslations,
  useTranslationStats,
  TRANSLATION_ROWS_KEY,
} from "./use-translations";
import { countedLabel } from "./counted-label";
import { TranslationMark } from "./translation-mark";
import { markFilterDeclaration, markOfAddress } from "./translation-mark-filter";
import { TranslationMarkReasons } from "./translation-mark-reasons";
import { ownValue } from "@/lib/own-key";
import { useMayCall } from "@/features/permissions/use-may-call";

interface MutationAction {
  (): Promise<void>;
}

const STATUS_CHIPS = [
  { value: "all", labelKey: "admin.translations.filter.all" },
  { value: "untranslated", labelKey: "admin.translations.status.untranslated" },
  { value: "machine", labelKey: "admin.translations.status.machine" },
  { value: "edited", labelKey: "admin.translations.status.edited" },
  { value: "approved", labelKey: "admin.translations.status.approved" },
  { value: "flagged", labelKey: "admin.translations.status.flagged" },
] as const satisfies readonly { value: string; labelKey: MessageKey }[];

export type StringsSearch = {
  status?: string;
  flagged?: boolean;
  q?: string;
  /** U4d — "interface" (default) or "data"; URL-derived like every filter (INC-073). */
  scope?: string;
  /** Lane LTR-2 — who approved (ai or person); absent is every text. */
  mark?: string;
};

const STATUS_LABELS: Record<string, MessageKey> = {
  untranslated: "admin.translations.status.untranslated",
  machine: "admin.translations.status.machine",
  edited: "admin.translations.status.edited",
  approved: "admin.translations.status.approved",
};

/**
 * U4b PART B — THE STRINGS PAGE (/admin/translations/$lang).
 *
 * FILTERS ARE URL-DERIVED (INC-073 law): status, flagged and q live in the
 * search params, so a filtered list is shareable and reproducible.
 *
 * ATTEMPT-AND-SURFACE (law F3): the editor never decides whether a save is
 * allowed. `get_my_translator_languages()` only INFORMS the operator that the
 * server will refuse ("not assigned to this language") — and, per the U4a
 * caveat, a `translations:manage` holder is scope-EXEMPT, so the notice is
 * suppressed on the PERMISSION, never on an empty list.
 */
export function AdminTranslationsStringsPage({
  lang,
  search,
}: {
  lang: string;
  search: StringsSearch;
}) {
  const { t, tv } = useI18n();
  const navigate = useNavigate();
  const { mayCall } = useMayCall();

  const mayUpdate = mayCall({ door: "admin_save_translation" });
  const mayApprove = mayCall({ door: "admin_set_translation_status" });
  const mayManage = mayCall({ door: "admin_set_key_context" });
  const mayMachine = mayCall({ route: "/api/translate", method: "POST" });
  const mayReadScope = mayCall({ door: "admin_get_translator_scope" });
  const mayReadKit = mayCall({ door: "admin_translation_kit" });
  const mayExport = mayCall({ door: "admin_export_translations" });
  const mayImport = mayCall({ route: "/api/admin/translations/import", method: "POST" });
  // INC-1310 — each control is switched by the door or route it calls (DEC-507): Undo import posts
  // the import route (mode undo), and the Data tab's controls call the entity doors.
  const mayUndoImport = mayCall({ route: "/api/admin/translations/import", method: "POST" });
  const mayApproveAll = mayCall({ door: "admin_approve_all_translations" });
  const mayUpdateEntity = mayCall({ door: "admin_save_entity_translation" });
  const mayApproveEntity = mayCall({ door: "admin_set_entity_translation_status" });
  const mayApproveAllEntity = mayCall({ door: "admin_approve_all_entity_translations" });

  const languages = useLanguages();
  const stats = useTranslationStats(lang);
  /** U4k — the CONTENT meter, so untranslated data work is visible on arrival. */
  const entityStats = useEntityTranslationStats(lang);
  const scope = useMyTranslatorLanguages(!mayReadScope && (mayUpdate || mayApprove));

  const viewScope = search.scope === "data" ? "data" : search.scope === "kit" ? "kit" : "interface";
  const addressStatus = search.flagged === true ? "flagged" : (search.status ?? "all");
  const mark = markOfAddress(search.mark);

  const query = search.q ?? "";
  /**
   * Bundle 11 G3e (D128, D132) — the footer's page size, kept in this browser;
   * the page itself returns to the first on every filter change.
   */
  const paging = useKeptPage("ethio.admin.strings.pageSize", 25);
  const { page, setPage, pageSize } = paging;
  const [hidden, toggleColumn] = useHiddenColumns("admin-strings");
  const [expanded, setExpanded] = useState<string | null>(null);
  /**
   * INC-104 — POST-ACTION FEEDBACK IS PAGE-LEVEL STATE, NEVER EXPANSION-LOCAL.
   * The saved marker used to live inside StringEditor, which the DataTable
   * re-creates whenever the invalidated list refetches (the table twin injects
   * the expansion as a separate `<tr>`), so the confirmation vanished. Keyed by
   * row key here, it survives any refetch on BOTH twins.
   */
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const [searchDraft, setSearchDraft] = useState(query);
  /**
   * U4g — the orphaned set is a VIEW, not a status. It is component state
   * rather than a URL filter because the route file (the single parse point
   * for search params) is outside this task's scope.
   */

  const langStats = (stats.data ?? [])[0];
  // INC-1144: a count is drawn only from a read that answered (counted-label.ts).
  const counted = (label: string, count: number | undefined) =>
    countedLabel(label, count, stats.isSuccess);
  // INC-1471: a count the read has not answered stays undefined, never a zero of our own.
  const counts: Record<string, number | undefined> = {
    all: langStats?.total,
    untranslated: langStats?.untranslated,
    machine: langStats?.machineCount,
    edited: langStats?.edited,
    approved: langStats?.approved,
    flagged: langStats?.flagged,
    orphaned: langStats?.orphaned,
  };
  const writeStatus = (value: string) => {
    setSearchParams({
      ...(value === "all" || value === "orphaned" ? {} : { status: value }),
      ...(query === "" ? {} : { q: query }),
    });
  };
  const { filters: tableFilters, ready: filtersReady } = useTableFilters(
    "admin-strings",
    [
      {
        kind: "select",
        choices: { fixed: true },
        id: "strings-status-filter",
        addressValue: addressStatus === "all" ? [] : [addressStatus],
        onAddress: (next: string[]) => writeStatus(next[0] ?? "all"),
        chipKey: "",
        name: t("admin.translations.col.status"),
        kept: true,
        allLabel: counted(t("prim.table.all"), counts["all"]),
        options: [
          ...STATUS_CHIPS.map((chip) => ({
            value: chip.value,
            label: counted(t(chip.labelKey), counts[chip.value]),
          })),
          {
            value: "orphaned",
            label: counted(t("admin.translations.orphaned.label"), counts["orphaned"]),
          },
        ],
      },
      markFilterDeclaration("strings-mark-filter", t, mark, (next) => writeMark(next)),
    ],
    { onAnyChange: () => setPage(0) },
  );
  const filterValue = filterValues(tableFilters, "strings-status-filter")[0] ?? "all";
  const status = filterValue === "orphaned" ? "all" : filterValue;
  const flagged = status === "flagged";
  const orphanedView = filterValue === "orphaned";
  const list = useTranslations(
    {
      lang,
      status: status === "flagged" ? "all" : status,
      ...(flagged ? { flagged: true } : {}),
      search: query,
      limit: pageSize,
      offset: page * pageSize,
      orphaned: orphanedView,
      mark,
    },
    filtersReady && paging.ready,
  );

  const setSearchParams = (next: StringsSearch, nextMark: MarkFilter = mark) => {
    setPage(0);
    // The scope and who approved ride along with every filter change, so a Data view stays Data.
    void navigate({
      to: "/admin/translations/$lang",
      params: { lang },
      search: {
        ...(viewScope === "data" ? { scope: "data" } : {}),
        ...(nextMark === "all" ? {} : { mark: nextMark }),
        ...next,
      },
      replace: true,
    });
  };
  /** Lane LTR-2 — the filter by who approved writes the address; the other filters stay. */
  function writeMark(next: MarkFilter) {
    setSearchParams(
      {
        ...(search.status === undefined ? {} : { status: search.status }),
        ...(search.flagged === true ? { flagged: true } : {}),
        ...(query === "" ? {} : { q: query }),
      },
      next,
    );
  }

  // Debounced search → URL (the URL stays the single filter truth).
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (searchDraft === query) return;
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      setSearchParams({
        ...(status === "all" ? {} : { status }),
        ...(searchDraft === "" ? {} : { q: searchDraft }),
      });
    }, 350);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDraft]);

  /**
   * INVARIANT: admin surfaces read admin sources; the public gate list is for
   * the public switcher only. Language validity here comes from
   * `admin_list_languages` (enabled_admin OR base) via `useLanguages()` — never
   * from the i18n provider's public gate — and the page NEVER waits on it:
   * INC-102, an admin route that blanked while a readiness signal was pending.
   */
  const usage = useUsageMap();
  const known: LanguageRow | undefined = (languages.data ?? []).find((row) => row.code === lang);
  const unavailable =
    !languages.isLoading &&
    languages.data !== undefined &&
    (!known || (!known.enabledAdmin && !known.isBase));

  // Guard: unknown or staff-disabled language → back to the roster with a notice.
  useEffect(() => {
    if (unavailable) void navigate({ to: "/admin/translations", replace: true });
  }, [unavailable, navigate]);

  if (unavailable) {
    return (
      <PageCard testid="strings-unavailable">
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {t("admin.translations.strings.unknown")}
        </p>
      </PageCard>
    );
  }

  const reviewable = langStats?.reviewable;
  const dataStats = pickEntityStats(entityStats.data, lang);

  const rows = list.data?.rows ?? [];
  const baseLang = (languages.data ?? []).find((row) => row.isBase)?.code ?? "en";
  const total = list.data?.totalCount;
  const outOfScope =
    !mayReadScope &&
    scope.data !== undefined &&
    !scope.data.includes(lang) &&
    (mayUpdate || mayApprove);

  /**
   * Bundle 11 G3e — the Filters panel's one choice: a status from the URL
   * (INC-073), or the orphaned view (component state, U4g). Choosing one clears
   * the other, as the old chips did; the chip under the toolbar names it.
   */

  // LTR-1 — the kit is offered to a reader of its door on a language that is not the base (the
  // doors refuse the base as baseLocked); an address naming it elsewhere draws the Interface choice.
  const kitOffered = mayReadKit && known !== undefined && !known.isBase;
  const showKit = viewScope === "kit" && kitOffered;
  const shownScope = viewScope === "kit" && !kitOffered ? "interface" : viewScope;

  const allStringColumns = stringColumns({ t, tv }, known?.rtl ?? false);

  return (
    <StepUpGate>
      {(guard) => (
        <PageShell width="full" data-testid="admin-translations-strings" className="space-y-4">
          {/* Bundle 11 G3e (D132) — the page's heading in the header; the breadcrumb leads back. */}
          <div className="min-w-0 space-y-1">
            <TableActions
              testid="strings-header"
              title={tv("admin.translations.strings.title", {
                language: known?.nameNative ?? lang,
              })}
            />
            {stats.isSuccess && langStats !== undefined ? (
              <p data-testid="strings-coverage" className="text-sm text-muted-foreground">
                {tv("admin.translations.coverage", {
                  approved: langStats.approved,
                  total: langStats.total,
                })}
              </p>
            ) : null}
            {/* U4k — both meters side by side: interface AND content names. */}
            {/* INC-1471 — the meters draw only when both reads hold this language's row. */}
            {stats.isSuccess &&
            entityStats.isSuccess &&
            langStats !== undefined &&
            dataStats !== undefined ? (
              <p data-testid="strings-meters" className="text-sm text-muted-foreground">
                {tv("admin.translations.meters", {
                  uiApproved: langStats.approved,
                  uiTotal: langStats.total,
                  dataApproved: dataStats.approved,
                  dataTotal: dataStats.total,
                })}
              </p>
            ) : null}
            {/* INC-1278 — the two reads this heading draws from, each said when it failed. */}
            {languages.error ? (
              <FailureNotice
                error={languages.error}
                testid="strings-languages-error"
                subject={t("admin.translations.error")}
                size="line"
                onRetry={() => void languages.refetch()}
              />
            ) : null}
            {entityStats.error ? (
              <FailureNotice
                error={entityStats.error}
                testid="strings-data-stats-error"
                subject={t("admin.translations.dataStatsError")}
                size="line"
                onRetry={() => void entityStats.refetch()}
              />
            ) : null}
          </div>

          {/**
           * The SCOPE decides what is read (the interface keys or the content
           * names), so it stays a row of pills above the tools and the table,
           * never a filter inside the panel (TableToolbar's scope rule, B1).
           */}
          <FilterChoices
            testid="strings-scope"
            label={t("admin.translations.scope.label")}
            value={shownScope}
            options={(kitOffered
              ? (["interface", "data", "kit"] as const)
              : (["interface", "data"] as const)
            ).map((value) => ({
              value,
              label: t(
                value === "data"
                  ? "admin.translations.scope.data"
                  : value === "kit"
                    ? "admin.translations.scope.kit"
                    : "admin.translations.scope.interface",
              ),
            }))}
            onChange={(value) =>
              void navigate({
                to: "/admin/translations/$lang",
                params: { lang },
                search: {
                  ...(value === "interface" ? {} : { scope: value }),
                  ...(query === "" || value === "kit" ? {} : { q: query }),
                },
                replace: true,
              })
            }
          />

          {showKit ? (
            <KitScope lang={lang} rtl={known?.rtl ?? false} guard={guard} />
          ) : viewScope === "data" ? (
            <>
              <p className="text-sm text-muted-foreground" data-testid="data-gate-note">
                {t("admin.translations.data.gateNote")}
              </p>
              <DataScope
                lang={lang}
                rtl={known?.rtl ?? false}
                aiApproval={known?.aiApproval}
                query={query}
                search={
                  <Input
                    data-testid="data-search"
                    value={searchDraft}
                    aria-label={t("admin.translations.filter.search")}
                    placeholder={t("admin.translations.filter.search")}
                    onChange={(event) => setSearchDraft(event.target.value)}
                  />
                }
                mayUpdate={mayUpdateEntity}
                mayApprove={mayApproveEntity && !(known?.isBase ?? false)}
                mayApproveAll={mayApproveAllEntity && !(known?.isBase ?? false)}
                mayMachine={mayMachine && !(known?.isBase ?? false)}
                mark={mark}
                onMark={writeMark}
                guard={guard}
              />
            </>
          ) : (
            <>
              {mayApproveAll && !(known?.isBase ?? false) && reviewable !== undefined ? (
                <ApproveAllBar lang={lang} reviewable={reviewable} guard={guard} />
              ) : null}

              {stats.isError && !(mayMachine && !(known?.isBase ?? false)) ? (
                <FailureNotice
                  size="line"
                  testid="strings-stats-error"
                  error={stats.error}
                  onRetry={() => void stats.refetch()}
                />
              ) : null}
              {mayMachine && !(known?.isBase ?? false) ? (
                <AiBulkBar
                  lang={lang}
                  untranslated={counts["untranslated"]}
                  countState={
                    langStats
                      ? "success"
                      : stats.isError
                        ? "error"
                        : stats.isPending
                          ? "pending"
                          : "missing"
                  }
                  filter={query}
                  guard={guard}
                  countRead={{ error: stats.error, onRetry: () => void stats.refetch() }}
                  usage={usage.data}
                  {...(orphanedView
                    ? {}
                    : {
                        again: {
                          filters: {
                            status: flagged ? "all" : status,
                            ...(flagged ? { flagged: true } : {}),
                            search: query,
                            mark,
                          },
                          aiApproval: known?.aiApproval,
                        },
                      })}
                />
              ) : null}

              {/* U4i ⑤⑦ — bulk delivery tools; manage-gated, server is the authority. */}
              {mayExport || mayImport || mayUndoImport ? (
                <TransferBar
                  lang={lang}
                  baseLang={baseLang}
                  guard={guard}
                  mayExport={mayExport}
                  mayImport={mayImport}
                  mayUndo={mayUndoImport}
                />
              ) : null}

              {outOfScope ? (
                <p data-testid="strings-not-assigned" className="text-sm text-muted-foreground">
                  {t("admin.translations.editor.notAssigned")}
                </p>
              ) : null}

              <DataTable
                guide={{ prefix: "admin.translations.strings", next: { section: "translations" } }}
                columns={visibleColumns(allStringColumns, hidden, ["key"])}
                serverPage={{
                  rows: list.data?.rows,
                  busy: list.isFetching || list.isPlaceholderData,
                  first: page === 0,
                  onFirst: () => setPage(0),
                }}
                rowKey={(row) => row.key}
                rowTestId={(row) => `string-row-${slug(row.key)}`}
                caption={t("admin.translations.strings.caption")}
                loading={list.isLoading}
                loadingState={
                  <LoadingState
                    label={t("admin.translations.strings.loading")}
                    className="text-sm text-muted-foreground"
                  />
                }
                error={list.error}
                retry={() => void list.refetch()}
                errorState={
                  <p className="text-sm text-destructive">
                    {t("admin.translations.strings.error")}
                  </p>
                }
                emptyState={
                  <p className="text-sm text-muted-foreground">
                    {t("admin.translations.strings.empty")}
                  </p>
                }
                toolbar={
                  <>
                    {/**
                     * Bundle 11 G3e (D118, D128, D132) — the agreed toolbar:
                     * the search, Filters with the status pills (the orphaned
                     * set is one of them: a view, not a status, U4g), Columns,
                     * and the chosen filter as a chip under it.
                     */}
                    <TableToolbar
                      testid="strings-toolbar"
                      search={
                        <Input
                          data-testid="strings-search"
                          value={searchDraft}
                          aria-label={t("admin.translations.filter.search")}
                          placeholder={t("admin.translations.filter.search")}
                          onChange={(event) => setSearchDraft(event.target.value)}
                        />
                      }
                      filters={
                        <FiltersButton
                          testid={"strings-filters"}
                          resultCount={list.isSuccess ? total : undefined}
                          filters={tableFilters}
                        />
                      }
                      columns={
                        <ColumnsButton
                          testid="strings-columns"
                          columns={allStringColumns.map((column) => ({
                            key: column.key,
                            label: String(column.header),
                            locked: column.key === "key",
                          }))}
                          hidden={hidden}
                          onToggle={toggleColumn}
                        />
                      }
                      chips={<FilterChips testid={"strings-chips"} filters={tableFilters} />}
                    />
                    {orphanedView ? (
                      <p
                        data-testid="strings-orphaned-note"
                        className="basis-full text-xs text-muted-foreground"
                      >
                        {t("admin.translations.orphaned.note")}
                      </p>
                    ) : null}
                  </>
                }
                expandedRow={(row) =>
                  row.key === expanded ? (
                    <StringEditor
                      row={row}
                      lang={lang}
                      rtl={known?.rtl ?? false}
                      mayUpdate={mayUpdate}
                      mayApprove={mayApprove}
                      mayMachine={mayMachine && !(known?.isBase ?? false)}
                      mayManage={mayManage}
                      usedOn={usage.data === undefined ? undefined : ownValue(usage.data, row.key)}
                      guard={guard}
                      saved={savedKey === row.key}
                      onSaved={(next) => setSavedKey(next ? row.key : null)}
                    />
                  ) : null
                }
                /**
                 * Bundle 11 G3e (DEC-170) — the row's Edit opens its editor in
                 * the row's own box (V2c) and closes it again; the editor holds
                 * every other verb (save, AI, approve, history).
                 */
                rowActions={(row) => (
                  <RowActions
                    testid={`string-actions-${slug(row.key)}`}
                    name={row.key}
                    edit={{
                      label:
                        expanded === row.key
                          ? t("admin.translations.collapse")
                          : t("admin.translations.expand"),
                      onSelect: () =>
                        setExpanded((current) => (current === row.key ? null : row.key)),
                    }}
                  />
                )}
                pagination={
                  <DataTablePagination
                    testid="strings-pagination"
                    offset={page * pageSize}
                    pageSize={pageSize}
                    total={list.isSuccess ? total : undefined}
                    onPrevious={() => setPage((current) => Math.max(0, current - 1))}
                    onNext={() =>
                      setPage((current) =>
                        total !== undefined && (current + 1) * pageSize < total
                          ? current + 1
                          : current,
                      )
                    }
                    onPage={setPage}
                    pageSizeOptions={paging.pageSizeOptions}
                    onPageSize={paging.setPageSize}
                  />
                }
              />
            </>
          )}
        </PageShell>
      )}
    </StepUpGate>
  );
}

/** Testid-safe key slug: dots and colons are not selector-friendly. */
function slug(key: string) {
  return key.replace(/[^a-zA-Z0-9]+/g, "-");
}

/**
 * U4g-24 (INC-115) — the placeholder grammar the server validator uses:
 * `{name}` tokens, in order of appearance.
 */
function matchTokens(text: string): string[] {
  return text.match(/\{[^{}]*\}/g) ?? [];
}

/** Positional rewrite: token i of the draft becomes token i of the source. */
function rewriteTokens(text: string, tokens: string[]): string {
  let index = 0;
  return text.replace(/\{[^{}]*\}/g, (whole) => tokens[index++] ?? whole);
}

function stringColumns(words: Translate, rtl: boolean): DataTableColumn<ListedTranslationRow>[] {
  const { t, tv } = words;
  return [
    {
      key: "key",
      header: t("admin.translations.col.key"),
      priority: "primary",
      card: "title",
      size: "name",
      cell: (row) => (
        <span className="block truncate font-mono text-xs text-foreground" title={row.key}>
          {row.key}
        </span>
      ),
    },
    {
      key: "source",
      header: t("admin.translations.col.source"),
      priority: "secondary",
      card: "sub",
      size: "text",
      cell: (row) => (
        <span className="block truncate text-muted-foreground" title={row.sourceValue ?? undefined}>
          {row.sourceValue ?? "—"}
        </span>
      ),
    },
    {
      key: "value",
      header: t("admin.translations.col.value"),
      priority: "primary",
      card: "meta",
      size: "text",
      cell: (row) => (
        <span
          dir={rtl ? "rtl" : undefined}
          className="block truncate text-foreground"
          title={row.value ?? undefined}
        >
          {row.value ?? "—"}
        </span>
      ),
    },
    {
      key: "status",
      header: t("admin.translations.col.status"),
      priority: "primary",
      card: "badge",
      size: "short",
      cell: (row) => (
        <span className="flex flex-wrap gap-1">
          <Badge variant="outline" data-testid={`string-status-${slug(row.key)}`}>
            {t(ownValue(STATUS_LABELS, row.status) ?? "admin.translations.status.untranslated")}
          </Badge>
          {row.flagged ? (
            <Badge variant="destructive" data-testid={`string-flagged-${slug(row.key)}`}>
              {t("admin.translations.status.flagged")}
            </Badge>
          ) : null}
          <TranslationMark
            mark={row.mark}
            status={row.status}
            testid={`string-mark-${slug(row.key)}`}
          />
          <TranslationMarkReasons
            reasons={row.reasons}
            status={row.status}
            testid={`string-held-${slug(row.key)}`}
          />
        </span>
      ),
    },
    {
      key: "provenance",
      header: t("admin.translations.col.provenance"),
      priority: "detail",
      card: "foot",
      size: "short",
      /**
       * U4g-24 (INC-115) — PROVENANCE IS THE TEXT'S ORIGIN, NEVER ITS REVIEW
       * STATE. `machine=true` reads "Machine" even once the row is approved;
       * approval is APPENDED ("Approved by …"), never substituted, so nobody
       * can mistake reviewed machine text for human-written text.
       */
      cell: (row) => (
        <span className="block truncate text-xs text-muted-foreground">
          {row.status === "untranslated"
            ? t("admin.translations.provenance.none")
            : t(
                row.machine
                  ? "admin.translations.provenance.machine"
                  : "admin.translations.provenance.human",
              )}
          {row.approvedAt
            ? ` · ${tv("admin.translations.provenance.approvedBy", { who: row.approvedBy ?? "—" })}`
            : ""}
        </span>
      ),
    },
  ];
}

export function StringEditor({
  row,
  lang,
  rtl,
  mayUpdate,
  mayApprove,
  mayMachine,
  mayManage,
  usedOn,
  guard,
  saved,
  onSaved,
}: {
  row: TranslationRow;
  lang: string;
  rtl: boolean;
  mayUpdate: boolean;
  mayApprove: boolean;
  mayMachine: boolean;
  /** U4i ① — only a manage holder may write the shared translator note. */
  mayManage: boolean;
  /** U4i ② — surfaces from the build-time map; `undefined` = not yet known. */
  usedOn: string[] | undefined;
  guard: GuardFn;
  /** INC-104 — owned by the page, so a refetch cannot erase the marker. */
  saved: boolean;
  onSaved: (next: boolean) => void;
}) {
  const { t, tv, language } = useI18n();
  const save = useSaveTranslation(lang);
  const ai = useAiTranslate(lang);
  const statusAction = useTranslationStatusAction(lang);
  const contextAction = useSetKeyContext();
  /**
   * INC-558's class (turn G3c) — the box follows the stored text until it is
   * edited (the AI's text, a History restore), and Save waits while the text is
   * being written or re-read, so it never sends the old text back.
   */
  const [draft, setDraft] = useFollowingDraft(row.value ?? "");
  const settling = useSettling(TRANSLATION_ROWS_KEY);
  const [contextDraft, setContextDraft] = useState(row.context);
  // U4i-3 (a): the just-saved note, shown until the refetch carries it.
  const [savedContext, setSavedContext] = useState<string | null>(null);
  const note = savedContext ?? row.context;
  if (savedContext !== null && row.context === savedContext) {
    // Equality-guarded stand-down (I3): render-time reconcile, no effect loop.
    setSavedContext(null);
  }

  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const id = slug(row.key);

  // U4g-24 (INC-115) — positional placeholder repair (see the button below).
  const sourceTokens = matchTokens(row.sourceValue ?? "");
  const draftTokens = matchTokens(draft);
  const canRestoreTokens = sourceTokens.length > 0 && draftTokens.length === sourceTokens.length;

  // MutationAction alias: the hardcoded-string scan reads an inline
  // arrow return type as JSX text (known scanner shape, not a violation).
  const run = (action: MutationAction) => {
    onSaved(false);
    setErrorKey(null);
    setErrorDetail(null);
    void guard(action)
      .then(() => onSaved(true))
      .catch((failure: unknown) => {
        setErrorKey(translationRefusalKey(failure));
        setErrorDetail(serverMessage(failure));
      });
  };

  return (
    <div className="min-w-0 space-y-3" data-testid={`string-editor-${id}`}>
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium text-muted-foreground">
          {t("admin.translations.editor.source")}
        </p>
        <p
          data-testid={`string-source-${id}`}
          className="min-w-0 break-words text-sm text-foreground"
        >
          {row.sourceValue ?? "—"}
        </p>
      </div>

      {/**
       * U4i ① — CONTEXT NOTE. One note per KEY (stored on the base row), so a
       * note written here is visible to every language's translator, and the
       * AI route sends it to the provider as translation context.
       *
       * U4i-3 (a) — THE NOTE IS ALWAYS RENDERED (INC-122). The miss: for a
       * `translations:manage` holder the editor rendered the INPUT ONLY, so a
       * saved note produced no text under the source — the write had landed,
       * the read-back had nowhere to show. The saved value is now its own
       * paragraph for every reader, and the manage input sits beneath it.
       * `savedContext` shows the just-written note immediately, then stands
       * down (equality-guarded, I3) once the refetch carries the same value.
       */}
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-medium text-muted-foreground">
          {t("admin.translations.editor.context")}
        </p>
        <p
          data-testid={`string-context-value-${id}`}
          className="min-w-0 break-words text-sm text-foreground"
        >
          {note === "" ? t("admin.translations.editor.contextNone") : note}
        </p>
        {mayManage ? (
          <div className="flex min-w-0 flex-col gap-2 pt-1">
            <Field
              id={`string-context-${id}`}
              label={t("admin.translations.editor.context")}
              labelHidden
              required={false}
              refusal={null}
              layout="inline"
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid={`string-context-${id}`}
                  value={contextDraft}
                  aria-label={t("admin.translations.editor.context")}
                  placeholder={t("admin.translations.editor.contextPlaceholder")}
                  onChange={(event) => setContextDraft(event.target.value)}
                />
              )}
            </Field>
            <Button
              type="button"
              variant="outline"
              className="min-h-11 self-start"
              data-testid={`string-context-save-${id}`}
              disabled={contextAction.isPending || contextDraft === note}
              onClick={() =>
                run(async () => {
                  await contextAction.mutateAsync({ key: row.key, context: contextDraft });
                  setSavedContext(contextDraft);
                })
              }
            >
              {t("admin.translations.editor.contextSave")}
            </Button>
          </div>
        ) : null}
      </div>

      {/**
       * U4i ② — USED ON. Build-time truth from scripts/i18n-usage-map.ts.
       * `undefined` (map not loaded) and an empty list (key not found in any
       * literal call site → dynamic or unused) are DIFFERENT answers (E6).
       */}
      <p data-testid={`string-usedon-${id}`} className="text-xs text-muted-foreground">
        {usedOn === undefined
          ? t("admin.translations.editor.usedOnUnknown")
          : usedOn.length === 0
            ? t("admin.translations.editor.usedOnDynamic")
            : tv("admin.translations.editor.usedOn", { surfaces: usedOn.join(", ") })}
      </p>

      {row.flagged && row.flagNote ? (
        <p data-testid={`string-flagnote-${id}`} className="text-sm text-destructive">
          {`${tv("admin.translations.editor.flagNote", { note: row.flagNote })} ${t(
            "admin.translations.editor.placeholderRule",
          )}`}
        </p>
      ) : null}

      <Field
        id={`string-input-${id}`}
        label={<>{t("admin.translations.editor.label")}</>}
        required={false}
        refusal={null}
        layout="stack"
      >
        {(control) => (
          <Textarea
            {...control}
            data-testid={`string-input-${id}`}
            dir={rtl ? "rtl" : undefined}
            rows={3}
            // D44 — no typing without the door that saves it (admin_save_translation).
            readOnly={!mayUpdate}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        )}
      </Field>

      {/**
       * U4i ③ — LENGTH WARNING. Advisory only: never a flag, never a block —
       * the row still saves. Long Amharic renderings are legitimate; the chip
       * exists so a translator can SEE a layout risk before QA does.
       *
       * U4i-3 (c) — DRESS ONLY. The sentence became the chip's title/tooltip
       * and the label is the short "Long ×4.8"; the amber is the existing
       * `--gold` token (C3), not a hardcoded colour. No behaviour changed.
       */}
      {isOverlong(row.sourceValue, draft) ? (
        <Badge
          variant="outline"
          data-testid={`string-length-warning-${id}`}
          className="w-fit border-gold text-xs font-medium text-gold"
          title={tv("admin.translations.editor.lengthWarning", {
            ratio: lengthRatio(row.sourceValue, draft),
          })}
        >
          {tv("admin.translations.editor.lengthChip", {
            ratio: lengthRatio(row.sourceValue, draft),
          })}
        </Badge>
      ) : null}

      {/**
       * U4g-24 (INC-115) — ONE-CLICK PLACEHOLDER REPAIR. Positional rewrite
       * only, and only when the counts already match: the tool never invents,
       * drops or reorders a placeholder. It fills the EDITOR; nothing is
       * written until Save, which re-runs the server-side validator.
       */}
      {row.flagged && mayUpdate ? (
        <div className="min-w-0 space-y-1">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid={`string-restore-tokens-${id}`}
            disabled={!canRestoreTokens}
            onClick={() => setDraft(rewriteTokens(draft, sourceTokens))}
          >
            {t("admin.translations.editor.restorePlaceholders")}
          </Button>
          {!canRestoreTokens ? (
            <p data-testid={`string-restore-hint-${id}`} className="text-xs text-muted-foreground">
              {tv("admin.translations.editor.restoreHint", {
                got: draftTokens.length,
                want: sourceTokens.length,
              })}
            </p>
          ) : null}
        </div>
      ) : null}

      <p data-testid={`string-provenance-${id}`} className="text-xs text-muted-foreground">
        {row.status === "untranslated"
          ? t("admin.translations.provenance.none")
          : `${t(
              row.machine
                ? "admin.translations.provenance.machine"
                : "admin.translations.provenance.human",
            )} · ${relativeTime(row.updatedAt, language)}`}
        {row.approvedAt
          ? ` · ${tv("admin.translations.provenance.approvedBy", { who: row.approvedBy ?? "—" })}`
          : ""}
      </p>

      <div className="flex min-w-0 flex-wrap gap-2">
        {mayUpdate ? (
          <Button
            className="min-h-11"
            data-testid={`string-save-${id}`}
            disabled={save.isPending || settling}
            onClick={() => run(() => save.mutateAsync({ key: row.key, value: draft }))}
          >
            {t("admin.translations.editor.save")}
          </Button>
        ) : null}
        {mayMachine ? (
          <Button
            variant="outline"
            className="min-h-11"
            data-testid={`string-ai-${id}`}
            disabled={ai.isPending || row.sourceValue === null}
            onClick={() =>
              run(async () => {
                // U4i ①, lane LRT — the note and the screens ride along, through the one maker.
                const result = await ai.mutateAsync([uiItemOf(row, usedOn)]);
                const failure = result.failed[0];
                // F4 — a per-item refusal is an ERROR here, never a quiet no-op.
                if (failure) throw new Error(failure.reason);
              })
            }
          >
            {ai.isPending ? t("admin.translations.ai.pending") : t("admin.translations.ai.row")}
          </Button>
        ) : null}
        {mayApprove ? (
          <>
            <Button
              variant="outline"
              className="min-h-11"
              data-testid={`string-approve-${id}`}
              disabled={statusAction.isPending}
              onClick={() =>
                run(() => statusAction.mutateAsync({ key: row.key, action: "approve" }))
              }
            >
              {t("admin.translations.editor.approve")}
            </Button>
            <Button
              variant="outline"
              className="min-h-11"
              data-testid={`string-clear-${id}`}
              disabled={statusAction.isPending}
              onClick={() => run(() => statusAction.mutateAsync({ key: row.key, action: "clear" }))}
            >
              {t("admin.translations.editor.clear")}
            </Button>
          </>
        ) : null}
        {/* U4e — the page itself is translations:view-gated, so History rides along. */}
        <HistoryDrawer
          translationKey={row.key}
          lang={lang}
          rtl={rtl}
          testId={id}
          mayUpdate={mayUpdate}
          mayApprove={mayApprove}
          guard={guard}
          restored={saved}
          onRestored={onSaved}
        />
      </div>

      {saved ? (
        <p
          role="status"
          data-testid={`string-saved-${id}`}
          className="text-sm text-muted-foreground"
        >
          {t("admin.translations.editor.saved")}
        </p>
      ) : null}
      {errorKey ? (
        <p role="alert" data-testid={`string-error-${id}`} className="text-sm text-destructive">
          {t(errorKey)}
          {errorDetail ? <span className="block text-xs opacity-80">{errorDetail}</span> : null}
        </p>
      ) : null}
    </div>
  );
}

export default AdminTranslationsStringsPage;
