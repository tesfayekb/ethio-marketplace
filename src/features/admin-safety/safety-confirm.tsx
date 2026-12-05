import { TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Field } from "@/components/forms/field";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import type { Refusal } from "@/lib/refusal";

import { REASON_MAX } from "./safety-service";

/**
 * Stage 2 screens, part A — THE AREA'S ONE REASON-AND-CONFIRM PIECE, in the form of PauseConfirm:
 * every write of the area asks for a reason (1 to 500 characters, the doors' `noteRequired` and
 * `noteTooLong`) and a confirm. Cancel sends nothing. The caller runs the write through its page's
 * second-factor guard and hands back the door's refusal in words (`refusal`), or closes the piece.
 *
 * Testids, from `testid`: the dialog `<testid>`, the reason `<testid>-reason`, its refusal
 * `<testid>-reason-refusal`, the door's words `<testid>-problem`, the action `<testid>-go`.
 */
export interface SafetyConfirmProps {
  testid: string;
  open: boolean;
  title: string;
  body: ReactNode;
  /** The action's label, two or three words. */
  action: string;
  busy: boolean;
  /** The door's refusal in words; null when there is none. */
  refusal: string | null;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

/** The reason's own words (the form's check, before any call). */
const REASON_WORDS = {
  words: {
    reasonRequired: "admin.safety.confirm.reasonRequired",
    reasonTooLong: "admin.safety.confirm.reasonTooLong",
  },
} as const satisfies DoorFamily<{
  doors: "admin_screening_overview";
  also: { reasonRequired: "formGate"; reasonTooLong: "formGate" };
  generic: {
    unknownDial: "the reason's own words answer no door; the overview's code is said by the generic words";
  };
}>;

type ReasonCode = keyof typeof REASON_WORDS.words;

/** The reason's own check, before any call: blank, or longer than the doors take. */
export function reasonProblem(reason: string): ReasonCode | null {
  const kept = reason.trim();
  if (kept.length === 0) return "reasonRequired";
  if (kept.length > REASON_MAX) return "reasonTooLong";
  return null;
}

/** The body lives inside the dialog's content, so a closed piece forgets its reason. */
function ConfirmBody({
  testid,
  title,
  body,
  action,
  busy,
  refusal,
  onConfirm,
}: Omit<SafetyConfirmProps, "open" | "onCancel">) {
  const { t, tv } = useI18n();
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState<ReasonCode | null>(null);
  const local: Refusal | null = missing === null ? null : { field: "reason", reason: missing };
  return (
    <>
      <PanelHeader tone="danger" icon={<TriangleAlert />}>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription asChild>
          <div>{body}</div>
        </AlertDialogDescription>
      </PanelHeader>
      <PanelBody>
        <div className="min-w-0 space-y-3">
          <Field
            id={`${testid}-reason`}
            field="reason"
            label={t("admin.safety.confirm.reason")}
            required
            hint={
              <p className="text-sm text-muted-foreground">
                {tv("admin.safety.confirm.reasonHint", { max: REASON_MAX })}
              </p>
            }
            refusal={local}
            family={REASON_WORDS}
            refusalValues={{ max: REASON_MAX }}
            testId={`${testid}-reason-field`}
            refusalTestId={`${testid}-reason-refusal`}
          >
            {(control) => (
              <Textarea
                {...control}
                data-testid={`${testid}-reason`}
                value={reason}
                rows={3}
                disabled={busy}
                onChange={(event) => {
                  setReason(event.target.value);
                  setMissing(null);
                }}
              />
            )}
          </Field>
          <ActionMessage tone="error" testid={`${testid}-problem`} text={refusal} />
        </div>
      </PanelBody>
      <PanelFooter>
        <AlertDialogCancel disabled={busy} data-testid={`${testid}-cancel`}>
          {t("common.cancel")}
        </AlertDialogCancel>
        <Button
          type="button"
          variant="destructive"
          className="min-h-11"
          data-testid={`${testid}-go`}
          disabled={busy}
          onClick={() => {
            const problem = reasonProblem(reason);
            if (problem !== null) {
              setMissing(problem);
              return;
            }
            onConfirm(reason.trim());
          }}
        >
          {action}
        </Button>
      </PanelFooter>
    </>
  );
}

export function SafetyConfirm({ open, onCancel, ...body }: SafetyConfirmProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !body.busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid={body.testid} bands size="narrow">
        <ConfirmBody {...body} />
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default SafetyConfirm;
