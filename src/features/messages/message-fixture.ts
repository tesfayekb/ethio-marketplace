import type { ConversationMessage, ConversationRow } from "./messages-service";

/**
 * The messages' typed screen fixtures. COMPOSED, not captured: every market's messaging switch
 * ships off, so no database holds a conversation to capture yet. Each row's keys are the ones the
 * doors build (`my_conversations`, migration 20261219010200; `conversation_messages`, migration
 * 20261219160300); the service's own test parses the doors' raw shape.
 */
export const CONVERSATION_A = "11111111-1111-4111-8111-111111111111";
export const CONVERSATION_B = "22222222-2222-4222-8222-222222222222";

export const conversationRows: readonly ConversationRow[] = [
  {
    conversation: CONVERSATION_A,
    listing: "ab12cd34",
    title: "Toyota Vitz 2008",
    otherName: "Abebe Motors",
    lastMessageAt: "2026-12-20T09:30:00+00:00",
    unread: 2,
    archived: false,
  },
  {
    conversation: CONVERSATION_B,
    listing: "ef56gh78",
    title: "Two-bedroom flat",
    otherName: "Sara",
    lastMessageAt: "2026-12-19T18:05:00+00:00",
    unread: 0,
    archived: false,
  },
];

/** A conversation over two days: the other person's, mine seen, mine sent, mine waiting, a stub. */
export const conversationMessages: readonly ConversationMessage[] = [
  {
    seq: 1,
    mine: false,
    body: "Is it still available?",
    state: "delivered",
    at: "2026-12-19T10:00:00+00:00",
  },
  { seq: 2, mine: true, body: "Yes, it is.", state: "delivered", at: "2026-12-19T10:05:00+00:00" },
  { seq: 3, mine: false, body: null, state: "hidden", at: null },
  {
    seq: 4,
    mine: true,
    body: "You can see it tomorrow.",
    state: "delivered",
    at: "2026-12-20T08:00:00+00:00",
  },
  { seq: 5, mine: true, body: "Call me first.", state: "pending", at: "2026-12-20T08:01:00+00:00" },
  { seq: 6, mine: true, body: "A removed line", state: "hidden", at: "2026-12-20T08:02:00+00:00" },
];
