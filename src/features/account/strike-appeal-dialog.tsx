import { Scale } from "lucide-react";
import { useId, useState } from "react";

import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Textarea } from "@/components/ui/textarea";
import { ActionFailure } from "@/features/messages/action-failure";
import { appealStrike } from "@/features/messages/messages-service";
import { STRIKE_APPEAL_MAX, STRIKE_APPEAL_REFUSALS } from "@/features/messages/safety-refusals";
import { useI18n } from "@/i18n";
import { hasForeignLink } from "@/lib/links";
import { refusalCode } from "@/lib/refusal";

/** The refusals that end the appeal: nothing in the box can change them. */
const FINAL = [
  "alreadyAppealed",
  "appealWindowClosed",
  "severeNoAppeal",
  "notRefused",
  "personDecided",
];

/**
 * LX1 part 3 — THE APPEAL OF A MESSAGES STRIKE: one sentence of at most 500 characters, as plain
 * text, sent to `appeal_strike`. Sent, it says so. A refusal says what happened with one next
 * step: a sentence the door refuses is mended in the box; a refusal that ends the appeal offers
 * Close, which reads the standing again; any other failure keeps the sentence with Try again.
 * Mounted afresh on each opening.
 */
export function StrikeAppealDialog({
  strike,
  rule,
  open,
  onOpenChange,
  onSent,
  onReread,
}: {
  strike: string;
  /** The strike's rule, in the reader's words. */
  rule: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: () => void;
  /** The appeal is over for this strike: the standing reads again. */
  onReread: () => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const [sentence, setSentence] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [sent, setSent] = useState(false);
  const length = sentence.trim().length;
  const over = length > STRIKE_APPEAL_MAX;
  const linked = hasForeignLink(sentence);
  const code = failure === undefined ? null : refusalCode(failure);
  const final = code !== null && FINAL.includes(code);
  const send = async () => {
    if (busy || length === 0 || over) return;
    setBusy(true);
    setFailure(undefined);
    try {
      await appealStrike(strike, sentence.trim());
    } catch (error) {
      setFailure(error);
      setBusy(false);
      return;
    }
    setBusy(false);
    setSent(true);
    onSent();
  };
  /** Closing after a refusal that ends the appeal reads the standing again, however it is closed. */
  const close = () => {
    onOpenChange(false);
    if (final) onReread();
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) onOpenChange(true);
        else if (!busy) close();
      }}
    >
      <DialogContent bands data-testid="standing-appeal-dialog">
        <PanelHeader icon={<Scale />}>
          <DialogTitle>{t("standing.appeal.title")}</DialogTitle>
          <DialogDescription>{rule}</DialogDescription>
        </PanelHeader>
        <PanelBody>
          {sent ? (
            <p role="status" data-testid="standing-appeal-sent" className="text-sm">
              {t("standing.appeal.sent")}
            </p>
          ) : (
            <>
              {final ? null : (
                <Field
                  id={`${id}-sentence`}
                  field="sentence"
                  label={t("standing.appeal.label")}
                  required={true}
                  marked={false}
                  // INC-1744 — the limit is the box's own refusal.
                  refusal={
                    over
                      ? { field: "sentence", reason: "badValue" }
                      : linked
                        ? { field: "sentence", reason: "linkNotAllowed" }
                        : null
                  }
                  family={{
                    words: {
                      badValue: "standing.appeal.refused.badSentence",
                      linkNotAllowed: "messages.refused.linkNotAllowed",
                    },
                  }}
                  refusalTestId="standing-appeal-too-long"
                >
                  {(field) => (
                    <Textarea
                      {...field}
                      data-testid="standing-appeal-sentence"
                      rows={3}
                      value={sentence}
                      disabled={busy}
                      onChange={(event) => setSentence(event.target.value)}
                    />
                  )}
                </Field>
              )}
              {failure === undefined ? null : (
                <ActionFailure
                  failure={failure}
                  family={STRIKE_APPEAL_REFUSALS}
                  testid="standing-appeal-failed"
                  onRetry={() => void send()}
                />
              )}
            </>
          )}
        </PanelBody>
        <PanelFooter>
          {sent || final ? (
            <Button type="button" size="touch" data-testid="standing-appeal-close" onClick={close}>
              {t("common.close")}
            </Button>
          ) : (
            <>
              <Button
                type="button"
                size="touch"
                variant="outline"
                data-testid="standing-appeal-cancel"
                disabled={busy}
                onClick={close}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                size="touch"
                data-testid="standing-appeal-send"
                disabled={busy || length === 0 || over || linked}
                onClick={() => void send()}
              >
                {t(busy ? "standing.appeal.sending" : "standing.appeal.send")}
              </Button>
            </>
          )}
        </PanelFooter>
      </DialogContent>
    </Dialog>
  );
}

export default StrikeAppealDialog;
