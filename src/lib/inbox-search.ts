import { UUID_RE } from "./uuid";

/**
 * lovable-lx2 part 2a (decision B) — THE STAFF INBOX'S ADDRESSES. No page of the Inbox carries an
 * id in its path: a case, a report and a conversation open in place by the address, so Back
 * returns to the list with its filters. Each reader checks SHAPE alone (a code of its own short
 * list, a UUID) and imports nothing but the UUID's shape: the entry carries it.
 */
const uuid = (value: unknown): string | undefined =>
  typeof value === "string" && UUID_RE.test(value) ? value : undefined;

const oneOf = <T extends string>(value: unknown, list: readonly T[]): T | undefined =>
  list.find((one) => one === value);

export const INBOX_DESKS = ["support", "privacy", "legal"] as const;
export type InboxDesk = (typeof INBOX_DESKS)[number];

/** A Help topic's key, as the topics' table holds it (`help_topics.key`). */
const TOPIC_KEY = /^[a-z][a-z0-9_]{1,63}$/;
const topicKey = (value: unknown): string | undefined =>
  typeof value === "string" && TOPIC_KEY.test(value) ? value : undefined;

/**
 * Support: the desk, Closed instead of Open, only the reader's own, one Help topic's requests
 * (lovable-lx6 item 3; the key's shape alone), and the case opened in place.
 */
export type SupportSearch = {
  desk?: InboxDesk;
  state?: "closed";
  mine?: true;
  topic?: string;
  case?: string;
};

export function supportSearch(search: Record<string, unknown>): SupportSearch {
  const desk = oneOf(search["desk"], INBOX_DESKS);
  const opened = uuid(search["case"]);
  const topic = topicKey(search["topic"]);
  return {
    ...(desk === undefined ? {} : { desk }),
    ...(search["state"] === "closed" ? { state: "closed" as const } : {}),
    ...(search["mine"] === true || search["mine"] === "true" ? { mine: true as const } : {}),
    ...(topic === undefined ? {} : { topic }),
    ...(opened === undefined ? {} : { case: opened }),
  };
}

export const REPORT_KINDS = ["strikes", "report", "minor"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];
export const REPORT_STATES = ["review", "open", "closed"] as const;
export type ReportState = (typeof REPORT_STATES)[number];

/** Reports: what it is about, its state, and the case opened in place. */
export type ReportsSearch = { kind?: ReportKind; state?: ReportState; case?: string };

export function reportsSearch(search: Record<string, unknown>): ReportsSearch {
  const kind = oneOf(search["kind"], REPORT_KINDS);
  const state = oneOf(search["state"], REPORT_STATES);
  const opened = uuid(search["case"]);
  return {
    ...(kind === undefined ? {} : { kind }),
    ...(state === undefined ? {} : { state }),
    ...(opened === undefined ? {} : { case: opened }),
  };
}

export const DECISION_VIEWS = ["messages", "ads"] as const;
export type DecisionView = (typeof DECISION_VIEWS)[number];

/** AI decisions: the view (People when absent), every decision instead of those against the person, and the checked ones. */
export type DecisionsSearch = { view?: DecisionView; scope?: "all"; checked?: "checked" | "all" };

export function decisionsSearch(search: Record<string, unknown>): DecisionsSearch {
  const view = oneOf(search["view"], DECISION_VIEWS);
  const checked = oneOf(search["checked"], ["checked", "all"] as const);
  return {
    ...(view === undefined ? {} : { view }),
    ...(search["scope"] === "all" ? { scope: "all" as const } : {}),
    ...(checked === undefined ? {} : { checked }),
  };
}

/** Conversations: the one opened in place, the report it was reached from, and one person's. */
export type ConversationsSearch = { c?: string; case?: string; person?: string };

export function conversationsSearch(search: Record<string, unknown>): ConversationsSearch {
  const c = uuid(search["c"]);
  const opened = uuid(search["case"]);
  const person = uuid(search["person"]);
  return {
    ...(c === undefined ? {} : { c }),
    ...(opened === undefined ? {} : { case: opened }),
    ...(person === undefined ? {} : { person }),
  };
}

/**
 * lovable-lx6 (item 4) — Help answers: the view (Answers when absent, or Topics) and one topic's
 * answers; shape alone.
 */
export type AnswersSearch = { view?: "topics"; topic?: string };

export function answersSearch(search: Record<string, unknown>): AnswersSearch {
  const topic = topicKey(search["topic"]);
  return {
    ...(search["view"] === "topics" ? { view: "topics" as const } : {}),
    ...(topic === undefined ? {} : { topic }),
  };
}

/** lovable-lx6 (item 7) — Holds: the released ones instead of the standing. */
export type HoldsSearch = { state?: "released" };

export function holdsSearch(search: Record<string, unknown>): HoldsSearch {
  return search["state"] === "released" ? { state: "released" } : {};
}
