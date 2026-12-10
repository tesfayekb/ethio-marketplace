import { useQueryClient } from "@tanstack/react-query";
import { FileUp } from "lucide-react";
import { useRef, useState } from "react";

import { Field } from "@/components/forms/field";
import { FailureNotice } from "@/components/shell/failure-notice";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { useLanguageName } from "@/features/admin/language-name";
import { useLanguages } from "@/features/admin/translations/use-translations";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatNumber } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";

import { SafetyConfirm } from "./safety-confirm";
import {
  SAFETY_TESTS_KEY,
  TEST_SET_KINDS,
  TEST_SET_LIMITS,
  addScreeningTestItems,
  fetchScreeningTests,
  testSetRefusalOf,
  useSafetyOverview,
  type TestSetEntry,
  type TestSetKind,
  type TestSetTarget,
} from "./safety-service";
import { readTestSetFile, testSetCalls, type TestSetFileRead } from "./test-set-file";
import { TEST_SET_KIND_WORDS } from "./test-set-words";

type Outcome =
  | { kind: "done"; count: number }
  | { kind: "refused"; text: string }
  | { kind: "lost"; count: number; resumeAt: number; error: unknown }
  | { kind: "unread"; error: unknown };

type Sent = Readonly<{
  target: TestSetTarget;
  items: readonly unknown[];
  reason: string;
  base: number;
}>;

const FILE_WORDS = {
  badFile: "admin.safety.testFile.error.badFile",
  empty: "admin.safety.testFile.error.empty",
  tooMany: "admin.safety.testFile.error.tooMany",
  badItem: "admin.safety.testFile.error.badItem",
} as const;

const draftOf = (entries: readonly TestSetEntry[], target: TestSetTarget) =>
  entries.find(
    (entry) =>
      entry.language === target.language &&
      entry.country === target.country &&
      entry.kind === target.kind,
  )?.draft?.items ?? 0;

/**
 * Lane LQ — BRING ITEMS FROM A FILE into a set's draft. The file is read in the browser
 * (`readTestSetFile`) and refused before any call in words; one confirmation names the
 * language, market, kind, count and whether the draft is emptied first; the items go in calls
 * of the door's largest size, in order, restart on the first alone, each through the page's
 * guard. After a stop the list is read again and the draft's own count is said: a refused call
 * wrote nothing, so it names the file's item and offers Start again; a failed call offers Go on
 * from the item after the draft's count, never an item twice. No cell of the file is drawn.
 * With no target, the person first picks the language, market and kind (a new set).
 */
export function TestSetImport({
  target: given,
  restart: restartFirst,
  entries,
  guard,
  onClose,
  onStartAgain,
}: {
  target: TestSetTarget | null;
  restart: boolean;
  entries: readonly TestSetEntry[];
  guard: GuardFn;
  onClose: () => void;
  onStartAgain: (target: TestSetTarget) => void;
}) {
  const { t, tv, language: reader } = useI18n();
  const nameOf = useLanguageName();
  const queryClient = useQueryClient();
  const starting = given === null;
  const languages = useLanguages({ cacheOnly: !starting });
  const overview = useSafetyOverview(starting);
  const input = useRef<HTMLInputElement>(null);
  const [lang, setLang] = useState("");
  const [country, setCountry] = useState("");
  const [kind, setKind] = useState<TestSetKind>("test");
  const [read, setRead] = useState<TestSetFileRead | null>(null);
  const [restart, setRestart] = useState(restartFirst);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);

  const langs = languages.data?.map((row) => row.code) ?? [];
  const markets = overview.data?.markets.map((market) => market.country) ?? [];
  const chosen: TestSetTarget | null =
    given ??
    ((lang || langs[0]) && (country || markets[0])
      ? { language: lang || (langs[0] ?? ""), country: country || (markets[0] ?? ""), kind }
      : null);
  const num = (value: number) => formatNumber(value, reader);
  const hasDraft = chosen !== null && draftOf(entries, chosen) > 0;

  const draftNow = async (target: TestSetTarget): Promise<number | null> => {
    try {
      const fresh = await queryClient.fetchQuery({
        queryKey: SAFETY_TESTS_KEY,
        queryFn: fetchScreeningTests,
        staleTime: 0,
      });
      return draftOf(fresh, target);
    } catch (error) {
      // A failed re-read is said as such: the draft's count is not known, so Go on is not offered.
      void error;
      return null;
    }
  };

  /** Sends `items` from the file's place `from`, restart on the first call when asked. */
  const send = async (job: Sent, from: number, firstRestart: boolean) => {
    const calls = testSetCalls(job.items.slice(from));
    const before = outcome;
    setBusy(true);
    setProblem(null);
    setOutcome(null);
    let at = from;
    try {
      for (const [index, call] of calls.entries()) {
        setProgress({ done: at, total: job.items.length });
        const restartNow = firstRestart && index === 0;
        const count = await guard(() =>
          addScreeningTestItems({
            ...job.target,
            items: call,
            restart: restartNow,
            reason: job.reason,
          }),
        );
        at += call.length;
        if (index === calls.length - 1) {
          setOutcome({ kind: "done", count });
        }
      }
      await draftNow(job.target);
      setRead(null);
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort !== undefined) {
        // Cancelled says nothing (null); no factor draws the shared hint. Nothing was sent.
        setOutcome(before);
        if (abort !== null) setProblem(t(abort));
        return;
      }
      const refusal = testSetRefusalOf(error, job.target.kind);
      const count = await draftNow(job.target);
      if (count === null) {
        setOutcome({ kind: "unread", error });
      } else if (!refusal.refused) {
        setOutcome({ kind: "lost", count, resumeAt: Math.max(0, count - job.base), error });
      } else {
        const why = tv(
          refusal.key,
          offered({
            max: num(TEST_SET_LIMITS.draftItems),
            place: num(at + (refusal.place ?? 0)),
          }),
        );
        setOutcome({
          kind: "refused",
          text:
            refusal.place === null
              ? tv("admin.safety.testFile.stoppedHere", { why, count: num(count) })
              : tv("admin.safety.testFile.stopped", {
                  place: num(at + refusal.place),
                  why,
                  count: num(count),
                }),
        });
      }
      setRead(null);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const confirm = (reason: string) => {
    if (chosen === null || read === null || !read.ok) {
      setProblem(t("admin.safety.testFile.needFile"));
      return;
    }
    const job = {
      target: chosen,
      items: read.items,
      reason,
      base: restart ? 0 : draftOf(entries, chosen),
    };
    setSent(job);
    void send(job, 0, restart);
  };

  const fileProblem =
    read === null || read.ok
      ? null
      : tv(
          FILE_WORDS[read.reason],
          offered({
            max: num(TEST_SET_LIMITS.draftItems),
            place: num(read.reason === "badItem" ? read.place : 0),
          }),
        );

  if (sent !== null && read === null) {
    const job = sent;
    const text =
      outcome === null
        ? null
        : outcome.kind === "done"
          ? tv("admin.safety.testFile.done", { count: num(outcome.count) })
          : outcome.kind === "refused"
            ? outcome.text
            : outcome.kind === "lost"
              ? tv("admin.safety.testFile.failed", { count: num(outcome.count) })
              : t("admin.safety.testFile.unread");
    return (
      <div
        className="flex min-w-0 flex-wrap items-center gap-2"
        data-testid="safety-test-file-outcome"
      >
        {outcome !== null && (outcome.kind === "lost" || outcome.kind === "unread") ? (
          <FailureNotice
            error={outcome.error}
            testid="safety-test-file-failed"
            size="line"
            subject={text}
          />
        ) : (
          <ActionMessage
            tone={outcome?.kind === "done" ? "done" : "error"}
            testid="safety-test-file-result"
            text={text}
          />
        )}
        <ActionMessage tone="error" testid="safety-test-file-problem" text={problem} />
        {progress === null ? null : (
          <p role="status" className="text-sm" data-testid="safety-test-file-progress">
            {tv("admin.safety.testFile.sending", {
              done: num(progress.done),
              total: num(progress.total),
            })}
          </p>
        )}
        {outcome?.kind === "lost" && job !== null && outcome.resumeAt < job.items.length ? (
          <Button
            type="button"
            className="min-h-11"
            data-testid="safety-test-file-go-on"
            disabled={busy}
            onClick={() => void send(job, outcome.resumeAt, false)}
          >
            {t("admin.safety.testFile.goOn")}
          </Button>
        ) : null}
        {outcome !== null && outcome.kind !== "done" && job !== null ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid="safety-test-file-start-again"
            disabled={busy}
            onClick={() => onStartAgain(job.target)}
          >
            {t("admin.safety.testFile.startAgain")}
          </Button>
        ) : null}
      </div>
    );
  }

  const count = read !== null && read.ok ? read.items.length : 0;
  return (
    <SafetyConfirm
      testid="safety-test-file"
      open
      title={t("admin.safety.testFile.title")}
      body={
        chosen === null || read === null || !read.ok ? (
          t("admin.safety.testFile.help")
        ) : (
          <>
            <span className="block" data-testid="safety-test-file-summary">
              {tv("admin.safety.testFile.confirmBody", {
                count: num(count),
                kind: t(TEST_SET_KIND_WORDS[chosen.kind]),
                language: nameOf(chosen.language),
                market: formatCountryName(chosen.country, reader),
              })}
            </span>
            <span className="block" data-testid="safety-test-file-restart-said">
              {t(restart ? "admin.safety.testFile.restartOn" : "admin.safety.testFile.restartOff")}
            </span>
          </>
        )
      }
      action={t("admin.safety.testFile.send")}
      busy={busy}
      refusal={problem}
      onCancel={onClose}
      onConfirm={confirm}
    >
      {starting ? (
        <>
          <Field
            id="safety-test-file-language"
            field="language"
            label={t("admin.safety.languages.field.language")}
            required
            marked={false}
            refusal={null}
          >
            {(control) => (
              <NativeSelect
                {...control}
                data-testid="safety-test-file-language"
                className="w-full"
                value={lang || (langs[0] ?? "")}
                disabled={busy}
                onChange={(event) => setLang(event.target.value)}
              >
                {langs.map((code) => (
                  <option key={code} value={code}>
                    {nameOf(code)}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field
            id="safety-test-file-market"
            field="country"
            label={t("admin.safety.languages.field.market")}
            required
            marked={false}
            refusal={null}
          >
            {(control) => (
              <NativeSelect
                {...control}
                data-testid="safety-test-file-market"
                className="w-full"
                value={country || (markets[0] ?? "")}
                disabled={busy}
                onChange={(event) => setCountry(event.target.value)}
              >
                {markets.map((code) => (
                  <option key={code} value={code}>
                    {formatCountryName(code, reader)}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
          <Field
            id="safety-test-file-kind"
            field="kind"
            label={t("admin.safety.languages.field.kind")}
            required
            marked={false}
            refusal={null}
          >
            {(control) => (
              <NativeSelect
                {...control}
                data-testid="safety-test-file-kind"
                className="w-full"
                value={kind}
                disabled={busy}
                onChange={(event) => setKind(event.target.value as TestSetKind)}
              >
                {TEST_SET_KINDS.map((value) => (
                  <option key={value} value={value}>
                    {t(TEST_SET_KIND_WORDS[value])}
                  </option>
                ))}
              </NativeSelect>
            )}
          </Field>
        </>
      ) : null}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={busy}
          data-testid="safety-test-file-pick"
          onClick={() => input.current?.click()}
        >
          <FileUp aria-hidden="true" />
          {t("admin.safety.testFile.pick")}
        </Button>
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          data-testid="safety-test-file-input"
          aria-label={t("admin.safety.testFile.pick")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file === undefined) return;
            setProblem(null);
            void file.text().then((text) => setRead(readTestSetFile(text)));
          }}
        />
      </div>
      <ActionMessage tone="error" testid="safety-test-file-refusal" text={fileProblem} />
      {progress === null ? null : (
        <p role="status" className="text-sm" data-testid="safety-test-file-progress">
          {tv("admin.safety.testFile.sending", {
            done: num(progress.done),
            total: num(progress.total),
          })}
        </p>
      )}
      {hasDraft || restartFirst ? (
        <Field
          id="safety-test-file-restart"
          field="restart"
          label={t("admin.safety.testFile.restart")}
          required
          marked={false}
          refusal={null}
          layout="inline"
        >
          {(control) => (
            <Switch
              {...control}
              data-testid="safety-test-file-restart"
              checked={restart}
              disabled={busy}
              onCheckedChange={setRestart}
            />
          )}
        </Field>
      ) : null}
    </SafetyConfirm>
  );
}

export default TestSetImport;
