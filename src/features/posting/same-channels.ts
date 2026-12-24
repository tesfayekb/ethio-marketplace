/** Bundle 2 Q2 — `phone2` is the optional second phone, revealed on request. */
export const CHANNELS = ["phone", "phone2", "telegram", "whatsapp"] as const;
export type Channel = (typeof CHANNELS)[number];

export function channelOf(
  pref: Record<string, unknown>,
  channel: Channel,
): { show: boolean; value: string } {
  const entry = pref[channel];
  if (entry === null || typeof entry !== "object") return { show: false, value: "" };
  const row = entry as Record<string, unknown>;
  return {
    show: row["show"] === true,
    value: typeof row["value"] === "string" ? row["value"] : "",
  };
}

/** DEC-722 — the contact a seller puts first: Messages, or one of the channels. */
export const PREFERRED_MESSAGES = "messages";
export type Preferred = typeof PREFERRED_MESSAGES | Channel;

/**
 * DEC-722 — the stored choice of the contact buyers see first. An absent key, the word `messages`
 * and anything that is not a channel read alike, as Messages (`listing_preferred_contact`).
 */
export function preferredOf(pref: Record<string, unknown>): Preferred {
  const stored = pref["preferred"];
  return CHANNELS.find((channel) => channel === stored) ?? PREFERRED_MESSAGES;
}

/**
 * DEC-722 — the choice written into a contact object: a channel is stored under `preferred`,
 * Messages takes the key out, so an ad saved before the choice existed keeps its bytes.
 */
export function withPreferred(
  pref: Record<string, unknown>,
  choice: Preferred,
): Record<string, unknown> {
  const { preferred: _dropped, ...rest } = pref;
  return choice === PREFERRED_MESSAGES ? rest : { ...rest, preferred: choice };
}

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
 * Bundle 4 step 23 — the channels compared the way the profile keeps them:
 * each channel's value and show switch, and the contact put first (DEC-722: absent equals
 * Messages). Equal channels make no identity call.
 */
export function sameChannels(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  if (preferredOf(a) !== preferredOf(b)) return false;
  return CHANNELS.every((channel) => {
    const left = channelOf(a, channel);
    const right = channelOf(b, channel);
    return left.value === right.value && left.show === right.show;
  });
}
