import { errorText } from "./error-text";
import { ownValue } from "./own-key";
import { splitRefusal } from "./refusal";

/** INC-847 — diagnostic classes for a reader, never a discarded door error. */
export type ReaderFailure = {
  class: "auth" | "network" | "refused" | "server" | "malformed";
  status?: number;
  code?: string;
  message: string;
  /**
   * cursor-bundle-8a — a route's own `detail`, whole, as data beside its code (`routeFailure`):
   * the message keeps only a short-code tail (REFUSAL_DETAIL); a screen that names the rows a
   * refusal is about reads them here (`failureDetail`).
   */
  detail?: string;
};

/**
 * F1-7c (INC-1213) — THE STATUS A READER'S REFUSAL ARRIVES AT. A reader on
 * `door_context` raises `door_refuse(code, detail)` and PostgREST answers it at
 * the status the database's one table gives the code (`door_refusal_status`):
 * `notSignedIn` 401, `permissionDenied` 403, `accountDeactivated` 403,
 * `stepUpRequired` 428, `rateLimited` 429 and, since cursor-bundle-7a (INC-1287), two classes by
 * kind: GONE 404 (the row the caller named is not there, or not theirs to see — the next step is to
 * go back) and CHANGED 409 (the row is there, but its state now forbids the action — the next step
 * is to reload); every other code 400 (the caller's input must change) — never 500. This is that
 * table's client side; CF-REFUSAL-2 (scripts/conformance/refusal-readers.test.ts) reads the table's
 * last declaration and fails when the two differ in either direction, and CF-REFUSAL-6 gives every
 * raised code exactly one class (the 400 codes in scripts/conformance/refusal-classes.txt).
 */
const REFUSAL_STATUS: Readonly<Record<string, number>> = {
  notSignedIn: 401,
  permissionDenied: 403,
  accountDeactivated: 403,
  stepUpRequired: 428,
  rateLimited: 429,
  // GONE — the row the caller named is not there, or not theirs to see: go back.
  attributeNotFound: 404,
  caseNotFound: 404,
  categoryNotFound: 404,
  changeGone: 404,
  channelNotFound: 404,
  codeUnknown: 404,
  holdNotFound: 404,
  listingNotAvailable: 404,
  listingNotFound: 404,
  locationMissing: 404,
  memberNotFound: 404,
  messageNotFound: 404,
  noActiveSession: 404,
  noProfile: 404,
  notYourListing: 404,
  notYours: 404,
  overrideNotFound: 404,
  ownerDeleted: 404,
  parentMissing: 404,
  photoGone: 404,
  photoNotFound: 404,
  phraseNotFound: 404,
  priceNotFound: 404,
  reviewGone: 404,
  shopNotFound: 404,
  unknownAttribute: 404,
  unknownBatch: 404,
  unknownCategory: 404,
  unknownCountry: 404,
  unknownEntity: 404,
  unknownFeature: 404,
  unknownKey: 404,
  unknownPackage: 404,
  unknownPermission: 404,
  unknownPointer: 404,
  unknownRole: 404,
  unknownTranslation: 404,
  unknownUser: 404,
  unknownVersion: 404,
  // CHANGED — the row is there, but its state now forbids the action: reload.
  addressUnconfirmed: 409,
  alreadyActive: 409,
  alreadyLinked: 409,
  alreadyReported: 409,
  batchAlreadyUndone: 409,
  caseClosed: 409,
  caseTaken: 409,
  categoryInactive: 409,
  channelNotChecked: 409,
  draftNotEdited: 409,
  illegalTransition: 409,
  importRunning: 409,
  inReview: 409,
  languagePublished: 409,
  listingChanged: 409,
  listingNotEditable: 409,
  listingRemoved: 409,
  noRate: 409,
  notADraft: 409,
  notCopied: 409,
  notDraft: 409,
  notInForce: 409,
  notLive: 409,
  notOpen: 409,
  notPaused: 409,
  notPublished: 409,
  notReady: 409,
  nothingToUndo: 409,
  ownerStays: 409,
  parentInactive: 409,
  photoRemovalFinal: 409,
  photosSoonNotEditable: 409,
  pinNotEditable: 409,
  priceEnded: 409,
  renewFirst: 409,
  seasonEnded: 409,
  sessionActive: 409,
  severeStays: 409,
  shopExists: 409,
};

/** The HTTP status a refusal with this code arrives at (400 for a code with no row of its own). */
export function refusalStatus(code: string): number {
  return ownValue(REFUSAL_STATUS, code) ?? 400;
}

/**
 * DEC-429 — THE DATABASE HOLDS THE LIST OF REFUSAL CODES; THIS MODULE READS ITS MARK.
 * `door_refuse(code, detail)` writes the code `P0D01` on every refusal it raises (its message
 * `code[:detail]`, the code a camelCase word): as the body's `code` under a reader (SQLSTATE
 * PGRST, answered at the status `door_refusal_status` gives it) and as the SQLSTATE otherwise.
 * A failure is MARKED when its `code` is that mark and the head of its message has the shape
 * `door_refuse` enforces; a marked failure is a refusal whatever code it carries, so a code the
 * database raises needs no name here and the client holds no second copy of the list (and no
 * page gains the list's chunk: this module does not import `src/lib/door-codes.ts`).
 *
 * Read in this order: one of the two session codes → `auth`; MARKED, or named in
 * `GATE_REFUSED_CODES` → `refused`; the lines below, as they were. THE CLIENT TRUSTS THE CLASS OF
 * THE STATUS THAT ARRIVED (INC-1296): a marked refusal below 500 is a refusal at the status it
 * came with, whatever the client's table (`refusalStatus`) says for its code, so a code whose
 * status moves on the server reads right before and after the Publish; a marked failure at 500
 * or above is not a refusal the database answered and classes `server`, and a status outside
 * 400–499 does not carry a refusal. No list of codes decides a kind. An answer with no status
 * (the browser's `rpc()` drops it) is read by its mark.
 *
 * The named sets below serve ONLY an answer that carries no code: one of our own routes'
 * answers (`{ error: "rateLimited" }`, read by `callRoute`) and `stepUpRequired`, which keeps its
 * own SQLSTATE (P0009). A name in them must be raised by the database; CF-REFUSAL-4
 * (scripts/conformance/refusal-readers.test.ts) reads the mark and every code from the
 * migrations' last declarations and fails when they differ.
 */
const DOOR_MARK = "P0D01";
const MARKED_HEAD = /^[a-z][A-Za-z]*$/;
const GATE_AUTH_CODES = new Set(["notSignedIn", "accountDeactivated"]);
const GATE_REFUSED_CODES = new Set([
  "notYourListing",
  "notYours",
  "badValue",
  "badSize",
  "permissionDenied",
  "stepUpRequired",
  "rateLimited",
  "notInForce",
]);
/** The codes read as a refusal even when their status disagrees (below 500). */
const FALLBACK_REFUSED_CODES = new Set([
  "rateLimited",
  "permissionDenied",
  "stepUpRequired",
  "notInForce",
]);

/** A status in the client's refusal class: the server answered a refusal, whatever its code's row. */
function inRefusalClass(status: number | undefined): boolean {
  return status === undefined || (status >= 400 && status < 500);
}

/** The code a gate refusal's message opens with: everything before the first colon. */
function gateCodeOf(message: string): string {
  return splitRefusal(message.trim()).key;
}

/** The failure carries the door mechanism's mark and a code-shaped head (`door_refuse`'s own shape). */
function isMarked(code: string | undefined, head: string): boolean {
  return code === DOOR_MARK && MARKED_HEAD.test(head);
}

/**
 * INC-1340 — WHO ANSWERED. `database`: a door or a PostgREST call (read by the mark above and the
 * lines below). `route`: one of OUR routes' own answers (`routeFailure`), whose body code is a
 * word the route chose (`badCursor`, `unknownPlace`), not a door's: a code-shaped one at a status
 * below 500 is a refusal the person's input can answer, never `malformed` (which draws a Retry
 * that cannot succeed). A route answer with no code stays `malformed`.
 */
export type FailureSource = "database" | "route";

/** `status` is the error's own when it carries one; a status given by the caller replaces it. */
function classify(
  error: unknown,
  given?: number,
  source: FailureSource = "database",
): ReaderFailure {
  if (error instanceof ReaderError) return error.failure;
  const fields =
    error !== null && typeof error === "object"
      ? (error as { status?: unknown; code?: unknown })
      : {};
  const status = given ?? (typeof fields.status === "number" ? fields.status : undefined);
  const code = typeof fields.code === "string" ? fields.code : undefined;
  const message = errorText(error);
  const gate = gateCodeOf(message);
  const trusted = inRefusalClass(status);
  const kind: ReaderFailure["class"] =
    trusted && GATE_AUTH_CODES.has(gate)
      ? "auth"
      : trusted && (isMarked(code, gate) || GATE_REFUSED_CODES.has(gate))
        ? "refused"
        : status === 401 ||
            status === 403 ||
            code === "PGRST301" ||
            code === "42501" ||
            /JWT|not authenticated/i.test(message)
          ? "auth"
          : error instanceof TypeError || /Failed to fetch|Load failed|fetch failed/i.test(message)
            ? "network"
            : status !== undefined && status >= 500
              ? "server"
              : code === "P0001" ||
                  FALLBACK_REFUSED_CODES.has(gate) ||
                  (source === "route" && trusted && MARKED_HEAD.test(gate))
                ? "refused"
                : "malformed";
  return {
    class: kind,
    ...(status === undefined ? {} : { status }),
    ...(code === undefined ? {} : { code }),
    message,
  };
}

export function readerFailure(error: unknown): ReaderFailure {
  return classify(error);
}

/** A refusal's detail answered to a client: a short code-like tail, never a sentence. */
export const REFUSAL_DETAIL = /^[A-Za-z0-9_.:+ -]{1,64}$/;

export type GateRefusal = { code: string; status: number; detail?: string };

/**
 * F1-7d (INC-1221) — THE REFUSAL A READER RAISED, read by the one reader: one of the gate's
 * codes (above), at the status it arrived at (INC-1296: the client trusts the class — a status
 * outside 400–499 is not a refusal; a failure that names none takes its code's row in
 * `refusalStatus`) and its detail when it is a short code. Anything else is null.
 */
export function gateRefusal(error: unknown): GateRefusal | null {
  const failure = readerFailure(error);
  const { key, tail } = splitRefusal(failure.message.trim());
  if (!GATE_AUTH_CODES.has(key) && !GATE_REFUSED_CODES.has(key) && !isMarked(failure.code, key))
    return null;
  if (!inRefusalClass(failure.status)) return null;
  const status = failure.status ?? refusalStatus(key);
  const detail = tail?.trim();
  return detail !== undefined && REFUSAL_DETAIL.test(detail)
    ? { code: key, status, detail }
    : { code: key, status };
}

export class ReaderError extends Error {
  readonly failure: ReaderFailure;
  /** INC-1256 — the database's own code, where every reader of a database error looks for it. */
  readonly code: string | undefined;
  constructor(failure: ReaderFailure) {
    super(failure.message);
    this.name = "ReaderError";
    this.failure = failure;
    this.code = failure.code;
  }
}

/**
 * The one typed database-read failure factory (DEC-429). A `ReaderError` passes through; any
 * other error is `readerFailure`'s reading of it — its class decided by the door mechanism's
 * mark, never by the caller — with the given status taken as the error's own when one is given
 * (a server route that knows the status its call answered at), and a route's detail carried as
 * data when one is given.
 */
export function readFailed(
  error: unknown,
  status?: number,
  detail?: string,
  source?: FailureSource,
): ReaderError {
  if (error instanceof ReaderError) return error;
  const failure = classify(error, status, source);
  return new ReaderError(detail === undefined ? failure : { ...failure, detail });
}

/** The route's detail a typed failure carries (`readFailed`'s third argument); none for any other. */
export function failureDetail(error: unknown): string | undefined {
  return error instanceof ReaderError ? error.failure.detail : undefined;
}
