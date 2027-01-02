import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import { ownValue } from "@/lib/own-key";
import { readRefusal, refusalCode, refusalText, type RefusalFamily } from "@/lib/refusal";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";

/**
 * lovable-lx2 part 2a — THE STAFF INBOX'S REFUSALS, worded once for the one reader (DEC-339): a
 * family for each desk's doors, typed over them, so a code a door answers without words here is a
 * type error. A code whose DETAIL names what is wrong (`permissionDenied:staff`, `badValue:note`)
 * is read by that detail first (`DETAILS`), then by its code.
 *
 * The codes a confirmed report or an undone decision can pass on from the shared screening writer
 * (`autoOff` … `staleJob`) are the family's generic by design: staff can mend none of them from
 * these screens, and the generic line stands beside the act with the page's Retry. The three that
 * say the ad is gone (`listingNotFound`, `notYourListing`, `ownerDeleted`) are worded as gone.
 *
 * `reasonLength` is the confirm box's own check of an act's reason (SafetyConfirm with `limits`),
 * before any call: each family whose act asks a reason words it.
 */
const GATE = {
  notSignedIn: "failure.noAccess",
  permissionDenied: "failure.noAccess",
  accountDeactivated: "failure.noAccess",
  stepUpRequired: "failure.stepUp",
  P0009: "failure.stepUp",
  rateLimited: RATE_LIMITED_KEY,
} as const satisfies Record<string, MessageKey>;

const SENTENCES = [[/step[ -]?up/i, "failure.stepUp"]] as const satisfies ReadonlyArray<
  readonly [RegExp, MessageKey]
>;

const CHAIN =
  "answered by the shared screening writer behind this act; staff can mend none of it here, so the generic line stands beside the act";
type ChainCodes = Record<
  | "autoOff"
  | "enforcementOnly"
  | "illegalTransition"
  | "noVerdict"
  | "ownListing"
  | "ownerOnly"
  | "personOnly"
  | "reviewerOnly"
  | "serviceOnly"
  | "severeRemove"
  | "severeRestore"
  | "staleAppeal"
  | "staleJob",
  typeof CHAIN
>;
const DIALS =
  "met only when a desk's dial row is missing from the dials list, a configuration fault the failure notice words as a server failure";

export const CASE_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    caseNotFound: "failure.gone",
    caseClosed: "admin.inbox.error.caseClosed",
    caseTaken: "admin.inbox.error.caseTaken",
    nothingChanged: "admin.inbox.error.nothingChanged",
    addressUnconfirmed: "admin.inbox.error.addressUnconfirmed",
    badValue: "admin.inbox.error.badValue",
    reasonLength: "admin.safety.confirm.reasonLength",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors:
    | "admin_case_counts"
    | "admin_cases"
    | "admin_case"
    | "admin_desk_staff"
    | "admin_case_take"
    | "admin_case_assign"
    | "admin_case_reply"
    | "admin_case_note"
    | "admin_case_state"
    | "admin_case_confirm_address";
  also: { P0009: "raise"; reasonLength: "parser" };
  unreachable: { unknownDial: typeof DIALS };
}>;

export const REPORT_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    caseNotFound: "failure.gone",
    caseClosed: "admin.inbox.error.caseClosed",
    evidenceRequired: "admin.inbox.error.evidenceRequired",
    messageNotFound: "admin.inbox.error.messageNotFound",
    reasonRequired: "admin.inbox.error.reasonRequired",
    badValue: "admin.inbox.error.badValue",
    reasonLength: "admin.safety.confirm.reasonLength",
    listingNotFound: "failure.gone",
    notYourListing: "failure.gone",
    ownerDeleted: "failure.gone",
    unknownUser: "failure.gone",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_standing_cases" | "admin_standing_case" | "admin_standing_decide";
  also: { P0009: "raise"; reasonLength: "parser" };
  generic: ChainCodes;
  unreachable: { unknownDial: typeof DIALS };
  owed: { nothingChanged: "INC-1307" };
}>;

export const DECISION_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    nothingChanged: "admin.inbox.error.nothingChanged",
    personDecided: "admin.inbox.error.personDecided",
    severeStays: "admin.inbox.decisions.undo.freeze",
    reasonRequired: "admin.inbox.error.reasonRequired",
    badValue: "admin.inbox.error.badValue",
    reasonLength: "admin.safety.confirm.reasonLength",
    listingNotFound: "failure.gone",
    notYourListing: "failure.gone",
    ownerDeleted: "failure.gone",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_account_decisions" | "admin_message_decisions" | "admin_ai_decision_review";
  also: { P0009: "raise"; reasonLength: "parser" };
  generic: ChainCodes;
  unreachable: { unknownDial: typeof DIALS };
}>;

export const CONVERSATION_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    conversationNotFound: "failure.gone",
    nothingChanged: "admin.inbox.error.nothingChanged",
    reasonRequired: "admin.inbox.error.reasonRequired",
    badValue: "admin.inbox.error.badValue",
    reasonLength: "admin.safety.confirm.reasonLength",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors:
    | "admin_conversations"
    | "admin_conversation_open"
    | "admin_conversation_end"
    | "admin_conversation_unblock"
    | "admin_conversation_openings";
  also: { P0009: "raise"; reasonLength: "parser" };
}>;

export const ANSWER_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    unknownKey: "failure.gone",
    nothingChanged: "admin.inbox.error.nothingChanged",
    badValue: "admin.inbox.error.badValue",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors:
    | "admin_desk_answers"
    | "admin_desk_answer_set"
    | "admin_desk_answer_delete"
    | "admin_desk_answer_place";
  also: { P0009: "raise" };
}>;

/** lovable-lx6 (item 4) — the Help topics' doors: a bad value names the topic's own fields. */
export const TOPIC_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    nothingChanged: "admin.inbox.error.nothingChanged",
    badValue: "admin.inbox.topics.error.value",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_help_topics" | "admin_help_topic_set";
  also: { P0009: "raise" };
}>;

/** lovable-lx6 (item 7) — putting a record on hold: one already held says so. */
export const HOLD_SET_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    nothingChanged: "admin.inbox.holds.already",
    caseNotFound: "failure.gone",
    conversationNotFound: "failure.gone",
    unknownUser: "failure.gone",
    reasonRequired: "admin.inbox.error.reasonRequired",
    badValue: "admin.inbox.error.badValue",
    reasonLength: "admin.safety.confirm.reasonLength",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_hold_set";
  also: { P0009: "raise"; reasonLength: "parser" };
}>;

/** lovable-lx6 (item 7) — the holds' list and a hold's release. */
export const HOLD_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    holdNotFound: "admin.inbox.holds.error.gone",
    nothingChanged: "admin.inbox.holds.error.unchanged",
    reasonRequired: "admin.inbox.error.reasonRequired",
    badValue: "admin.inbox.error.badValue",
    reasonLength: "admin.safety.confirm.reasonLength",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_holds" | "admin_hold_release";
  also: { P0009: "raise"; reasonLength: "parser" };
}>;

/**
 * lovable-lx7 — the drafted answers' list and a staff member's mark: one mark for each draft, by
 * the first person, never on the answer to one's own request (`permissionDenied:own`, worded by
 * the act it stands beside).
 */
export const DRAFT_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    unknownKey: "failure.gone",
    notReady: "admin.inbox.draft.error.notReady",
    nothingChanged: "admin.inbox.draft.error.marked",
    badValue: "admin.inbox.error.badValue",
    reasonLength: "admin.safety.confirm.reasonLength",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_desk_drafts" | "admin_desk_draft_mark";
  also: { P0009: "raise"; reasonLength: "parser" };
}>;

/** lovable-lx7 — the levels, the progress and the practice questions. */
export const WRITER_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    nothingChanged: "admin.inbox.error.nothingChanged",
    barNotMet: "admin.inbox.drafts.bar.other",
    badValue: "admin.inbox.error.badValue",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_desk_writer" | "admin_desk_writer_set" | "admin_desk_trials_add";
  also: { P0009: "raise" };
}>;

/** lovable-lx7 — the notes the AI alone reads. */
export const NOTE_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    unknownKey: "failure.gone",
    nothingChanged: "admin.inbox.error.nothingChanged",
    linkNotAllowed: "messages.refused.linkNotAllowed",
    badValue: "admin.inbox.error.badValue",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_desk_notes" | "admin_desk_note_set" | "admin_desk_note_delete";
  also: { P0009: "raise" };
}>;

/**
 * lovable-lx7 — the suggested answers: one already used or dropped says so; `unknownKey` is a
 * suggestion that is gone, or an answer or a note that is switched off.
 */
export const PROPOSAL_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    unknownKey: "admin.inbox.suggested.error.off",
    nothingChanged: "admin.inbox.suggested.error.closed",
    badValue: "admin.inbox.error.badValue",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_desk_proposals" | "admin_desk_proposal_close";
  also: { P0009: "raise" };
}>;

/** A code's words by its detail (`<code>:<detail>`): what a person can mend or must know. */
const DETAILS: Readonly<Record<string, MessageKey>> = {
  "permissionDenied:staff": "admin.inbox.error.staffDenied",
  "permissionDenied:own": "admin.inbox.error.own",
  "badValue:text": "admin.inbox.error.badText",
  "badValue:note": "admin.inbox.error.badNote",
  "badValue:question": "admin.inbox.answers.error.question",
  "badValue:answer": "admin.inbox.answers.error.answer",
  "badValue:person": "admin.inbox.error.own",
  "badValue:names": "admin.inbox.topics.error.name",
  "badValue:sort": "admin.inbox.topics.error.order",
  "badValue:step": "admin.inbox.answers.placement.path",
  "badValue:buttons": "admin.inbox.answers.placement.pair",
};

/** The limits the sentences name. */
export const INBOX_LIMITS = {
  letter: 4000,
  note: { min: 1, max: 280 },
  reason: { min: 10, max: 280 },
  question: 280,
  answer: 2000,
  topicName: 60,
  order: { min: 0, max: 10000 },
  step: 200,
  button: 60,
  /** lovable-lx7: a practice box's lines in one call and a line's length (`admin_desk_trials_add`). */
  practice: { lines: 100, length: 1000 },
  noteText: 2000,
} as const;

export type InboxRefusal = Readonly<{
  /** The door's code, or null for a failure that names none. */
  code: string | null;
  /** The sentence, in the reader's language; empty for a second sign-in the person cancelled. */
  words: string;
}>;

/**
 * A refused act, read once: its code and its sentence (by its detail where one is worded, by its
 * code otherwise, the family's generic for anything else). `own` words `permissionDenied:own` for
 * the act it stands beside (a decision about oneself, one's own conversation).
 */
export function inboxRefusal(
  failure: unknown,
  family: RefusalFamily,
  t: (key: MessageKey) => string,
  language: string,
  own?: MessageKey,
): InboxRefusal {
  const read = readRefusal(failure, family);
  const code = refusalCode(failure);
  // The detail as the one reader heard it: a code's own tail, or a returned refusal's `detail`.
  const tail = read.tail?.trim();
  const named = code === null || tail === undefined || tail === "" ? undefined : `${code}:${tail}`;
  const detail =
    named === undefined
      ? undefined
      : named === "permissionDenied:own" && own !== undefined
        ? own
        : ownValue(DETAILS, named);
  return {
    code,
    words:
      read.silent || detail === undefined ? refusalText(read, t, undefined, language) : t(detail),
  };
}
