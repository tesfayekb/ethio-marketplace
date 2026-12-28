import type { ListPage } from "@/features/notices/use-notice-pages";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { errorText } from "@/lib/error-text";
import { splitRefusal } from "@/lib/refusal-split";
import { SUBJECT_MAX } from "@/lib/contact-search";
import { callRoute, routeFailure } from "@/lib/route-client";
import { withResetInstant } from "@/features/messages/reset-instant";
import { rpc } from "@/lib/supabase-door";

/**
 * lovable-lx2 part 2b — CONTACT'S ONE SERVICE: the one place that calls the doors of a person's own
 * requests (`help_page`, `case_open`, `my_cases`, `my_case`, `case_reply`, `case_seen`), the
 * appeal of the under-18 pause (`minor_appeal_open`) and the contact route with its confirm page
 * (`POST /api/public/contact`, `POST /api/public/contact/confirm`), each a typed read or write,
 * with their query keys. A failed call, or an answer out of shape, is a typed ReaderError made at
 * the call, so a screen never draws a half-read row.
 *
 * A typed address goes to the route alone: it is no part of a key, an address or a log here.
 * A code the screens do not know (a kind, a state, an author) is kept as it came: its drawer says
 * it in a plain form, never nothing.
 */
type Raw = Record<string, unknown>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
function rec(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}
function list(value: unknown, door: string): Raw[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value.map((item) => rec(item, door));
}
function str(value: unknown, door: string): string {
  if (typeof value !== "string") throw malformed(door);
  return value;
}
function num(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw malformed(door);
  return value;
}
function bool(value: unknown, door: string): boolean {
  if (typeof value !== "boolean") throw malformed(door);
  return value;
}
/** A write's answer: a returned refusal is the door's own failure. */
function written(data: unknown, door: string): Raw {
  const answer = rec(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  if (answer["ok"] !== true) throw malformed(door);
  return answer;
}

/** The limits the doors and the route hold, said before any call. */
export const CONTACT_LIMITS = {
  subject: SUBJECT_MAX,
  text: 4000,
  place: 120,
  email: 254,
  appealMin: 10,
  appealMax: 500,
} as const;

export const HELP_ANSWERS_KEY = ["help-answers"] as const;
export const REQUESTS_KEY = [AUTH_DERIVED_ROOT, "requests"] as const;
export const REQUEST_LIST_KEY = [...REQUESTS_KEY, "list"] as const;
export const requestKey = (id: string) => [...REQUESTS_KEY, "one", id] as const;

/** A text the door leaves out (NULL) or gives. */
function optional(value: unknown, door: string): string | null {
  return value === null || value === undefined ? null : str(value, door);
}

/**
 * One Help answer, in the reader's language or, without one, the site's base language. `step` is
 * the page of our own site its one button leads to and `button` that button's words; both are
 * there together or not at all (the door gives a button only with a step).
 */
export type HelpAnswer = Readonly<{
  key: string;
  language: string;
  question: string;
  answer: string;
  step: string | null;
  button: string | null;
}>;

/** One Help topic: the kind of request it opens, its name and its answers in order. */
export type HelpTopic = Readonly<{
  key: string;
  kind: string;
  name: string;
  answers: readonly HelpAnswer[];
}>;

/**
 * lovable-lx6 (item 1) — Help's one read: the topics of a market in a language, in order, each
 * with its answers (`help_page`). No market (a visitor who has chosen none) reads the topics and
 * answers of every market.
 */
export async function readHelpPage(
  language: string,
  country: string | null,
): Promise<readonly HelpTopic[]> {
  const door = "help_page";
  const { data, error } = await rpc(door, { p_language: language, p_country: country });
  if (error) throw readFailed(error);
  return list(data, door).map((raw) => ({
    key: str(raw["key"], door),
    kind: str(raw["kind"], door),
    name: str(raw["name"], door),
    answers: list(raw["answers"], door).map((one) => ({
      key: str(one["key"], door),
      language: str(one["language"], door),
      question: str(one["question"], door),
      answer: str(one["answer"], door),
      step: optional(one["step"], door),
      button: optional(one["button"], door),
    })),
  }));
}

/** What a new request was written from: the Help topic and the last answer the person opened. */
export type HelpReference = Readonly<{ topic: string | null; question: string | null }>;

/**
 * lovable-lx6 (item 1) — A REQUEST IS NEVER LOST TO A STALE REFERENCE. A topic or an answer that
 * staff switched off while the person wrote is refused as `badValue:topic` or `badValue:question`:
 * the same request is sent once more without both, under the same client id, so the person's
 * words arrive and no second request is opened. Any other refusal, and a refusal of the second
 * send, is the caller's to show.
 */
async function withoutStaleReference<T>(
  reference: HelpReference,
  send: (reference: HelpReference) => Promise<T>,
): Promise<T> {
  try {
    return await send(reference);
  } catch (failure) {
    if (reference.topic === null && reference.question === null) throw failure;
    // The refusal's own `code:detail`, read from an error or a door's plain { message } (INC-815).
    const said = splitRefusal(errorText(failure).trim());
    if (said.key !== "badValue" || (said.tail !== "topic" && said.tail !== "question"))
      throw failure;
    return send({ topic: null, question: null });
  }
}

/** The kinds a signed-in person opens. */
export type MemberKind = "help" | "privacy" | "place";
export type PlaceFacts = Readonly<{ country: string; place: string }>;

/** Opens the caller's own request; `client` is this send's id, so a retry never opens a second. */
export async function openCase(input: {
  kind: MemberKind;
  subject: string;
  text: string;
  client: string;
  facts: PlaceFacts | null;
  /** The topic and the last answer opened; left out, the request names neither. */
  reference?: HelpReference;
}): Promise<string> {
  const door = "case_open";
  return withoutStaleReference(input.reference ?? { topic: null, question: null }, async (from) => {
    const { data, error } = await rpc(door, {
      p_kind: input.kind,
      p_subject: input.subject,
      p_text: input.text,
      p_client: input.client,
      ...(input.facts === null ? {} : { p_facts: input.facts }),
      ...(from.topic === null ? {} : { p_topic: from.topic }),
      ...(from.question === null ? {} : { p_question: from.question }),
    });
    if (error) throw readFailed(error);
    return str(written(data, door)["case"], door);
  });
}

/** What became of a signed-out person's confirmation mail: the request is kept either way. */
export type Confirmation = "sent" | "notSent";

const CONTACT_ROUTE = "/api/public/contact";

/**
 * A signed-out person's letter, with the address we answer to. The call carries no session
 * (`auth: "none"`): a signed-in person's request goes through `case_open`, never here.
 */
export async function sendContact(input: {
  subject: string;
  text: string;
  email: string;
  language: string;
  client: string;
  /** The topic and the last answer opened; left out, the request names neither. */
  reference?: HelpReference;
}): Promise<Confirmation> {
  const { reference, ...letter } = input;
  return withoutStaleReference(reference ?? { topic: null, question: null }, async (from) => {
    const answer = await callRoute(CONTACT_ROUTE, {
      method: "POST",
      auth: "none",
      json: {
        ...letter,
        ...(from.topic === null ? {} : { topic: from.topic }),
        ...(from.question === null ? {} : { question: from.question }),
      },
    });
    // The spent dial says when to try again: its instant rides the refusal.
    if (answer.kind !== "answered" || !answer.ok)
      throw await routeFailure(withResetInstant(answer));
    if (answer.payload?.["ok"] !== true) throw malformed(CONTACT_ROUTE);
    const confirmation = answer.payload["confirmation"];
    if (confirmation !== "sent" && confirmation !== "notSent") throw malformed(CONTACT_ROUTE);
    return confirmation;
  });
}

const CONFIRM_ROUTE = "/api/public/contact/confirm";

/** Confirms a typed address by its link's token; the route answers every token alike. */
export async function confirmAddress(token: string): Promise<void> {
  const answer = await callRoute(`${CONFIRM_ROUTE}?token=${encodeURIComponent(token)}`, {
    method: "POST",
    auth: "none",
  });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  if (answer.payload?.["ok"] !== true) throw malformed(CONFIRM_ROUTE);
}

/** The rows one read of My requests asks for: the door refuses more than 50. */
export const REQUEST_PAGE = 20;
/** The letters one read asks for: the door's own ceiling. */
export const LETTER_PAGE = 100;

export type RequestRow = Readonly<{
  id: string;
  kind: string;
  subject: string;
  state: string;
  at: string;
  lastLetterAt: string;
  /** The staff's letters the person has not read. */
  unread: number;
}>;

/** A page of the caller's own requests, newest letter first; `next` is the last row's pair. */
export async function readMyCases(before: string | null): Promise<ListPage<RequestRow>> {
  const door = "my_cases";
  const [at, id] = before === null ? [undefined, undefined] : before.split("|");
  const { data, error } = await rpc(door, {
    p_limit: REQUEST_PAGE,
    ...(at === undefined || id === undefined ? {} : { p_before: at, p_before_id: id }),
  });
  if (error) throw readFailed(error);
  const answer = rec(data, door);
  const items = list(answer["rows"], door).map(
    (raw): RequestRow => ({
      id: str(raw["id"], door),
      kind: str(raw["kind"], door),
      subject: str(raw["subject"], door),
      state: str(raw["state"], door),
      at: str(raw["at"], door),
      lastLetterAt: str(raw["last_letter_at"], door),
      unread: num(raw["unread"], door),
    }),
  );
  const last = items[items.length - 1];
  return {
    items,
    next:
      bool(answer["more"], door) && last !== undefined ? `${last.lastLetterAt}|${last.id}` : null,
  };
}

export type RequestLetter = Readonly<{ seq: number; author: string; text: string; at: string }>;
export type RequestDetail = Readonly<{
  id: string;
  kind: string;
  subject: string;
  /** The Help topic the person wrote from, by its key; null when they chose none. */
  topic: string | null;
  state: string;
  /** DEC-737: the instant the request closes by itself if nobody writes; null while none is set. */
  closesAt: string | null;
  at: string;
  /** A place request's country and place; null for every other kind. */
  facts: PlaceFacts | null;
  /** How far the person has read. */
  seen: number;
  letters: readonly RequestLetter[];
}>;

function placeFacts(value: unknown): PlaceFacts | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Raw;
  const country = raw["country"];
  const place = raw["place"];
  return typeof country === "string" && typeof place === "string" ? { country, place } : null;
}

/** One request of the caller's with every letter, read page by page until the door has no more. */
export async function readMyCase(id: string): Promise<RequestDetail> {
  const door = "my_case";
  const letters: RequestLetter[] = [];
  for (;;) {
    const after = letters[letters.length - 1]?.seq ?? 0;
    const { data, error } = await rpc(door, { p_case: id, p_after: after, p_limit: LETTER_PAGE });
    if (error) throw readFailed(error);
    const answer = rec(data, door);
    const page = list(answer["letters"], door).map(
      (raw): RequestLetter => ({
        seq: num(raw["seq"], door),
        author: str(raw["author"], door),
        text: str(raw["text"], door),
        at: str(raw["at"], door),
      }),
    );
    letters.push(...page);
    if (!bool(answer["more"], door) || page.length === 0)
      return {
        id: str(answer["id"], door),
        kind: str(answer["kind"], door),
        subject: str(answer["subject"], door),
        topic: optional(answer["topic"], door),
        state: str(answer["state"], door),
        closesAt: optional(answer["closes_at"], door),
        at: str(answer["at"], door),
        facts: placeFacts(answer["facts"]),
        seen: num(answer["seen"], door),
        letters,
      };
  }
}

/** A letter written again: `opened` true names the NEW request a long-closed one became. */
export type Replied = Readonly<{ request: string; seq: number; opened: boolean }>;

export async function replyToCase(id: string, text: string, client: string): Promise<Replied> {
  const door = "case_reply";
  const { data, error } = await rpc(door, { p_case: id, p_text: text, p_client: client });
  if (error) throw readFailed(error);
  const answer = written(data, door);
  return {
    request: str(answer["case"], door),
    seq: num(answer["seq"], door),
    opened: bool(answer["opened"], door),
  };
}

/** The person has read their request up to this letter. */
export async function markCaseSeen(id: string, seq: number): Promise<void> {
  const door = "case_seen";
  const { data, error } = await rpc(door, { p_case: id, p_seq: seq });
  if (error) throw readFailed(error);
  written(data, door);
}

/** Where a sent appeal of the pause stands: the automatic check reads it, or a person does. */
export type AppealOpened = "reading" | "person";

/** The one appeal of the under-18 pause, in the person's own words. */
export async function openMinorAppeal(statement: string): Promise<AppealOpened> {
  const door = "minor_appeal_open";
  const { data, error } = await rpc(door, { p_statement: statement });
  if (error) throw readFailed(error);
  const appeal = written(data, door)["appeal"];
  if (appeal !== "reading" && appeal !== "person") throw malformed(door);
  return appeal;
}
