import { Link } from "@tanstack/react-router";
import { Ban, CircleSlash } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { useI18n } from "@/i18n";

import { ActionFailure } from "./action-failure";
import type { MessagesPath } from "./conversation-row";
import { blockConversation, endConversation } from "./messages-service";
import { BLOCK_REFUSALS, END_REFUSALS } from "./safety-refusals";

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/**
 * LX1 part 3 — THE CONFIRM BEFORE A BLOCK OR AN END. Block: the other person cannot message the
 * caller about any ad, and only support undoes it. End: neither can send more here, with no
 * penalty. Yes sends the door; a refusal or a failure keeps the dialog open with its words and
 * its one next step; done closes it and the conversation reads again. Fetched when first opened,
 * so it draws through Dialog, the top layer a late part may take (INC-1200).
 */
export function ConversationConfirm({
  kind,
  conversation,
  name,
  listPath,
  open,
  onOpenChange,
  onDone,
}: {
  kind: "block" | "end";
  conversation: string;
  /** The other person's public name, or null. */
  name: string | null;
  listPath: MessagesPath;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The door answered (done, or nothing left to change): the conversation reads again. */
  onDone: () => void;
}) {
  const { t, tv } = useI18n();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const block = kind === "block";
  const run = async () => {
    setBusy(true);
    setFailure(undefined);
    try {
      await (block ? blockConversation(conversation) : endConversation(conversation));
    } catch (error) {
      setFailure(error);
      setBusy(false);
      return;
    }
    setBusy(false);
    onOpenChange(false);
    onDone();
  };
  const close = () => {
    onOpenChange(false);
    onDone();
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onOpenChange(false);
      }}
    >
      {open ? (
        <DialogContent bands size="narrow" data-testid={`conversation-${kind}-confirm`}>
          <PanelHeader tone="confirm" icon={block ? <Ban /> : <CircleSlash />}>
            <DialogTitle>
              {block
                ? name === null
                  ? t("messages.block.titleNoName")
                  : tv("messages.block.title", { name })
                : t("messages.end.title")}
            </DialogTitle>
            <DialogDescription>
              {t(block ? "messages.block.body" : "messages.end.body")}
            </DialogDescription>
          </PanelHeader>
          {failure === undefined ? null : (
            <PanelBody>
              <ActionFailure
                failure={failure}
                family={block ? BLOCK_REFUSALS : END_REFUSALS}
                testid={`conversation-${kind}-failed`}
                onRetry={() => void run()}
                steps={{
                  nothingChanged: (
                    <Button
                      type="button"
                      variant="outline"
                      size="touch"
                      data-testid={`conversation-${kind}-close`}
                      onClick={close}
                    >
                      {t("common.close")}
                    </Button>
                  ),
                  conversationNotFound: (
                    <Link
                      to={listPath}
                      data-testid={`conversation-${kind}-all`}
                      className={STEP_LINK}
                    >
                      {t("messages.back")}
                    </Link>
                  ),
                }}
              />
            </PanelBody>
          )}
          <PanelFooter>
            <Button
              type="button"
              variant="outline"
              size="touch"
              data-testid={`conversation-${kind}-cancel`}
              disabled={busy}
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              size="touch"
              data-testid={`conversation-${kind}-yes`}
              disabled={busy}
              onClick={() => void run()}
            >
              {t(block ? "messages.block.yes" : "messages.end.yes")}
            </Button>
          </PanelFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

export default ConversationConfirm;
