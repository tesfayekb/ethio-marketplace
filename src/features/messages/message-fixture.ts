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

/** The other person's delivered message the door marks as risky (`warn`), after one that is not. */
export const warnedMessages: readonly ConversationMessage[] = [
  {
    seq: 1,
    mine: false,
    body: "Is it still available?",
    state: "delivered",
    at: "2026-12-19T10:00:00+00:00",
  },
  { seq: 2, mine: true, body: "Yes, it is.", state: "delivered", at: "2026-12-19T10:05:00+00:00" },
  {
    seq: 3,
    mine: false,
    body: "Send the deposit first and I will hold it for you.",
    state: "delivered",
    at: "2026-12-19T10:06:00+00:00",
    warn: true,
  },
];

/** `my_standing`'s answer, key by key as standing_state builds it (COMPOSED, migration 20261219160100). */
export const STRIKE_MESSAGE = "33333333-3333-4333-8333-333333333333";
export const STRIKE_SEVERE = "44444444-4444-4444-8444-444444444444";
export const STRIKE_AD = "55555555-5555-4555-8555-555555555555";
export const rawStanding = {
  posting: { strikes: 1, limit_ends: null },
  messaging: { strikes: 2, limit_ends: "2027-01-03T00:00:00+00:00" },
  strikes: 3,
  frozen: false,
  list: [
    {
      id: STRIKE_AD,
      track: "posting",
      code: "weapons",
      step: 1,
      severe: false,
      at: "2026-12-10T08:00:00+00:00",
    },
    {
      id: STRIKE_MESSAGE,
      track: "messaging",
      code: "scam",
      step: 2,
      severe: false,
      at: "2026-12-18T09:00:00+00:00",
    },
    {
      id: STRIKE_SEVERE,
      track: "messaging",
      code: "child_safety",
      step: 1,
      severe: true,
      at: "2026-12-12T09:00:00+00:00",
    },
  ],
} as const;

/** `my_seller_tools`'s answer, key by key (COMPOSED, migration 20261219160300). */
export const REPLY_A = "66666666-6666-4666-8666-666666666666";
export const REPLY_B = "77777777-7777-4777-8777-777777777777";
export const rawSellerTools = {
  away: { on: false, until: null, text: null },
  replies: [
    { reply: REPLY_A, text: "Yes, it is still available." },
    { reply: REPLY_B, text: "You can see it any day after 5 pm." },
  ],
  reply_speed: { minutes: 45, answered: 7 },
} as const;
