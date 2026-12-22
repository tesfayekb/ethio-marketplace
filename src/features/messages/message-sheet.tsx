import { MessageSquare } from "lucide-react";
import { Suspense, useState } from "react";

import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { StringsLayerGate } from "@/components/shell/strings-layer-gate";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import { resilientLazy } from "@/lib/resilient-lazy";

import type { MessageSheetBodyProps, SheetSent } from "./message-sheet-body";

function BodyUnreachable() {
  return (
    <LoadFailedHere
      testid="message-sheet-failed"
      refreshTestid="message-sheet-refresh"
      className="min-h-40 justify-center gap-3"
    />
  );
}

const MessageSheetBody = resilientLazy<MessageSheetBodyProps>(
  () => import("./message-sheet-body").then((module) => module.MessageSheetBody),
  "the message sheet's body",
  BodyUnreachable,
  { inPlace: true },
);

export type MessageSheetProps = Omit<
  MessageSheetBodyProps,
  "draft" | "sent" | "onSent" | "onClose"
> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * LX1 part 2 (DEC-658) — "MESSAGE THE SELLER", ON THE AD ITSELF: a sheet on a phone, a dialog from
 * 768 px. This piece draws the surface with its title and description at once (two base keys) and
 * asks for the `member` strings layer around its body (DEC-718), which arrives by `import()`: the
 * first-message note, the starters, the composer, what became of a sent message, and the other
 * ways to reach the seller. The words typed and the sent message are held here, above the surface,
 * so closing the sheet and opening it again finds them as they were, until the page is left.
 */
export function MessageSheet({ open, onOpenChange, ...body }: MessageSheetProps) {
  const { t } = useI18n();
  const [words, setWords] = useState("");
  const [sent, setSent] = useState<SheetSent | null>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <DialogContent bands phone="sheet" data-testid="message-sheet">
          <PanelHeader icon={<MessageSquare />}>
            <DialogTitle>{t("adPage.message.title")}</DialogTitle>
            <DialogDescription>{t("adPage.message.description")}</DialogDescription>
          </PanelHeader>
          <PanelBody end>
            <StringsLayerGate layers={["member"]}>
              <Suspense
                fallback={
                  <div className="flex justify-center py-12">
                    <LoadingState shape="spinner" label={t("common.loading")} />
                  </div>
                }
              >
                <MessageSheetBody
                  {...body}
                  draft={{ words, onWords: setWords }}
                  sent={sent}
                  onSent={setSent}
                  onClose={() => onOpenChange(false)}
                />
              </Suspense>
            </StringsLayerGate>
          </PanelBody>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

export default MessageSheet;
