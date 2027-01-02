import { MessageSquare } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";

import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { StringsLayerGate } from "@/components/shell/strings-layer-gate";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { LoadingState } from "@/components/ui/loading-state";
import { readPublicName } from "@/features/seller/seller-review";
import { useI18n } from "@/i18n";
import { errorText } from "@/lib/error-text";
import { resilientLazy } from "@/lib/resilient-lazy";

import type { AskChoice, MessageSheetBodyProps, SheetSent } from "./message-sheet-body";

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

function TalkUnreachable() {
  return (
    <LoadFailedHere
      testid="message-sheet-talk-failed"
      refreshTestid="message-sheet-talk-refresh"
      className="min-h-24 justify-center"
    />
  );
}

// INC-1824: fetched only for a person who has written about this ad.
const SheetTalk = resilientLazy(
  () => import("./message-sheet-talk").then((module) => module.MessageSheetTalk),
  "the talk in the message sheet",
  TalkUnreachable,
  { inPlace: true },
);

export type MessageSheetProps = Omit<
  MessageSheetBodyProps,
  | "draft"
  | "sent"
  | "onSent"
  | "onClose"
  | "choice"
  | "onChoice"
  | "asked"
  | "onAsked"
  | "publicName"
  | "talk"
> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * DEC-672 — how the sheet was opened last: `at` changes with every opening, and `choice` is
   * what that opening chose (Ask seller opens with Public question). Absent: Private message.
   */
  opening?: Readonly<{ at: number; choice: AskChoice }>;
};

/**
 * The person's own public name for the public question's card, asked once, when Public question
 * is first chosen. Null until it is known and when the person has none; a failed read is logged
 * and the card shows the words with no name (the send's own answer leads to Set public name).
 */
function usePublicName(wanted: boolean): string | null {
  const [name, setName] = useState<string | null>(null);
  const asked = useRef(false);
  useEffect(() => {
    if (!wanted || asked.current) return;
    asked.current = true;
    void readPublicName().then(setName, (error: unknown) =>
      console.warn(`[messages] my_seller_line: ${errorText(error)}`),
    );
  }, [wanted]);
  return name;
}

/**
 * LX1 part 2 (DEC-658) — "MESSAGE THE SELLER", ON THE AD ITSELF: a sheet on a phone, a dialog from
 * 768 px. This piece draws the surface with its title and description at once (two base keys) and
 * asks for the `member` strings layer around its body (DEC-718), which arrives by `import()`: the
 * first-message note, the starters, the composer, what became of a sent message, and the other
 * ways to reach the seller. The words typed and the sent message are held here, above the surface,
 * so closing the sheet and opening it again finds them as they were, until the page is left.
 *
 * lovable-lx2 part 1 (DEC-672) — the choice of a private message or a public question and whether
 * a question was sent are held here too.
 */
export function MessageSheet({ open, onOpenChange, opening, ...body }: MessageSheetProps) {
  const { t } = useI18n();
  const [words, setWords] = useState("");
  const [sent, setSent] = useState<SheetSent | null>(null);
  const [choice, setChoice] = useState<AskChoice>(opening?.choice ?? "private");
  const [asked, setAsked] = useState(false);
  const openedAt = opening?.at;
  const openedAs = opening?.choice;
  useEffect(() => {
    if (openedAs === undefined) return;
    setChoice(openedAs);
    // A new opening starts from its own choice: the line of a question already sent has been read.
    setAsked(false);
  }, [openedAt, openedAs]);
  const publicName = usePublicName(open && choice === "public");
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
                  choice={choice}
                  onChoice={setChoice}
                  asked={asked}
                  onAsked={() => setAsked(true)}
                  publicName={publicName}
                  onClose={() => onOpenChange(false)}
                  talk={(conversation) => (
                    <Suspense
                      fallback={
                        <LoadingState
                          label={t("common.loading")}
                          shape="rows"
                          testid="message-sheet-talk-loading"
                        />
                      }
                    >
                      <SheetTalk conversation={conversation} onClose={() => onOpenChange(false)} />
                    </Suspense>
                  )}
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
