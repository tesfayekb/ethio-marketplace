import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n, type MessageKey } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { hasForeignLink } from "@/lib/links";
import { MESSAGE_TEXT_MAX, messageLength } from "@/lib/message-limits";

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
 *
 * lovable-lx2 part 2b — and it writes to the staff: a request, a letter written again, the appeal
 * of a pause. `limit` gives the box another length than a message's, with its own sentence (the
 * least is said only once Send is pressed short of it, and nothing is sent); `above` draws the
 * form's other answers before the box, inside the one form. The limit is the box's own refusal
 * (INC-1744): the box is marked and names it.
 */
export type ComposerLimit = Readonly<{ min?: number; max: number; sentence: MessageKey }>;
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
  limit,
  above,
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
  /** The box's own length, where it holds no message. */
  limit?: ComposerLimit;
  /** The form's other answers, drawn before the box. */
  above?: ReactNode;
}) {
  const { t, language } = useI18n();
  const id = useId();
  const [own, setOwn] = useState("");
  const words = draft === undefined ? own : draft.words;
  const setWords = draft === undefined ? setOwn : draft.onWords;
  const latest = useRef(words);
  latest.current = words;
  const max = limit?.max ?? MESSAGE_TEXT_MAX;
  const min = limit?.min ?? 1;
  const tooLong = messageLength(words) > max;
  // DEC-739 — a link off the site is refused in the box, before Send.
  const linked = hasForeignLink(words);
  const blank = words.trim() === "";
  // The words Send was pressed with while short of the least: said until they change.
  const [short, setShort] = useState<string | null>(null);
  const tooShort = short !== null && short === words;
  const submit = () => {
    if (sending || blank || tooLong || linked) return;
    if (messageLength(words) < min) {
      setShort(words);
      return;
    }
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
      {above}
      <Field
        id={`${id}-words`}
        field="text"
        label={label ?? t("messages.composer.label")}
        labelHidden={label === undefined}
        required={true}
        marked={false}
        // INC-1744 — the limit is the box's own refusal: the box is marked and names it.
        refusal={
          tooLong || tooShort
            ? { field: "text", reason: "badValue" }
            : linked
              ? { field: "text", reason: "linkNotAllowed" }
              : null
        }
        family={{
          words: {
            badValue: limit?.sentence ?? "messages.composer.tooLong",
            linkNotAllowed: "messages.refused.linkNotAllowed",
          },
        }}
        refusalValues={{ min: formatNumber(min, language), max: formatNumber(max, language) }}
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
              disabled={sending || blank || tooLong || linked}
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
          disabled={sending || blank || tooLong || linked}
        >
          {sending ? t("messages.composer.sending") : (sendLabel ?? t("messages.composer.send"))}
        </Button>
      </div>
    </form>
  );
}

export default MessageComposer;
