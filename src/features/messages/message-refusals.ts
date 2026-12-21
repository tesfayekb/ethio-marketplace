import { rateRead } from "@/components/shell/failure-reason";
import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal, refusalCode, refusalText } from "@/lib/refusal";

/**
 * LX1 part 1 (INC-1689) — THE CONVERSATIONS' REFUSALS, worded once for the one reader (DEC-339,
 * CF-MSG-8). The doors this part calls answer `conversationNotFound`; the send route answers the
 * gate's words (`blocked`, `conversationEnded`, `frozen`, `messagingClosed`, `messagingLimited`,
 * `noPublicName`), declared `also: route`. The dial (`rateLimited`, a gate code) draws the shared
 * rate words with its time. Every other code draws the family's generic.
 */
export const MESSAGE_REFUSALS = {
  words: {
    // INC-1339 — a conversation that is not there (or not the caller's) is gone, never "try again".
    conversationNotFound: "failure.gone",
    blocked: "messages.refused.blocked",
    conversationEnded: "messages.refused.conversationEnded",
    frozen: "messages.refused.frozen",
    messagingClosed: "messages.refused.messagingClosed",
    messagingLimited: "messages.refused.messagingLimited",
    noPublicName: "messages.refused.noPublicName",
  },
  // The limit's words that say WHEN, for an end still to come.
  when: { messagingLimited: "messages.refused.messagingLimitedWhen" },
  generic: "messages.refused.generic",
} as const satisfies DoorFamily<{
  doors: "my_conversations" | "conversation_messages" | "conversation_seen";
  also: {
    blocked: "route";
    conversationEnded: "route";
    frozen: "route";
    messagingClosed: "route";
    messagingLimited: "route";
    noPublicName: "route";
  };
  unreachable: {
    badValue: "the service sends a role of the two, a fixed limit, a next pair the door answered, a conversation id the address check shaped as a uuid and a sequence number a read answered";
    unknownDial: "met only when the messaging dials' site row is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

/** The one next step a refused send offers. */
export type SendStep = "notifications" | "setName" | "allMessages" | "viewAd" | "retry";

const STEPS: Readonly<Record<string, SendStep>> = {
  blocked: "allMessages",
  conversationEnded: "allMessages",
  conversationNotFound: "allMessages",
  frozen: "notifications",
  messagingLimited: "notifications",
  messagingClosed: "viewAd",
  noPublicName: "setName",
};

export type SendRefusal = Readonly<{
  /** The family's code, `rateLimited`, or null for a failure that names none the family words. */
  code: string | null;
  step: SendStep;
  /** The sentence, in the reader's language. */
  words: (t: (key: MessageKey) => string, language: string) => string;
}>;

/** A failed send, read once: its sentence and its one next step (Try again when none is named). */
export function sendRefusal(failure: unknown): SendRefusal {
  const code = refusalCode(failure);
  if (code === "rateLimited")
    return {
      code,
      step: "retry",
      words: (t, language) => refusalText(rateRead(failure), t, undefined, language),
    };
  const read = readRefusal(failure, MESSAGE_REFUSALS);
  const step = code === null || read.branch !== "family" ? undefined : STEPS[code];
  return {
    code: step === undefined ? null : code,
    step: step ?? "retry",
    words: (t, language) => refusalText(read, t, undefined, language),
  };
}
