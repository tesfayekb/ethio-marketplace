import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";
import { formatDate, formatNumber } from "@/lib/format";
import { refusalText } from "@/lib/refusal";

import { isOutdated, languageAiCode, languageAiRefusal } from "./language-ai-service";
import { checkReasonKey, reviewReasonKey } from "./translation-codes-words";
import type { LanguageTestCounts, LanguageRow } from "./translations-service";
import type { LanguageTestRun } from "./use-language-test";

const COUNT_WORDS = {
  total: "admin.translations.aiTest.count.total",
  clean: "admin.translations.aiTest.count.clean",
  reviewOk: "admin.translations.aiTest.count.reviewOk",
  sameOk: "admin.translations.aiTest.count.sameOk",
  aiBetter: "admin.translations.aiTest.count.aiBetter",
  sameAsPerson: "admin.translations.aiTest.count.sameAsPerson",
  personBetter: "admin.translations.aiTest.count.personBetter",
} as const satisfies Record<keyof LanguageTestCounts, MessageKey>;

const STATE_WORDS = {
  running: "admin.translations.aiTest.state.running",
  passed: "admin.translations.aiTest.state.passed",
  failed: "admin.translations.aiTest.state.failed",
  abandoned: "admin.translations.aiTest.state.abandoned",
  outdated: "admin.translations.aiTest.state.outdated",
} as const satisfies Record<string, MessageKey>;

/** Codes after which the run cannot go on: a new start is offered instead. */
const ENDED_CODES = new Set(["unknownRun", "runAbandoned"]);

/**
 * Lane LTR-3 — one language's AI approval: the switch (or its state, for a reader without the
 * door), the newest test's state and result, Start, Continue and the row's own refusal. The base
 * language draws nothing.
 */
export function LanguageAiCell({
  row,
  test,
  busy,
  mayApprove,
  mayTest,
  switchPending,
  switchFailure,
  onSwitch,
  onStart,
  onResume,
}: {
  row: LanguageRow;
  /** The page's loop, when it is this language's. */
  test: LanguageTestRun | null;
  /** A call of any language's test is in flight. */
  busy: boolean;
  mayApprove: boolean;
  mayTest: boolean;
  switchPending: boolean;
  switchFailure: unknown;
  onSwitch: (on: boolean) => void;
  onStart: () => void;
  onResume: (run: string) => void;
}) {
  const { t, tv, language } = useI18n();
  if (row.isBase) return null;
  const code = row.code;
  const on = row.aiApproval === true;
  const shut = row.aiApprovalShutAt ?? null;
  const listed = row.aiTest ?? null;
  const live = test !== null && test.calling;
  const num = (value: number) => formatNumber(value, language);

  const stateLine = (() => {
    if (live) {
      const done = test.step?.done ?? 0;
      // INC-1591 — the run's size is unread until its first step (or the listed test) names it.
      const total = test.step?.total ?? listed?.total;
      if (total === undefined) return "";
      return tv("admin.translations.aiTest.progress", { done: num(done), total: num(total) });
    }
    if (listed === null) return t("admin.translations.aiTest.state.none");
    if (listed.state === "running")
      return tv("admin.translations.aiTest.progress", {
        done: num(listed.done),
        total: num(listed.total),
      });
    return t(isOutdated(row) ? STATE_WORDS.outdated : STATE_WORDS[listed.state]);
  })();

  const failure: unknown = test !== null && !test.calling ? test.failure : null;
  const failureCode = failure === null ? null : languageAiCode(failure);
  const continueRun =
    failure !== null && failure !== undefined
      ? failureCode !== null && ENDED_CODES.has(failureCode)
        ? null
        : (test?.run ?? null)
      : !live && listed?.state === "running"
        ? listed.run
        : null;
  const refusal = failure ?? switchFailure;
  const refusalLine =
    refusal === null || refusal === undefined
      ? ""
      : refusalText(languageAiRefusal(refusal), t, undefined, language);

  return (
    <span className="block min-w-0 space-y-1" data-testid={`lang-ai-${code}`}>
      <span className="flex min-w-0 flex-wrap items-center gap-x-2">
        <span className="text-xs font-normal text-muted-foreground xl:hidden">
          {t("admin.translations.col.ai")}
        </span>
        {mayApprove ? (
          <Field
            id={`lang-ai-approval-${code}`}
            label={<span className="sr-only">{t("admin.translations.aiApproval.switch")}</span>}
            required={false}
            refusal={null}
            layout="inline"
          >
            {(control) => (
              <Switch
                {...control}
                data-testid={`lang-ai-approval-${code}`}
                aria-label={t("admin.translations.aiApproval.switch")}
                checked={on}
                disabled={switchPending}
                onCheckedChange={onSwitch}
              />
            )}
          </Field>
        ) : (
          <span data-testid={`lang-ai-approval-state-${code}`} className="text-xs">
            {t(on ? "admin.translations.aiApproval.on" : "admin.translations.aiApproval.off")}
          </span>
        )}
      </span>
      {!on && shut !== null ? (
        <span data-testid={`lang-ai-shut-${code}`} className="block text-xs text-muted-foreground">
          {tv("admin.translations.aiApproval.shut", {
            when: formatDate("dayTimeNumeric", shut, language),
          })}
        </span>
      ) : null}
      <span role="status" data-testid={`lang-ai-test-${code}`} className="block text-xs">
        {stateLine}
      </span>
      {!live && listed !== null && listed.state !== "running" && listed.finishedAt !== null ? (
        <span data-testid={`lang-ai-ended-${code}`} className="block text-xs text-muted-foreground">
          {tv("admin.translations.aiTest.ended", {
            when: formatDate("dayTimeNumeric", listed.finishedAt, language),
          })}
        </span>
      ) : null}
      {!live && listed?.counts ? (
        <dl
          data-testid={`lang-ai-counts-${code}`}
          className="grid grid-cols-[auto_auto] gap-x-2 text-xs"
        >
          {(Object.keys(COUNT_WORDS) as (keyof LanguageTestCounts)[]).map((name) => {
            const value = listed.counts?.[name] ?? null;
            return value === null ? null : (
              <span key={name} className="contents">
                <dt className="text-muted-foreground">{t(COUNT_WORDS[name])}</dt>
                <dd className="tabular-nums">{num(value)}</dd>
              </span>
            );
          })}
        </dl>
      ) : null}
      {!live && listed?.maps ? (
        <>
          {listed.maps.codes.length > 0 ? (
            <dl
              data-testid={`lang-ai-codes-${code}`}
              className="grid grid-cols-[auto_auto] gap-x-2 text-xs"
            >
              <dt className="col-span-2 font-medium">
                {t("admin.translations.aiTest.maps.codes")}
              </dt>
              {listed.maps.codes.map(({ reason, count }) => (
                <span key={reason} className="contents" data-code={reason}>
                  <dt className="text-muted-foreground">{t(checkReasonKey(reason))}</dt>
                  <dd className="tabular-nums">{num(count)}</dd>
                </span>
              ))}
            </dl>
          ) : null}
          {listed.maps.reviews.length > 0 ? (
            <dl
              data-testid={`lang-ai-reviews-${code}`}
              className="grid grid-cols-[auto_auto] gap-x-2 text-xs"
            >
              <dt className="col-span-2 font-medium">
                {t("admin.translations.aiTest.maps.reviews")}
              </dt>
              {listed.maps.reviews.map(({ reason, count }) => (
                <span key={reason} className="contents" data-review={reason}>
                  <dt className="text-muted-foreground">{t(reviewReasonKey(reason))}</dt>
                  <dd className="tabular-nums">{num(count)}</dd>
                </span>
              ))}
            </dl>
          ) : null}
        </>
      ) : null}
      {mayTest ? (
        <span className="flex flex-wrap gap-2">
          {continueRun !== null ? (
            <Button
              size="sm"
              variant="outline"
              className="min-h-11"
              data-testid={`lang-ai-test-continue-${code}`}
              disabled={busy}
              onClick={() => onResume(continueRun)}
            >
              {t("admin.translations.aiTest.continue")}
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="outline"
            className="min-h-11"
            data-testid={`lang-ai-test-start-${code}`}
            disabled={busy}
            onClick={onStart}
          >
            {t("admin.translations.aiTest.start")}
          </Button>
        </span>
      ) : null}
      {refusalLine !== "" ? (
        <span
          role="alert"
          data-testid={`lang-ai-error-${code}`}
          className="block text-xs text-destructive"
        >
          {refusalLine}
        </span>
      ) : null}
    </span>
  );
}
