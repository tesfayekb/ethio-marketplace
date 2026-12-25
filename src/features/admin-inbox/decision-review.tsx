import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { RowActions } from "@/components/shell/row-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n, type MessageKey } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { DECISION_REFUSALS, INBOX_LIMITS, inboxRefusal } from "./inbox-refusals";
import { DECISIONS_KEY, reviewDecision } from "./inbox-service";

/** A row as its review needs it: the door's kind and item, its name, and what undoing it does. */
export type ReviewTarget = Readonly<{
  kind: string;
  item: string;
  name: string;
  /** What "Wrong, undo it" does for this row; null where the decision is not undone here (a freeze). */
  undo: MessageKey | null;
}>;

/** A checked row's line: "Checked: right" or "Checked: wrong", with the note; or "Not checked yet". */
export function CheckedLine({
  reviewed,
  agree,
  note,
  target,
}: {
  reviewed: boolean;
  agree: boolean | null;
  note: string | null;
  target: ReviewTarget;
}) {
  const { t } = useI18n();
  if (!reviewed)
    return (
      <div className="min-w-0 space-y-1">
        <p>{t("admin.inbox.decisions.notChecked")}</p>
        {target.undo === null ? (
          <p
            data-testid={`inbox-decision-no-undo-${target.item}`}
            className="min-w-0 break-words text-xs text-muted-foreground"
          >
            {t("admin.inbox.decisions.undo.freeze")}
          </p>
        ) : null}
      </div>
    );
  return (
    <div className="min-w-0 space-y-1" data-testid={`inbox-decision-checked-${target.item}`}>
      <p className="font-medium">
        {t(
          agree === false
            ? "admin.inbox.decisions.checkedWrong"
            : "admin.inbox.decisions.checkedRight",
        )}
      </p>
      {note === null ? null : <p className="min-w-0 break-words text-xs">{note}</p>}
    </div>
  );
}

/**
 * lovable-lx2 part 2a — THE TWO ACTS ON A DECISION NOT CHECKED YET, one piece for People and
 * Messages: "Right decision" (one tap, no note) and "Wrong, undo it" with a reason of 10 to 280
 * characters and a confirm that says what the undo does for that row. A freeze offers no undo.
 * `severeStays` and `personDecided` close the act and the list reads itself again, as it does on
 * `nothingChanged`; a decision about oneself is refused in words.
 */
export function useDecisionReview(guard: GuardFn) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const [active, setActive] = useState<ReviewTarget | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "done" | "error"; text: string } | null>(null);

  const review = async (target: ReviewTarget, agree: boolean, note: string | null) => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => reviewDecision({ kind: target.kind, item: target.item, agree, note }));
      await refreshAfterWrite(client, { queryKey: DECISIONS_KEY });
      setActive(null);
      setNotice({ tone: "done", text: t("admin.inbox.decisions.done") });
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === null) return;
      const refusal =
        abort === undefined
          ? inboxRefusal(error, DECISION_REFUSALS, t, language, "admin.inbox.decisions.error.own")
          : { code: null, words: t(abort) };
      const settled =
        refusal.code === "severeStays" ||
        refusal.code === "personDecided" ||
        refusal.code === "nothingChanged";
      if (settled) {
        // The act is closed and the list reads itself again: the row is no longer as drawn.
        setActive(null);
        setNotice({ tone: "error", text: refusal.words });
        await refreshAfterWrite(client, { queryKey: DECISIONS_KEY });
      } else if (agree) setNotice({ tone: "error", text: refusal.words });
      else setProblem(refusal.words);
    } finally {
      setBusy(false);
    }
  };

  const actions = (target: ReviewTarget, reviewed: boolean) =>
    reviewed ? null : (
      <RowActions
        testid={`inbox-decision-actions-${target.item}`}
        name={target.name}
        more={[
          {
            key: "right",
            label: t("admin.inbox.decisions.right"),
            disabled: busy,
            onSelect: () => void review(target, true, null),
          },
          ...(target.undo === null
            ? []
            : [
                {
                  key: "wrong",
                  label: t("admin.inbox.decisions.wrong"),
                  tone: "danger" as const,
                  disabled: busy,
                  onSelect: () => {
                    setProblem(null);
                    setNotice(null);
                    setActive(target);
                  },
                },
              ]),
        ]}
      />
    );

  const pieces = (
    <>
      <ActionMessage
        testid="inbox-decisions-notice"
        tone={notice?.tone ?? "done"}
        text={notice?.text ?? null}
      />
      {active === null || active.undo === null ? null : (
        <SafetyConfirm
          testid="inbox-decision-undo"
          open
          limits={INBOX_LIMITS.reason}
          title={t("admin.inbox.decisions.wrong")}
          body={<p>{t(active.undo)}</p>}
          action={t("admin.inbox.decisions.undoGo")}
          busy={busy}
          refusal={problem}
          onCancel={() => setActive(null)}
          onConfirm={(reason) => void review(active, false, reason)}
        />
      )}
    </>
  );
  return { actions, pieces };
}
