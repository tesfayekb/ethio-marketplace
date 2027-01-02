import { LoadingState } from "@/components/ui/loading-state";
import { Field } from "@/components/forms/field";
import { FieldSelect } from "@/components/forms/field-select";
import { useFormGate } from "@/components/forms/use-form-gate";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { compareCodes } from "@/lib/reader-locale";
import { useNavigate } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Globe, Languages } from "lucide-react";
import { useCallback, useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FormSection } from "@/components/shell/form-section";
import { RowActions } from "@/components/shell/row-actions";
import { StatCard, StatGrid } from "@/components/shell/stat-card";
import { TableActions } from "@/components/shell/table-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useCountryChoices } from "@/features/admin/use-country-choices";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { shippedCatalogues, useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";
import type { DoorFamily } from "@/lib/door-family";

import { DeleteLanguageDialog } from "./delete-language-dialog";
import { LanguageCountriesDialog } from "./language-countries-dialog";
import { LanguageAiCell } from "./language-ai-cell";
import { LanguageAiConfirm } from "./language-ai-confirm";
import { setLanguageAiApproval, TEST_ROUTE } from "./language-ai-service";
import { LanguagePicker } from "./language-picker";
import { PseudoBar } from "./pseudo-bar";
import {
  baseTotalOf,
  coverageAgainstBase,
  statsOf,
  serverMessage,
  TRANSLATION_REFUSALS,
  translationRefusalKey,
  type EntityTranslationStats,
  type LanguageRow,
  type ProviderLanguage,
  type SyncResult,
  type TranslationStats,
} from "./translations-service";
import { useLanguageTest } from "./use-language-test";
import {
  useEntityTranslationStats,
  useLanguages,
  useSetLanguageFlags,
  useSetLanguageOrder,
  useSyncUiKeys,
  useTranslationStats,
  useUpsertLanguage,
} from "./use-translations";
import { useRetryFailed } from "@/components/shell/use-retry-failed";
import { useMayCall } from "@/features/permissions/use-may-call";

/**
 * The flags door's own codes and the gate codes, in the translations console's words; its empty
 * catalogue reads the sync-first line, this screen's own key.
 */
const FLAG_REFUSALS = {
  ...TRANSLATION_REFUSALS,
  words: {
    badLanguage: TRANSLATION_REFUSALS.words.badLanguage,
    notFullyApproved: TRANSLATION_REFUSALS.words.notFullyApproved,
    pseudoLanguage: TRANSLATION_REFUSALS.words.pseudoLanguage,
    catalogEmpty: "admin.translations.syncFirstTooltip",
    permissionDenied: TRANSLATION_REFUSALS.words.permissionDenied,
    notSignedIn: TRANSLATION_REFUSALS.words.notSignedIn,
    stepUpRequired: TRANSLATION_REFUSALS.words.stepUpRequired,
    rateLimited: TRANSLATION_REFUSALS.words.rateLimited,
  },
} as const satisfies DoorFamily<{ doors: "admin_set_language_flags" }>;

/** Provider codes can carry a region subtag (`zh-CN`); the roster stores them lowercased. */
const LANGUAGE_CODE_RE = /^[a-z]{2,8}(-[a-z0-9]{2,8})?$/;

/** U4j — RTL is derived, never guessed by the operator; it stays editable. */
const RTL_LANGUAGES = new Set(["ar", "he", "fa", "ur", "ps", "sd", "ug", "yi"]);

function nativeNameOf(code: string, fallback: string): string {
  try {
    const display = new Intl.DisplayNames([code], { type: "language" });
    return display.of(code) ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * U4g-10 (INC-103) — ONE SORTED SOURCE. The roster's order law is (sort, code),
 * identical to the public switcher's. Render AND the move controls' disabled
 * predicates read this same array, so a button can never describe a different
 * order from the one on screen.
 */
function sortLanguages(data: LanguageRow[] | undefined): LanguageRow[] {
  return [...(data ?? [])].sort((a, b) => a.sort - b.sort || compareCodes(a.code, b.code));
}

/**
 * U4b PART A — THE LANGUAGES PAGE (/admin/translations).
 *
 * Each control is switched by the door it calls (`useMayCall`). Law F3 —
 * hiding a switch is convenience; the definer RPCs
 * re-check the permission, the step-up and the coverage gate themselves, and
 * their refusal text is what the operator ultimately sees (law F4).
 */
export function AdminTranslationsLanguagesPage() {
  const { t } = useI18n();
  const { mayCall } = useMayCall();
  const mayManage = mayCall({ door: "admin_set_language_flags" });
  // INC-1310 — each control is switched by the door it calls (DEC-507).
  const mayDelete = mayCall({ door: "admin_delete_language" });
  const mayOrder = mayCall({ door: "admin_set_language_order" });
  const maySync = mayCall({ door: "admin_sync_ui_keys" });
  const mayAdd = mayCall({ door: "admin_upsert_language" });
  // PL2 — the pseudo run creates or changes the pseudo language and sets its flags before it writes
  // its rows, so it is drawn only for a viewer who may call every door it calls.
  const mayPseudo =
    mayCall({ door: "admin_machine_translation" }) &&
    mayAdd &&
    mayCall({ door: "admin_upsert_language", act: "update" }) &&
    mayManage;

  const languages = useLanguages();
  // LTR-3 — an ended test or a switch's answer reads the list again, so the row shows the database's word.
  const refetchLanguages = languages.refetch;
  const readListAgain = useCallback(() => void refetchLanguages(), [refetchLanguages]);
  const stats = useTranslationStats();
  // U4j — the SECOND meter: content-name coverage, side by side with the UI one.
  const dataStats = useEntityTranslationStats();

  const dataByLang = new Map<string, EntityTranslationStats>(
    (dataStats.data ?? []).map((row) => [row.langCode, row]),
  );
  // INC-1591 — undefined until the stats read answers: no coverage is drawn from an unread read.
  const statsByLang =
    stats.data === undefined
      ? undefined
      : new Map<string, TranslationStats>(stats.data.map((row) => [row.langCode, row]));
  const rows = sortLanguages(languages.data);
  const baseTotal = baseTotalOf(languages.data, statsByLang);
  const enabledCount = rows.filter((row) => row.enabledAdmin || row.enabledPublic).length;
  const totals = (stats.data ?? []).reduce(
    (acc, row) => ({ approved: acc.approved + row.approved, total: acc.total + row.total }),
    { approved: 0, total: 0 },
  );
  const approvedPct = totals.total === 0 ? 0 : Math.round((totals.approved / totals.total) * 100);

  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-translations" className="min-w-0 space-y-4">
          {/* Bundle 11 G3a (D132) — the page's heading in the header, its line under it. */}
          <div className="min-w-0 space-y-1">
            <TableActions testid="lang-header" title={t("admin.translations.title")} />
            <p className="text-sm text-muted-foreground">{t("admin.translations.subtitle")}</p>
          </div>

          <StatGrid testid="translations-stats">
            <StatCard
              testid="translations-stat-keys"
              loading={stats.isLoading || languages.isLoading}
              failed={stats.isError || languages.isError}
              error={stats.error ?? languages.error}
              onRetry={() => {
                if (stats.isError) void stats.refetch();
                if (languages.isError) void languages.refetch();
              }}
              label={t("admin.translations.stat.totalKeys")}
              value={baseTotal}
            />
            <StatCard
              testid="translations-stat-languages"
              loading={languages.isLoading}
              failed={languages.isError}
              error={languages.error}
              onRetry={() => void languages.refetch()}
              label={t("admin.translations.stat.languages")}
              value={enabledCount}
            />
            <StatCard
              testid="translations-stat-approved"
              loading={stats.isLoading}
              failed={stats.isError}
              error={stats.error}
              onRetry={() => void stats.refetch()}
              label={t("admin.translations.stat.approved")}
              value={`${approvedPct}%`}
            />
          </StatGrid>
          {dataStats.error ? (
            <FailureNotice
              error={dataStats.error}
              testid="translations-data-stats-error"
              subject={t("admin.translations.dataStatsError")}
              size="line"
              onRetry={() => void dataStats.refetch()}
            />
          ) : null}

          <LanguagesTable
            rows={rows}
            statsByLang={statsByLang}
            statsPending={stats.isLoading}
            dataByLang={dataByLang}
            loading={languages.isLoading}
            error={languages.error}
            mayManage={mayManage}
            mayDelete={mayDelete}
            mayOrder={mayOrder}
            guard={guard}
            readListAgain={readListAgain}
          />

          <p className="text-sm text-muted-foreground" data-testid="translations-meter-note">
            {t("admin.translations.meterNote")}
          </p>

          {maySync ? <SyncKeysCard guard={guard} /> : null}
          {mayAdd ? <AddLanguageCard guard={guard} /> : null}
          {/**
           * U4i-3 (e) — PSEUDO-LOCALIZATION lives on the roster, next to
           * the other language-level tools. It used to render only inside
           * the BASE language's strings page, behind the manage gate, below
           * the export bar — a place an operator had no reason to open, so
           * the walk reported "not found".
           */}
          {mayPseudo ? <PseudoBar guard={guard} roster={languages.data} /> : null}
        </div>
      )}
    </StepUpGate>
  );
}

function LanguagesTable({
  rows,
  statsByLang,
  statsPending,
  dataByLang,
  loading,
  error,
  mayManage,
  mayDelete,
  mayOrder,
  guard,
  readListAgain,
}: {
  rows: LanguageRow[];
  statsByLang: Map<string, TranslationStats> | undefined;
  /** INC-1610 — the coverage read has not answered yet. */
  statsPending: boolean;
  dataByLang: Map<string, EntityTranslationStats>;
  loading: boolean;
  error: unknown;
  /** The flags' door (`admin_set_language_flags`); Delete and the order have their own. */
  mayManage: boolean;
  mayDelete: boolean;
  mayOrder: boolean;
  guard: GuardFn;
  readListAgain: () => void;
}) {
  const { t, tv } = useI18n();
  const retryFailed = useRetryFailed();
  const navigate = useNavigate();
  const flags = useSetLanguageFlags();
  const order = useSetLanguageOrder();
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  /**
   * Bundle 11 G3d — the row's red Delete opens ONE typed-confirm dialog for the
   * row it names; its result line lives here, because the deleted row (and
   * anything it drew) leaves the roster when the list re-reads.
   */
  const [deleting, setDeleting] = useState<LanguageRow | null>(null);
  const [placing, setPlacing] = useState<LanguageRow | null>(null);
  const [deleteSummary, setDeleteSummary] = useState<string | null>(null);
  /**
   * Bundle 11 G3a (D128; the operator's walk, 2026-10-11) — Columns and the
   * footer, as every table. The roster is ordered by hand (the moves below), so
   * its page holds 100 languages by default: the whole order on one page.
   */
  const [hidden, toggleColumn] = useHiddenColumns("admin-languages");
  const paging = useKeptPage("ethio.admin.languages.pageSize", 100);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  /**
   * Lane LTR-3 — the AI approval switch and the language's test, each switched by what it calls;
   * a refusal is drawn at its own row, the page's error place keeps what it had.
   */
  const { mayCall } = useMayCall();
  const mayApprove = mayCall({ door: "admin_set_language_ai_approval" });
  const mayTest = mayCall({ route: TEST_ROUTE, method: "POST" });
  const mayPlace = mayCall({ door: "admin_upsert_language" });
  const languageTest = useLanguageTest({ guard, onEnded: readListAgain });
  const [confirmTest, setConfirmTest] = useState<LanguageRow | null>(null);
  const [aiSwitch, setAiSwitch] = useState<{ lang: string; failure: unknown } | null>(null);
  const [aiPending, setAiPending] = useState<string | null>(null);
  const switchAi = (row: LanguageRow, on: boolean) => {
    setAiSwitch(null);
    setAiPending(row.code);
    void guard(() => setLanguageAiApproval(row.code, on))
      .catch((failure: unknown) => setAiSwitch({ lang: row.code, failure }))
      .finally(() => {
        setAiPending(null);
        readListAgain();
      });
  };
  const testBusy = languageTest.current?.calling === true;

  /**
   * U4g-10 (INC-103) — the ONE sorted source this component renders from and
   * reasons about; the disabled predicates and `move` both index into it.
   */
  const ordered = sortLanguages(rows);

  // Source-catalog size drives the publication gate's empty-set branch.
  const baseKeyCount = baseTotalOf(rows, statsByLang);

  const apply = (row: LanguageRow, next: { admin?: boolean; public?: boolean }) => {
    setErrorKey(null);
    setErrorDetail(null);
    void guard(() =>
      flags.mutateAsync({
        code: row.code,
        enabledAdmin: next.admin ?? row.enabledAdmin,
        enabledPublic: next.public ?? row.enabledPublic,
      }),
    ).catch((failure: unknown) => {
      setErrorKey(translationRefusalKey(failure, FLAG_REFUSALS));
      setErrorDetail(serverMessage(failure));
    });
  };

  /**
   * U4g — ROSTER ORDER. The roster arrives sorted by `languages.sort`, and the
   * public switcher reads the same column, so this order IS the visitor's
   * order. The base language is pinned first; a swap into its slot is refused
   * client-side and by the RPC.
   */
  const move = (row: LanguageRow, direction: -1 | 1) => {
    setErrorKey(null);
    setErrorDetail(null);
    const codes = ordered.map((entry) => entry.code);
    const index = codes.indexOf(row.code);
    const target = index + direction;
    const neighbour = ordered[target];
    if (index < 0 || neighbour === undefined || neighbour.isBase) return;
    const next = [...codes];
    next[index] = neighbour.code;
    next[target] = row.code;
    void guard(() => order.mutateAsync(next)).catch((failure: unknown) => {
      setErrorKey(translationRefusalKey(failure));
      setErrorDetail(serverMessage(failure));
    });
  };

  /**
   * Bundle 11 G3d (DEC-170) — the order moves live in the row's three-dots menu,
   * read from the one sorted source (INC-103): Move up is off for the row under
   * the pinned base language, Move down for the last row, and both while an
   * order write is in flight (it spans the re-read).
   */
  const moveItems = (row: LanguageRow) => {
    const index = ordered.findIndex((entry) => entry.code === row.code);
    const above = index > 0 ? ordered[index - 1] : undefined;
    return [
      {
        key: "up",
        label: tv("admin.translations.order.up", { language: row.nameNative }),
        icon: <ArrowUp />,
        disabled: order.isPending || above === undefined || above.isBase,
        onSelect: () => move(row, -1),
      },
      {
        key: "down",
        label: tv("admin.translations.order.down", { language: row.nameNative }),
        icon: <ArrowDown />,
        disabled: order.isPending || index < 0 || index >= ordered.length - 1,
        onSelect: () => move(row, 1),
      },
    ];
  };

  /**
   * Bundle 11 G3d — a coverage meter as ONE fact of the phone card: its word,
   * a short bar and the count on one line (the table keeps the full-width bar).
   */
  const cardMeter = (
    testid: string,
    label: string,
    approved: number,
    total: number,
    tone: string,
  ) => {
    const pct = total === 0 ? 0 : Math.round((approved / total) * 100);
    return (
      <span data-testid={testid} className="inline-flex min-w-0 items-center gap-1.5">
        <span className="text-xs font-normal text-muted-foreground">{label}</span>
        <span aria-hidden="true" className="block h-1.5 w-14 overflow-hidden rounded-full bg-muted">
          <span className={`block h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
        </span>
        <span className="text-xs tabular-nums">{`${approved} / ${total}`}</span>
      </span>
    );
  };

  /** The headers carry tooltips (ReactNode), so Columns names each column by its plain word. */
  const columnLabels: Record<string, string> = {
    language: t("admin.translations.col.language"),
    nameEn: t("admin.translations.col.nameEn"),
    coverage: t("admin.translations.col.coverage"),
    coverageData: t("admin.translations.col.coverageData"),
    admin: t("admin.translations.col.admin"),
    public: t("admin.translations.col.public"),
    ai: t("admin.translations.col.ai"),
  };

  const allColumns: DataTableColumn<LanguageRow>[] = [
    {
      key: "language",
      header: t("admin.translations.col.language"),
      priority: "primary",
      card: "title",
      size: "name",
      cell: (row) => (
        <span className="flex min-w-0 flex-nowrap items-center gap-1.5">
          <span className="min-w-0 truncate font-medium text-foreground" title={row.nameNative}>
            {row.nameNative}
          </span>
          <span className="shrink-0 font-mono text-xs text-muted-foreground">{row.code}</span>
          {row.isBase ? (
            <Badge variant="outline" className="shrink-0" data-testid={`lang-base-${row.code}`}>
              {t("admin.translations.badge.base")}
            </Badge>
          ) : null}
          {row.rtl ? (
            <Badge variant="outline" className="shrink-0" data-testid={`lang-rtl-${row.code}`}>
              {t("admin.translations.badge.rtl")}
            </Badge>
          ) : null}
        </span>
      ),
    },
    {
      key: "nameEn",
      header: t("admin.translations.col.nameEn"),
      priority: "detail",
      card: "sub",
      size: "name",
      cell: (row) => (
        <span className="block min-w-0 break-words text-muted-foreground" title={row.nameEn}>
          {row.nameEn}
        </span>
      ),
    },
    {
      key: "coverage",
      header: (
        <span title={t("admin.translations.col.interfaceTooltip")}>
          {t("admin.translations.col.coverage")}
        </span>
      ),
      priority: "primary",
      card: "meta",
      cardCell: (row) => {
        const coverage = coverageAgainstBase(
          statsOf(statsByLang, row.code),
          baseKeyCount,
          row.isBase,
        );
        if (coverage === undefined) return null;
        return cardMeter(
          `lang-coverage-${row.code}`,
          t("admin.translations.col.coverage"),
          coverage.approved,
          coverage.total,
          "bg-primary",
        );
      },
      size: "text",
      cell: (row) => {
        const coverage = coverageAgainstBase(
          statsOf(statsByLang, row.code),
          baseKeyCount,
          row.isBase,
        );
        if (coverage === undefined)
          return (
            <span className="block min-w-0" data-testid={`lang-coverage-${row.code}`}>
              <span className="mb-1 block text-xs font-medium text-foreground md:hidden">
                {t("admin.translations.col.coverage")}
              </span>
            </span>
          );
        const { total, approved } = coverage;
        const pct = total === 0 ? 0 : Math.round((approved / total) * 100);
        return (
          <span className="block min-w-0" data-testid={`lang-coverage-${row.code}`}>
            <span className="mb-1 block text-xs font-medium text-foreground md:hidden">
              {t("admin.translations.col.coverage")}
            </span>
            <span
              aria-hidden="true"
              className="block h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
            </span>
            <span className="mt-1 block text-xs tabular-nums text-muted-foreground">
              {tv("admin.translations.coverage", { approved, total })}
            </span>
          </span>
        );
      },
    },
    {
      key: "coverageData",
      header: (
        <span title={t("admin.translations.col.contentTooltip")}>
          {t("admin.translations.col.coverageData")}
        </span>
      ),
      priority: "secondary",
      card: "meta",
      cardCell: (row) => {
        const entry = dataByLang.get(row.code);
        // INC-1591 — no row is not read (LC5): no meter.
        if (entry === undefined) return null;
        return cardMeter(
          `lang-data-coverage-${row.code}`,
          t("admin.translations.col.coverageData"),
          entry.approved,
          entry.total,
          "bg-secondary-foreground",
        );
      },
      size: "text",
      cell: (row) => {
        const entry = dataByLang.get(row.code);
        if (entry === undefined)
          return (
            <span className="block min-w-0" data-testid={`lang-data-coverage-${row.code}`}>
              <span className="mb-1 block text-xs font-medium text-foreground md:hidden">
                {t("admin.translations.col.coverageData")}
              </span>
            </span>
          );
        const { total, approved } = entry;
        const pct = total === 0 ? 0 : Math.round((approved / total) * 100);
        return (
          <span className="block min-w-0" data-testid={`lang-data-coverage-${row.code}`}>
            <span className="mb-1 block text-xs font-medium text-foreground md:hidden">
              {t("admin.translations.col.coverageData")}
            </span>
            <span
              aria-hidden="true"
              className="block h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <span
                className="block h-full rounded-full bg-secondary-foreground"
                style={{ width: `${pct}%` }}
              />
            </span>
            <span className="mt-1 block text-xs tabular-nums text-muted-foreground">
              {tv("admin.translations.coverage", { approved, total })}
            </span>
          </span>
        );
      },
    },
    {
      key: "admin",
      header: (
        <span title={t("admin.translations.col.staffTooltip")}>
          {t("admin.translations.col.admin")}
        </span>
      ),
      priority: "secondary",
      card: "meta",
      size: "control",
      cell: (row) => (
        <span className="inline-flex min-w-0 items-center gap-2 xl:block">
          <span className="text-xs font-normal text-muted-foreground xl:hidden">
            {t("admin.translations.col.admin")}
          </span>
          <Field
            id={`lang-admin-${row.code}`}
            label={t("admin.translations.switch.admin")}
            labelHidden
            required={false}
            refusal={null}
            layout="inline"
          >
            {(control) => (
              <Switch
                {...control}
                data-testid={`lang-admin-${row.code}`}
                aria-label={t("admin.translations.switch.admin")}
                checked={row.enabledAdmin}
                disabled={!mayManage || row.isBase || flags.isPending}
                onCheckedChange={(checked) => apply(row, { admin: checked })}
              />
            )}
          </Field>
        </span>
      ),
    },
    {
      key: "public",
      header: (
        <span title={t("admin.translations.col.publicTooltip")}>
          {t("admin.translations.col.public")}
        </span>
      ),
      priority: "secondary",
      card: "meta",
      // Bundle 11 G3d — room for the gate's line under the switch (it broke inside words at w-16).
      size: "name",
      cell: (row) => {
        // INC-1591 — an unread count blocks nothing and says nothing; the door decides.
        const coverage = coverageAgainstBase(
          statsOf(statsByLang, row.code),
          baseKeyCount,
          row.isBase,
        );
        // EMPTY-SET LAW (INC-095h): an empty catalog is not vacuously complete.
        // The server refuses it explicitly; the switch says so before the click.
        const catalogEmpty = baseKeyCount === 0;
        // INC-1610 — while the count is read the switch is not offered: it says it is loading.
        const countPending = !row.enabledPublic && !row.isBase && statsPending;
        const blocked =
          !row.enabledPublic &&
          (countPending || catalogEmpty || (coverage !== undefined && coverage.remaining > 0));
        const hint = catalogEmpty
          ? t("admin.translations.syncFirstTooltip")
          : coverage === undefined
            ? undefined
            : tv("admin.translations.publicGate", {
                remaining: coverage.remaining,
                total: coverage.total,
              });
        return (
          <span
            className="inline-flex min-w-0 flex-wrap items-center gap-x-2 xl:block"
            title={blocked && !countPending ? hint : undefined}
          >
            <span className="text-xs font-normal text-muted-foreground xl:hidden">
              {t("admin.translations.col.public")}
            </span>
            <Field
              id={`lang-public-${row.code}`}
              label={t("admin.translations.switch.public")}
              labelHidden
              required={false}
              refusal={null}
              layout="inline"
            >
              {(control) => (
                <Switch
                  {...control}
                  data-testid={`lang-public-${row.code}`}
                  aria-label={t("admin.translations.switch.public")}
                  checked={row.enabledPublic}
                  disabled={!mayManage || row.isBase || blocked || flags.isPending}
                  onCheckedChange={(checked) => apply(row, { public: checked })}
                />
              )}
            </Field>
            {countPending ? (
              <LoadingState
                testid={`lang-public-gate-${row.code}`}
                label={t("common.loading")}
                className="mt-1 basis-full text-xs"
              />
            ) : blocked ? (
              <span
                data-testid={`lang-public-gate-${row.code}`}
                className="mt-1 block basis-full text-xs font-normal text-muted-foreground"
              >
                {hint}
              </span>
            ) : null}
          </span>
        );
      },
    },
    {
      key: "ai",
      header: t("admin.translations.col.ai"),
      priority: "secondary",
      card: "meta",
      size: "text",
      cell: (row) => (
        <LanguageAiCell
          row={row}
          test={languageTest.current?.lang === row.code ? languageTest.current : null}
          busy={testBusy}
          mayApprove={mayApprove}
          mayTest={mayTest}
          switchPending={aiPending === row.code}
          switchFailure={aiSwitch?.lang === row.code ? aiSwitch.failure : null}
          onSwitch={(on) => switchAi(row, on)}
          onStart={() => setConfirmTest(row)}
          onResume={(run) => languageTest.resume(row.code, run)}
        />
      ),
    },
  ];

  const columns = visibleColumns(allColumns, hidden, ["language"]);

  return (
    <>
      <DataTable
        guide={{ prefix: "admin.translations.languages", next: { section: "legal" } }}
        columns={columns}
        rows={ordered}
        rowKey={(row) => row.code}
        rowTestId={(row) => `lang-row-${row.code}`}
        caption={t("admin.translations.caption")}
        toolbar={
          <TableToolbar
            testid="lang-toolbar"
            columns={
              <ColumnsButton
                testid="lang-columns"
                columns={allColumns.map((column) => ({
                  key: column.key,
                  label: columnLabels[column.key] ?? column.key,
                  locked: column.key === "language",
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        page={paging.page}
        pageSize={paging.pageSize}
        pagination={
          <DataTablePagination
            testid="lang-pagination"
            offset={paging.page * paging.pageSize}
            pageSize={paging.pageSize}
            total={ordered.length}
            onPrevious={() => paging.setPage((current) => Math.max(0, current - 1))}
            onNext={() => paging.setPage((current) => current + 1)}
            onPage={paging.setPage}
            pageSizeOptions={paging.pageSizeOptions}
            onPageSize={paging.setPageSize}
          />
        }
        loading={loading}
        loadingState={
          <LoadingState
            label={t("admin.translations.loading")}
            className="text-sm text-muted-foreground"
          />
        }
        error={error}
        retry={retryFailed}
        errorState={<p className="text-sm text-destructive">{t("admin.translations.error")}</p>}
        emptyState={
          <p className="text-sm text-muted-foreground">{t("admin.translations.empty")}</p>
        }
        className="md:[&_table]:min-w-[56rem]"
        /**
         * Bundle 11 G3d — seven columns and the actions need about 56rem: below
         * xl the roster is cards (two to a row from md), never a table that
         * scrolls sideways inside its frame.
         */
        cardUntil="xl"
        cardLead={() => <Languages />}
        actionsWidth="w-44"
        rowActions={(row) =>
          row.isBase ? (
            <span
              data-testid={`lang-source-${row.code}`}
              className="block max-w-52 text-xs text-muted-foreground"
            >
              {t("admin.translations.badge.source")}
            </span>
          ) : (
            /**
             * Bundle 11 G3d (DEC-170) — the row's actions on the agreed blocks:
             * Open strings (the row's edit: the language's strings page), the
             * red Delete (off for a published language — the door refuses it,
             * turn Public off first), and the three-dots with the order moves.
             * On a phone the three-dots sit in the card's corner, Open and
             * Delete in its footer.
             */
            <RowActions
              testid={`lang-actions-${row.code}`}
              name={row.nameNative}
              edit={{
                label: t("admin.translations.open"),
                onSelect: () =>
                  void navigate({ to: "/admin/translations/$lang", params: { lang: row.code } }),
              }}
              remove={
                mayDelete
                  ? {
                      label: t("admin.translations.delete.action"),
                      disabled: row.enabledPublic,
                      onSelect: () => {
                        setDeleteSummary(null);
                        setDeleting(row);
                      },
                    }
                  : undefined
              }
              more={[
                ...(mayPlace
                  ? [
                      {
                        key: "countries",
                        label: t("admin.translations.add.countries"),
                        icon: <Globe />,
                        onSelect: () => setPlacing(row),
                      },
                    ]
                  : []),
                ...(mayOrder ? moveItems(row) : []),
              ]}
            />
          )
        }
      />
      <LanguageAiConfirm
        row={confirmTest}
        onClose={() => setConfirmTest(null)}
        onConfirm={(row) => {
          setConfirmTest(null);
          languageTest.start(row.code);
        }}
      />
      {/* U4i-4 (b) — destructive, typed-confirmed and step-upped (INC-123). */}
      {deleting !== null ? (
        <DeleteLanguageDialog
          key={deleting.code}
          row={deleting}
          guard={guard}
          onClose={() => setDeleting(null)}
          onDeleted={setDeleteSummary}
        />
      ) : null}
      {placing !== null ? (
        <LanguageCountriesDialog
          key={placing.code}
          row={placing}
          guard={guard}
          onClose={() => setPlacing(null)}
        />
      ) : null}
      {deleteSummary ? (
        <p role="status" data-testid="lang-delete-summary" className="text-xs text-foreground">
          {deleteSummary}
        </p>
      ) : null}
      {mayOrder ? (
        <p data-testid="lang-order-note" className="text-xs text-muted-foreground">
          {t("admin.translations.order.note")}
        </p>
      ) : null}
      {errorKey ? (
        <p role="alert" data-testid="lang-flags-error" className="text-sm text-destructive">
          {t(errorKey)}
          {errorDetail ? <span className="block text-xs opacity-80">{errorDetail}</span> : null}
        </p>
      ) : null}
    </>
  );
}

/**
 * "Sync keys" imports the COMPILED catalogs (the developer seed) into the DB,
 * which is the runtime truth once a bundle exists (D3).
 */
function SyncKeysCard({ guard }: { guard: GuardFn }) {
  const { t, tv } = useI18n();
  const sync = useSyncUiKeys();
  const [done, setDone] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);

  return (
    <FormSection
      testid="translations-sync"
      title={t("admin.translations.sync.title")}
      description={t("admin.translations.sync.description")}
      actions={
        <>
          <Button
            className="min-h-11 w-full sm:w-auto"
            data-testid="translations-sync-run"
            disabled={sync.isPending}
            onClick={() => {
              setDone(null);
              setErrorKey(null);
              // L5 (DEC-041): `guard` resolves with the ACTION's own result,
              // after step-up too — the result box that used to carry the
              // counts out of the closure is gone (INC-166: it was still empty
              // when the old guard resolved on the modal opening).
              // P-1c turn (d): the shipped catalogues arrive on this click
              // (src/i18n/compiled-catalog.ts, loadOnce), never in the page's
              // first download; a failed download is said by the shell's one
              // notice (INC-911) and by this section's own error line.
              void guard(() =>
                shippedCatalogues()
                  .catch((reason: unknown) => {
                    reportOnDemandFailure("the shipped strings", reason);
                    throw reason;
                  })
                  .then(({ en, am }) => sync.mutateAsync({ en, am })),
              )
                .then((result: SyncResult) => {
                  setDone(
                    tv("admin.translations.sync.done", {
                      inserted: result.inserted,
                      languages: result.languages,
                      seeded: result.seeded,
                    }),
                  );
                })
                .catch((failure: unknown) => setErrorKey(translationRefusalKey(failure)));
            }}
          >
            {t("admin.translations.sync.action")}
          </Button>
          {done ? (
            <p
              role="status"
              data-testid="translations-sync-done"
              className="text-sm text-foreground"
            >
              {done}
            </p>
          ) : null}
          {errorKey ? (
            <p
              role="alert"
              data-testid="translations-sync-error"
              className="text-sm text-destructive"
            >
              {t(errorKey)}
            </p>
          ) : null}
        </>
      }
    >
      <p className="text-xs text-muted-foreground">{t("admin.translations.sync.note")}</p>
    </FormSection>
  );
}

/**
 * U4j — GUIDED LANGUAGE CREATION.
 *
 * The code and English name come from the PROVIDER's supported list (so a
 * created language is one the AI can actually fill), the native name is
 * derived with `Intl.DisplayNames` and stays editable, RTL is derived from the
 * script and stays editable, and the countries multi-select rides the same
 * `countries` reference table the rest of the console reads. "Not listed"
 * reveals the original free-text form — the guide is help, never a wall.
 */
function AddLanguageCard({ guard }: { guard: GuardFn }) {
  const { t, tv } = useI18n();
  // PL2 — the guided list is the translate route's read (another console's permission): a viewer
  // who may not call it starts on the free-text form, never on a refused list.
  const { mayCall } = useMayCall();
  const mayPick = mayCall({ route: "/api/translate", method: "GET" });
  const upsert = useUpsertLanguage();
  const countries = useCountryChoices();
  const [manual, setManual] = useState(false);
  const [picked, setPicked] = useState<ProviderLanguage | null>(null);
  const [code, setCode] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameNative, setNameNative] = useState("");
  const [rtl, setRtl] = useState(false);
  const [countryCodes, setCountryCodes] = useState<string[]>([]);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [saved, setSaved] = useState(false);

  const reset = () => {
    setPicked(null);
    setCode("");
    setNameEn("");
    setNameNative("");
    setRtl(false);
    setCountryCodes([]);
  };

  const select = (language: ProviderLanguage) => {
    const slug = language.code.trim().toLowerCase();
    setPicked(language);
    setCode(slug);
    setNameEn(language.name);
    setNameNative(nativeNameOf(slug, language.name));
    setRtl(RTL_LANGUAGES.has(slug.split("-")[0] ?? slug));
    setSaved(false);
    setErrorKey(null);
  };

  const showForm = manual || picked !== null || !mayPick;
  const gate = useFormGate(showForm ? 1 : 0);

  return (
    <FormSection
      testid="translations-add"
      title={t("admin.translations.add.title")}
      description={t("admin.translations.add.description")}
      columns={2}
      actions={
        showForm ? (
          <>
            <Button
              className="min-h-11 w-full sm:w-auto"
              data-testid="translations-add-submit"
              disabled={upsert.isPending}
              onClick={() => {
                setSaved(false);
                setErrorKey(null);
                if (!gate.try()) return;
                const slug = code.trim().toLowerCase();
                if (!LANGUAGE_CODE_RE.test(slug)) {
                  setErrorKey("admin.translations.error.codeInvalid");
                  return;
                }
                setErrorKey(null);
                void guard(() =>
                  upsert.mutateAsync({
                    code: slug,
                    nameEn: nameEn.trim(),
                    nameNative: nameNative.trim(),
                    rtl,
                    countryCodes,
                  }),
                )
                  .then(() => {
                    setSaved(true);
                    setManual(false);
                    reset();
                  })
                  .catch((failure: unknown) => setErrorKey(translationRefusalKey(failure)));
              }}
            >
              {t("admin.translations.add.submit")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 w-full sm:w-auto"
              data-testid="translations-add-back"
              onClick={() => {
                setManual(false);
                reset();
              }}
            >
              {t("admin.translations.add.fromList")}
            </Button>
            {saved ? (
              <p
                role="status"
                data-testid="translations-add-saved"
                className="text-sm text-muted-foreground"
              >
                {t("admin.translations.add.added")}
              </p>
            ) : null}
            {errorKey ? (
              <p
                role="alert"
                data-testid="translations-add-error"
                className="text-sm text-destructive"
              >
                {t(errorKey)}
              </p>
            ) : null}
          </>
        ) : saved ? (
          <p
            role="status"
            data-testid="translations-add-saved"
            className="text-sm text-muted-foreground"
          >
            {t("admin.translations.add.added")}
          </p>
        ) : null
      }
    >
      {showForm ? null : (
        <div className="sm:col-span-2 space-y-1">
          <p className="text-sm font-medium">{t("admin.translations.add.pick")}</p>
          <LanguagePicker onSelect={select} onManual={() => setManual(true)} />
        </div>
      )}

      {showForm ? (
        <>
          {picked ? (
            <p className="text-sm text-muted-foreground" data-testid="translations-add-picked">
              {tv("admin.translations.add.pickSelected", { language: picked.name })}
            </p>
          ) : null}
          <Field
            id={"add-language-code"}
            field="code"
            label={t("admin.translations.add.code")}
            required
            gate={gate}
            blank={code.trim() === ""}
            refusal={gate.marks.find((mark) => mark.field === "code") ?? null}
            family={TRANSLATION_REFUSALS}
          >
            {(control) => (
              <>
                <Input
                  {...control}
                  data-testid="translations-add-code"
                  value={code}
                  placeholder={t("admin.translations.add.codePlaceholder")}
                  onChange={(event) => setCode(event.target.value)}
                />
              </>
            )}
          </Field>
          <Field
            id={"add-language-name-en"}
            field="nameEn"
            label={t("admin.translations.add.nameEn")}
            required
            gate={gate}
            blank={nameEn.trim() === ""}
            refusal={gate.marks.find((mark) => mark.field === "nameEn") ?? null}
            family={TRANSLATION_REFUSALS}
          >
            {(control) => (
              <>
                <Input
                  {...control}
                  data-testid="translations-add-name-en"
                  value={nameEn}
                  onChange={(event) => setNameEn(event.target.value)}
                />
              </>
            )}
          </Field>
          <Field
            id={"add-language-name-native"}
            field="nameNative"
            label={t("admin.translations.add.nameNative")}
            required
            gate={gate}
            blank={nameNative.trim() === ""}
            refusal={gate.marks.find((mark) => mark.field === "nameNative") ?? null}
            family={TRANSLATION_REFUSALS}
          >
            {(control) => (
              <>
                <Input
                  {...control}
                  data-testid="translations-add-name-native"
                  value={nameNative}
                  onChange={(event) => setNameNative(event.target.value)}
                />
              </>
            )}
          </Field>
          <Field
            id={"add-language-rtl"}
            field="rtl"
            label={t("admin.translations.add.rtl")}
            required={false}
            refusal={null}
            layout="inline"
          >
            {(control) => (
              <>
                <Switch
                  {...control}
                  data-testid="translations-add-rtl"
                  checked={rtl}
                  aria-label={t("admin.translations.add.rtl")}
                  onCheckedChange={setRtl}
                />
              </>
            )}
          </Field>
          <FieldSelect
            {...countries}
            id="translations-add-country"
            field="countryCodes"
            label={t("admin.translations.add.countries")}
            required={false}
            refusal={null}
            gate={gate}
            hint={
              <p className="text-xs text-muted-foreground">
                {t("admin.translations.add.countriesHint")}
              </p>
            }
            multiple
            value={countryCodes}
            onChange={(next) => setCountryCodes([...next].sort())}
          />
        </>
      ) : null}
    </FormSection>
  );
}

export default AdminTranslationsLanguagesPage;
