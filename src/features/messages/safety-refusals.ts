import type { MessageKey } from "@/i18n";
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
    // Stage 3 x2 (DEC-715): too many of this person's reports proved unfounded.
    reasonUnavailable: "messages.report.refused.reasonUnavailable",
    reportingPaused: "messages.report.refused.reportingPaused",
  },
  generic: "messages.report.failed",
} as const satisfies DoorFamily<{
  doors: "conversation_report";
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
  };
}>;

/** LX1 part 2 — the door's refusal of the reporter's own words (`badValue:note`), said under the note. */
export const REPORT_NOTE_REFUSAL = "messages.report.refused.badNote" satisfies MessageKey;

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
  reasonUnavailable: "choose",
  reportingPaused: "close",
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
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    unknownDial: "met only when the saved replies' dial is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

/**
 * LX1 part 2 (DEC-713) — Away mode's door. The one bad value a person can still meet once the form
 * has checked its own answers is the day (it passed, or the clock moved), so the code draws the
 * day's sentence under the day. An owed acceptance goes to its screen; "nothing changed" (I'm back
 * when Away had ended already) makes the section read itself again and draw what is true.
 */
export const AWAY_REFUSALS = {
  words: { badValue: "away.refused.badDate" },
  generic: "away.failed",
} as const satisfies DoorFamily<{
  doors: "seller_away_set";
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    acceptanceRequired: "handled elsewhere: the section sends the person to the acceptance screen (certifyRefusal)";
    nothingChanged: "handled elsewhere: the section reads the seller's tools again and draws the state that is true";
    unknownDial: "met only when the Away dial's site row is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

/** The most days ahead Away may end: the site dial `away_max_days` (seller_away_set refuses a later end). */
export const AWAY_MAX_DAYS = 60;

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
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    unknownDial: "met only when the appeal dial is missing from the dials list, a configuration fault the failure notice words as a server failure";
  };
}>;

/** The longest appeal sentence the door takes. */
export const STRIKE_APPEAL_MAX = 500;
