import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { MESSAGE_TEXT_MAX, messageLength } from "@/lib/message-limits";
import type { RefusalFamily } from "@/lib/refusal";

/** The box's own limit, worded for the Field's refusal. */
const TOO_LONG: RefusalFamily = { words: { badValue: "messages.composer.tooLong" } };

/** A failed send as the composer draws it: its sentence, Try again when that can work, one step. */
export type ComposerFailure = Readonly<{ words: string; retry: boolean; step: ReactNode }>;

/**
 * LX1 part 1 (INC-1689) — THE COMPOSER: one box and Send. The words stay in the box until the send
 * answers (a failed send keeps them); Enter sends where `enterSends` (never on a phone, where it is
 * a new line), Shift+Enter is always a new line. A text over the route's limit says so and keeps
 * Send closed. `onSend` answers whether the message went. `tools` draws beside Send and may put
 * words into the box: they stay editable and are never sent by themselves.
 *
 * LX1 part 2 — `draft`: a holder of the words outside the composer (the ad page's message sheet),
 * so words typed stay when the composer leaves the screen and comes back, and the holder can read
 * what the box holds. Without it the composer keeps its own words, as before.
 *
 * lovable-lx2 part 1 (DEC-672) — the one box also asks a public question and writes a seller's
 * answer: `under` draws between the box and Send (who sees it, how it will look), `sendLabel`
 * words the button, and `label` names the box where it holds no message: it is drawn above the box,
 * which then carries no "Write a message" placeholder.
 */
export type ComposerDraft = Readonly<{ words: string; onWords: (words: string) => void }>;

export function MessageComposer({
  sending,
  enterSends,
  failure,
  onSend,
  tools,
  draft,
  under,
  label,
  sendLabel,
}: {
  sending: boolean;
  enterSends: boolean;
  failure: ComposerFailure | null;
  onSend: (words: string) => Promise<boolean>;
  /** LX1 part 3 — a control beside Send that may put words into the box (the saved replies). */
  tools?: (put: (words: string) => void) => ReactNode;
  /** LX1 part 2 — the words held outside the composer. */
  draft?: ComposerDraft;
  /** Drawn between the box and Send. */
  under?: ReactNode;
  /** The box's name, where it holds no message. */
  label?: string;
  /** The button's words, where it sends no message. */
  sendLabel?: string;
}) {
  const { t, language } = useI18n();
  const id = useId();
  const [own, setOwn] = useState("");
  const words = draft === undefined ? own : draft.words;
  const setWords = draft === undefined ? setOwn : draft.onWords;
  const latest = useRef(words);
  latest.current = words;
  const tooLong = messageLength(words) > MESSAGE_TEXT_MAX;
  const blank = words.trim() === "";
  const submit = () => {
    if (sending || blank || tooLong) return;
    void onSend(words).then((went) => {
      // Only the words that went are cleared: what was typed meanwhile stays.
      if (went && latest.current === words) setWords("");
    });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (!enterSends) return;
    event.preventDefault();
    submit();
  };
  return (
    <form
      data-testid="message-composer"
      noValidate
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Field
        id={`${id}-words`}
        field="text"
        label={label ?? t("messages.composer.label")}
        labelHidden={label === undefined}
        required={true}
        marked={false}
        // INC-1744 — the limit is the box's own refusal: the box is marked and names it.
        refusal={tooLong ? { field: "text", reason: "badValue" } : null}
        family={TOO_LONG}
        refusalValues={{ max: formatNumber(MESSAGE_TEXT_MAX, language) }}
        refusalTestId="message-too-long"
      >
        {(field) => (
          <Textarea
            {...field}
            data-testid="message-words"
            rows={2}
            {...(label === undefined ? { placeholder: t("messages.composer.placeholder") } : {})}
            value={words}
            onChange={(event) => setWords(event.target.value)}
            onKeyDown={onKeyDown}
          />
        )}
      </Field>
      {under}
      {failure === null ? null : (
        <div
          role="alert"
          data-testid="message-send-failed"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-destructive"
        >
          <span className="min-w-0">{failure.words}</span>
          {failure.retry ? (
            <Button
              type="button"
              variant="outline"
              size="touch"
              data-testid="message-send-retry"
              disabled={sending || blank || tooLong}
              onClick={submit}
            >
              {t("messages.composer.retry")}
            </Button>
          ) : null}
          {failure.step}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {tools === undefined ? null : tools(setWords)}
        <Button
          type="submit"
          size="touch"
          data-testid="message-send"
          disabled={sending || blank || tooLong}
        >
          {sending ? t("messages.composer.sending") : (sendLabel ?? t("messages.composer.send"))}
        </Button>
      </div>
    </form>
  );
}

export default MessageComposer;
