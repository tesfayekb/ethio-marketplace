import { offered } from "@/i18n/read-with-values";
import { Sparkles } from "lucide-react";
import { PanelHeader, PanelBody, PanelFooter } from "@/components/ui/dialog-parts-facade";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";
import { readFailed } from "@/lib/reader-failure";

import {
  NameContextRefused,
  collectEntities,
  collectUi,
  nameItemMaker,
  type RunFilters,
  type UsageMap,
} from "./bulk-collect";
import { AgainBar } from "./again-bar";
import { addToTally, emptyTally, type PressTally } from "./press-outcomes";
import { PressOutcomesSummary } from "./press-outcomes-summary";
import {
  AI_CHUNK_SIZE,
  listEntityTranslations,
  listTranslations,
  serverMessage,
  translationRefusalKey,
  type AiEntityItem,
  type AiTranslateItem,
} from "./translations-service";
import { ADMIN_TRANSLATIONS_KEY, useAiTranslate, useAiTranslateEntities } from "./use-translations";

/**
 * U4c — BULK AI FILL.
 *
 * Provisional by construction: everything the provider returns lands as
 * `machine` status through the scope's writer RPC, so a human still has to
 * approve it before it can ship (the coverage gate counts approved rows only).
 *
 * U4j — ONE BAR, TWO SCOPES (law B3: extend via props, never copy). `ui`
 * collects untranslated KEYS and writes `ui_translations`; `entity` collects
 * untranslated CONTENT NAMES and writes `entity_translations`. Confirm dialog,
 * chunking, progress and summary are identical.
 *
 * NOTE (in-scope deviation from the spec's "toast"): no `<Toaster />` is
 * mounted in this app and `__root.tsx` is outside this task's scope, so the
 * summary is an inline live region instead. Same information, same failure
 * list, no silent success (F4).
 */
export type CountState = "success" | "pending" | "error" | "missing";

export function AiBulkBar({
  lang,
  untranslated,
  guard,
  scope = "ui",
  countState = "success",
  filter = "",
  countRead,
  usage,
  again,
}: {
  lang: string;
  /** INC-1471 — undefined while the read has not answered: no number is drawn. */
  untranslated: number | undefined;
  guard: GuardFn;
  scope?: "ui" | "entity";
  /**
   * INC-119 — where the count came from. Only a `success` count may be
   * rendered as a number or believed when it is zero; a pending, failed or
   * absent count renders as pending/error and never as a quiet "(0)".
   */
  countState?: CountState;
  /**
   * INC-219 — THE ROSTER'S SEARCH FILTER IS THE RUN'S SCOPE. An admin filters,
   * then fills: with a filter set the sweep collects only the untranslated keys
   * that match it (and the button says so), so a filtered console never starts
   * a whole-catalog run. Empty string = today's behaviour, the whole language.
   */
  filter?: string;
  /** INC-1279, LS2 — the count read's own failure and its refetch, for the one notice. */
  countRead: { error: unknown; onRetry: () => void };
  /**
   * Lane LTR-4 — the usage map's names per key, for an interface press's `usedOn`; undefined while
   * the map loads or when it failed (the press never waits for it). A catalogue press takes none.
   */
  usage?: UsageMap;
  /**
   * Lane LRT, item 2 — "translate again" beside the fill: what the page's filters show and whether the
   * language's AI approval is on. Absent where nothing can be asked again (texts no longer used).
   */
  again?: { filters: Omit<RunFilters, "lang">; aiApproval: boolean | undefined };
}) {
  const { t, tv } = useI18n();
  const translateUi = useAiTranslate(lang);
  const translateEntities = useAiTranslateEntities(lang);
  const translate = scope === "entity" ? translateEntities : translateUi;
  const [confirming, setConfirming] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [summary, setSummary] = useState<{
    done: number;
    /** Foundations turn A1 (INC-885) — null: a chunk's flag count could not be read. */
    flagged: number | null;
    /** LS2 — the typed failure of the first chunk whose flags were not read back; null when none. */
    flagFailure: unknown;
    failed: { key: string; reason: string }[];
    /** Lane LTR-4 — what the database did with each written text, over every chunk. */
    tally: PressTally;
  } | null>(null);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  /**
   * Lane LRT — the names' context of a content run: being read (the button waits), not readable
   * (the one notice with Retry) or not allowed to this role (its own sentence). Nothing is sent
   * in the last two: a name never travels on bare words.
   */
  const { mayCall } = useMayCall();
  const client = useQueryClient();
  const [context, setContext] = useState<
    { state: "idle" | "reading" | "refused" } | { state: "failed"; error: unknown }
  >({ state: "idle" });

  /**
   * INC-287 — the filter scopes BOTH sweeps. The Data tab's search is the
   * entity run's scope exactly as the roster's search is the UI run's scope, so
   * a filtered Data view can never start a whole-catalog content sweep.
   */
  const search = filter.trim();
  const filtered = search !== "";

  /**
   * The filtered count is a FACT read from the same door the run walks, so the
   * button's number and the work it queues can never disagree (F4).
   */
  const filteredCount = useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "ai-filtered-count", scope, lang, search],
    queryFn: async (): Promise<{ totalCount: number }> => ({
      totalCount: (scope === "entity"
        ? await listEntityTranslations({
            lang,
            status: "untranslated",
            search,
            limit: 1,
            offset: 0,
          })
        : await listTranslations({ lang, status: "untranslated", search, limit: 1, offset: 0 })
      ).totalCount,
    }),
    enabled: filtered,
  });

  const run = async () => {
    setSummary(null);
    setErrorKey(null);
    setErrorDetail(null);
    setContext({ state: "idle" });

    let unread = false;
    const makerFor = async (kinds: Parameters<typeof nameItemMaker>[0]) => {
      setContext({ state: "reading" });
      try {
        const make = await nameItemMaker(kinds, { mayCall, client });
        setContext({ state: "idle" });
        return make;
      } catch (failure: unknown) {
        unread = true;
        setContext(
          failure instanceof NameContextRefused
            ? { state: "refused" }
            : { state: "failed", error: failure },
        );
        throw failure;
      }
    };
    let items: AiTranslateItem[] | AiEntityItem[];
    try {
      items =
        scope === "entity"
          ? await collectEntities(lang, search, makerFor)
          : await collectUi(lang, search, usage);
    } catch (failure: unknown) {
      // The names' context said why in its own place; a page's failure is the run's own error.
      if (unread) return;
      throw failure;
    }

    if (items.length === 0) {
      setSummary({ done: 0, flagged: 0, flagFailure: null, failed: [], tally: emptyTally() });
      return;
    }

    let done = 0;
    let flagged: number | null = 0;
    let flagFailure: unknown = null;
    const failed: { key: string; reason: string }[] = [];
    let tally = emptyTally();
    setProgress({ done: 0, total: items.length });
    try {
      for (let index = 0; index < items.length; index += AI_CHUNK_SIZE) {
        const chunk = items.slice(index, index + AI_CHUNK_SIZE);
        const send = () =>
          scope === "entity"
            ? translateEntities.mutateAsync(chunk as AiEntityItem[])
            : translateUi.mutateAsync(chunk as AiTranslateItem[]);
        // INC-207 — a chunk that THROWS is retried ONCE; if it throws again its
        // keys land in `failed` with the server's own words and the sweep goes
        // on, so a transient failure can never leave the summary null (F4).
        let result: Awaited<ReturnType<typeof send>> | null = null;
        try {
          result = await send();
        } catch {
          try {
            result = await send();
          } catch (retryFailure: unknown) {
            const reason = serverMessage(retryFailure) ?? "";
            for (const item of chunk) failed.push({ key: item.key, reason });
          }
        }
        if (result !== null) {
          done += result.done;
          // One unread chunk makes the run's count unknown: never a partial sum shown as whole.
          flagged = flagged === null || result.flagged === null ? null : flagged + result.flagged;
          // LS2 — a chunk the route could not read its flags back for is a typed failure, made here.
          if (result.flagged === null && flagFailure === null)
            flagFailure = readFailed("machine translate: flags not read back");
          failed.push(...result.failed);
          tally = addToTally(tally, result);
        }
        setProgress({ done: index + chunk.length, total: items.length });
      }
    } finally {
      setProgress(null);
    }
    setSummary({ done, flagged, flagFailure, failed, tally });
  };

  const start = () => {
    setConfirming(false);
    void guard(run).catch((failure: unknown) => {
      setErrorKey(translationRefusalKey(failure));
      setErrorDetail(serverMessage(failure));
    });
  };

  const busy = progress !== null || translate.isPending || context.state === "reading";
  const [againRunning, setAgainRunning] = useState(false);

  /**
   * INC-119 stays the law with a filter set: the count is believed only when
   * the filtered read SUCCEEDED, and a failed read renders as an error, never
   * as a quiet "(0)".
   */
  const effectiveCountState: CountState = filtered
    ? filteredCount.isError
      ? "error"
      : filteredCount.data === undefined
        ? "pending"
        : "success"
    : countState;
  const effectiveCount = filtered ? filteredCount.data?.totalCount : untranslated;
  const countKnown = effectiveCountState === "success" && effectiveCount !== undefined;

  /**
   * INC-219 — READINESS IS A FACT, NOT A HOPE. A click that lands before the
   * effects have run reaches a button whose handler is not yet live, and the run
   * never starts — 54 TR-12 ledger entries of exactly that. The flag is set in an
   * effect, so `data-ready="true"` means the handlers are mounted, and the test
   * waits for it instead of for visibility alone.
   */
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  /** The run state, readable from outside: one attribute, five values. */
  const runState = errorKey
    ? "error"
    : busy
      ? "running"
      : confirming
        ? "confirming"
        : summary
          ? "done"
          : "idle";

  return (
    <div
      data-testid="ai-bulk-bar"
      data-run-state={runState}
      {...(progress ? { "data-progress": `${progress.done}/${progress.total}` } : {})}
      className="flex min-w-0 flex-col gap-2"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="ai-bulk-start"
          data-count-state={effectiveCountState}
          data-scope={filtered ? "filtered" : "all"}
          data-ready={ready ? "true" : "false"}
          disabled={!ready || busy || againRunning || !countKnown || effectiveCount === 0}
          onClick={() => setConfirming(true)}
        >
          {busy
            ? t("admin.translations.ai.pending")
            : countKnown
              ? tv(
                  filtered
                    ? "admin.translations.ai.bulkActionFiltered"
                    : "admin.translations.ai.bulkAction",
                  offered({ count: effectiveCount }),
                )
              : t(
                  filtered
                    ? "admin.translations.ai.bulkActionFilteredUncounted"
                    : "admin.translations.ai.bulkActionUncounted",
                )}
        </Button>
        {effectiveCountState === "error" ? (
          filtered ? (
            <FailureNotice
              size="line"
              testid="ai-bulk-count-error"
              error={filteredCount.error}
              onRetry={() => void filteredCount.refetch()}
              subject={t("admin.translations.strings.error")}
            />
          ) : (
            <FailureNotice
              size="line"
              testid="ai-bulk-count-error"
              error={countRead.error}
              onRetry={countRead.onRetry}
              subject={t("admin.translations.strings.error")}
            />
          )
        ) : effectiveCountState === "missing" ? (
          <p data-testid="ai-bulk-count-none" className="text-sm text-muted-foreground">
            {scope === "entity"
              ? t("admin.translations.ai.noContent")
              : t("admin.translations.ai.noStrings")}
          </p>
        ) : null}
        {context.state === "reading" ? (
          <LoadingState
            shape="spinner"
            testid="ai-bulk-context-reading"
            label={t("admin.translations.ai.context.loading")}
          />
        ) : null}
        {progress ? (
          <span
            role="status"
            data-testid="ai-bulk-progress"
            className="text-sm text-muted-foreground"
          >
            {tv("admin.translations.ai.progress", { done: progress.done, total: progress.total })}
          </span>
        ) : null}
      </div>

      {summary ? (
        <div role="status" data-testid="ai-bulk-summary" className="text-sm text-muted-foreground">
          <p>
            {tv("admin.translations.ai.summary", {
              done: summary.done,
              flagged: summary.flagged === null ? "?" : String(summary.flagged),
              failed: summary.failed.length,
            })}
          </p>
          <PressOutcomesSummary tally={summary.tally} />
          {summary.flagged === null ? (
            <FailureNotice
              size="line"
              testid="ai-bulk-flags-unread"
              error={summary.flagFailure}
              subject={t("admin.translations.strings.error")}
            />
          ) : null}
          {summary.failed.length > 0 ? (
            <p data-testid="ai-bulk-failed" className="text-xs text-destructive">
              {tv("admin.translations.ai.failedList", {
                keys: summary.failed
                  .slice(0, 10)
                  .map((entry) => entry.key)
                  .join(", "),
              })}
            </p>
          ) : null}
        </div>
      ) : null}

      {context.state === "failed" ? (
        <FailureNotice
          size="line"
          testid="ai-bulk-context-error"
          error={context.error}
          onRetry={start}
          subject={t("admin.translations.ai.context.failed")}
        />
      ) : context.state === "refused" ? (
        <p role="alert" data-testid="ai-bulk-context-refused" className="text-sm text-destructive">
          {t("admin.translations.ai.context.refused")}
        </p>
      ) : null}

      {errorKey ? (
        <p role="alert" data-testid="ai-bulk-error" className="text-sm text-destructive">
          {t(errorKey)}
          {errorDetail ? <span className="block text-xs opacity-80">{errorDetail}</span> : null}
        </p>
      ) : null}

      {again === undefined ? null : (
        <AgainBar
          lang={lang}
          scope={scope}
          filters={again.filters}
          aiApproval={again.aiApproval}
          usage={usage}
          guard={guard}
          blocked={busy}
          onRunning={setAgainRunning}
        />
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent data-testid="ai-bulk-confirm" bands size="narrow">
          <PanelHeader tone={"confirm"} icon={<Sparkles />}>
            <AlertDialogTitle>{t("admin.translations.ai.confirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {effectiveCount === undefined
                ? null
                : tv("admin.translations.ai.confirmBody", { count: effectiveCount })}
            </AlertDialogDescription>
          </PanelHeader>
          <PanelBody>{null}</PanelBody>
          <PanelFooter>
            <AlertDialogCancel data-testid="ai-bulk-cancel">
              {t("admin.translations.ai.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="ai-bulk-confirm-run"
              data-ready={ready ? "true" : "false"}
              disabled={!ready}
              onClick={start}
            >
              {effectiveCount === undefined
                ? null
                : tv("admin.translations.ai.confirmCta", { count: effectiveCount })}
            </AlertDialogAction>
          </PanelFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default AiBulkBar;
