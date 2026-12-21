import type { DoorFamily } from "@/lib/door-family";

/**
 * LX1 part 3 — THE CONVERSATION MENU'S REFUSALS, worded once for the one reader (DEC-339,
 * CF-MSG-8). Each door has its own family, because `nothingChanged` says a different thing in
 * each: already archived, already reported, already blocked, already ended. A conversation that is
 * not there is gone (INC-1339). Every other failure (the dial, a session that ended, a call that
 * did not arrive) is drawn by the one failure notice with its own next step.
 */
const UNKNOWN_ID =
  "the screen sends the conversation id the address check shaped as a uuid and a value of its own";

export const ARCHIVE_REFUSALS = {
  words: {
    conversationNotFound: "failure.gone",
    nothingChanged: "messages.archive.refused.already",
  },
  generic: "messages.archive.failed",
} as const satisfies DoorFamily<{
  doors: "conversation_archive";
  unreachable: { badValue: typeof UNKNOWN_ID };
}>;

export const REPORT_REFUSALS = {
  words: {
    conversationNotFound: "failure.gone",
    nothingChanged: "messages.report.refused.already",
    // The one bad value a person can meet: the chosen message was removed since it was drawn.
    badValue: "messages.report.refused.gone",
  },
  generic: "messages.report.failed",
} as const satisfies DoorFamily<{ doors: "conversation_report" }>;

export const BLOCK_REFUSALS = {
  words: {
    conversationNotFound: "failure.gone",
    nothingChanged: "messages.block.refused.already",
  },
  generic: "messages.block.failed",
} as const satisfies DoorFamily<{
  doors: "conversation_block";
  unreachable: { badValue: typeof UNKNOWN_ID };
}>;

export const END_REFUSALS = {
  words: {
    conversationNotFound: "failure.gone",
    nothingChanged: "messages.end.refused.already",
  },
  generic: "messages.end.failed",
} as const satisfies DoorFamily<{
  doors: "conversation_end";
  unreachable: { badValue: typeof UNKNOWN_ID };
}>;

/** The one next step a worded refusal of these doors offers. */
export type SafetyStep = "close" | "allMessages" | "choose";

export const SAFETY_STEPS: Readonly<Record<string, SafetyStep>> = {
  nothingChanged: "close",
  conversationNotFound: "allMessages",
  badValue: "choose",
};

export const SAVED_REPLY_REFUSALS = {
  words: {
    savedReplyLimit: "savedReplies.refused.limit",
    badValue: "savedReplies.refused.badText",
    nothingChanged: "savedReplies.refused.gone",
  },
  generic: "savedReplies.failed",
} as const satisfies DoorFamily<{
  doors: "my_seller_tools" | "saved_reply_set" | "saved_reply_delete";
  unreachable: {
    unknownDial: "met only when the saved replies' dial is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

export const STRIKE_APPEAL_REFUSALS = {
  words: {
    alreadyAppealed: "standing.appeal.refused.alreadyAppealed",
    appealWindowClosed: "standing.appeal.refused.appealWindowClosed",
    severeNoAppeal: "standing.appeal.refused.severeNoAppeal",
    notRefused: "standing.appeal.refused.notRefused",
    personDecided: "standing.appeal.refused.personDecided",
    badValue: "standing.appeal.refused.badSentence",
  },
  generic: "standing.appeal.failed",
} as const satisfies DoorFamily<{
  doors: "my_standing" | "appeal_strike";
  unreachable: {
    unknownDial: "met only when the appeal dial is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

/** The longest appeal sentence the door takes. */
export const STRIKE_APPEAL_MAX = 500;
