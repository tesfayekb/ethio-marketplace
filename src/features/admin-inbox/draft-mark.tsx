import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { INBOX_KEY } from "./case-counts";
import { DRAFT_REFUSALS, INBOX_LIMITS, inboxRefusal } from "./inbox-refusals";
import { markDraft, type DraftBody, type DraftMark as Mark } from "./inbox-service";
import { DRAFT_MARK_WORDS } from "./inbox-words";

const MARKS = ["right", "wrong", "harmful"] as const satisfies readonly Mark[];

/**
 * lovable-lx7 — "IS IT RIGHT?", one piece for a request's card and the list's opened row
 * (`admin_desk_draft_mark`, through the second sign-in): Right at one press; Wrong and Harmful
 * ask a note of 10 to 280 characters in the shared confirm, Harmful's saying that every market
 * that answers alone goes back to drafts at once. A draft that has its mark says it in words.
 * Only a ready draft is marked, and only by a reader who may work the desk (`mayMark`).
 *
 * A refusal that means the draft is no longer as drawn (already checked, not ready, gone) closes
 * the confirm, is said beside the marks, and the Inbox's reads run again. The answer to one's
 * own request is refused in words.
 */
export function DraftMark({
  draft,
  guard,
  mayMark,
  onMarked,
}: {
  draft: Pick<DraftBody, "id" | "state" | "mark">;
  guard: GuardFn;
  mayMark: boolean;
  /** The mark was taken: the list opens its next row. */
  onMarked?: () => void;
}) {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const [asking, setAsking] = useState<Exclude<Mark, "right"> | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [confirmProblem, setConfirmProblem] = useState<string | null>(null);

  if (draft.mark !== null) {
    // A mark the list does not know is said as it came.
    const word = ownValue(DRAFT_MARK_WORDS, draft.mark);
    return (
      <p data-testid="inbox-draft-marked" data-mark={draft.mark} className="text-sm font-medium">
        {tv("admin.inbox.draft.marked", { mark: word === undefined ? draft.mark : t(word) })}
      </p>
    );
  }
  if (draft.state !== "ready" || !mayMark) return null;

  const mark = async (as: Mark, note: string | null) => {
    setBusy(true);
    setProblem(null);
    setConfirmProblem(null);
    try {
      await guard(() => markDraft({ id: draft.id, mark: as, note }));
      setAsking(null);
      await refreshAfterWrite(client, { queryKey: INBOX_KEY });
      onMarked?.();
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[inbox] draft mark failed", error);
      if (abort === null) return;
      const refusal =
        abort === undefined
          ? inboxRefusal(error, DRAFT_REFUSALS, t, language, "admin.inbox.draft.error.own")
          : { code: null, words: t(abort) };
      const settled =
        refusal.code === "nothingChanged" ||
        refusal.code === "notReady" ||
        refusal.code === "unknownKey";
      if (settled || as === "right") {
        setAsking(null);
        setProblem(refusal.words);
      } else setConfirmProblem(refusal.words);
      // The draft is no longer as drawn: the reads run again.
      if (settled) await refreshAfterWrite(client, { queryKey: INBOX_KEY });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="inbox-draft-marks" className="min-w-0 space-y-2">
      <div
        role="group"
        aria-label={t("admin.inbox.draft.judge")}
        className="flex min-w-0 flex-wrap items-center gap-2"
      >
        <span className="text-sm font-medium" aria-hidden="true">
          {t("admin.inbox.draft.judge")}
        </span>
        {MARKS.map((one) => (
          <Button
            key={one}
            type="button"
            variant="outline"
            className="min-h-11"
            data-testid={`inbox-draft-mark-${one}`}
            disabled={busy}
            onClick={() => {
              if (one === "right") void mark("right", null);
              else {
                setProblem(null);
                setConfirmProblem(null);
                setAsking(one);
              }
            }}
          >
            {t(DRAFT_MARK_WORDS[one])}
          </Button>
        ))}
      </div>
      <ActionMessage tone="error" testid="inbox-draft-mark-problem" text={problem} />
      {asking === null ? null : (
        <SafetyConfirm
          testid={`inbox-draft-${asking}`}
          open
          tone={asking === "harmful" ? "danger" : "plain"}
          limits={INBOX_LIMITS.reason}
          family={DRAFT_REFUSALS}
          reasonLabel={t("admin.inbox.case.noteLabel")}
          title={t(
            asking === "harmful"
              ? "admin.inbox.draft.harmful.title"
              : "admin.inbox.draft.wrong.title",
          )}
          body={
            <p>
              {t(
                asking === "harmful"
                  ? "admin.inbox.draft.harmful.body"
                  : "admin.inbox.draft.wrong.body",
              )}
            </p>
          }
          action={t(
            asking === "harmful" ? "admin.inbox.draft.harmful.go" : "admin.inbox.draft.wrong.go",
          )}
          busy={busy}
          refusal={confirmProblem}
          onCancel={() => setAsking(null)}
          onConfirm={(note) => void mark(asking, note)}
        />
      )}
    </div>
  );
}

export default DraftMark;
