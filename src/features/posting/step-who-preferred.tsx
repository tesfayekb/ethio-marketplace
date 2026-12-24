import { useI18n, type MessageKey } from "@/i18n";

import { Field } from "./field";
import { draftRefusalText } from "./refusal-text";
import {
  CHANNELS,
  channelOf,
  PREFERRED_MESSAGES,
  preferredOf,
  type Preferred,
} from "./same-channels";
import type { Refusal } from "./types";

const CHOICE_LABEL: Readonly<Record<Preferred, MessageKey>> = {
  messages: "post.who.channel.messages",
  phone: "post.who.channel.phone",
  phone2: "post.who.channel.phone2",
  telegram: "post.who.channel.telegram",
  whatsapp: "post.who.channel.whatsapp",
};

/** The contacts a seller may put first: Messages, then each channel shown with a value, in the channels' order. */
export function preferredChoices(pref: Record<string, unknown>): Preferred[] {
  return [
    PREFERRED_MESSAGES,
    ...CHANNELS.filter((channel) => {
      const entry = channelOf(pref, channel);
      return entry.show && entry.value.trim() !== "";
    }),
  ];
}

/**
 * lovable-lx2 part 1 (DEC-722) — "BEST WAY TO REACH YOU", under the posting step's channels: one
 * choice of Messages or a channel buyers are shown, Messages at first. Drawn only while a channel
 * is shown; with none, buyers can only write and nothing is asked. `reset` says the step set the
 * choice back to Messages because its channel was hidden or emptied; the line stands even when the
 * choice itself is no longer drawn.
 */
export function StepWhoPreferred({
  contactPref,
  reset,
  refusal,
  onChoose,
}: {
  contactPref: Record<string, unknown>;
  reset: boolean;
  /** The door's (or this screen's) refusal on `contact_pref.preferred`. */
  refusal: Refusal | null;
  onChoose: (choice: Preferred) => void;
}) {
  const { t, language } = useI18n();
  const drawn = CHANNELS.some((channel) => channelOf(contactPref, channel).show);
  const choices = preferredChoices(contactPref);
  const stored = preferredOf(contactPref);
  const chosen = choices.includes(stored) ? stored : PREFERRED_MESSAGES;
  const resetLine = reset ? (
    <p role="status" data-testid="post-who-preferred-reset" className="text-sm text-foreground">
      {t("post.who.preferred.reset")}
    </p>
  ) : null;
  if (!drawn) return resetLine;
  return (
    <fieldset className="space-y-2" data-testid="post-who-preferred">
      <legend className="text-sm font-medium text-foreground">
        {t("post.who.preferred.label")}
      </legend>
      <p className="text-xs text-muted-foreground">{t("post.who.preferred.help")}</p>
      {choices.map((choice) => (
        <Field
          key={choice}
          id={`post-who-preferred-${choice}`}
          label={t(CHOICE_LABEL[choice])}
          required={false}
          refusal={null}
          layout="choice"
        >
          {(field) => (
            <input
              type="radio"
              {...field}
              name="post-who-preferred"
              data-testid={`post-who-preferred-${choice}`}
              checked={chosen === choice}
              onChange={() => onChoose(choice)}
            />
          )}
        </Field>
      ))}
      {refusal !== null ? (
        <p className="text-sm text-destructive" data-testid="post-who-preferred-refusal">
          {draftRefusalText(refusal, t, language)}
        </p>
      ) : null}
      {resetLine}
    </fieldset>
  );
}

export default StepWhoPreferred;
