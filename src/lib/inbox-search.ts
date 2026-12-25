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

/** Support: the desk, Closed instead of Open, only the reader's own, and the case opened in place. */
export type SupportSearch = { desk?: InboxDesk; state?: "closed"; mine?: true; case?: string };

export function supportSearch(search: Record<string, unknown>): SupportSearch {
  const desk = oneOf(search["desk"], INBOX_DESKS);
  const opened = uuid(search["case"]);
  return {
    ...(desk === undefined ? {} : { desk }),
    ...(search["state"] === "closed" ? { state: "closed" as const } : {}),
    ...(search["mine"] === true || search["mine"] === "true" ? { mine: true as const } : {}),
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
