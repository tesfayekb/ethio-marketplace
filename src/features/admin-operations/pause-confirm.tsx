import { TriangleAlert } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { useI18n } from "@/i18n";
import { fill } from "@/lib/refusal";

/**
 * L5 Part A (D3) — TURNING A PAUSE ON ASKS FIRST: it stops a thing for everyone. Cancel sends
 * nothing; the red action hands the choice back. Turning a pause off asks nothing.
 */
export function PauseConfirm({
  name,
  onCancel,
  onConfirm,
}: {
  /** The switch's name in the reader's words; null when nothing is being asked. */
  name: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useI18n();
  return (
    <AlertDialog
      open={name !== null}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <AlertDialogContent bands size="narrow" data-testid="admin-operations-pause-confirm">
        <PanelHeader tone="danger" icon={<TriangleAlert />}>
          <AlertDialogTitle>
            {fill(t("admin.operations.pauses.confirm.title"), { name: name ?? "" })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("admin.operations.pauses.confirm.body")}
          </AlertDialogDescription>
        </PanelHeader>
        <PanelFooter>
          <AlertDialogCancel data-testid="admin-operations-pause-confirm-cancel">
            {t("common.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            tone="destructive"
            data-testid="admin-operations-pause-confirm-yes"
            onClick={onConfirm}
          >
            {t("admin.operations.pauses.confirm.action")}
          </AlertDialogAction>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default PauseConfirm;
