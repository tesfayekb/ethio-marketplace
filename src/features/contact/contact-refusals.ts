import { sendRefusal, type SendRefusal, type SendStep } from "@/features/messages/message-refusals";
import type { DoorFamily } from "@/lib/door-family";

import { CONTACT_LIMITS } from "./contact-service";

/**
 * lovable-lx2 part 2b — THE REFUSALS OF CONTACT, MY REQUESTS AND THE PAUSE'S APPEAL, worded once
 * for the one reader (DEC-339). Each is read by the conversations' own reader (`sendRefusal`), so
 * a refused letter keeps its words with its sentence and one next step, drawn by the one step
 * component (send-step.tsx): what the person typed is mended in the box; a request that is no
 * longer there leads to My requests; the dial says when to try again; every other failure offers
 * Try again.
 */
const DIAL =
  "met only when the desk's dial is missing from the dials list, a configuration fault the failure notice words as a server failure";

/** A new request: `case_open` signed in, the contact route signed out (its shape's refusal). */
export const CONTACT_REFUSALS = {
  words: {
    badValue: "contact.refused.badValue",
    badShape: "contact.refused.badValue",
  },
  generic: "contact.failed",
} as const satisfies DoorFamily<{
  doors: "case_open";
  also: { badShape: "route" };
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    unknownDial: typeof DIAL;
  };
}>;

/** The person's own requests: the list, one request, writing again, the seen mark. */
export const REQUEST_REFUSALS = {
  words: {
    badValue: "contact.refused.badValue",
    // A request that is not there (or not the caller's) is gone, never "try again".
    caseNotFound: "failure.gone",
  },
  generic: "contact.failed",
} as const satisfies DoorFamily<{
  doors: "my_cases" | "my_case" | "case_reply" | "case_seen";
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    unknownDial: typeof DIAL;
  };
}>;

/** The Help answers: the screen sends the reader's own language code and the viewing market's. */
export const HELP_REFUSALS = {
  generic: "contact.questions.failed",
} as const satisfies DoorFamily<{
  doors: "help_page";
  unreachable: {
    badValue: "the screen sends the reader's own language code and the viewing market's own code, which the door's two checks accept";
  };
}>;

/**
 * The one appeal of the under-18 pause. `alreadyAppealed`, `notRefused` and `appealWindowClosed`
 * mean the standing changed: the section reads it again and draws what is true.
 */
export const MINOR_APPEAL_REFUSALS = {
  words: {
    badValue: "paused.appeal.limits",
    alreadyAppealed: "paused.appeal.refused.already",
    appealWindowClosed: "paused.appeal.over",
    notRefused: "paused.appeal.refused.notPaused",
  },
  generic: "paused.appeal.failed",
} as const satisfies DoorFamily<{
  doors: "minor_appeal_open";
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
    unknownDial: typeof DIAL;
  };
}>;

const CONTACT_STEPS: Readonly<Record<string, SendStep>> = { badValue: "mend", badShape: "mend" };
const REQUEST_STEPS: Readonly<Record<string, SendStep>> = {
  badValue: "mend",
  caseNotFound: "requests",
};
/** The three that mean the standing changed read it again; a bad statement is mended in the box. */
const APPEAL_STEPS: Readonly<Record<string, SendStep>> = {
  badValue: "mend",
  alreadyAppealed: "reload",
  appealWindowClosed: "reload",
  notRefused: "reload",
};

/** A refused new request, read once: its sentence and its one next step. */
export function contactRefusal(failure: unknown): SendRefusal {
  return sendRefusal(failure, CONTACT_REFUSALS, CONTACT_STEPS);
}

/** A refused letter of a request, read once. */
export function requestRefusal(failure: unknown): SendRefusal {
  return sendRefusal(failure, REQUEST_REFUSALS, REQUEST_STEPS);
}

/** A refused appeal of the pause, read once. */
export function minorAppealRefusal(failure: unknown): SendRefusal {
  return sendRefusal(failure, MINOR_APPEAL_REFUSALS, APPEAL_STEPS, {
    min: CONTACT_LIMITS.appealMin,
    max: CONTACT_LIMITS.appealMax,
  });
}
