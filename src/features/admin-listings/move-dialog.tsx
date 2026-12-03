import { offered } from "@/i18n/read-with-values";
import { TriangleAlert } from "lucide-react";
import { PanelSubject } from "@/components/ui/dialog-parts-facade";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { CategoryModal } from "@/components/ui/category-modal";
import { useI18n, type MessageKey } from "@/i18n";

import { MOVE_LABEL, MOVE_REASONS, moveProblem, type MoveKind } from "./move-reasons";
import { ReasonNote } from "./reason-note";

/**
 * Bundle 11, the Listings console, turn L2b (D136 4, D137) — the dialog of an
 * admin's move: Remove, Restore or Send back to review, for one listing or for
 * the ticked ones. It asks for the reason (the door's own list for that move)
 * and a note for the seller (required when the reason is Other, at most 500
 * characters — the shared block `ReasonNote`, turn L4a), and says what the move does. The door decides (F3); its refusal
 * is shown here and nothing closes on it (F4).
 *
 * Testids: the dialog `listings-move-dialog` (data-kind), the reasons
 * `listings-move-reason-<reason>`, the note `listings-move-note`, the problem
 * line `listings-move-problem`, Cancel `listings-move-cancel`, the move
 * `listings-move-confirm`.
 */

const TITLE: Record<MoveKind, { one: MessageKey; many: MessageKey }> = {
  remove: {
    one: "admin.listings.move.remove.title",
    many: "admin.listings.move.remove.titleMany",
  },
  restore: {
    one: "admin.listings.move.restore.title",
    many: "admin.listings.move.restore.titleMany",
  },
  send_back: {
    one: "admin.listings.move.sendBack.title",
    many: "admin.listings.move.sendBack.title",
  },
};

const HINT: Record<MoveKind, MessageKey> = {
  remove: "admin.listings.move.remove.hint",
  restore: "admin.listings.move.restore.hint",
  send_back: "admin.listings.move.sendBack.hint",
};

export interface MoveDialogProps {
  kind: MoveKind;
  count: number;
  subjectTitle?: string;
  busy: boolean;
  /** The door's refusal, already translated; null when there is none. */
  refusal: string | null;
  onCancel: () => void;
  onConfirm: (reason: string, note: string) => void;
}

export function MoveDialog({
  subjectTitle,
  kind,
  count,
  busy,
  refusal,
  onCancel,
  onConfirm,
}: MoveDialogProps) {
  const { t, tv } = useI18n();
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState<MessageKey | null>(null);
  const title = count > 1 ? TITLE[kind].many : TITLE[kind].one;

  return (
    <CategoryModal
      testid="listings-move-dialog"
      openedBy={`move-${kind}`}
      title={tv(title, offered({ count }))}
      onClose={() => {
        if (!busy) onCancel();
      }}
      description={t(HINT[kind])}
      size="default"
      subject={subjectTitle === undefined ? undefined : <PanelSubject title={subjectTitle} />}
      tone={kind === "remove" ? "danger" : "confirm"}
      icon={<TriangleAlert />}
      footer={
        <>
          {" "}
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid="listings-move-cancel"
            disabled={busy}
            onClick={onCancel}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            size="touch"
            variant={kind === "remove" ? "destructive" : "default"}
            data-testid="listings-move-confirm"
            disabled={busy}
            onClick={() => {
              const missing = moveProblem(reason, note);
              if (missing !== null) {
                setProblem(missing);
                return;
              }
              onConfirm(reason, note.trim());
            }}
          >
            {t(MOVE_LABEL[kind])}
          </Button>{" "}
        </>
      }
    >
      <div data-kind={kind} className="min-w-0 space-y-3">
        <ReasonNote
          testid="listings-move"
          reasons={MOVE_REASONS[kind]}
          reason={reason}
          note={note}
          problem={problem}
          onReason={(value) => {
            setReason(value);
            setProblem(null);
          }}
          onNote={(value) => {
            setNote(value);
            setProblem(null);
          }}
        />
        {problem !== null || refusal !== null ? (
          <p
            role="alert"
            id="listings-move-problem"
            data-testid="listings-move-problem"
            className="text-sm text-destructive"
          >
            {problem !== null ? t(problem) : refusal}
          </p>
        ) : null}
      </div>
    </CategoryModal>
  );
}

export default MoveDialog;
