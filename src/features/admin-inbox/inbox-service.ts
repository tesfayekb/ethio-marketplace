import type { ListPage } from "@/features/notices/use-notice-pages";
import { ownValue } from "@/lib/own-key";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { refusalsOf } from "@/lib/refusal";
import { rpc } from "@/lib/supabase-door";

import { INBOX_KEY } from "./case-counts";

/**
 * lovable-lx2 part 2a — THE STAFF INBOX'S ONE SERVICE: the one place that calls the desks' doors
 * (letters, reports, the AI's decisions, conversations, approved answers), each a typed read or
 * write, with the query keys. Every screen of the Inbox calls doors through here and reads no
 * table. A failed read, or one out of shape, is a typed ReaderError made at the read. (The desks'
 * counts are read by case-counts.ts, which the menu's mark shares.)
 *
 * A LIST PAGES BY ITS DOOR: `before` and `before_id` of the last row, `more` for a further page,
 * the door's own page size. A page's `next` is that pair as one mark (`<instant>|<id>`), so the
 * one pages hook (use-notice-pages.ts) carries it.
 *
 * A CODE THE SCREENS DO NOT KNOW (a desk, a kind, a state, an outcome) is kept as it came: its
 * drawer says it in a plain form, never nothing.
 *
 * A CONVERSATION'S WORDS come only from `admin_conversation_open` (CF-MSG-14) and are returned to
 * the caller: this module keeps none and gives them no query key.
 */
type Raw = Record<string, unknown>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
function rec(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}
function orNull<T>(value: unknown, read: (value: unknown) => T): T | null {
  return value === null || value === undefined ? null : read(value);
}
function rows(value: unknown, door: string): Raw[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value.map((item) => rec(item, door));
}
function str(value: unknown, door: string): string {
  if (typeof value !== "string") throw malformed(door);
  return value;
}
function nstr(value: unknown, door: string): string | null {
  return orNull(value, (one) => str(one, door));
}
function bool(value: unknown, door: string): boolean {
  if (typeof value !== "boolean") throw malformed(door);
  return value;
}
function nbool(value: unknown, door: string): boolean | null {
  return orNull(value, (one) => bool(one, door));
}
function num(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) throw malformed(door);
  return value;
}
function nnum(value: unknown, door: string): number | null {
  return orNull(value, (one) => num(one, door));
}

/** A list's answer: its rows and whether a further page waits. */
function pageOf<T>(
  raw: unknown,
  door: string,
  row: (raw: Raw) => T,
  mark: (last: T) => string,
): ListPage<T> {
  const answer = rec(raw, door);
  const items = rows(answer["rows"], door).map(row);
  const last = items[items.length - 1];
  return { items, next: bool(answer["more"], door) && last !== undefined ? mark(last) : null };
}

/** A page's mark, read back into the door's two arguments. */
function before(mark: string | null): { p_before?: string; p_before_id?: string } {
  if (mark === null) return {};
  const cut = mark.lastIndexOf("|");
  return { p_before: mark.slice(0, cut), p_before_id: mark.slice(cut + 1) };
}

/**
 * A write's answer: `{ ok: true }`, or the door's RETURNED refusal (`door_refused`:
 * `{ ok: false, refusals: [{ reason, detail }] }`, answered at 200) thrown as a typed refused
 * failure whose message is the refusal's own `code[:detail]`, so the one reader hears it as it
 * hears a raised one. An answer that is neither is malformed.
 */
export function done(data: unknown, door: string): Raw {
  const answer = rec(data, door);
  if (answer["ok"] === true) return answer;
  const [first] = refusalsOf(answer);
  if (first === undefined || first.reason === "") throw malformed(door);
  throw new ReaderError({
    class: "refused",
    message: first.detail === undefined ? first.reason : `${first.reason}:${first.detail}`,
  });
}

// ---------------------------------------------------------------- Support: the three letter desks

export const CASES_KEY = [...INBOX_KEY, "cases"] as const;
export const CASE_KEY = [...INBOX_KEY, "case"] as const;
export const DESK_STAFF_KEY = [...INBOX_KEY, "staff"] as const;

export type CaseRow = Readonly<{
  id: string;
  kind: string;
  desk: string;
  state: string;
  subject: string;
  /** The Help topic the person wrote from, by its key; null when they chose none. */
  topic: string | null;
  country: string | null;
  owner: string | null;
  ownerName: string | null;
  dueAt: string | null;
  unconfirmed: boolean;
  urgency: string | null;
  language: string | null;
  summary: string | null;
  at: string;
  lastLetterAt: string;
}>;

export type CaseLetter = Readonly<{
  seq: number;
  author: string;
  authorName: string | null;
  internal: boolean;
  text: string;
  at: string;
  /** A mailed reply's state (queued, claimed, sent, failed); null for a letter that is not mailed. */
  mail: string | null;
}>;

export type CaseDetail = CaseRow &
  Readonly<{
    /** A place request's country and place, as typed; null for every other kind. */
    facts: Readonly<{ country: string | null; place: string | null }> | null;
    /** The Help answer the person wrote from, by its key (INC-1778); null when they named none. */
    question: string | null;
    /** DEC-737: the instant the request closes by itself if nobody writes; null while none is set. */
    closesAt: string | null;
    closedAt: string | null;
    closedNote: string | null;
    closedByName: string | null;
    /** The signed-in person, or null for a signed-out one (who has an address instead). */
    person: string | null;
    personName: string | null;
    address: Readonly<{ email: string; confirmedAt: string | null; vouched: boolean }> | null;
    letters: readonly CaseLetter[];
    /** lovable-lx7: the AI's drafted answer of the person's newest message; null when there is none. */
    draft: DraftBody | null;
  }>;

/** Where a drafted answer's words came from: its kind and the source's own key, never words. */
export type DraftSource = Readonly<{ kind: string; key: string }>;

/**
 * lovable-lx7 — a drafted answer as a request and the list both carry it: its state (waiting,
 * claimed, ready, handed, left), why it was handed to a person, its text (a ready one alone), its
 * sources and a staff member's mark (right, wrong, harmful). A code the screens do not know is
 * kept as it came.
 */
export type DraftBody = Readonly<{
  id: string;
  state: string;
  why: string | null;
  text: string | null;
  sources: readonly DraftSource[];
  mark: string | null;
}>;

function draftBodyOf(row: Raw, door: string): DraftBody {
  return {
    id: str(row["id"], door),
    state: str(row["state"], door),
    why: nstr(row["why"], door),
    text: nstr(row["text"], door),
    sources: rows(row["sources"], door).map((source) => ({
      kind: str(source["kind"], door),
      key: str(source["key"], door),
    })),
    mark: nstr(row["mark"], door),
  };
}

function caseRowOf(row: Raw, door: string): CaseRow {
  return {
    id: str(row["id"], door),
    kind: str(row["kind"], door),
    desk: str(row["desk"], door),
    state: str(row["state"], door),
    subject: str(row["subject"], door),
    topic: nstr(row["topic"], door),
    country: nstr(row["country"], door),
    owner: nstr(row["owner"], door),
    ownerName: nstr(row["owner_name"], door),
    dueAt: nstr(row["due_at"], door),
    unconfirmed: bool(row["unconfirmed"], door),
    urgency: nstr(row["urgency"], door),
    language: nstr(row["language"], door),
    summary: nstr(row["summary"], door),
    at: str(row["at"], door),
    lastLetterAt: str(row["last_letter_at"], door),
  };
}

/** `topic` is a Help topic's key, or null for the requests of every topic and of none. */
export type CasesInput = Readonly<{
  desk: string;
  closed: boolean;
  mine: boolean;
  topic: string | null;
}>;

export const casesKey = (input: CasesInput) =>
  [...CASES_KEY, input.desk, input.closed, input.mine, input.topic] as const;

export async function fetchCases(
  input: CasesInput,
  mark: string | null,
): Promise<ListPage<CaseRow>> {
  const door = "admin_cases";
  const { data, error } = await rpc(door, {
    p_desk: input.desk,
    ...(input.closed ? { p_state: "closed" } : {}),
    p_mine: input.mine,
    ...(input.topic === null ? {} : { p_topic: input.topic }),
    ...before(mark),
  });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => caseRowOf(row, door),
    (last) => `${last.lastLetterAt}|${last.id}`,
  );
}

export function caseOf(raw: unknown): CaseDetail {
  const door = "admin_case";
  const answer = rec(raw, door);
  const facts = orNull(answer["facts"], (value) => rec(value, door));
  const address = orNull(answer["address"], (value) => rec(value, door));
  return {
    ...caseRowOf(answer, door),
    facts:
      facts === null
        ? null
        : { country: nstr(facts["country"], door), place: nstr(facts["place"], door) },
    question: nstr(answer["question"], door),
    closesAt: nstr(answer["closes_at"], door),
    closedAt: nstr(answer["closed_at"], door),
    closedNote: nstr(answer["closed_note"], door),
    closedByName: nstr(answer["closed_by_name"], door),
    person: nstr(answer["person"], door),
    personName: nstr(answer["person_name"], door),
    address:
      address === null
        ? null
        : {
            email: str(address["email"], door),
            confirmedAt: nstr(address["confirmed_at"], door),
            vouched: bool(address["vouched"], door),
          },
    letters: rows(answer["letters"], door).map((letter) => ({
      seq: num(letter["seq"], door),
      author: str(letter["author"], door),
      authorName: nstr(letter["author_name"], door),
      internal: bool(letter["internal"], door),
      text: str(letter["text"], door),
      at: str(letter["at"], door),
      mail: nstr(letter["mail"], door),
    })),
    draft: orNull(answer["draft"], (value) => draftBodyOf(rec(value, door), door)),
  };
}

export async function fetchCase(id: string): Promise<CaseDetail> {
  const { data, error } = await rpc("admin_case", { p_case: id });
  if (error) throw readFailed(error);
  return caseOf(data);
}

export type DeskStaff = Readonly<{ id: string; name: string | null }>;

export async function fetchDeskStaff(desk: string): Promise<DeskStaff[]> {
  const door = "admin_desk_staff";
  const { data, error } = await rpc(door, { p_desk: desk });
  if (error) throw readFailed(error);
  return rows(data, door).map((row) => ({
    id: str(row["id"], door),
    name: nstr(row["name"], door),
  }));
}

export async function takeCase(id: string): Promise<void> {
  const door = "admin_case_take";
  const { data, error } = await rpc(door, { p_case: id });
  if (error) throw readFailed(error);
  done(data, door);
}

export async function assignCase(id: string, staff: string): Promise<void> {
  const door = "admin_case_assign";
  const { data, error } = await rpc(door, { p_case: id, p_staff: staff });
  if (error) throw readFailed(error);
  done(data, door);
}

/** An answer to the person, or a staff-only note: `client` is one id until the letter is taken, so a retry never writes twice. */
export async function writeCaseLetter(
  input: Readonly<{ id: string; text: string; client: string; internal: boolean }>,
): Promise<void> {
  const door = input.internal ? "admin_case_note" : "admin_case_reply";
  const { data, error } = await rpc(door, {
    p_case: input.id,
    p_text: input.text,
    p_client: input.client,
  });
  if (error) throw readFailed(error);
  done(data, door);
}

export async function setCaseState(
  input: Readonly<{ id: string; state: "waiting" | "closed"; note?: string }>,
): Promise<void> {
  const door = "admin_case_state";
  const { data, error } = await rpc(door, {
    p_case: input.id,
    p_state: input.state,
    ...(input.note === undefined ? {} : { p_note: input.note }),
  });
  if (error) throw readFailed(error);
  done(data, door);
}

export async function confirmCaseAddress(id: string, note: string): Promise<void> {
  const door = "admin_case_confirm_address";
  const { data, error } = await rpc(door, { p_case: id, p_note: note });
  if (error) throw readFailed(error);
  done(data, door);
}

// ---------------------------------------------------------------- Reports: the standing desk

export const REPORTS_KEY = [...INBOX_KEY, "reports"] as const;
export const REPORT_KEY = [...INBOX_KEY, "report"] as const;

export type ReportRow = Readonly<{
  id: string;
  kind: string;
  state: string;
  person: string | null;
  personName: string | null;
  track: string | null;
  reason: string | null;
  conversation: string | null;
  seq: number | null;
  country: string | null;
  at: string;
  dueAt: string | null;
  outcome: string | null;
  decision: string | null;
}>;

function reportRowOf(row: Raw, door: string): ReportRow {
  return {
    id: str(row["id"], door),
    kind: str(row["kind"], door),
    state: str(row["state"], door),
    person: nstr(row["person"], door),
    personName: nstr(row["person_name"], door),
    track: nstr(row["track"], door),
    reason: nstr(row["reason"], door),
    conversation: nstr(row["conversation"], door),
    seq: nnum(row["seq"], door),
    country: nstr(row["country"], door),
    at: str(row["at"], door),
    dueAt: nstr(row["due_at"], door),
    outcome: nstr(row["outcome"], door),
    decision: nstr(row["decision"], door),
  };
}

export type ReportListRow = ReportRow & Readonly<{ appeal: boolean }>;
export type ReportsInput = Readonly<{ kind: string | null; state: string | null }>;

export const reportsKey = (input: ReportsInput) =>
  [...REPORTS_KEY, input.kind, input.state] as const;

export async function fetchReports(
  input: ReportsInput,
  mark: string | null,
): Promise<ListPage<ReportListRow>> {
  const door = "admin_standing_cases";
  const { data, error } = await rpc(door, {
    ...(input.state === null ? {} : { p_state: input.state }),
    ...(input.kind === null ? {} : { p_kind: input.kind }),
    ...before(mark),
  });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => ({ ...reportRowOf(row, door), appeal: bool(row["appeal"], door) }),
    (last) => `${last.at}|${last.id}`,
  );
}

/** One track of a person's standing: its live strikes, a limit's end, closed for good. */
export type StandingTrack = Readonly<{
  strikes: number;
  limitEnds: string | null;
  closed: boolean;
}>;

/** What the AI answered about a text or an appeal. */
export type AiAnswer = Readonly<{
  outcome: string | null;
  quote: string | null;
  reason: string | null;
  note: string | null;
  /** A trial answer: it decided nothing. */
  shadow: boolean;
  version: string | null;
  model: string | null;
  at: string;
}>;

export type ReportDetail = ReportRow &
  Readonly<{
    standing: Readonly<{
      posting: StandingTrack;
      messaging: StandingTrack;
      frozen: boolean;
    }> | null;
    /** The reporter's note. */
    note: string | null;
    strike: Readonly<{
      code: string;
      step: number | null;
      severe: boolean;
      at: string;
      listing: string | null;
    }> | null;
    closedAt: string | null;
    closedNote: string | null;
    closedByName: string | null;
    check: Readonly<{ listing: string | null; ai: AiAnswer | null }> | null;
    pause: Readonly<{
      quote: string | null;
      by: string;
      reason: string | null;
      at: string;
      endedAt: string | null;
    }> | null;
    appeals: readonly Readonly<{
      level: number;
      statement: string | null;
      state: string;
      at: string;
      decidedAt: string | null;
      decidedReason: string | null;
      ai: AiAnswer | null;
    }>[];
  }>;

function aiOf(value: unknown, door: string): AiAnswer | null {
  const raw = orNull(value, (one) => rec(one, door));
  return raw === null
    ? null
    : {
        outcome: nstr(raw["outcome"], door),
        quote: nstr(raw["quote"], door),
        reason: nstr(raw["reason"], door),
        note: nstr(raw["note"], door),
        shadow: nbool(raw["shadow"], door) ?? false,
        version: nstr(raw["version"], door),
        model: nstr(raw["model"], door),
        at: str(raw["at"], door),
      };
}

function trackOf(value: unknown, door: string): StandingTrack {
  const raw = rec(value, door);
  return {
    strikes: num(raw["strikes"], door),
    limitEnds: nstr(raw["limit_ends"], door),
    closed: nbool(raw["closed"], door) ?? false,
  };
}

export function reportOf(raw: unknown): ReportDetail {
  const door = "admin_standing_case";
  const answer = rec(raw, door);
  const standing = orNull(answer["standing"], (value) => rec(value, door));
  const strike = orNull(answer["strike"], (value) => rec(value, door));
  const check = orNull(answer["check"], (value) => rec(value, door));
  const pause = orNull(answer["pause"], (value) => rec(value, door));
  return {
    ...reportRowOf(answer, door),
    standing:
      standing === null
        ? null
        : {
            posting: trackOf(standing["posting"], door),
            messaging: trackOf(standing["messaging"], door),
            frozen: nbool(standing["frozen"], door) ?? false,
          },
    note: nstr(answer["note"], door),
    strike:
      strike === null
        ? null
        : {
            code: str(strike["code"], door),
            step: nnum(strike["step"], door),
            severe: bool(strike["severe"], door),
            at: str(strike["at"], door),
            listing: nstr(strike["listing"], door),
          },
    closedAt: nstr(answer["closed_at"], door),
    closedNote: nstr(answer["closed_note"], door),
    closedByName: nstr(answer["closed_by_name"], door),
    check:
      check === null
        ? null
        : { listing: nstr(check["listing"], door), ai: aiOf(check["ai"], door) },
    pause:
      pause === null
        ? null
        : {
            quote: nstr(pause["quote"], door),
            by: str(pause["by"], door),
            reason: nstr(pause["reason"], door),
            at: str(pause["at"], door),
            endedAt: nstr(pause["ended_at"], door),
          },
    appeals: rows(answer["appeals"], door).map((appeal) => ({
      level: num(appeal["level"], door),
      statement: nstr(appeal["statement"], door),
      state: str(appeal["state"], door),
      at: str(appeal["at"], door),
      decidedAt: nstr(appeal["decided_at"], door),
      decidedReason: nstr(appeal["decided_reason"], door),
      ai: aiOf(appeal["ai"], door),
    })),
  };
}

export async function fetchReport(id: string): Promise<ReportDetail> {
  const { data, error } = await rpc("admin_standing_case", { p_case: id });
  if (error) throw readFailed(error);
  return reportOf(data);
}

export type ReportDecision = "ban" | "suspend" | "clear" | "confirm" | "pause" | "release";

export async function decideReport(
  input: Readonly<{ id: string; decision: ReportDecision; reason: string; evidence?: string }>,
): Promise<void> {
  const door = "admin_standing_decide";
  const { data, error } = await rpc(door, {
    p_case: input.id,
    p_decision: input.decision,
    p_reason: input.reason,
    ...(input.evidence === undefined ? {} : { p_evidence: input.evidence }),
  });
  if (error) throw readFailed(error);
  done(data, door);
}

// ---------------------------------------------------------------- AI decisions

export const DECISIONS_KEY = [...INBOX_KEY, "decisions"] as const;

/** `against`: only those against the person (true) or all (null). `reviewed`: checked, not checked, or all (null). */
export type DecisionsInput = Readonly<{ against: true | null; reviewed: boolean | null }>;

export const decisionsKey = (view: "people" | "messages", input: DecisionsInput) =>
  [...DECISIONS_KEY, view, input.against, input.reviewed] as const;

const decisionArgs = (input: DecisionsInput) => ({
  ...(input.against === null ? {} : { p_against: true }),
  ...(input.reviewed === null ? {} : { p_reviewed: input.reviewed }),
});

type Reviewed = Readonly<{ reviewed: boolean; agree: boolean | null; reviewNote: string | null }>;

export type AccountDecision = Reviewed &
  Readonly<{
    id: string;
    kind: string;
    person: string | null;
    personName: string | null;
    country: string | null;
    outcome: string | null;
    against: boolean;
    quote: string | null;
    reason: string | null;
    version: string | null;
    model: string | null;
    at: string;
  }>;

export async function fetchAccountDecisions(
  input: DecisionsInput,
  mark: string | null,
): Promise<ListPage<AccountDecision>> {
  const door = "admin_account_decisions";
  const { data, error } = await rpc(door, { ...decisionArgs(input), ...before(mark) });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => ({
      id: str(row["id"], door),
      kind: str(row["kind"], door),
      person: nstr(row["person"], door),
      personName: nstr(row["person_name"], door),
      country: nstr(row["country"], door),
      outcome: nstr(row["outcome"], door),
      against: nbool(row["against"], door) ?? false,
      quote: nstr(row["quote"], door),
      reason: nstr(row["reason"], door),
      version: nstr(row["version"], door),
      model: nstr(row["model"], door),
      at: str(row["at"], door),
      reviewed: bool(row["reviewed"], door),
      agree: nbool(row["agree"], door),
      reviewNote: nstr(row["review_note"], door),
    }),
    (last) => `${last.at}|${last.id}`,
  );
}

/** A message the AI judged: its place and the decision, never a word of it. */
export type MessageDecision = Reviewed &
  Readonly<{
    id: string;
    conversation: string;
    seq: number;
    state: string;
    country: string | null;
    code: string | null;
    language: string | null;
    version: string | null;
    model: string | null;
    at: string;
  }>;

export async function fetchMessageDecisions(
  input: DecisionsInput,
  mark: string | null,
): Promise<ListPage<MessageDecision>> {
  const door = "admin_message_decisions";
  const { data, error } = await rpc(door, { ...decisionArgs(input), ...before(mark) });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => ({
      id: str(row["id"], door),
      conversation: str(row["conversation"], door),
      seq: num(row["seq"], door),
      state: str(row["state"], door),
      country: nstr(row["country"], door),
      code: nstr(row["code"], door),
      language: nstr(row["language"], door),
      version: nstr(row["version"], door),
      model: nstr(row["model"], door),
      at: str(row["at"], door),
      reviewed: bool(row["reviewed"], door),
      agree: nbool(row["agree"], door),
      reviewNote: nstr(row["note"], door),
    }),
    (last) => `${last.at}|${last.id}`,
  );
}

/** Right (a note is optional) or wrong (its reason undoes the decision). */
export async function reviewDecision(
  input: Readonly<{ kind: string; item: string; agree: boolean; note: string | null }>,
): Promise<void> {
  const door = "admin_ai_decision_review";
  const { data, error } = await rpc(door, {
    p_kind: input.kind,
    p_item: input.item,
    p_agree: input.agree,
    // An absent note is SQL NULL: the door refuses a blank one (`badValue:note`).
    p_note: input.note,
  });
  if (error) throw readFailed(error);
  done(data, door);
}

// ---------------------------------------------------------------- Conversations

export const CONVERSATIONS_KEY = [...INBOX_KEY, "conversations"] as const;
export const OPENINGS_KEY = [...INBOX_KEY, "openings"] as const;

export type ConversationRow = Readonly<{
  id: string;
  buyer: string | null;
  buyerName: string | null;
  seller: string | null;
  sellerName: string | null;
  listing: string | null;
  title: string | null;
  country: string | null;
  at: string;
  lastMessageAt: string | null;
  messages: number;
  hidden: number;
  ended: boolean;
  /** The standing block's id, or null when nobody is blocked. */
  block: string | null;
}>;

export type ConversationsInput = Readonly<{ person: string | null; listing: string | null }>;

export const conversationsKey = (input: ConversationsInput) =>
  [...CONVERSATIONS_KEY, input.person, input.listing] as const;

export async function fetchConversations(
  input: ConversationsInput,
  mark: string | null,
): Promise<ListPage<ConversationRow>> {
  const door = "admin_conversations";
  const { data, error } = await rpc(door, {
    ...(input.person === null ? {} : { p_person: input.person }),
    ...(input.listing === null ? {} : { p_listing: input.listing }),
    ...before(mark),
  });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => ({
      id: str(row["id"], door),
      buyer: nstr(row["buyer"], door),
      buyerName: nstr(row["buyer_name"], door),
      seller: nstr(row["seller"], door),
      sellerName: nstr(row["seller_name"], door),
      listing: nstr(row["listing"], door),
      title: nstr(row["title"], door),
      country: nstr(row["country"], door),
      at: str(row["at"], door),
      lastMessageAt: nstr(row["last_message_at"], door),
      messages: num(row["messages"], door),
      hidden: num(row["hidden"], door),
      ended: bool(row["ended"], door),
      block: nstr(row["block"], door),
    }),
    (last) => `${last.lastMessageAt ?? last.at}|${last.id}`,
  );
}

export type OpenedMessage = Readonly<{
  seq: number;
  id: string;
  side: string;
  authorName: string | null;
  /** person, auto or system. */
  kind: string;
  text: string;
  hidden: boolean;
  code: string | null;
  warn: boolean;
  at: string;
}>;

export type OpenedPage = Readonly<{
  messages: readonly OpenedMessage[];
  more: boolean;
  head: Readonly<{
    listing: string | null;
    title: string | null;
    buyerName: string | null;
    sellerName: string | null;
  }>;
}>;

/**
 * THE READING DOOR: every call is written down with the caller's name and this reason, the first
 * page and every further one (`after`: the last sequence already read).
 */
export async function openConversation(
  input: Readonly<{ conversation: string; reason: string; case: string | null; after: number }>,
): Promise<OpenedPage> {
  const door = "admin_conversation_open";
  const { data, error } = await rpc(door, {
    p_conversation: input.conversation,
    p_reason: input.reason,
    ...(input.case === null ? {} : { p_case: input.case }),
    p_after: input.after,
  });
  if (error) throw readFailed(error);
  const answer = done(data, door);
  const head = rec(answer["head"], door);
  return {
    messages: rows(answer["messages"], door).map((message) => ({
      seq: num(message["seq"], door),
      id: str(message["id"], door),
      side: str(message["side"], door),
      authorName: nstr(message["author_name"], door),
      kind: str(message["kind"], door),
      text: str(message["text"], door),
      hidden: bool(message["hidden"], door),
      code: nstr(message["code"], door),
      warn: nbool(message["warn"], door) ?? false,
      at: str(message["at"], door),
    })),
    more: bool(answer["more"], door),
    head: {
      listing: nstr(head["listing"], door),
      title: nstr(head["title"], door),
      buyerName: nstr(head["buyer_name"], door),
      sellerName: nstr(head["seller_name"], door),
    },
  };
}

export async function endConversation(conversation: string, reason: string): Promise<void> {
  const door = "admin_conversation_end";
  const { data, error } = await rpc(door, { p_conversation: conversation, p_reason: reason });
  if (error) throw readFailed(error);
  done(data, door);
}

export async function unblockConversation(block: string, reason: string): Promise<void> {
  const door = "admin_conversation_unblock";
  const { data, error } = await rpc(door, { p_block: block, p_reason: reason });
  if (error) throw readFailed(error);
  done(data, door);
}

export type Opening = Readonly<{
  id: string;
  staffName: string | null;
  reason: string;
  at: string;
}>;

/** Who opened a conversation: the newest openings, for a reader of the audit log. */
export async function fetchOpenings(conversation: string): Promise<Opening[]> {
  const door = "admin_conversation_openings";
  const { data, error } = await rpc(door, { p_conversation: conversation });
  if (error) throw readFailed(error);
  return rows(rec(data, door)["rows"], door).map((row) => ({
    id: str(row["id"], door),
    staffName: nstr(row["staff_name"], door),
    reason: str(row["reason"], door),
    at: str(row["at"], door),
  }));
}

// ---------------------------------------------------------------- Help topics

export const HELP_TOPICS_KEY = [...INBOX_KEY, "topics"] as const;

/** One Help topic as staff keep it: its name in each language it has, and where it is shown. */
export type HelpTopicRow = Readonly<{
  key: string;
  /** The name by language code; the site's base language is always there. */
  names: Readonly<Record<string, string>>;
  kind: string;
  sort: number;
  /** The markets it is shown in; none is every market. */
  countries: readonly string[];
  on: boolean;
  /** How many answers stand in it. */
  answers: number;
}>;

function texts(value: unknown, door: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(rec(value, door)).map(([code, text]) => [code, str(text, door)]),
  );
}
function codes(value: unknown, door: string): string[] {
  if (!Array.isArray(value)) throw malformed(door);
  return value.map((code) => str(code, door));
}

/** Every Help topic, on or off, in the page's order (`admin_help_topics`, `support:answers`). */
export async function fetchHelpTopics(): Promise<HelpTopicRow[]> {
  const door = "admin_help_topics";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  return rows(data, door).map((row) => ({
    key: str(row["key"], door),
    names: texts(row["names"], door),
    kind: str(row["kind"], door),
    sort: num(row["sort"], door),
    countries: codes(row["countries"], door),
    on: bool(row["on"], door),
    answers: num(row["answers"], door),
  }));
}

/** A topic's name for a reader: their language, then the site's base language, then its key. */
export function topicName(topic: HelpTopicRow, language: string, base: string): string {
  return ownValue(topic.names, language) ?? ownValue(topic.names, base) ?? topic.key;
}

// ---------------------------------------------------------------- Help answers

export const ANSWERS_KEY = [...INBOX_KEY, "answers"] as const;

export type DeskAnswer = Readonly<{
  key: string;
  language: string;
  question: string;
  answer: string;
  on: boolean;
  approvedByName: string | null;
  approvedAt: string | null;
  /**
   * Its place on the Help page (lovable-lx6 item 4), one for every language of the key: the topic
   * (null: staff only, not on the Help page), the order inside it, the page its button opens
   * (a path of our own site) and the markets it is shown in (none is every market).
   */
  topic: string | null;
  sort: number;
  step: string | null;
  countries: readonly string[];
  /** The button's words in this row's language; null without a step. */
  button: string | null;
}>;

export async function fetchDeskAnswers(): Promise<DeskAnswer[]> {
  const door = "admin_desk_answers";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  return rows(data, door).map((row) => ({
    key: str(row["key"], door),
    language: str(row["language"], door),
    question: str(row["question"], door),
    answer: str(row["answer"], door),
    on: bool(row["on"], door),
    approvedByName: nstr(row["approved_by_name"], door),
    approvedAt: nstr(row["approved_at"], door),
    topic: nstr(row["topic"], door),
    sort: num(row["sort"], door),
    step: nstr(row["step"], door),
    countries: codes(row["countries"], door),
    button: nstr(row["button"], door),
  }));
}

export async function setDeskAnswer(
  input: Readonly<{
    key: string;
    language: string;
    question: string;
    answer: string;
    on: boolean;
  }>,
): Promise<void> {
  const door = "admin_desk_answer_set";
  const { data, error } = await rpc(door, {
    p_key: input.key,
    p_language: input.language,
    p_question: input.question,
    p_answer: input.answer,
    p_on: input.on,
  });
  if (error) throw readFailed(error);
  done(data, door);
}

export async function deleteDeskAnswer(key: string): Promise<void> {
  const door = "admin_desk_answer_delete";
  const { data, error } = await rpc(door, { p_key: key });
  if (error) throw readFailed(error);
  done(data, door);
}

/** A Help topic as its editor sends it: every stored field, changed or not. */
export type HelpTopicInput = Readonly<{
  key: string;
  names: Readonly<Record<string, string>>;
  kind: string;
  sort: number;
  countries: readonly string[];
  on: boolean;
}>;

/** Adds a topic or changes the one of this key (`admin_help_topic_set`); a topic is never deleted. */
export async function setHelpTopic(input: HelpTopicInput): Promise<void> {
  const door = "admin_help_topic_set";
  const { data, error } = await rpc(door, {
    p_key: input.key,
    p_names: input.names,
    p_kind: input.kind,
    p_sort: input.sort,
    p_countries: [...input.countries],
    p_on: input.on,
  });
  if (error) throw readFailed(error);
  done(data, door);
}

/** An answer's place, once for all its languages: `buttons` holds words by language, or none. */
export type AnswerPlaceInput = Readonly<{
  key: string;
  topic: string | null;
  sort: number;
  step: string | null;
  buttons: Readonly<Record<string, string>>;
  countries: readonly string[];
}>;

export async function placeDeskAnswer(input: AnswerPlaceInput): Promise<void> {
  const door = "admin_desk_answer_place";
  const { data, error } = await rpc(door, {
    p_key: input.key,
    p_topic: input.topic,
    p_sort: input.sort,
    p_step: input.step,
    p_buttons: input.buttons,
    p_countries: [...input.countries],
  });
  if (error) throw readFailed(error);
  done(data, door);
}

// ---------------------------------------------------------------- Records on hold

export const HOLDS_KEY = [...INBOX_KEY, "holds"] as const;
export const holdsKey = (released: boolean) => [...HOLDS_KEY, released] as const;

/** One hold: the record it keeps from erasure, why, who set it and when, and its release. */
export type HoldRow = Readonly<{
  id: string;
  /** conversation, case or person; a kind the screens do not know is kept as it came. */
  kind: string;
  /** The held record's id. */
  item: string;
  reason: string;
  setByName: string | null;
  setAt: string;
  releasedAt: string | null;
  releaseReason: string | null;
}>;

/** A page of the holds, newest first: the standing ones, or (`released`) those that were released. */
export async function fetchHolds(
  released: boolean,
  mark: string | null,
): Promise<ListPage<HoldRow>> {
  const door = "admin_holds";
  const { data, error } = await rpc(door, { p_open: !released, ...before(mark) });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => ({
      id: str(row["id"], door),
      kind: str(row["kind"], door),
      item: str(row["item"], door),
      reason: str(row["reason"], door),
      setByName: nstr(row["set_by_name"], door),
      setAt: str(row["set_at"], door),
      releasedAt: nstr(row["released_at"], door),
      releaseReason: nstr(row["release_reason"], door),
    }),
    (last) => `${last.setAt}|${last.id}`,
  );
}

/** The records a hold may keep (`admin_hold_set`'s kinds). */
export type HoldKind = "conversation" | "case" | "person";

export async function setHold(kind: HoldKind, id: string, reason: string): Promise<void> {
  const door = "admin_hold_set";
  const { data, error } = await rpc(door, { p_kind: kind, p_id: id, p_reason: reason });
  if (error) throw readFailed(error);
  done(data, door);
}

export async function releaseHold(hold: string, reason: string): Promise<void> {
  const door = "admin_hold_release";
  const { data, error } = await rpc(door, { p_hold: hold, p_reason: reason });
  if (error) throw readFailed(error);
  done(data, door);
}

// ---------------------------------------------------------------- The AI's drafted answers (lovable-lx7)

export const DRAFTS_KEY = [...INBOX_KEY, "drafts"] as const;
export const WRITER_KEY = [...INBOX_KEY, "writer"] as const;

/** One drafted answer of the list: a help request's, or (`trial`) a practice question's. */
export type DraftRow = DraftBody &
  Readonly<{
    /** The request it answers; null for a practice question. */
    case: string | null;
    trial: boolean;
    question: string | null;
    language: string | null;
    country: string | null;
    /** What staff did with it: sent, edited; null is neither. */
    used: string | null;
    /** The note of a Wrong or a Harmful mark. */
    note: string | null;
    at: string;
    /** The text is an approved Help answer's own words (lovable-lx10). */
    ownWords: boolean;
    /** The mark shown came back by itself: the same answer was drafted again. */
    kept: boolean;
    /** When the AI sent it with no person; null when it did not. */
    autoSent: string | null;
  }>;

/** `mark`: none (ready and not marked yet), right, wrong, harmful, or null for every draft. */
export type DraftsInput = Readonly<{ mark: string | null; trial: boolean | null }>;

export const draftsKey = (input: DraftsInput) => [...DRAFTS_KEY, input.mark, input.trial] as const;

/** A page of the drafted answers, newest first, in the reader's markets (`admin_desk_drafts`). */
export async function fetchDrafts(
  input: DraftsInput,
  mark: string | null,
): Promise<ListPage<DraftRow>> {
  const door = "admin_desk_drafts";
  const { data, error } = await rpc(door, {
    ...(input.mark === null ? {} : { p_mark: input.mark }),
    ...(input.trial === null ? {} : { p_trial: input.trial }),
    ...before(mark),
  });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => ({
      ...draftBodyOf(row, door),
      case: nstr(row["case"], door),
      trial: bool(row["trial"], door),
      question: nstr(row["question"], door),
      language: nstr(row["language"], door),
      country: nstr(row["country"], door),
      used: nstr(row["used"], door),
      note: nstr(row["note"], door),
      at: str(row["at"], door),
      ownWords: bool(row["own_words"], door),
      kept: bool(row["kept"], door),
      autoSent: nstr(row["auto_sent"], door),
    }),
    (last) => `${last.at}|${last.id}`,
  );
}

export type DraftMark = "right" | "wrong" | "harmful";

/** A staff member's reading of a ready draft; Right carries no note, the others one of 10 to 280. */
export async function markDraft(
  input: Readonly<{ id: string; mark: DraftMark; note: string | null }>,
): Promise<void> {
  const door = "admin_desk_draft_mark";
  const { data, error } = await rpc(door, {
    p_draft: input.id,
    p_mark: input.mark,
    p_note: input.note,
  });
  if (error) throw readFailed(error);
  done(data, door);
}

/** A market's level (`country` null: every market's), and the level that holds now. */
export type WriterLevel = Readonly<{ country: string | null; level: string; runs: string }>;

/** The levels and the progress towards answering alone, every number the door's own. */
export type WriterState = Readonly<{
  levels: readonly WriterLevel[];
  reviewed: number;
  right: number;
  harmful: number;
  /** The first check's instant; null while nothing is checked. */
  since: string | null;
  needs: Readonly<{ reviews: number; rightPercent: number; days: number }>;
  met: boolean;
}>;

export async function fetchWriter(): Promise<WriterState> {
  const door = "admin_desk_writer";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = rec(data, door);
  const needs = rec(answer["needs"], door);
  return {
    levels: (orNull(answer["levels"], (value) => rows(value, door)) ?? []).map((row) => ({
      country: nstr(row["country"], door),
      level: str(row["level"], door),
      runs: str(row["runs"], door),
    })),
    reviewed: num(answer["reviewed"], door),
    right: num(answer["right"], door),
    harmful: num(answer["harmful"], door),
    since: nstr(answer["since"], door),
    needs: {
      reviews: num(needs["reviews"], door),
      rightPercent: num(needs["right_percent"], door),
      days: num(needs["days"], door),
    },
    met: bool(answer["met"], door),
  };
}

/** Sets a level for every market (`country` null) or one; `level` null takes a market's own away. */
export async function setWriterLevel(country: string | null, level: string | null): Promise<void> {
  const door = "admin_desk_writer_set";
  const { data, error } = await rpc(door, { p_country: country, p_level: level });
  if (error) throw readFailed(error);
  done(data, door);
}

export type PracticeQuestion = Readonly<{ question: string; language: string; country: string }>;

/** Adds staff's own practice questions; answers how many were added. Nothing is sent to anybody. */
export async function addPractice(questions: readonly PracticeQuestion[]): Promise<number> {
  const door = "admin_desk_trials_add";
  const { data, error } = await rpc(door, {
    p_questions: questions.map((one) => ({ ...one })),
  });
  if (error) throw readFailed(error);
  return num(done(data, door)["added"], door);
}

// ---------------------------------------------------------------- Notes for the AI and suggested answers

export const NOTES_KEY = [...INBOX_KEY, "notes"] as const;
export const PROPOSALS_KEY = [...INBOX_KEY, "proposals"] as const;

/** A fact the AI alone reads when it writes an answer; `countries` empty is every market. */
export type DeskNote = Readonly<{
  key: string;
  text: string;
  countries: readonly string[];
  on: boolean;
  setAt: string;
}>;

export async function fetchNotes(): Promise<DeskNote[]> {
  const door = "admin_desk_notes";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  return rows(data, door).map((row) => ({
    key: str(row["key"], door),
    text: str(row["text"], door),
    countries: codes(row["countries"], door),
    on: bool(row["on"], door),
    setAt: str(row["set_at"], door),
  }));
}

export type NoteInput = Readonly<{
  key: string;
  text: string;
  countries: readonly string[];
  on: boolean;
}>;

/** Adds a note or changes the one of this key (`admin_desk_note_set`). */
export async function setNote(input: NoteInput): Promise<void> {
  const door = "admin_desk_note_set";
  const { data, error } = await rpc(door, {
    p_key: input.key,
    p_text: input.text,
    p_countries: [...input.countries],
    p_on: input.on,
  });
  if (error) throw readFailed(error);
  done(data, door);
}

export async function deleteNote(key: string): Promise<void> {
  const door = "admin_desk_note_delete";
  const { data, error } = await rpc(door, { p_key: key });
  if (error) throw readFailed(error);
  done(data, door);
}

/** An answer suggested from what staff told people; `country` null is every market. */
export type Proposal = Readonly<{
  id: string;
  question: string;
  answer: string;
  times: number;
  country: string | null;
  state: string;
  firstAt: string;
  lastAt: string;
  /** The Help answer or the note it was used for. */
  key: string | null;
}>;

/** A page of the suggested answers of one state (open, taken, dropped), the most asked first. */
export async function fetchProposals(
  state: string,
  mark: string | null,
): Promise<ListPage<Proposal>> {
  const door = "admin_desk_proposals";
  const { data, error } = await rpc(door, { p_state: state, ...before(mark) });
  if (error) throw readFailed(error);
  return pageOf(
    data,
    door,
    (row) => ({
      id: str(row["id"], door),
      question: str(row["question"], door),
      answer: str(row["answer"], door),
      times: num(row["times"], door),
      country: nstr(row["country"], door),
      state: str(row["state"], door),
      firstAt: str(row["first_at"], door),
      lastAt: str(row["last_at"], door),
      key: nstr(row["key"], door),
    }),
    (last) => `${last.lastAt}|${last.id}`,
  );
}

/** Closes a suggested answer: `taken` with the key of the answer or note made of it, or `dropped`. */
export async function closeProposal(
  input: Readonly<{ id: string; outcome: "taken" | "dropped"; key: string | null }>,
): Promise<void> {
  const door = "admin_desk_proposal_close";
  const { data, error } = await rpc(door, {
    p_proposal: input.id,
    p_outcome: input.outcome,
    ...(input.key === null ? {} : { p_key: input.key }),
  });
  if (error) throw readFailed(error);
  done(data, door);
}
