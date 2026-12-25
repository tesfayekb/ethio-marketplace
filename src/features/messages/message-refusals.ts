import { rateRead } from "@/components/shell/failure-reason";
import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import { formatNumber } from "@/lib/format";
import { MESSAGE_TEXT_MAX } from "@/lib/message-limits";
import { ownValue } from "@/lib/own-key";
import { readRefusal, refusalCode, refusalText, type RefusalFamily } from "@/lib/refusal";

/**
 * LX1 part 1 (INC-1689) — THE CONVERSATIONS' REFUSALS, worded once for the one reader (DEC-339,
 * CF-MSG-8). The doors this part calls answer `conversationNotFound`; the send route answers the
 * gate's words (`blocked`, `conversationEnded`, `frozen`, `messagingClosed`, `messagingLimited`,
 * `noPublicName`), declared `also: route`. The dial (`rateLimited`, a gate code) draws the shared
 * rate words with its time. Every other code draws the family's generic.
 *
 * LX1 part 2 — the route's remaining answers have their words too: the ad gone, messaging paused,
 * a deactivated account, and the five text rules (the limit, a link, a card number, a bank account,
 * a code or password), each of which the person mends in the box. `acceptanceRequired` has no
 * sentence here: every screen that sends a message goes to the acceptance screen with it.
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
    listingNotAvailable: "messages.refused.listingNotAvailable",
    paused: "messages.refused.paused",
    accountDeactivated: "messages.refused.accountDeactivated",
    badValue: "messages.refused.badValue",
    linkNotAllowed: "messages.refused.linkNotAllowed",
    cardNumber: "messages.refused.cardNumber",
    bankAccount: "messages.refused.bankAccount",
    secretCode: "messages.refused.secretCode",
    // lovable-lx2 part 1 — a closed shop takes no message (`message_gate`).
    shopClosed: "messages.refused.shopClosed",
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
    listingNotAvailable: "route";
    paused: "route";
    linkNotAllowed: "route";
    cardNumber: "route";
    bankAccount: "route";
    secretCode: "route";
    shopClosed: "route";
  };
  unreachable: {
    unknownDial: "met only when the messaging dials' site row is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

/**
 * The one next step a refused send offers. `mend`: the words stay in the box and the person
 * changes them, no button beside Send. `leave`: nothing here can work any more (the sheet offers
 * Close, a conversation the way back to its list). `none`: the sentence says the step itself.
 * `reload`: the list the action came from reads itself again (a question someone else answered).
 * `requests`: My requests, where a request that is no longer there is looked for.
 * The one component that draws a step is send-step.tsx.
 */
export type SendStep =
  | "reload"
  | "requests"
  | "notifications"
  | "setName"
  | "allMessages"
  | "viewAd"
  | "retry"
  | "mend"
  | "leave"
  | "none";

export const STEPS: Readonly<Record<string, SendStep>> = {
  blocked: "allMessages",
  conversationEnded: "allMessages",
  conversationNotFound: "allMessages",
  frozen: "notifications",
  messagingLimited: "notifications",
  messagingClosed: "viewAd",
  noPublicName: "setName",
  listingNotAvailable: "leave",
  paused: "retry",
  accountDeactivated: "none",
  badValue: "mend",
  linkNotAllowed: "mend",
  cardNumber: "mend",
  bankAccount: "mend",
  secretCode: "mend",
  shopClosed: "leave",
};

/** The limits a refusal's sentence may name: a message's own unless the caller's box has others. */
export type SendLimits = Readonly<{ min?: number; max: number }>;
const MESSAGE_LIMITS: SendLimits = { max: MESSAGE_TEXT_MAX };

/** The limits' numbers for a refusal's `{min}` and `{max}`, as the reader's language writes them. */
const values = (language: string, limits: SendLimits = MESSAGE_LIMITS) => ({
  min: formatNumber(limits.min ?? 1, language),
  max: formatNumber(limits.max, language),
});

export type SendRefusal = Readonly<{
  /** The family's code, `rateLimited`, or null for a failure that names none the family words. */
  code: string | null;
  step: SendStep;
  /** The sentence, in the reader's language. */
  words: (t: (key: MessageKey) => string, language: string) => string;
}>;

/**
 * A failed send, read once: its sentence and its one next step (Try again when none is named).
 * `family` and `steps` are the conversations' own unless a caller names another (a question asked
 * or answered, question-refusals.ts). `limits` are the box's own where it holds no message (the
 * appeal of a pause), so a sentence that names them says the box's numbers.
 */
export function sendRefusal(
  failure: unknown,
  family: RefusalFamily = MESSAGE_REFUSALS,
  steps: Readonly<Record<string, SendStep>> = STEPS,
  limits: SendLimits = MESSAGE_LIMITS,
): SendRefusal {
  const code = refusalCode(failure);
  if (code === "rateLimited")
    return {
      code,
      step: "retry",
      words: (t, language) => refusalText(rateRead(failure), t, undefined, language),
    };
  const read = readRefusal(failure, family);
  const step = code === null || read.branch !== "family" ? undefined : ownValue(steps, code);
  return {
    code: step === undefined ? null : code,
    step: step ?? "retry",
    words: (t, language) => refusalText(read, t, values(language, limits), language),
  };
}

/**
 * LX1 part 2 — why a conversation takes no message, in the same words a refused send draws: the
 * door's `closed` code read through the family. Null for a code the family has no sentence for a
 * closed conversation in (a text rule's, one it does not word): the screen draws its plain closed line.
 */
export function closedWords(
  code: string | undefined,
  t: (key: MessageKey) => string,
  language: string,
): string | null {
  const step = code === undefined ? undefined : ownValue(STEPS, code);
  if (code === undefined || step === undefined || step === "mend") return null;
  const read = readRefusal(code, MESSAGE_REFUSALS);
  return read.branch === "family" ? refusalText(read, t, values(language), language) : null;
}
