import { permissionsOf, type CallTarget } from "@/features/permissions/use-may-call";

/** The one permission a target asks, read from the manifest: a test never types one (DPM-7). */
function only(target: CallTarget): string {
  const [first] = permissionsOf(target) ?? [];
  if (first === undefined) throw new Error("the target asks no permission");
  return first;
}

/** The permissions the Inbox's tests hold, each named by the door (and the row's desk) that asks it. */
export const HELD = {
  answers: only({ door: "admin_desk_answers" }),
  topics: only({ door: "admin_help_topics" }),
  supportView: only({ door: "admin_cases", resource: "support" }),
  privacyView: only({ door: "admin_cases", resource: "privacy_requests" }),
  legalView: only({ door: "admin_cases", resource: "legal_requests" }),
  supportWork: only({ door: "admin_case_take", resource: "support" }),
  privacyWork: only({ door: "admin_case_take", resource: "privacy_requests" }),
  conversationsView: only({ door: "admin_conversations" }),
  conversationsRead: only({ door: "admin_conversation_open" }),
  conversationsAct: only({ door: "admin_conversation_end" }),
  auditView: only({ door: "admin_conversation_openings" }),
  standingView: only({ door: "admin_standing_cases" }),
  standingDecide: only({ door: "admin_standing_decide" }),
  screeningView: only({ door: "admin_message_decisions" }),
  screeningDecide: only({ door: "admin_ai_decision_review", resource: "screening" }),
  profilesView: only({ door: "admin_get_user" }),
  panel: only({ door: "admin_case_counts" }),
  holdsView: only({ door: "admin_holds" }),
  holdsWork: only({ door: "admin_hold_set" }),
  draftsMark: only({ door: "admin_desk_draft_mark" }),
  ai: only({ door: "admin_ai_features" }),
} as const;

/**
 * lovable-lx2 part 2a — THE INBOX'S ANSWERS FOR TESTS, key by key as each door builds them
 * (COMPOSED from the doors' own `jsonb_build_object` calls: migrations 20261223230400 (the letter
 * desks), 20261223230500 (the approved answers), 20261223230800 (conversations, the message
 * decisions), 20261223231100 (the standing cases and the review) and 20261223231300 (one standing
 * case, the account decisions). No row here is a real person's: the names are scratch names.
 */
export const IDS = {
  case: "11111111-1111-4111-8111-111111111111",
  other: "22222222-2222-4222-8222-222222222222",
  person: "33333333-3333-4333-8333-333333333333",
  staff: "44444444-4444-4444-8444-444444444444",
  staffTwo: "55555555-5555-4555-8555-555555555555",
  conversation: "66666666-6666-4666-8666-666666666666",
  block: "77777777-7777-4777-8777-777777777777",
  message: "88888888-8888-4888-8888-888888888888",
  decision: "99999999-9999-4999-8999-999999999999",
} as const;

export const AT = "2026-12-20T10:00:00+00:00";
/** A due time long past, and one far ahead. */
export const PAST = "2026-01-01T00:00:00+00:00";
export const AHEAD = "2099-01-01T00:00:00+00:00";

type Row = Record<string, unknown>;

/** `admin_case_counts`: one row for each desk the caller may see. */
export const counts = (...desks: [desk: string, open: number, overdue?: number][]): Row[] =>
  desks.map(([desk, open, overdue = 0]) => ({ desk, open, due_today: 0, overdue }));

/** One row of `admin_cases`. */
export function caseRow(over: Row = {}): Row {
  return {
    id: IDS.case,
    kind: "help",
    desk: "support",
    state: "new",
    subject: "Scratch subject",
    topic: null,
    question: null,
    country: "ZZ",
    owner: null,
    owner_name: null,
    due_at: AHEAD,
    unconfirmed: false,
    urgency: "normal",
    language: "en",
    summary: null,
    at: AT,
    last_letter_at: AT,
    ...over,
  };
}

/** One row of `admin_help_topics`. */
export function topicRow(over: Row = {}): Row {
  return {
    key: "scratch_topic",
    names: { en: "Scratch topic" },
    kind: "help",
    sort: 10,
    countries: [],
    on: true,
    answers: 0,
    ...over,
  };
}

/** One letter of `admin_case`. */
export function letter(seq: number, over: Row = {}): Row {
  return {
    seq,
    author: "person",
    author_name: null,
    internal: false,
    text: `Scratch letter ${seq}`,
    at: AT,
    mail: null,
    ...over,
  };
}

/** `admin_case`. */
export function caseDetail(over: Row = {}): Row {
  return {
    ...caseRow(),
    question: null,
    facts: null,
    closes_at: null,
    closed_at: null,
    closed_note: null,
    closed_by_name: null,
    person: IDS.person,
    person_name: "Scratch P.",
    address: null,
    letters: [letter(1)],
    ...over,
  };
}

/** One row of `admin_standing_cases`. */
export function reportRow(over: Row = {}): Row {
  return {
    id: IDS.case,
    kind: "report",
    state: "review",
    person: IDS.person,
    person_name: "Scratch P.",
    track: "messaging",
    reason: "scam",
    source: null,
    conversation: IDS.conversation,
    seq: 4,
    country: "ZZ",
    at: AT,
    due_at: AHEAD,
    outcome: null,
    decision: null,
    appeal: false,
    ...over,
  };
}

/** `admin_standing_case`. */
export function reportDetail(over: Row = {}): Row {
  const { appeal: _listOnly, source: _source, ...row } = reportRow();
  return {
    ...row,
    standing: {
      posting: { strikes: 0, limit_ends: null, closed: false },
      messaging: { strikes: 2, limit_ends: null, closed: false },
      strikes: 2,
      frozen: false,
      list: [],
    },
    note: "Scratch reporter note",
    strike: null,
    closed_at: null,
    closed_note: null,
    closed_by_name: null,
    check: null,
    pause: null,
    appeals: [],
    ...over,
  };
}

/** What the AI answered, as a check or an appeal carries it. */
export function aiAnswer(over: Row = {}): Row {
  return {
    outcome: "pause",
    quote: "Scratch quoted words",
    reason: "stated_age",
    note: null,
    shadow: false,
    version: "v1",
    model: "scratch-model",
    at: AT,
    ...over,
  };
}

/** One row of `admin_account_decisions`. */
export function accountDecision(over: Row = {}): Row {
  return {
    id: IDS.decision,
    kind: "minor",
    person: IDS.person,
    person_name: "Scratch P.",
    country: "ZZ",
    outcome: "pause",
    against: true,
    quote: "Scratch quoted words",
    reason: "stated_age",
    note: null,
    version: "v1",
    model: "scratch-model",
    at: AT,
    reviewed: false,
    agree: null,
    review_note: null,
    ...over,
  };
}

/** One row of `admin_message_decisions`: the message's place and decision, never its words. */
export function messageDecision(over: Row = {}): Row {
  return {
    id: IDS.message,
    conversation: IDS.conversation,
    seq: 4,
    state: "hidden",
    country: "ZZ",
    at: AT,
    code: "contact_details",
    decision: "refuse",
    pass: "first",
    language: "en",
    version: "v1",
    model: "scratch-model",
    against: true,
    reviewed: false,
    agree: null,
    note: null,
    ...over,
  };
}

/** One row of `admin_conversations`. */
export function conversationRow(over: Row = {}): Row {
  return {
    id: IDS.conversation,
    buyer: IDS.person,
    buyer_name: "Scratch B.",
    seller: IDS.other,
    seller_name: "Scratch S.",
    listing: "abcdefghjk",
    title: "Scratch ad",
    country: "ZZ",
    at: AT,
    last_message_at: AT,
    messages: 3,
    hidden: 1,
    ended: false,
    block: null,
    ...over,
  };
}

/** One message of `admin_conversation_open`. */
export function openedMessage(seq: number, over: Row = {}): Row {
  return {
    seq,
    id: `00000000-0000-4000-8000-00000000000${seq}`,
    side: seq % 2 === 1 ? "buyer" : "seller",
    author: seq % 2 === 1 ? IDS.person : IDS.other,
    author_name: seq % 2 === 1 ? "Scratch B." : "Scratch S.",
    kind: "person",
    text: `Scratch words ${seq}`,
    state: "delivered",
    hidden: false,
    code: null,
    warn: false,
    at: AT,
    delivered_at: AT,
    ...over,
  };
}

/** `admin_conversation_open`. */
export function opened(messages: Row[], more = false): Row {
  return {
    ok: true,
    messages,
    more,
    head: {
      listing: "abcdefghjk",
      title: "Scratch ad",
      buyer: IDS.person,
      buyer_name: "Scratch B.",
      seller: IDS.other,
      seller_name: "Scratch S.",
    },
  };
}

/** One row of `admin_desk_answers`. */
export function deskAnswer(over: Row = {}): Row {
  return {
    key: "how_do_i_post",
    language: "en",
    question: "How do I post?",
    answer: "Choose Post listing.",
    on: true,
    approved_by_name: "Scratch staff",
    approved_at: AT,
    topic: null,
    sort: 0,
    step: null,
    button: null,
    countries: [],
    ...over,
  };
}

/** A staff door's returned refusal, as `door_refused` builds it. */
export const refused = (reason: string, detail?: string): Row => ({
  ok: false,
  refusals: [detail === undefined ? { reason } : { reason, detail }],
});

/** The value a test needs, or a plain failure that says it is missing. */
export function present<T>(value: T | undefined): T {
  if (value === undefined) throw new Error("the element the test needs is missing");
  return value;
}

/**
 * One row of `admin_holds`, key by key as the door builds it (COMPOSED from its
 * `jsonb_build_object`, migration 20261227110400; I1: no value of a real hold).
 */
export const holdRow = (over: Row = {}): Row => ({
  id: "9c2a4b66-8f3d-4e5c-9b6a-3d9e0f1a2c33",
  kind: "conversation",
  item: "1d3b5c77-9a4e-4f6d-8c7b-4e0f1a2b3d44",
  reason: "A court asked us to keep this.",
  set_by: "2e4c6d88-0b5f-4a7e-9d8c-5f1a2b3c4e55",
  set_by_name: "Scratch Staff",
  set_at: "2026-12-20T08:00:00+00:00",
  released_at: null,
  release_reason: null,
  ...over,
});

/**
 * lovable-lx7 — the drafted answers' doors, key by key as each builds its answer (COMPOSED from
 * migrations 20261227130100 (notes), 20261227130200 (the levels and the progress), 20261227130500
 * (a request's draft and the list) and 20261227130600 (the suggested answers)).
 */
export const DRAFT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

/** `admin_case`'s `draft`. */
export const caseDraft = (over: Row = {}): Row => ({
  id: DRAFT_ID,
  state: "ready",
  why: null,
  text: "Scratch drafted answer",
  sources: [
    { kind: "answer", key: "scratch_answer" },
    { kind: "fact", key: "ad:1" },
  ],
  mark: null,
  auto_sent: null,
  ...over,
});

/** One row of `admin_desk_drafts`. */
export const draftRow = (over: Row = {}): Row => ({
  id: DRAFT_ID,
  case: IDS.case,
  trial: false,
  question: "Scratch question",
  language: "en",
  country: "ZZ",
  state: "ready",
  why: null,
  text: "Scratch drafted answer",
  sources: [{ kind: "note", key: "note_scratch" }],
  used: null,
  mark: null,
  note: null,
  at: AT,
  auto_sent: null,
  own_words: false,
  kept: false,
  ...over,
});

/** `admin_desk_writer`. */
export const writerState = (over: Row = {}): Row => ({
  levels: [{ country: null, level: "off", runs: "off" }],
  reviewed: 0,
  right: 0,
  harmful: 0,
  since: null,
  needs: { reviews: 200, right_percent: 97, days: 14 },
  met: false,
  ...over,
});

/** One row of `admin_desk_notes`. */
export const noteRow = (over: Row = {}): Row => ({
  key: "note_scratch",
  text: "Scratch note",
  countries: [],
  on: true,
  set_at: AT,
  ...over,
});

/** One row of `admin_desk_proposals`. */
export const proposalRow = (over: Row = {}): Row => ({
  id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  question: "Scratch suggested question",
  answer: "Scratch suggested answer",
  times: 3,
  country: null,
  state: "open",
  first_at: PAST,
  last_at: AT,
  key: null,
  ...over,
});
