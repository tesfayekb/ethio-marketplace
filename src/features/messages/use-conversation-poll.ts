import { useCallback, useEffect, useRef, useState } from "react";

import { errorText } from "@/lib/error-text";
import { refusalCode } from "@/lib/refusal";

import {
  MESSAGE_PAGE,
  markConversationSeen,
  readMessages,
  type ConversationHead,
  type ConversationMessage,
} from "./messages-service";
import { POLL_STEPS_MS, QUIET_READS_PER_STEP, pollPace } from "./poll-pace";

/** The poll's quickest pace, while the conversation moves (poll-pace.ts holds every step). */
export const POLL_MS = POLL_STEPS_MS[0];

const NO_MESSAGES: readonly ConversationMessage[] = [];

export type ConversationPoll = Readonly<{
  /** loading: no read has answered; failed: the first read failed; ready: the messages are drawn. */
  status: "loading" | "ready" | "failed";
  messages: readonly ConversationMessage[];
  open: boolean;
  blockedByMe: boolean;
  seenSeq: number | null;
  /** The conversation's own head from the door; null until a read gives one. */
  head: ConversationHead | null;
  /** While not open: the code a send here would be refused with, when the door names one. */
  closed: string | undefined;
  /** The newest read's failure, cleared by the next read that answers. */
  error: unknown;
  /** A refusal stopped the poll: nothing is asked again until Retry. */
  stopped: boolean;
}>;

const INITIAL: ConversationPoll = {
  status: "loading",
  messages: NO_MESSAGES,
  open: false,
  blockedByMe: false,
  seenSeq: null,
  head: null,
  closed: undefined,
  error: undefined,
  stopped: false,
};

/** Where the next read starts: before my oldest message still waiting (its state may change), else after the last. */
function afterOf(messages: readonly ConversationMessage[]): number {
  const waiting = messages.find(
    (message) => (message.mine || message.ours === true) && message.state === "pending",
  );
  if (waiting !== undefined) return waiting.seq - 1;
  return messages.at(-1)?.seq ?? 0;
}

/** The held messages with a read's answer laid over them, by sequence number, oldest first. */
function merged(
  held: readonly ConversationMessage[],
  read: readonly ConversationMessage[],
): readonly ConversationMessage[] {
  if (read.length === 0) return held;
  const bySeq = new Map(held.map((message) => [message.seq, message]));
  for (const message of read) bySeq.set(message.seq, message);
  return [...bySeq.values()].sort((a, b) => a.seq - b.seq);
}

/** The newest message of the other person that is drawn with its words. */
function newestOther(messages: readonly ConversationMessage[]): number {
  let newest = 0;
  for (const message of messages)
    if (
      !(message.mine || message.ours === true) &&
      message.state === "delivered" &&
      message.seq > newest
    )
      newest = message.seq;
  return newest;
}

const isVisible = () => document.visibilityState === "visible";

/**
 * LX1 part 1 (INC-1689) — ONE CONVERSATION'S MESSAGES, READ AND POLLED. The first read draws the
 * conversation; then, while the page is visible, the messages after the last sequence number are
 * asked (from my oldest message still waiting for its check, so its state follows) at the pace
 * `pollPace` gives: quickly while messages come, more slowly the longer none comes (INC-1790).
 * Hidden, nothing is asked; shown again, one read at once and the quick pace. A key press or a
 * tap on a slowed conversation does the same. A refusal stops the poll until Retry; a
 * read that could not reach the server is said and asked again at the next tick. The conversation
 * is marked seen once for each newest message of the other person drawn while the page is
 * visible; a refused mark is logged and changes nothing on the page.
 */
export function useConversationPoll(conversation: string, onSeen?: () => void) {
  const [state, setState] = useState<ConversationPoll>(INITIAL);
  const [shown, setShown] = useState(0);
  const held = useRef({
    messages: NO_MESSAGES,
    busy: false,
    again: false,
    stopped: false,
    alive: false,
    marked: 0,
    quiet: 0,
    timer: undefined as number | undefined,
  });
  const seen = useRef(onSeen);
  seen.current = onSeen;

  const read = useCallback(async (): Promise<void> => {
    const h = held.current;
    if (h.stopped || !h.alive) return;
    if (h.busy) {
      h.again = true;
      return;
    }
    h.busy = true;
    try {
      let after = afterOf(h.messages);
      let got = 0;
      for (;;) {
        const answer = await readMessages(conversation, after);
        if (!h.alive) return;
        h.messages = merged(h.messages, answer.messages);
        got += answer.messages.length;
        setState({
          status: "ready",
          messages: h.messages,
          open: answer.open,
          blockedByMe: answer.blockedByMe,
          seenSeq: answer.seenSeq,
          head: answer.head ?? null,
          closed: answer.closed,
          error: undefined,
          stopped: false,
        });
        const last = answer.messages.at(-1);
        if (answer.messages.length < MESSAGE_PAGE || last === undefined) break;
        after = last.seq;
      }
      // A read that brought nothing slows the next one; any message brings the quick pace back.
      h.quiet = got > 0 ? 0 : h.quiet + 1;
    } catch (error) {
      if (!h.alive) return;
      // A refusal (the conversation is gone, the session ended) is the same at every tick.
      const refused = refusalCode(error) !== null;
      if (refused) h.stopped = true;
      setState((now) => ({
        ...now,
        status: now.status === "loading" ? "failed" : now.status,
        error,
        stopped: refused,
      }));
    } finally {
      h.busy = false;
      if (h.again) {
        h.again = false;
        void read();
      }
    }
  }, [conversation]);

  const schedule = useCallback(() => {
    const h = held.current;
    window.clearTimeout(h.timer);
    if (!h.alive || h.stopped || !isVisible()) return;
    h.timer = window.setTimeout(() => {
      void read().then(schedule);
    }, pollPace(h.quiet));
  }, [read]);

  useEffect(() => {
    const h = held.current;
    h.alive = true;
    const onVisibility = () => {
      window.clearTimeout(h.timer);
      if (!isVisible()) return;
      h.quiet = 0;
      setShown((n) => n + 1);
      void read().then(schedule);
    };
    // A person at a slowed conversation is asked for at once; at the quick pace nothing changes.
    const onActive = () => {
      if (h.quiet < QUIET_READS_PER_STEP || !isVisible()) return;
      h.quiet = 0;
      window.clearTimeout(h.timer);
      void read().then(schedule);
    };
    void read().then(schedule);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("keydown", onActive);
    document.addEventListener("pointerdown", onActive);
    return () => {
      h.alive = false;
      window.clearTimeout(h.timer);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("keydown", onActive);
      document.removeEventListener("pointerdown", onActive);
    };
  }, [read, schedule]);

  const newest = newestOther(state.messages);
  useEffect(() => {
    const h = held.current;
    if (newest <= h.marked || !isVisible()) return;
    h.marked = newest;
    markConversationSeen(conversation, newest).then(
      () => seen.current?.(),
      (error: unknown) => console.warn(`[messages] conversation_seen: ${errorText(error)}`),
    );
  }, [conversation, newest, shown]);

  /** Retry after a failed first read or a stopped poll. */
  const retry = useCallback(() => {
    const h = held.current;
    h.stopped = false;
    setState((now) => ({
      ...now,
      status: now.status === "failed" ? "loading" : now.status,
      error: undefined,
      stopped: false,
    }));
    void read().then(schedule);
  }, [read, schedule]);

  return { ...state, retry, refresh: read };
}
