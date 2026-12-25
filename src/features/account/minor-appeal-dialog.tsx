import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { minorAppealRefusal } from "@/features/contact/contact-refusals";
import { CONTACT_LIMITS, openMinorAppeal } from "@/features/contact/contact-service";
import {
  MessageComposer,
  type ComposerFailure,
  type ComposerLimit,
} from "@/features/messages/message-composer";
import { STANDING_KEY } from "@/features/messages/message-keys";
import { SendStep } from "@/features/messages/send-step";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

const APPEAL_LIMIT: ComposerLimit = {
  min: CONTACT_LIMITS.appealMin,
  max: CONTACT_LIMITS.appealMax,
  sentence: "paused.appeal.limits",
};

/** lovable-lx2 part 3, item 17 — the pause's appeal box and call arrive only when requested, never with Account. */
export function MinorAppealDialog({
  open,
  onOpenChange,
  onSent,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: (answer: string) => void;
}) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const busy = useRef(false);
  const send = async (words: string): Promise<boolean> => {
    // A double tap sends once: the second finds the first still on its way.
    if (busy.current) return false;
    busy.current = true;
    setSending(true);
    setFailure(undefined);
    try {
      const answer = await openMinorAppeal(words.trim());
      onSent(answer);
      onOpenChange(false);
      void refreshAfterWrite(client, { queryKey: STANDING_KEY });
      return true;
    } catch (error) {
      // The standing changed under the box: it reads again and the section draws what is true.
      if (minorAppealRefusal(error).step === "reload") {
        void refreshAfterWrite(client, { queryKey: STANDING_KEY });
        onOpenChange(false);
      } else setFailure(error);
      return false;
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const composerFailure = ((): ComposerFailure | null => {
    if (failure === undefined) return null;
    const refusal = minorAppealRefusal(failure);
    return {
      words: refusal.words(t, language),
      retry: refusal.step === "retry",
      step: <SendStep step={refusal.step} prefix="paused" />,
    };
  })();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!busy.current) onOpenChange(next);
      }}
    >
      <DialogContent bands data-testid="account-paused-appeal-dialog">
        <PanelHeader>
          <DialogTitle>{t("standing.appeal.open")}</DialogTitle>
          <DialogDescription>{t("paused.appeal.label")}</DialogDescription>
        </PanelHeader>
        <PanelBody end>
          <MessageComposer
            sending={sending}
            enterSends={false}
            failure={composerFailure}
            onSend={send}
            label={t("paused.appeal.label")}
            sendLabel={t("paused.appeal.send")}
            limit={APPEAL_LIMIT}
          />
        </PanelBody>
      </DialogContent>
    </Dialog>
  );
}

export default MinorAppealDialog;
