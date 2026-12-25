import type { ListPage } from "@/features/notices/use-notice-pages";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { callRoute, routeFailure } from "@/lib/route-client";
import { withResetInstant } from "@/features/messages/reset-instant";
import { rpc } from "@/lib/supabase-door";

/**
 * lovable-lx2 part 2b — CONTACT'S ONE SERVICE: the one place that calls the doors of a person's own
 * requests (`help_answers`, `case_open`, `my_cases`, `my_case`, `case_reply`, `case_seen`), the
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
  subject: 120,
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

/** One common question, in the reader's language or, without one, the site's base language. */
export type HelpAnswer = Readonly<{
  key: string;
  language: string;
  question: string;
  answer: string;
}>;

/** The common questions the Contact page shows, in the reader's language. */
export async function readHelpAnswers(language: string): Promise<readonly HelpAnswer[]> {
  const door = "help_answers";
  const { data, error } = await rpc(door, { p_language: language });
  if (error) throw readFailed(error);
  return list(data, door).map((raw) => ({
    key: str(raw["key"], door),
    language: str(raw["language"], door),
    question: str(raw["question"], door),
    answer: str(raw["answer"], door),
  }));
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
}): Promise<string> {
  const door = "case_open";
  const { data, error } = await rpc(door, {
    p_kind: input.kind,
    p_subject: input.subject,
    p_text: input.text,
    p_client: input.client,
    ...(input.facts === null ? {} : { p_facts: input.facts }),
  });
  if (error) throw readFailed(error);
  return str(written(data, door)["case"], door);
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
}): Promise<Confirmation> {
  const answer = await callRoute(CONTACT_ROUTE, { method: "POST", auth: "none", json: input });
  // The spent dial says when to try again: its instant rides the refusal.
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(withResetInstant(answer));
  if (answer.payload?.["ok"] !== true) throw malformed(CONTACT_ROUTE);
  const confirmation = answer.payload["confirmation"];
  if (confirmation !== "sent" && confirmation !== "notSent") throw malformed(CONTACT_ROUTE);
  return confirmation;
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
  state: string;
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
        state: str(answer["state"], door),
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
