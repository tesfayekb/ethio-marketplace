import type { DoorFamily } from "@/lib/door-family";
import { readFailed } from "@/lib/reader-failure";
import { ADMIN_WHEN } from "@/lib/refusal-tail";
import { rpc } from "@/lib/supabase-door";

import {
  codesOf,
  count,
  list,
  malformed,
  nullableText,
  record,
  SAFETY_REFUSALS,
  text,
  type ExceptionsPage,
  type SafetyCode,
} from "./safety-service";

/**
 * lovable-lset3 (INC-1793, INC-1794, DEC-758) — WHAT WAITS FOR A PERSON, in its own module so that
 * only the Exceptions page carries it: the list's read (`admin_screening_exceptions` with
 * `waiting`), the decision (`admin_decide_waiting`) and the decision's words. The answers are read
 * with the area's own readers (safety-service.ts).
 */

/**
 * A MESSAGE OR A QUESTION THAT WAITS FOR A PERSON. `why` says
 * which way it waits (`failed`, `stopped`, `doubt`; a word the screen does not know is kept as it
 * came). A message's row names its conversation and its place and no word of it: its words are
 * the reading door's. A question's row names its ad and the part that waits.
 */
export type WaitingItem = Readonly<{
  kind: "message" | "question";
  id: string;
  country: string;
  since: string;
  why: string;
  codes: readonly SafetyCode[];
  conversation: string | null;
  seq: number | null;
  listingId: string | null;
  title: string | null;
  text: string | null;
}>;
const optionalText = (value: unknown, door: string): string | null =>
  value === undefined ? null : nullableText(value, door);
export function waitingItemsOf(raw: unknown): ExceptionsPage<WaitingItem> {
  const door = "admin_screening_exceptions";
  const answer = record(raw, door);
  return {
    total: count(answer["total"], door),
    rows: list(answer["rows"], door).map((row) => {
      const kind = row["kind"];
      if (kind !== "message" && kind !== "question") throw malformed(door);
      const seq = row["seq"];
      return {
        kind,
        id: text(row["id"], door),
        country: text(row["country"], door),
        since: text(row["since"], door),
        why: text(row["why"], door),
        codes: codesOf(row["codes"], door),
        conversation: optionalText(row["conversation"], door),
        seq: seq === undefined || seq === null ? null : count(seq, door),
        listingId: optionalText(row["listing_id"], door),
        title: optionalText(row["title"], door),
        text: optionalText(row["text"], door),
      };
    }),
  };
}
export async function fetchWaitingItems(offset = 0): Promise<ExceptionsPage<WaitingItem>> {
  const { data, error } = await rpc("admin_screening_exceptions", {
    p_kind: "waiting",
    p_offset: offset,
  });
  if (error) throw readFailed(error);
  return waitingItemsOf(data);
}

/**
 * Releases or refuses a message or a question that waits (`admin_decide_waiting`); answers the
 * state the decision left the item in (`releasedUndelivered`: released, and its sender may not
 * deliver it now, so it stays hidden).
 */
export async function decideWaiting(
  input: Readonly<{
    kind: WaitingItem["kind"];
    item: string;
    decision: "release" | "refuse";
    reason: string;
  }>,
): Promise<string> {
  const door = "admin_decide_waiting";
  const { data, error } = await rpc(door, {
    p_kind: input.kind,
    p_item: input.item,
    p_decision: input.decision,
    p_reason: input.reason,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] !== true) throw readFailed(data);
  return text(answer["state"], door);
}

const WAITING_CHAIN =
  "answered by the shared screening writer behind this act; staff can mend none of it here, so the generic line stands beside the act";
const NOT_WAITING = "admin.safety.exceptions.error.notWaiting";

/**
 * The waiting decision's words. An item a person or a judge settled meanwhile says it no longer
 * waits (the list is read again); a question whose ad is gone says so; nobody decides their own
 * words (`permissionDenied:own`, worded by its detail on the page).
 */
export const WAITING_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: SAFETY_REFUSALS.words.notSignedIn,
    permissionDenied: SAFETY_REFUSALS.words.permissionDenied,
    accountDeactivated: SAFETY_REFUSALS.words.accountDeactivated,
    stepUpRequired: SAFETY_REFUSALS.words.stepUpRequired,
    P0009: SAFETY_REFUSALS.words.P0009,
    rateLimited: SAFETY_REFUSALS.words.rateLimited,
    noteRequired: SAFETY_REFUSALS.words.noteRequired,
    noteTooLong: SAFETY_REFUSALS.words.noteTooLong,
    notWaiting: NOT_WAITING,
    staleJob: NOT_WAITING,
    staleAppeal: NOT_WAITING,
    noVerdict: NOT_WAITING,
    illegalTransition: NOT_WAITING,
    listingNotFound: "failure.gone",
    notYourListing: "failure.gone",
    ownerDeleted: "failure.gone",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_decide_waiting";
  also: { P0009: "raise" };
  generic: Record<
    | "autoOff"
    | "enforcementOnly"
    | "ownListing"
    | "ownerOnly"
    | "personOnly"
    | "reviewerOnly"
    | "serviceOnly"
    | "severeRemove"
    | "severeRestore",
    typeof WAITING_CHAIN
  >;
  unreachable: {
    badValue: "the page sends the row's own kind (message or question) and release or refuse";
    unknownDial: "met only when the staff dial's row is missing from the dials list, a configuration fault the generic line words";
  };
}>;

/** The codes after which the waiting list is read again: the item no longer waits, or is gone. */
export const WAITING_GONE: readonly string[] = [
  "notWaiting",
  "staleJob",
  "staleAppeal",
  "noVerdict",
  "illegalTransition",
  "listingNotFound",
  "notYourListing",
  "ownerDeleted",
];
