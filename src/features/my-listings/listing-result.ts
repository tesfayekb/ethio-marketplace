import type { DoorFamily } from "@/lib/door-family";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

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
  appeal: { level: number; state: AppealState } | null;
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
      if (!isObject(appeal) || typeof appeal.level !== "number") return null;
      const state = oneOf(STATES, appeal.state);
      if (state === undefined) return null;
      out.appeal = { level: appeal.level, state };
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

export const listingResultKey = (listingId: string) => ["my-listing-result", listingId] as const;

export async function readListingResult(listingId: string): Promise<ListingResult> {
  const { data, error } = await rpc("my_listing_result", { p_listing: listingId });
  if (error) throw readFailed(error);
  const result = parseListingResult(data);
  if (result === null)
    throw new ReaderError({ class: "malformed", message: "my_listing_result malformed" });
  return result;
}
