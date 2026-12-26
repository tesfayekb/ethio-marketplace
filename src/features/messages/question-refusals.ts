import type { DoorFamily } from "@/lib/door-family";

import {
  MESSAGE_REFUSALS,
  sendRefusal,
  STEPS,
  type SendRefusal,
  type SendStep,
} from "./message-refusals";

const WORDS = MESSAGE_REFUSALS.words;

/**
 * lovable-lx2 part 1 (DEC-672) — A PUBLIC QUESTION'S REFUSALS, built from the conversations' own
 * words (MESSAGE_REFUSALS) for the one reader. Four sentences are the question's own: a seller
 * who takes no message now (the contact block's neutral sentence, never a guess at the cause), the
 * limit of a question, the person's own ad, and the family's "could not be sent".
 * `listing_questions` (the public read under the ad) answers `badValue` alone.
 */
export const ASK_REFUSALS = {
  words: {
    blocked: "adPage.contact.sellerClosed",
    badValue: "messages.ask.badValue",
    ownListing: "messages.refused.ownListing",
    conversationEnded: WORDS.conversationEnded,
    frozen: WORDS.frozen,
    messagingClosed: WORDS.messagingClosed,
    messagingLimited: WORDS.messagingLimited,
    noPublicName: WORDS.noPublicName,
    listingNotAvailable: WORDS.listingNotAvailable,
    paused: WORDS.paused,
    accountDeactivated: WORDS.accountDeactivated,
    shopClosed: WORDS.shopClosed,
  },
  when: MESSAGE_REFUSALS.when,
  generic: "messages.ask.failed",
} as const satisfies DoorFamily<{
  doors: "listing_question_ask" | "listing_questions";
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    acceptanceRequired: "read by name before the family: the sheet goes to the acceptance screen with it, as a message does";
    unknownDial: "met only when the messaging dials' site row is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

/**
 * THE SELLER'S ANSWER TO A QUESTION: the same words, but for the limit of an answer, a question
 * someone already answered (`nothingChanged`), an ad the person no longer answers for
 * (`notYourListing`) and the family's "could not be sent". After the last two the list reads
 * itself again. `my_listing_questions` (the list's read) answers `badValue` alone.
 */
export const ANSWER_REFUSALS = {
  words: {
    badValue: "questions.badValue",
    nothingChanged: "questions.already",
    notYourListing: "questions.notYours",
    blocked: WORDS.blocked,
    conversationEnded: WORDS.conversationEnded,
    frozen: WORDS.frozen,
    messagingClosed: WORDS.messagingClosed,
    messagingLimited: WORDS.messagingLimited,
    noPublicName: WORDS.noPublicName,
    listingNotAvailable: WORDS.listingNotAvailable,
    paused: WORDS.paused,
    accountDeactivated: WORDS.accountDeactivated,
    shopClosed: WORDS.shopClosed,
  },
  when: MESSAGE_REFUSALS.when,
  generic: "questions.failed",
} as const satisfies DoorFamily<{
  doors: "listing_question_answer" | "my_listing_questions";
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    acceptanceRequired: "read by name before the family: the list goes to the acceptance screen with it, as a message does";
  };
}>;

/** Asking: the person's own ad and a seller who takes no message leave nothing to do here. */
const ASK_STEPS: Readonly<Record<string, SendStep>> = {
  ...STEPS,
  blocked: "leave",
  ownListing: "leave",
};

/** Answering: an answered question and an ad no longer the person's leave the list, which reads again. */
const ANSWER_STEPS: Readonly<Record<string, SendStep>> = {
  ...STEPS,
  nothingChanged: "reload",
  notYourListing: "reload",
};

/** A refused question, read once: its sentence and its one next step. */
export function askRefusal(failure: unknown): SendRefusal {
  return sendRefusal(failure, ASK_REFUSALS, ASK_STEPS);
}

/** A refused answer, read once: its sentence and its one next step. */
export function answerRefusal(failure: unknown): SendRefusal {
  return sendRefusal(failure, ANSWER_REFUSALS, ANSWER_STEPS);
}
