import { ReaderError, readFailed } from "@/lib/reader-failure";
import { callRoute, routeFailure, type RouteAnswer } from "@/lib/route-client";
import { rpc } from "@/lib/supabase-door";

import { withResetInstant } from "./reset-instant";

/**
 * LX1 part 1 (INC-1689) — THE MESSAGES' ONE SERVICE: the conversation doors this part draws
 * (`my_conversations`, `conversation_messages`, `conversation_seen`) and the one way a message is
 * sent (`POST /api/messages/send`), each a typed read or write. Every failure is a ReaderError made
 * at the call (`readFailed`, `routeFailure`), and an answer out of shape is one too, so a screen
 * never draws a half-read row. Screens read and write messages only through here.
 *
 * LX1 part 3 — the safety doors and the seller's tools join it: `conversation_archive`,
 * `conversation_block`, `conversation_end`, `conversation_report`, `my_standing`, `appeal_strike`,
 * `my_seller_tools`, `saved_reply_set` and `saved_reply_delete`. The ad page's reply time is read
 * by reply-speed.ts, so the ad page never carries this service.
 *
 * LX1 part 2 — what the doors answer since cursor-stage3-x1b: a conversation's own `head` and the
 * code that closes it, an ended row, a first message about an ad with its starter, a report's fifth
 * reason and its note, a strike's appeal, and the seller's Away mode (`seller_away_set`).
 */

/** The side of a conversation a panel shows: Account reads as the buyer, Seller Centre as the seller. */
export type ConversationRole = "buyer" | "seller";

/** The rows one read asks for: the door refuses more than 50. */
export const CONVERSATION_PAGE = 20;
/** The messages one read asks for: the door's own ceiling. */
export const MESSAGE_PAGE = 100;

export type ConversationRow = Readonly<{
  conversation: string;
  /** The ad's public id. */
  listing: string;
  title: string;
  /** The other person's public name; null when they have none. */
  otherName: string | null;
  lastMessageAt: string | null;
  unread: number;
  archived: boolean;
  /** Shop-only first name; null when nobody has it. */
  assignee?: string | null;
  /** The door's own fact (`assignee_me`): the reader holds it. Never inferred from a name or a filter. */
  assignedToMe?: true;
  /** True when either person ended the conversation. */
  ended?: true;
}>;
/** A page of one inbox; `next` is the last row's pair (time, id) when the door says there is more. */
export type ConversationPage = Readonly<{ items: readonly ConversationRow[]; next: string | null }>;

/** A message's state: the messages table's own three words. */
export type MessageState = "pending" | "delivered" | "hidden";
const STATES: readonly string[] = ["pending", "delivered", "hidden"];

/**
 * One message as the door answers it: the caller's own in every state, the other person's once
 * delivered, and the other person's hidden one as a stub (no words, no time).
 */
export type ConversationMessage = Readonly<{
  seq: number;
  mine: boolean;
  /** Our side by another hand, given only to the shop’s seller side. */
  ours?: true;
  member?: string | null;
  body: string | null;
  state: MessageState;
  at: string | null;
  /** True on the other person's delivered message the judge marked as risky; never on the caller's own. */
  warn?: true;
}>;
/** What the top of a conversation shows, from the door itself: the ad and the other person. */
export type ConversationHead = Readonly<{
  /** The ad's public id. */
  listing: string;
  title: string;
  otherName: string | null;
}>;
export type ConversationRead = Readonly<{
  messages: readonly ConversationMessage[];
  /** Whether the caller could write here now. */
  open: boolean;
  blockedByMe: boolean;
  /** How far the other person has read; null until the caller has written here. */
  seenSeq: number | null;
  /** The conversation's own head, when the door gives one. */
  head?: ConversationHead;
  /** While `open` is false: the code a send here would be refused with. */
  closed?: string;
}>;

export type SentMessage = Readonly<{
  conversation: string;
  seq: number;
  state: MessageState;
  /** The message was stored before: this answer is the stored one's. */
  replay: boolean;
  /** Only on a hidden message: the policy code it was hidden for. */
  code?: string;
}>;

type Raw = Record<string, unknown>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}

function record(value: unknown, door: string): Raw {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw malformed(door);
  return value as Raw;
}

function text(value: unknown, door: string): string {
  if (typeof value !== "string" || value === "") throw malformed(door);
  return value;
}

function count(value: unknown, door: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) throw malformed(door);
  return value;
}

function flag(value: unknown, door: string): boolean {
  if (typeof value !== "boolean") throw malformed(door);
  return value;
}

function stateOf(value: unknown, door: string): MessageState {
  if (typeof value !== "string" || !STATES.includes(value)) throw malformed(door);
  return value as MessageState;
}

/** A page's `next`: the last row's time and id, joined; the reader splits it again. */
const PAIR = "|";

function conversationRow(raw: Raw, door: string): ConversationRow {
  const name = raw["other_name"];
  const at = raw["last_message_at"];
  const assignee = raw["assignee"];
  if (assignee !== undefined && assignee !== null && typeof assignee !== "string")
    throw malformed(door);
  if (name !== null && typeof name !== "string") throw malformed(door);
  if (at !== null && typeof at !== "string") throw malformed(door);
  return {
    conversation: text(raw["conversation"], door),
    listing: text(raw["listing"], door),
    title: typeof raw["title"] === "string" ? raw["title"] : "",
    otherName: name === null || name.trim() === "" ? null : name,
    lastMessageAt: at,
    unread: count(raw["unread"], door),
    archived: flag(raw["archived"], door),
    ...(assignee === undefined ? {} : { assignee }),
    ...(raw["assignee_me"] === true ? { assignedToMe: true as const } : {}),
    ...(raw["ended"] === true ? { ended: true as const } : {}),
  };
}

/**
 * One page of the caller's conversations in one role, kept or archived, newest message first.
 * `before` is the `next` a page answered: the page after that row's time and id.
 */
export async function readConversations(
  role: ConversationRole,
  archived: boolean,
  before: string | null = null,
  limit: number = CONVERSATION_PAGE,
): Promise<ConversationPage> {
  const door = "my_conversations";
  const cut = before === null ? -1 : before.lastIndexOf(PAIR);
  const { data, error } = await rpc(door, {
    p_role: role,
    p_archived: archived,
    p_before: before === null || cut < 0 ? null : before.slice(0, cut),
    p_before_id: before === null || cut < 0 ? null : before.slice(cut + 1),
    p_limit: limit,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const rows = answer["rows"];
  if (!Array.isArray(rows)) throw malformed(door);
  const items = rows.map((row) => conversationRow(record(row, door), door));
  const last = items.at(-1);
  const more = flag(answer["more"], door);
  return {
    items,
    next:
      more && last !== undefined && last.lastMessageAt !== null
        ? `${last.lastMessageAt}${PAIR}${last.conversation}`
        : null,
  };
}

/** The same inbox rows and cursor, served by the shop’s one door. */
export async function readShopConversations(
  shop: string,
  who?: "nobody" | "mine",
  before: string | null = null,
): Promise<ConversationPage> {
  const door = "shop_conversations",
    cut = before?.lastIndexOf(PAIR) ?? -1;
  const { data, error } = await rpc(door, {
    p_shop: shop,
    p_filter: who === "nobody" ? "unassigned" : (who ?? "all"),
    p_before: before === null || cut < 0 ? null : before.slice(0, cut),
    p_before_id: before === null || cut < 0 ? null : before.slice(cut + 1),
    p_limit: CONVERSATION_PAGE,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  const rows = answer["rows"];
  if (!Array.isArray(rows)) throw malformed(door);
  const items = rows.map((row) => conversationRow(record(row, door), door));
  const last = items.at(-1);
  return {
    items,
    next:
      flag(answer["more"], door) && last !== undefined && last.lastMessageAt !== null
        ? `${last.lastMessageAt}${PAIR}${last.conversation}`
        : null,
  };
}
/** Hand-over answers the new name; no member identity is inferred from its text. */
export async function assignConversation(
  conversation: string,
  member: string | null,
): Promise<string | null> {
  const door = "conversation_assign";
  const { data, error } = await rpc(door, { p_conversation: conversation, p_member: member });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  if (
    answer["ok"] !== true ||
    (answer["assignee"] !== null && typeof answer["assignee"] !== "string")
  )
    throw malformed(door);
  return answer["assignee"];
}

function message(raw: Raw, door: string): ConversationMessage {
  const seq = count(raw["seq"], door);
  const state = stateOf(raw["state"], door);
  const shopSide =
    raw["ours"] === true
      ? { ours: true as const, member: raw["member"] === null ? null : text(raw["member"], door) }
      : {};
  // The other person's hidden message is a stub: its number and its state alone.
  if (raw["mine"] === undefined)
    return { seq, mine: false, body: null, state, at: null, ...shopSide };
  if (typeof raw["body"] !== "string") throw malformed(door);
  const mine = flag(raw["mine"], door);
  return {
    seq,
    mine,
    ...shopSide,
    body: raw["body"],
    state,
    at: text(raw["at"], door),
    // The door gives `warn` only on the other person's delivered message.
    ...(!mine && raw["warn"] === true ? { warn: true as const } : {}),
  };
}

/** The door's `head`, or nothing when it gives none (the ad's row is gone). */
function headOf(value: unknown, door: string): ConversationHead | undefined {
  if (value === null || value === undefined) return undefined;
  const raw = record(value, door);
  const name = raw["other_name"];
  if (name !== null && name !== undefined && typeof name !== "string") throw malformed(door);
  return {
    listing: text(raw["listing"], door),
    title: typeof raw["title"] === "string" ? raw["title"] : "",
    otherName: typeof name !== "string" || name.trim() === "" ? null : name,
  };
}

/** The messages of one conversation after a sequence number, oldest first, at most MESSAGE_PAGE. */
export async function readMessages(
  conversation: string,
  afterSeq: number,
  limit: number = MESSAGE_PAGE,
): Promise<ConversationRead> {
  const door = "conversation_messages";
  const { data, error } = await rpc(door, {
    p_conversation: conversation,
    p_after_seq: afterSeq,
    p_limit: limit,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const list = answer["messages"];
  if (!Array.isArray(list)) throw malformed(door);
  const seen = answer["seen_seq"];
  const head = headOf(answer["head"], door);
  const open = flag(answer["open"], door);
  const closed = answer["closed"];
  return {
    messages: list.map((item) => message(record(item, door), door)),
    open,
    blockedByMe: flag(answer["blocked_by_me"], door),
    seenSeq: seen === null || seen === undefined ? null : count(seen, door),
    ...(head === undefined ? {} : { head }),
    ...(!open && typeof closed === "string" && closed !== "" ? { closed } : {}),
  };
}

/** Marks how far the caller has read; a refusal comes back as the door's answer. */
export async function markConversationSeen(conversation: string, seq: number): Promise<void> {
  const door = "conversation_seen";
  const { data, error } = await rpc(door, { p_conversation: conversation, p_seq: seq });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  count(answer["last_seen_seq"], door);
}

/** The id the browser makes for one message: a retry of the same message carries the same one. */
export function newClientId(): string {
  return crypto.randomUUID();
}

const SEND_PATH = "/api/messages/send";

/** The route's one call and its answer read: a refusal, an unreachable call and an answer out of shape are typed failures. */
async function send(json: Record<string, string>): Promise<SentMessage> {
  const answer = await callRoute(SEND_PATH, { method: "POST", json });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(withResetInstant(answer));
  const payload = record(answer.payload, SEND_PATH);
  if (payload["ok"] !== true) throw malformed(SEND_PATH);
  const state = stateOf(payload["state"], SEND_PATH);
  const code = payload["code"];
  return {
    conversation: text(payload["conversation"], SEND_PATH),
    seq: count(payload["seq"], SEND_PATH),
    state,
    replay: payload["replay"] === true,
    ...(state === "hidden" && typeof code === "string" && code !== "" ? { code } : {}),
  };
}

/**
 * Sends one message into a conversation that exists. `clientId` is this message's own id: the
 * route stores a retry of it once. A refusal, an unreachable call and an answer out of shape are
 * typed failures; the route's dial names its reset instant.
 */
export async function sendMessage(
  conversation: string,
  clientId: string,
  words: string,
): Promise<SentMessage> {
  return send({ conversation, client_id: clientId, text: words });
}

/** The starters a first message may carry: the route's own codes (src/lib/schemas/messages.ts, STARTER_KEYS). */
export const STARTERS = ["still_available", "is_negotiable", "where_is_it"] as const;
export type Starter = (typeof STARTERS)[number];

/**
 * Sends the first message about an ad, by the ad's public id. `starter` goes only with a
 * starter's own words, unchanged: the route then answers it from the ad's details.
 */
export async function sendFirstMessage(
  listing: string,
  clientId: string,
  words: string,
  starter: Starter | null,
): Promise<SentMessage> {
  return send({
    listing,
    client_id: clientId,
    text: words,
    ...(starter === null ? {} : { starter }),
  });
}

/** A write door's answer: its record, or the refusal it returned (`{ ok: false, … }`) as a failure. */
function written(data: unknown, door: string): Raw {
  const answer = record(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  if (answer["ok"] !== true) throw malformed(door);
  return answer;
}

/** Sets a conversation aside for the caller alone, or brings it back to the inbox. */
export async function archiveConversation(conversation: string, archived: boolean): Promise<void> {
  const door = "conversation_archive";
  const { data, error } = await rpc(door, { p_conversation: conversation, p_archived: archived });
  if (error) throw readFailed(error);
  written(data, door);
}

/** Blocks the other person of a conversation: neither can write to the other until staff lift it. */
export async function blockConversation(conversation: string): Promise<void> {
  const door = "conversation_block";
  const { data, error } = await rpc(door, { p_conversation: conversation });
  if (error) throw readFailed(error);
  written(data, door);
}

/** Ends a conversation for both people, without a penalty. */
export async function endConversation(conversation: string): Promise<void> {
  const door = "conversation_end";
  const { data, error } = await rpc(door, { p_conversation: conversation });
  if (error) throw readFailed(error);
  written(data, door);
}

/** The reasons a message is reported for, as this screen offers them (the door's own codes). */
export const REPORT_REASONS = ["scam", "harassment", "spam", "minor", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/**
 * Reports one delivered message of the other person: its number and a reason code. The
 * reporter's own words (`note`) go with `other` alone (DEC-715); a blank note is no note.
 */
export async function reportMessage(
  conversation: string,
  seq: number,
  reason: ReportReason,
  note: string | null = null,
): Promise<void> {
  const door = "conversation_report";
  const words = reason === "other" && note !== null && note.trim() !== "" ? note.trim() : null;
  const { data, error } = await rpc(door, {
    p_conversation: conversation,
    p_seq: seq,
    p_reason: reason,
    ...(words === null ? {} : { p_note: words }),
  });
  if (error) throw readFailed(error);
  written(data, door);
}

/** The two tracks a strike and a limit belong to: the standing table's own words. */
export type StandingTrack = "posting" | "messaging";
const TRACKS: readonly StandingTrack[] = ["posting", "messaging"];

export type Strike = Readonly<{
  id: string;
  track: StandingTrack;
  /** The policy code the strike was given for. */
  code: string;
  severe: boolean;
  at: string;
  /** The state of the person's newest appeal of what the strike was for (`open`, `upheld`), when there is one. */
  appeal?: string;
}>;
export type TrackStanding = Readonly<{ strikes: number; limitEnds: string | null }>;
/** The caller's own standing, as `standing_state` answers it. */
export type Standing = Readonly<{
  posting: TrackStanding;
  messaging: TrackStanding;
  frozen: boolean;
  list: readonly Strike[];
  /** lovable-lx2 part 2b — the under-18 rule's pause; null for a person who is not paused. */
  minor: MinorPause | null;
}>;

/**
 * lovable-lx2 part 2b (DEC-724, DEC-725) — a live pause as its person reads it (`minor_state`):
 * their own quoted words, who decided, where the one appeal stands, and its last day.
 */
export type MinorPause = Readonly<{
  /** The person's own words the decision read; plain text. */
  quote: string;
  /** Who decided: the automatic check or a person of the staff; a code this build does not know stays as it came. */
  by: string;
  at: string;
  /** null: not appealed; `reading`, `person`, `kept`; any other state stays as it came. */
  appeal: string | null;
  canAppeal: boolean;
  lastDay: string;
}>;

function minorPause(value: unknown, door: string): MinorPause | null {
  if (value === null || value === undefined) return null;
  const raw = record(value, door);
  const appeal = raw["appeal"];
  if (appeal !== null && appeal !== undefined && typeof appeal !== "string") throw malformed(door);
  const quote = raw["quote"];
  if (typeof quote !== "string") throw malformed(door);
  return {
    quote,
    by: text(raw["by"], door),
    at: text(raw["at"], door),
    appeal: appeal ?? null,
    canAppeal: flag(raw["can_appeal"], door),
    lastDay: text(raw["last_day"], door),
  };
}

function trackStanding(value: unknown, door: string): TrackStanding {
  const raw = record(value, door);
  const ends = raw["limit_ends"];
  if (ends !== null && ends !== undefined && typeof ends !== "string") throw malformed(door);
  return { strikes: count(raw["strikes"], door), limitEnds: ends ?? null };
}

function strike(value: unknown, door: string): Strike {
  const raw = record(value, door);
  const track = raw["track"];
  if (track !== "posting" && track !== "messaging") throw malformed(door);
  return {
    id: text(raw["id"], door),
    track,
    code: text(raw["code"], door),
    severe: flag(raw["severe"], door),
    at: text(raw["at"], door),
    ...(typeof raw["appeal"] === "string" && raw["appeal"] !== "" ? { appeal: raw["appeal"] } : {}),
  };
}

/** The caller's standing: each track's live strikes and limit, the freeze, and the strikes. */
export async function readStanding(): Promise<Standing> {
  const door = "my_standing";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const list = answer["list"];
  if (!Array.isArray(list)) throw malformed(door);
  const [posting, messaging] = TRACKS.map((track) => trackStanding(answer[track], door));
  if (posting === undefined || messaging === undefined) throw malformed(door);
  return {
    posting,
    messaging,
    frozen: flag(answer["frozen"], door),
    list: list.map((item) => strike(item, door)),
    minor: minorPause(answer["minor"], door),
  };
}

/** Appeals one strike a message or a question gave, with one sentence. */
export async function appealStrike(strikeId: string, sentence: string): Promise<void> {
  const door = "appeal_strike";
  const { data, error } = await rpc(door, { p_strike: strikeId, p_sentence: sentence });
  if (error) throw readFailed(error);
  written(data, door);
}

export type SavedReply = Readonly<{ reply: string; text: string }>;
/** The seller's Away mode as the door answers it: `until` and `text` stay after it ends. */
export type Away = Readonly<{
  on: boolean;
  until: string | null;
  text: string | null;
  /** The seller's ads are hidden while this Away lasts. */
  hide: boolean;
}>;
const NO_AWAY: Away = { on: false, until: null, text: null, hide: false };
/** The seller's own tools: Away mode, and the saved replies oldest first. */
export type SellerTools = Readonly<{ replies: readonly SavedReply[]; away: Away }>;

function awayOf(value: unknown, door: string): Away {
  if (value === null || value === undefined) return NO_AWAY;
  const raw = record(value, door);
  const until = raw["until"];
  const words = raw["text"];
  return {
    on: flag(raw["on"], door),
    until: typeof until === "string" && until !== "" ? until : null,
    text: typeof words === "string" && words !== "" ? words : null,
    hide: raw["hide"] === true,
  };
}

export async function readSellerTools(): Promise<SellerTools> {
  const door = "my_seller_tools";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const replies = answer["replies"];
  if (!Array.isArray(replies)) throw malformed(door);
  return {
    replies: replies.map((item) => {
      const raw = record(item, door);
      return { reply: text(raw["reply"], door), text: text(raw["text"], door) };
    }),
    away: awayOf(answer["away"], door),
  };
}

/** Away as the door set it: on with its end and whether the ads hide, or off. */
export type AwaySet =
  | Readonly<{ away: true; until: string; hide: boolean }>
  | Readonly<{ away: false }>;

/** Turns Away on (or changes it): its end, the answer buyers get, and whether the ads hide. */
export async function setAway(until: string, words: string, hide: boolean): Promise<AwaySet> {
  const door = "seller_away_set";
  const { data, error } = await rpc(door, { p_until: until, p_text: words, p_hide: hide });
  if (error) throw readFailed(error);
  const answer = written(data, door);
  if (answer["away"] !== true) throw malformed(door);
  return { away: true, until: text(answer["until"], door), hide: flag(answer["hide"], door) };
}

/** Turns Away off: hidden ads come back. */
export async function endAway(): Promise<void> {
  const door = "seller_away_set";
  // The generator types every argument non-null; the door takes a NULL end as "off".
  const { data, error } = await rpc(door, { p_until: null, p_text: null } as never);
  if (error) throw readFailed(error);
  if (written(data, door)["away"] !== false) throw malformed(door);
}

/** Saves a reply: a new one with `reply` null, or a change to one of the caller's own. */
export async function saveReply(reply: string | null, words: string): Promise<string> {
  const door = "saved_reply_set";
  const { data, error } = await rpc(door, { p_reply: reply, p_text: words });
  if (error) throw readFailed(error);
  return text(written(data, door)["reply"], door);
}

export async function deleteReply(reply: string): Promise<void> {
  const door = "saved_reply_delete";
  const { data, error } = await rpc(door, { p_reply: reply });
  if (error) throw readFailed(error);
  written(data, door);
}

/**
 * lovable-lx2 part 1 (DEC-672) — THE QUESTIONS A MEMBER ASKS AND ANSWERS. A question is asked in
 * public under an ad, by the ad's public id; it is seen in public once its seller answered it so.
 */
export async function askQuestion(listing: string, words: string): Promise<void> {
  const door = "listing_question_ask";
  const { data, error } = await rpc(door, { p_listing: listing, p_text: words });
  if (error) throw readFailed(error);
  text(written(data, door)["question"], door);
}

/** The questions one read asks for: the seller's list is read 20 at a time. */
export const QUESTION_PAGE = 20;

/** A question that waits for its seller's answer. */
export type QuestionRow = Readonly<{
  question: string;
  /** The ad's public id. */
  listing: string;
  title: string;
  /** The asker's public name; null when the door gives none. */
  askerName: string | null;
  text: string;
  askedAt: string;
}>;
/** A page of the questions to answer; `next` is the last row's pair (time, id) while there is more. */
export type QuestionPage = Readonly<{ items: readonly QuestionRow[]; next: string | null }>;

/** One page of the questions asked under the caller's ads (or their shop's) that wait for an answer. */
export async function readMyQuestions(
  before: string | null = null,
  limit: number = QUESTION_PAGE,
): Promise<QuestionPage> {
  const door = "my_listing_questions";
  const cut = before === null ? -1 : before.lastIndexOf(PAIR);
  const { data, error } = await rpc(door, {
    p_before: before === null || cut < 0 ? null : before.slice(0, cut),
    p_before_id: before === null || cut < 0 ? null : before.slice(cut + 1),
    p_limit: limit,
  });
  if (error) throw readFailed(error);
  const answer = record(data, door);
  const rows = answer["rows"];
  if (!Array.isArray(rows)) throw malformed(door);
  const items = rows.map((row): QuestionRow => {
    const raw = record(row, door);
    const name = raw["asker_name"];
    if (name !== null && name !== undefined && typeof name !== "string") throw malformed(door);
    return {
      question: text(raw["question"], door),
      listing: text(raw["listing"], door),
      title: typeof raw["title"] === "string" ? raw["title"] : "",
      askerName: typeof name !== "string" || name.trim() === "" ? null : name,
      text: text(raw["text"], door),
      askedAt: text(raw["asked_at"], door),
    };
  });
  const last = items.at(-1);
  return {
    items,
    next:
      flag(answer["more"], door) && last !== undefined
        ? `${last.askedAt}${PAIR}${last.question}`
        : null,
  };
}

/**
 * What became of an answer: in public it waits for its safety check (`conversation` null); in
 * private it went to the buyer as a message of the conversation named. The private line follows
 * `conversation`, never the answer's `state` alone.
 */
export type QuestionAnswered = Readonly<{ conversation: string | null }>;

/** Answers one question, in public under the ad or in private as a message to its asker. */
export async function answerQuestion(
  question: string,
  words: string,
  inPublic: boolean,
): Promise<QuestionAnswered> {
  const door = "listing_question_answer";
  const { data, error } = await rpc(door, {
    p_question: question,
    p_text: words,
    p_public: inPublic,
  });
  if (error) throw readFailed(error);
  const answer = written(data, door);
  text(answer["question"], door);
  const conversation = answer["conversation"];
  if (conversation !== null && conversation !== undefined && typeof conversation !== "string")
    throw malformed(door);
  // A private answer names the conversation it went to; one that names none is out of shape.
  if (!inPublic && (typeof conversation !== "string" || conversation === "")) throw malformed(door);
  return {
    conversation: typeof conversation === "string" && conversation !== "" ? conversation : null,
  };
}
