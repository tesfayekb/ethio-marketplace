import { ReaderError, readFailed } from "@/lib/reader-failure";
import { callRoute, routeFailure, type RouteAnswer } from "@/lib/route-client";
import { rpc } from "@/lib/supabase-door";

/**
 * LX1 part 1 (INC-1689) — THE MESSAGES' ONE SERVICE: the conversation doors this part draws
 * (`my_conversations`, `conversation_messages`, `conversation_seen`) and the one way a message is
 * sent (`POST /api/messages/send`), each a typed read or write. Every failure is a ReaderError made
 * at the call (`readFailed`, `routeFailure`), and an answer out of shape is one too, so a screen
 * never draws a half-read row. Screens read and write messages only through here.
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
  body: string | null;
  state: MessageState;
  at: string | null;
}>;
export type ConversationRead = Readonly<{
  messages: readonly ConversationMessage[];
  /** Whether the caller could write here now. */
  open: boolean;
  blockedByMe: boolean;
  /** How far the other person has read; null until the caller has written here. */
  seenSeq: number | null;
}>;

export type SentMessage = Readonly<{
  conversation: string;
  seq: number;
  state: MessageState;
  /** The message was stored before: this answer is the stored one's. */
  replay: boolean;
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

function message(raw: Raw, door: string): ConversationMessage {
  const seq = count(raw["seq"], door);
  const state = stateOf(raw["state"], door);
  // The other person's hidden message is a stub: its number and its state alone.
  if (raw["mine"] === undefined) return { seq, mine: false, body: null, state, at: null };
  if (typeof raw["body"] !== "string") throw malformed(door);
  return {
    seq,
    mine: flag(raw["mine"], door),
    body: raw["body"],
    state,
    at: text(raw["at"], door),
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
  return {
    messages: list.map((item) => message(record(item, door), door)),
    open: flag(answer["open"], door),
    blockedByMe: flag(answer["blocked_by_me"], door),
    seenSeq: seen === null || seen === undefined ? null : count(seen, door),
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

/** The dial's reset instant rides the answer's own key; the one failure reader takes it as the detail. */
function withResetInstant(answer: RouteAnswer): RouteAnswer {
  if (answer.kind !== "answered" || answer.error !== "rateLimited") return answer;
  const resetsAt = answer.payload?.["resetsAt"];
  return typeof resetsAt === "string" && answer.detail === null
    ? { ...answer, detail: resetsAt }
    : answer;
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
  const answer = await callRoute(SEND_PATH, {
    method: "POST",
    json: { conversation, client_id: clientId, text: words },
  });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(withResetInstant(answer));
  const payload = record(answer.payload, SEND_PATH);
  if (payload["ok"] !== true) throw malformed(SEND_PATH);
  return {
    conversation: text(payload["conversation"], SEND_PATH),
    seq: count(payload["seq"], SEND_PATH),
    state: stateOf(payload["state"], SEND_PATH),
    replay: payload["replay"] === true,
  };
}
