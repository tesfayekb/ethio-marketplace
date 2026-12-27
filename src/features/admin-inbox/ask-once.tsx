import type { ReactNode } from "react";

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
import { useI18n } from "@/i18n";

/**
 * lovable-lx7 — AN ACT THAT ASKS ONCE and takes no reason (replace the typed words, drop a
 * suggested answer, delete a note): what it does, Cancel, and the act. Cancel does nothing. The
 * door's refusal stands above the buttons and the piece stays open.
 *
 * Testids, from `testid`: the dialog `<testid>`, the refusal `<testid>-problem`, Cancel
 * `<testid>-cancel`, the act `<testid>-go`.
 */
export function AskOnce({
  testid,
  title,
  body,
  action,
  tone = "plain",
  busy,
  refusal,
  onCancel,
  onConfirm,
}: {
  testid: string;
  title: string;
  body: ReactNode;
  /** The act's label, two or three words. */
  action: string;
  tone?: "danger" | "plain";
  busy: boolean;
  refusal: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useI18n();
  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
    >
      <AlertDialogContent data-testid={testid} bands size="narrow">
        <PanelHeader tone={tone}>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="min-w-0 space-y-1">{body}</div>
          </AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <ActionMessage tone="error" testid={`${testid}-problem`} text={refusal} />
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
            onClick={onConfirm}
          >
            {action}
          </Button>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default AskOnce;
