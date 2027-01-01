import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { readRefusal, type RefusalRead } from "@/lib/refusal";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";
import { UUID_RE } from "@/lib/uuid";
import { startScreening } from "./screen-start";

/**
 * Stage 2 part C (DEC-440) — THE SELLER'S READ OF THE SCREENING DECISION on their own ad,
 * `my_listing_result(id)`, through the one door call. `decision: null` while no decision for
 * the ad's present content was applied. A code carries no evidence: its `code`, its `kind`
 * (null for a code no longer on the policy list) and the `box` it names. A failed or
 * malformed read throws a typed ReaderError (F4): unknown is never "no decision".
 */
export type ResultDecision = "pass" | "reduce" | "refuse" | "hold";
export type ResultCodeKind = "severe" | "rule" | "fixable";
export type ResultBox =
  | "title"
  | "description"
  | "answers"
  | "price"
  | "place"
  | "category"
  | "all";
export type AppealState = "open" | "upheld" | "overturned";

export interface ResultCode {
  code: string;
  kind: ResultCodeKind | null;
  box: ResultBox | null;
}

export interface ListingResult {
  decision: ResultDecision | null;
  by: "automatic" | "person" | null;
  codes: ResultCode[];
  appeal: { id: string; level: 1 | 2; state: AppealState } | null;
  mayAppeal: boolean;
  appealLastDay: string | null;
  mayAskPerson: boolean;
}

const DECISIONS: readonly ResultDecision[] = ["pass", "reduce", "refuse", "hold"];
const KINDS: readonly ResultCodeKind[] = ["severe", "rule", "fixable"];
const BOXES: readonly ResultBox[] = [
  "title",
  "description",
  "answers",
  "price",
  "place",
  "category",
  "all",
];
const STATES: readonly AppealState[] = ["open", "upheld", "overturned"];

type Rec = Record<string, unknown>;
function isObject(value: unknown): value is Rec {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function oneOf<T extends string>(list: readonly T[], value: unknown): T | undefined {
  return list.find((entry) => entry === value);
}

function parseCode(value: unknown): ResultCode | null {
  if (!isObject(value) || typeof value.code !== "string" || value.code === "") return null;
  const kind = value.kind === null || value.kind === undefined ? null : oneOf(KINDS, value.kind);
  if (kind === undefined) return null;
  const box = value.box === null || value.box === undefined ? null : oneOf(BOXES, value.box);
  if (box === undefined) return null;
  return { code: value.code, kind, box };
}

/** The door's answer, or null on any mismatch (F4). */
export function parseListingResult(value: unknown): ListingResult | null {
  if (!isObject(value)) return null;
  const empty: ListingResult = {
    decision: null,
    by: null,
    codes: [],
    appeal: null,
    mayAppeal: false,
    appealLastDay: null,
    mayAskPerson: false,
  };
  if (value.decision === null) return empty;
  const decision = oneOf(DECISIONS, value.decision);
  if (decision === undefined) return null;
  const by = value.by === "automatic" || value.by === "person" ? value.by : undefined;
  if (by === undefined) return null;
  const out: ListingResult = { ...empty, decision, by };
  if (decision === "refuse" || decision === "reduce") {
    if (!Array.isArray(value.codes)) return null;
    const codes = value.codes.map(parseCode);
    if (codes.some((code) => code === null)) return null;
    out.codes = codes.filter((code): code is ResultCode => code !== null);
  }
  if (decision === "refuse") {
    const appeal = value.appeal;
    if (appeal === null || appeal === undefined) out.appeal = null;
    else {
      if (
        !isObject(appeal) ||
        typeof appeal.appeal_id !== "string" ||
        !UUID_RE.test(appeal.appeal_id) ||
        (appeal.level !== 1 && appeal.level !== 2)
      )
        return null;
      const state = oneOf(STATES, appeal.state);
      if (state === undefined) return null;
      out.appeal = { id: appeal.appeal_id, level: appeal.level, state };
    }
    if (typeof value.may_appeal !== "boolean" || typeof value.may_ask_person !== "boolean")
      return null;
    out.mayAppeal = value.may_appeal;
    out.mayAskPerson = value.may_ask_person;
    const last = value.appeal_last_day;
    if (!(last === null || last === undefined || typeof last === "string")) return null;
    out.appealLastDay = last ?? null;
  }
  return out;
}

/** The result read's words for its own refusals (INC-1280); a failed read is drawn by the one failure notice. */
export const LISTING_RESULT_REFUSALS = {
  words: {
    badValue: "post.refusal.badValue",
    notYourListing: "post.refusal.notYourListing",
  },
  generic: "myListings.ad.loadError",
} as const satisfies DoorFamily<{
  doors: "my_listing_result";
  generic: {
    unknownDial: "met only when the appeal dial is missing from the dials list, a configuration fault the page reports as a failed read";
  };
}>;

export const listingResultKey = (listingId: string) =>
  [AUTH_DERIVED_ROOT, "my-listing-result", listingId] as const;

export async function readListingResult(listingId: string): Promise<ListingResult> {
  const { data, error } = await rpc("my_listing_result", { p_listing: listingId });
  if (error) throw readFailed(error);
  const result = parseListingResult(data);
  if (result === null)
    throw new ReaderError({ class: "malformed", message: "my_listing_result malformed" });
  return result;
}

/** Stage 2 part C — the sentence an appeal carries, as `appeal_listing` judges it after cleaning. */
export const APPEAL_SENTENCE_MAX = 500;

/**
 * Stage 2 part C (DEC-464, DEC-563) — THE APPEAL DOOR'S WORDS: each refusal of
 * `appeal_listing` says what happened and the one next step that works; the codes
 * `screening_appeal_check` returns reach the seller through the door's `door_refuse`.
 */
export const APPEAL_REFUSALS = {
  when: { rateLimited: "myListings.appeal.refusal.rateLimitedWhen" },
  words: {
    rateLimited: "myListings.appeal.refusal.rateLimited",
    badValue: "myListings.appeal.refusal.badSentence",
    notYourListing: "myListings.error.notYours",
    alreadyAppealed: "myListings.appeal.refusal.alreadyAppealed",
    appealWindowClosed: "myListings.appeal.refusal.appealWindowClosed",
    severeNoAppeal: "myListings.appeal.refusal.severeNoAppeal",
    personDecided: "myListings.appeal.refusal.personDecided",
    autoOff: "myListings.appeal.refusal.autoOff",
    notRefused: "myListings.appeal.refusal.notRefused",
  },
  generic: "myListings.appeal.refusal.failed",
} as const satisfies DoorFamily<{
  doors: "appeal_listing";
  also: {
    alreadyAppealed: "returned";
    appealWindowClosed: "returned";
    severeNoAppeal: "returned";
    personDecided: "returned";
    autoOff: "returned";
    notRefused: "returned";
  };
  generic: {
    unknownDial: "met only when the appeal dial is missing from the dials list, a configuration fault the box words as not sent";
  };
  unreachable: {
    linkNotAllowed: "handled elsewhere: the box says the link's own sentence before it sends, by the rule the door reads (CF-LINK-2)";
  };
}>;

/** The appeal's next step after a refusal: read the result again, edit the ad, or mend the box. */
export type AppealNext = "readAgain" | "editAd" | "box" | "none";

const W = APPEAL_REFUSALS.words;
const NEXT: ReadonlyArray<readonly [MessageKey, AppealNext]> = [
  [W.alreadyAppealed, "readAgain"],
  [W.notRefused, "readAgain"],
  [W.severeNoAppeal, "readAgain"],
  [W.personDecided, "readAgain"],
  [W.autoOff, "readAgain"],
  [W.notYourListing, "readAgain"],
  [W.appealWindowClosed, "editAd"],
  [W.badValue, "box"],
];

export type AppealOutcome = { ok: true } | { ok: false; read: RefusalRead; next: AppealNext };

function refused(input: unknown): AppealOutcome {
  const read = readRefusal(input, APPEAL_REFUSALS);
  return { ok: false, read, next: NEXT.find(([key]) => key === read.key)?.[1] ?? "none" };
}

/** Sends the seller's first appeal of the ad's present refusal; the door writes nothing when it refuses. */
export async function sendAppeal(listingId: string, sentence: string): Promise<AppealOutcome> {
  const { data, error } = await rpc("appeal_listing", {
    p_listing: listingId,
    p_sentence: sentence,
  });
  if (error !== null) return refused(error);
  if (isObject(data) && data.ok === true) {
    void startScreening(listingId);
    return { ok: true };
  }
  return refused(data);
}

/** The person-request door's words, including the refusals returned by screening_ask_check. */
export const ASK_PERSON_REFUSALS = {
  when: { rateLimited: "myListings.ask.refusal.rateLimitedWhen" },
  words: {
    notYourAppeal: "myListings.ask.refusal.notYourAppeal",
    badValue: "myListings.ask.refusal.badValue",
    rateLimited: "myListings.ask.refusal.rateLimited",
    alreadyAsked: "myListings.ask.refusal.alreadyAsked",
    appealNotSettled: "myListings.ask.refusal.appealNotSettled",
    appealWindowClosed: "myListings.ask.refusal.appealWindowClosed",
    notRefused: "myListings.ask.refusal.notRefused",
    personDecided: "myListings.ask.refusal.personDecided",
  },
  generic: "myListings.ask.refusal.failed",
} as const satisfies DoorFamily<{
  doors: "appeal_to_person";
  also: {
    alreadyAsked: "returned";
    appealNotSettled: "returned";
    appealWindowClosed: "returned";
    notRefused: "returned";
    personDecided: "returned";
  };
  generic: {
    unknownDial: "met only when the appeal dial is missing from the dials list, a configuration fault the box words as not sent";
  };
}>;

const ASK_WORDS = ASK_PERSON_REFUSALS.words;
const ASK_NEXT: ReadonlyArray<readonly [MessageKey, AppealNext]> = [
  [ASK_WORDS.notYourAppeal, "readAgain"],
  [ASK_WORDS.badValue, "readAgain"],
  [ASK_WORDS.alreadyAsked, "readAgain"],
  [ASK_WORDS.notRefused, "readAgain"],
  [ASK_WORDS.personDecided, "readAgain"],
  [ASK_PERSON_REFUSALS.generic, "box"],
];

/** Asks a person to decide on the seller's own appeal; no automatic screening starts. */
export async function askPerson(appealId: string): Promise<AppealOutcome> {
  const { data, error } = await rpc("appeal_to_person", { p_appeal: appealId });
  if (error === null && isObject(data) && data.ok === true && data.level === 2) return { ok: true };
  const read = readRefusal(error ?? data, ASK_PERSON_REFUSALS);
  return { ok: false, read, next: ASK_NEXT.find(([key]) => key === read.key)?.[1] ?? "none" };
}
