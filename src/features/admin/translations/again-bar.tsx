import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";

import { Field } from "@/components/forms/field";
import { ShellContext } from "@/components/shell-context";
import { FailureNotice } from "@/components/shell/failure-notice";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { LoadingState } from "@/components/ui/loading-state";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import type { MessageKey } from "@/i18n/types";
import { formatDate } from "@/lib/format";

import { forgetRun, keepRun, readKeptRun, type AgainAfter, type AgainScope } from "./again-place";
import {
  addToAgainTally,
  emptyAgainTally,
  leftOf,
  runAgain,
  sleepUntil,
  type AgainPage,
  type AgainStop,
  type AgainTally,
} from "./again-run";
import {
  NameContextRefused,
  nameItemMaker,
  pageEntities,
  pageUi,
  type RunFilters,
  type UsageMap,
} from "./bulk-collect";
import { PressOutcomesSummary } from "./press-outcomes-summary";
import { leftWhyKey } from "./translation-codes-words";
import {
  listEntityTranslations,
  listTranslations,
  translationRefusalKey,
  type AiEntityItem,
  type AiTranslateItem,
  type EntityAfter,
} from "./translations-service";
import { ADMIN_TRANSLATIONS_KEY, useAiTranslateAgain } from "./use-translations";

/**
 * Lane LRT, item 2 — "TRANSLATE AGAIN", what a person meets.
 *
 * The page's own filters are the run's scope, as the fill's are (INC-219). The confirmation names how
 * many texts, says that approved texts are left while the language's AI approval is off, and asks
 * whether texts a person wrote are included. The run then goes page by page (again-run.ts); it lives
 * with this page, so leaving it stops the run after the press in flight, and a run over the whole
 * language is offered again where it stood (again-place.ts). One run at a time in this browser: the
 * browser's own lock says so, and it is given back when a tab closes.
 */
type Item = AiTranslateItem | AiEntityItem;
type Rest = AgainPage<Item, AgainAfter>;

interface Run {
  /** What the run reads: fixed at its start, so a filter changed meanwhile changes the next run. */
  filters: RunFilters;
  asked: number;
  total: number;
  after: AgainAfter | null;
  person: boolean;
  rest: Rest | null;
}

type Phase =
  | { at: "idle" }
  | { at: "running"; waiting: string | null; stopping: boolean }
  | { at: "stopped"; stop: AgainStop }
  /** Another tab of this browser holds the lock. */
  | { at: "elsewhere" };

const LOCK = "ethio:translate-again";

/** The whole language: only such a run's place is kept in the browser (again-place.ts). */
const isWhole = (filters: Omit<RunFilters, "lang">): boolean =>
  filters.status === "all" &&
  filters.search === "" &&
  filters.flagged !== true &&
  (filters.mark ?? "all") === "all";

/** The run in hand: `left` once its page is gone, when nothing more is drawn for it. */
interface Hand {
  controller: AbortController;
  left: boolean;
}

/** Runs `action` as this browser's only run; false when another tab's run is going on. */
async function alone(action: () => Promise<void>): Promise<boolean> {
  if (!("locks" in navigator)) {
    await action();
    return true;
  }
  return navigator.locks.request(LOCK, { ifAvailable: true }, async (lock) => {
    if (lock === null) return false;
    await action();
    return true;
  });
}

const STOP_WORDS: Partial<Record<AgainStop["kind"], MessageKey>> = {
  stepUp: "admin.translations.ai.again.signIn",
  provider: "admin.translations.ai.again.provider",
};

export function AgainBar({
  lang,
  scope,
  filters,
  aiApproval,
  usage,
  guard,
  blocked,
  onRunning,
}: {
  lang: string;
  scope: AgainScope;
  filters: Omit<RunFilters, "lang">;
  /** Whether the language's AI approval is on; undefined while its row has not answered. */
  aiApproval: boolean | undefined;
  usage?: UsageMap;
  guard: GuardFn;
  /** The bulk fill is running: one run at a time. */
  blocked: boolean;
  onRunning: (running: boolean) => void;
}) {
  const { t, tv, language } = useI18n();
  const shell = useContext(ShellContext);
  const account = shell?.user?.id ?? null;
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const press = useAiTranslateAgain(lang, scope);
  const [confirming, setConfirming] = useState(false);
  const [person, setPerson] = useState(false);
  const [phase, setPhase] = useState<Phase>({ at: "idle" });
  const [run, setRun] = useState<Run | null>(null);
  const [tally, setTally] = useState<AgainTally | null>(null);
  const [refusal, setRefusal] = useState<MessageKey | null>(null);
  const [reading, setReading] = useState(false);
  const hand = useRef<Hand | null>(null);

  const readFilters: RunFilters = { lang, ...filters };
  const whole = isWhole(filters);
  const running = phase.at === "running";

  // Leaving the page, or its language, ends the run after the press in flight.
  useEffect(() => {
    setPhase({ at: "idle" });
    setTally(null);
    setRefusal(null);
    const kept = account === null ? null : readKeptRun(account, scope, lang);
    setRun(
      kept === null ? null : { ...kept, rest: null, filters: { lang, status: "all", search: "" } },
    );
    return () => {
      if (hand.current === null) return;
      hand.current.left = true;
      hand.current.controller.abort();
    };
  }, [account, scope, lang]);

  useEffect(() => {
    onRunning(running);
  }, [running, onRunning]);

  const count = useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "again-count", scope, readFilters],
    queryFn: async () => {
      const one = { ...readFilters, limit: 1, offset: 0 };
      const page =
        scope === "entity" ? await listEntityTranslations(one) : await listTranslations(one);
      return { total: page.totalCount };
    },
    enabled: confirming,
    staleTime: 0,
  });

  const makerFor = async (kinds: Parameters<typeof nameItemMaker>[0]) => {
    setReading(true);
    try {
      return await nameItemMaker(kinds, { mayCall, client });
    } finally {
      setReading(false);
    }
  };

  /** One stretch of a run, from where `from` stands until it stops. */
  const go = async (from: Run) => {
    const mine: Hand = { controller: new AbortController(), left: false };
    hand.current = mine;
    const kept = account !== null && isWhole(from.filters) ? account : null;
    let at = from;
    const seen = (next: Partial<Run>) => {
      at = { ...at, ...next };
      if (!mine.left) setRun(at);
    };
    const work = async () => {
      seen({});
      setPhase({ at: "running", waiting: null, stopping: false });
      if (from.asked === 0 && kept !== null) forgetRun(kept, scope, lang);
      const { stop, rest } = await runAgain<Item, AgainAfter>(from, from.rest, {
        signal: mine.controller.signal,
        sleep: sleepUntil,
        readPage: async (after) =>
          scope === "entity"
            ? await pageEntities(from.filters, after as EntityAfter | null, makerFor)
            : await pageUi(from.filters, after as string | null, usage),
        press: (items) =>
          press.mutateAsync({
            person: from.person,
            work:
              scope === "entity"
                ? { scope, items: items as AiEntityItem[] }
                : { scope, items: items as AiTranslateItem[] },
          }),
        onWait: (until) => {
          if (!mine.left)
            setPhase((now) => (now.at === "running" ? { ...now, waiting: until } : now));
        },
        onResult: (result) => {
          if (!mine.left) setTally((now) => addToAgainTally(now ?? emptyAgainTally(), result));
        },
        onPlace: ({ after, asked }) => {
          seen({ after, asked });
          if (kept !== null && after !== null)
            keepRun(kept, scope, lang, {
              after,
              asked,
              total: from.total,
              person: from.person,
            });
        },
      });
      seen({ rest });
      if (kept !== null && (stop.kind === "done" || stop.kind === "catalogue"))
        forgetRun(kept, scope, lang);
      if (!mine.left) setPhase({ at: "stopped", stop });
    };
    if (!(await alone(work))) setPhase({ at: "elsewhere" });
  };

  const begin = (from: Run) => {
    setRefusal(null);
    // Nothing ran when the second sign-in was cancelled: what the page said before stands.
    void guard(() => go(from)).catch((failure: unknown) =>
      setRefusal(translationRefusalKey(failure)),
    );
  };

  const startNew = () => {
    setConfirming(false);
    if (count.data === undefined) return;
    setTally(null);
    begin({
      filters: readFilters,
      asked: 0,
      total: count.data.total,
      after: null,
      person,
      rest: null,
    });
  };

  const stop = phase.at === "stopped" ? phase.stop : null;
  const ended = stop?.kind === "done" || stop?.kind === "catalogue";
  /** A run to go on with: one that stopped here, or one over the whole language kept from before. */
  const open = run !== null && !running && !ended;
  const stopWords = stop === null ? undefined : STOP_WORDS[stop.kind];

  return (
    <div data-testid="ai-again" data-again-state={phase.at} className="flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="ai-again-start"
          data-scope={whole ? "all" : "filtered"}
          disabled={running || blocked}
          onClick={() => setConfirming(true)}
        >
          {t(
            whole
              ? "admin.translations.ai.again.action"
              : "admin.translations.ai.again.actionFiltered",
          )}
        </Button>
        {open ? (
          <Button
            type="button"
            className="min-h-11"
            data-testid="ai-again-resume"
            disabled={blocked}
            onClick={() => begin(run)}
          >
            {t("admin.translations.ai.again.resume")}
          </Button>
        ) : null}
        {phase.at === "running" ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid="ai-again-stop"
            disabled={phase.stopping}
            onClick={() => {
              setPhase({ ...phase, stopping: true });
              hand.current?.controller.abort();
            }}
          >
            {t("admin.translations.ai.again.stop")}
          </Button>
        ) : null}
        {reading ? (
          <LoadingState
            shape="spinner"
            testid="ai-again-context-reading"
            label={t("admin.translations.ai.context.loading")}
          />
        ) : null}
      </div>

      {run !== null && (phase.at === "running" || open || stop?.kind === "done") ? (
        <p
          role="status"
          data-testid="ai-again-progress"
          data-progress={`${run.asked}/${run.total}`}
          className="min-w-0 break-words text-sm text-muted-foreground"
        >
          {phase.at === "running"
            ? phase.stopping
              ? t("admin.translations.ai.again.stopping")
              : phase.waiting !== null
                ? tv("admin.translations.ai.again.waiting", {
                    time: formatDate("dayTime", phase.waiting, language),
                  })
                : tv("admin.translations.ai.again.running", { asked: run.asked, total: run.total })
            : stop?.kind === "done"
              ? tv("admin.translations.ai.again.done", { asked: run.asked })
              : tv("admin.translations.ai.again.stopped", { asked: run.asked, total: run.total })}
        </p>
      ) : null}

      {stopWords !== undefined ? (
        <p role="alert" data-testid="ai-again-why" className="text-sm">
          {t(stopWords)}
        </p>
      ) : null}
      {stop?.kind === "catalogue" ? (
        <p role="status" data-testid="ai-again-catalogue" className="text-sm">
          {t("admin.translations.ai.again.catalogue")}
        </p>
      ) : null}
      {phase.at === "elsewhere" ? (
        <p role="alert" data-testid="ai-again-elsewhere" className="text-sm">
          {t("admin.translations.ai.again.elsewhere")}
        </p>
      ) : null}
      {stop?.kind === "failed" ? (
        stop.error instanceof NameContextRefused ? (
          <p role="alert" data-testid="ai-again-refused" className="text-sm text-destructive">
            {t("admin.translations.ai.context.refused")}
          </p>
        ) : (
          <FailureNotice size="line" testid="ai-again-failed" error={stop.error} />
        )
      ) : null}
      {refusal !== null ? (
        <p role="alert" data-testid="ai-again-error" className="text-sm text-destructive">
          {t(refusal)}
        </p>
      ) : null}

      {tally !== null ? (
        <div data-testid="ai-again-summary" className="min-w-0 text-sm text-muted-foreground">
          <p data-testid="ai-again-written">
            {tv("admin.translations.ai.again.written", { count: tally.written })}
          </p>
          <PressOutcomesSummary tally={tally.outcomes} />
          {leftOf(tally).map(({ why, count: left }) => (
            <p key={why} data-testid="ai-again-left" data-why={why}>
              {tv(leftWhyKey(why), offered({ count: left }))}
            </p>
          ))}
          {tally.missed > 0 ? (
            <p data-testid="ai-again-missed">
              {tv("admin.translations.ai.again.missed", { count: tally.missed })}
            </p>
          ) : null}
        </div>
      ) : null}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent data-testid="ai-again-confirm" bands size="narrow">
          <PanelHeader tone={"confirm"} icon={<RefreshCw />}>
            <AlertDialogTitle>{t("admin.translations.ai.again.title")}</AlertDialogTitle>
            <AlertDialogDescription data-testid="ai-again-count">
              {count.data === undefined
                ? t("admin.translations.ai.again.counting")
                : tv("admin.translations.ai.again.body", { count: count.data.total })}
            </AlertDialogDescription>
          </PanelHeader>
          <PanelBody>
            <div className="min-w-0 space-y-3">
              {count.isError ? (
                <FailureNotice
                  size="line"
                  testid="ai-again-count-error"
                  error={count.error}
                  onRetry={() => void count.refetch()}
                />
              ) : null}
              {aiApproval === false ? (
                <p data-testid="ai-again-approval-off" className="text-sm">
                  {t("admin.translations.ai.again.approvalOff")}
                </p>
              ) : null}
              <Field
                id="ai-again-person"
                field="person"
                label={t("admin.translations.ai.again.person")}
                required={false}
                marked={false}
                refusal={null}
                layout="choice"
              >
                {(control) => (
                  <input
                    {...control}
                    type="checkbox"
                    data-testid="ai-again-person"
                    checked={person}
                    className="size-5 accent-primary"
                    onChange={(event) => setPerson(event.target.checked)}
                  />
                )}
              </Field>
            </div>
          </PanelBody>
          <PanelFooter>
            <AlertDialogCancel data-testid="ai-again-cancel">
              {t("admin.translations.ai.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="ai-again-run"
              disabled={count.isPending || count.data === undefined || count.data.total === 0}
              onClick={startNew}
            >
              {t("admin.translations.ai.again.start")}
            </AlertDialogAction>
          </PanelFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
