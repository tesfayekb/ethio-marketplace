import { useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { AudienceChoice, type AudienceOption } from "@/features/messages/audience-choice";
import { useI18n, type MessageKey } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { INBOX_KEY } from "./case-counts";
import { INBOX_LIMITS, REPORT_REFUSALS, inboxRefusal } from "./inbox-refusals";
import { decideReport, type ReportDecision, type ReportDetail } from "./inbox-service";
import { TRACK_WORDS } from "./inbox-words";

type Choice = Readonly<{
  decision: ReportDecision;
  label: MessageKey;
  /** What happens, said under the choice and in the confirm. */
  does: MessageKey;
  /** The person's own words that show it are asked for (a new pause). */
  evidence?: true;
  /** The label and the sentence name the track (`{track}`). */
  tracked?: true;
}>;

/** The choices a case offers, by what it is about; a standing pause changes the under-18 pair. */
function choicesOf(found: ReportDetail): readonly Choice[] {
  if (found.kind === "strikes")
    return [
      {
        decision: "ban",
        label: "admin.inbox.reports.decide.ban",
        does: "admin.inbox.reports.does.ban",
        tracked: true,
      },
      {
        decision: "suspend",
        label: "admin.inbox.reports.decide.suspend",
        does: "admin.inbox.reports.does.suspend",
      },
      {
        decision: "clear",
        label: "admin.inbox.reports.decide.leave",
        does: "admin.inbox.reports.does.nothing",
      },
    ];
  if (found.kind === "minor") {
    const standing = found.pause !== null && found.pause.endedAt === null;
    return standing
      ? [
          {
            decision: "pause",
            label: "admin.inbox.reports.decide.keep",
            does: "admin.inbox.reports.does.keep",
          },
          {
            decision: "release",
            label: "admin.inbox.reports.decide.release",
            does: "admin.inbox.decisions.undo.minor.pause",
          },
        ]
      : [
          {
            decision: "pause",
            label: "admin.inbox.reports.decide.pause",
            does: "admin.inbox.reports.does.pause",
            evidence: true,
          },
          {
            decision: "clear",
            label: "admin.inbox.reports.decide.noPause",
            does: "admin.inbox.reports.does.nothing",
          },
        ];
  }
  return [
    {
      decision: "confirm",
      label: "admin.inbox.reports.decide.confirm",
      does: "admin.inbox.decisions.undo.message.delivered",
    },
    {
      decision: "clear",
      label: "admin.inbox.reports.decide.fine",
      does: "admin.inbox.reports.does.fine",
    },
  ];
}

/**
 * lovable-lx2 part 2a — THE DECISION ON A REPORT: one choice, a reason of 10 to 280 characters,
 * and a confirm that says what happens. A new pause for under 18 asks for the person's own words
 * that show it, copied from the message or the ad; the door refuses anything else
 * (`evidenceRequired`). A refusal stands in the confirm; a case someone closed meanwhile reads
 * itself again.
 */
export function ReportDecide({ found, guard }: { found: ReportDetail; guard: GuardFn }) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const id = useId();
  const choices = choicesOf(found);
  const [chosen, setChosen] = useState<ReportDecision | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [evidence, setEvidence] = useState("");
  const [evidenceRefused, setEvidenceRefused] = useState(false);
  const choice = choices.find((one) => one.decision === chosen) ?? null;
  const track = found.track === null ? undefined : ownValue(TRACK_WORDS, found.track);
  const trackName = track === undefined ? (found.track ?? "") : t(track);
  /** A choice's words: the track's name filled in where the sentence names it. */
  const words = (one: Choice, key: MessageKey) =>
    one.tracked === true ? tv(key, offered({ track: trackName })) : t(key);
  const options: AudienceOption<ReportDecision | "">[] = choices.map((one) => ({
    value: one.decision,
    label: words(one, one.label),
    help: words(one, one.does),
  }));

  const decide = async (reason: string) => {
    if (choice === null) return;
    if (choice.evidence === true && evidence.trim() === "") {
      setEvidenceRefused(true);
      return;
    }
    setBusy(true);
    setProblem(null);
    setEvidenceRefused(false);
    try {
      await guard(() =>
        decideReport({
          id: found.id,
          decision: choice.decision,
          reason,
          ...(choice.evidence === true ? { evidence } : {}),
        }),
      );
      await refreshAfterWrite(client, { queryKey: INBOX_KEY });
      setOpen(false);
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] report decision failed", error);
      if (abort === null) return;
      if (abort !== undefined) setProblem(t(abort));
      else {
        const refusal = inboxRefusal(error, REPORT_REFUSALS, t, language, "admin.inbox.error.own");
        if (refusal.code === "evidenceRequired") setEvidenceRefused(true);
        else setProblem(refusal.words);
        if (refusal.code === "caseClosed" || refusal.code === "caseNotFound")
          await refreshAfterWrite(client, { queryKey: INBOX_KEY });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="inbox-report-decide" className="min-w-0 space-y-3">
      <AudienceChoice<ReportDecision | "">
        legend={t("admin.inbox.reports.decision")}
        testid="inbox-report-choice"
        // Nothing is chosen at first: the person picks, then confirms.
        value={chosen ?? ""}
        disabled={busy}
        onChange={(value) => setChosen(value === "" ? null : value)}
        options={options}
      />
      <Button
        type="button"
        className="min-h-11"
        data-testid="inbox-report-decide-go"
        disabled={busy || choice === null}
        onClick={() => {
          setProblem(null);
          setEvidenceRefused(false);
          setOpen(true);
        }}
      >
        {t("admin.inbox.reports.decideGo")}
      </Button>
      {open && choice !== null ? (
        <SafetyConfirm
          testid="inbox-report-confirm"
          open
          limits={INBOX_LIMITS.reason}
          family={REPORT_REFUSALS}
          title={words(choice, choice.label)}
          body={<p>{words(choice, choice.does)}</p>}
          action={t("admin.inbox.reports.decideGo")}
          busy={busy}
          refusal={problem}
          onCancel={() => setOpen(false)}
          onConfirm={(reason) => void decide(reason)}
        >
          {choice.evidence === true ? (
            <Field
              id={`${id}-evidence`}
              field="evidence"
              label={t("admin.inbox.reports.evidence")}
              required
              hint={
                <p className="text-sm text-muted-foreground">
                  {t("admin.inbox.reports.evidenceHint")}
                </p>
              }
              refusal={evidenceRefused ? { field: "evidence", reason: "evidenceRequired" } : null}
              family={REPORT_REFUSALS}
              testId="inbox-report-evidence-field"
              refusalTestId="inbox-report-evidence-refusal"
            >
              {(control) => (
                <Textarea
                  {...control}
                  data-testid="inbox-report-evidence"
                  rows={3}
                  value={evidence}
                  disabled={busy}
                  onChange={(event) => {
                    setEvidence(event.target.value);
                    setEvidenceRefused(false);
                  }}
                />
              )}
            </Field>
          ) : null}
        </SafetyConfirm>
      ) : null}
    </div>
  );
}

export default ReportDecide;
