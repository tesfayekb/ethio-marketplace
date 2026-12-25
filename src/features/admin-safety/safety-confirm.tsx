import { PenLine, TriangleAlert } from "lucide-react";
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
import type { Refusal, RefusalFamily } from "@/lib/refusal";

import { REASON_MAX, SAFETY_REFUSALS } from "./safety-service";

/**
 * Stage 2 screens, part A — THE AREA'S ONE REASON-AND-CONFIRM PIECE, in the form of PauseConfirm:
 * every write of the area asks for a reason (1 to 500 characters, the doors' `noteRequired` and
 * `noteTooLong`) and a confirm. Cancel sends nothing. The caller runs the write through its page's
 * second-factor guard and hands back the door's refusal in words (`refusal`), or closes the piece.
 *
 * lovable-lx2 part 2a (decision F) — `limits`: an act whose door takes a reason of its own length
 * (the staff desks' 10 to 280 characters) names it, with its own hint and refusal; absent, the
 * area's 1 to 500 as before. `tone`: an act that harms nothing draws the plain header and button.
 * The staff Inbox uses this piece by import.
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
  /** The writer's other fields, drawn above the shared reason. */
  children?: ReactNode;
  /** The reason's own length, where the act's door takes another than 1 to 500. */
  limits?: { min: number; max: number };
  /**
   * With `limits`: the caller's own refusal family, which words `reasonLength` (a family is typed
   * over its doors, so the sentence lives with the act's other refusals). Absent, the area's own.
   */
  family?: RefusalFamily;
  /** `plain` for an act that harms nothing; a dangerous act (the default) is drawn in red. */
  tone?: "danger" | "plain";
  /** The reason's label, where the act asks for another word than "Reason". */
  reasonLabel?: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

type ReasonCode = "noteRequired" | "noteTooLong" | "reasonLength";

/**
 * The reason's own check, before any call: blank, or longer than the doors take; with the act's
 * own limits, anything outside them.
 */
function reasonProblem(
  reason: string,
  limits: { min: number; max: number } | undefined,
): ReasonCode | null {
  const kept = reason.trim();
  if (limits !== undefined)
    return kept.length < limits.min || kept.length > limits.max ? "reasonLength" : null;
  if (kept.length === 0) return "noteRequired";
  if (kept.length > REASON_MAX) return "noteTooLong";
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
  children,
  limits,
  family,
  tone = "danger",
  reasonLabel,
  onConfirm,
}: Omit<SafetyConfirmProps, "open" | "onCancel">) {
  const { t, tv } = useI18n();
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState<ReasonCode | null>(null);
  const local: Refusal | null = missing === null ? null : { field: "reason", reason: missing };
  return (
    <>
      <PanelHeader tone={tone} icon={tone === "danger" ? <TriangleAlert /> : <PenLine />}>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription asChild>
          <div>{body}</div>
        </AlertDialogDescription>
      </PanelHeader>
      <PanelBody>
        <div className="min-w-0 space-y-3">
          {children}
          <Field
            id={`${testid}-reason`}
            field="reason"
            label={reasonLabel ?? t("admin.safety.confirm.reason")}
            required
            hint={
              <p className="text-sm text-muted-foreground">
                {limits === undefined
                  ? tv("admin.safety.confirm.reasonHint", { max: REASON_MAX })
                  : tv("admin.safety.confirm.reasonLimits", limits)}
              </p>
            }
            refusal={local}
            family={family ?? SAFETY_REFUSALS}
            refusalValues={limits ?? { max: REASON_MAX }}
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
          variant={tone === "danger" ? "destructive" : "default"}
          className="min-h-11"
          data-testid={`${testid}-go`}
          disabled={busy}
          onClick={() => {
            const problem = reasonProblem(reason, limits);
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
