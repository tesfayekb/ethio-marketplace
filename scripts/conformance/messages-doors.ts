import { readFileSync } from "node:fs";
import { join } from "node:path";

import { NOTICE_EVENTS, type NoticeEvent } from "../../src/lib/notice-events";
import { callableBy, type Catalogue } from "../doors/catalogue";

/**
 * cursor-stage3-x1b — WHAT A NOTICE AND A REPORT LEAD TO (CF-MSG-12, CF-MSG-13),
 * read from the migrations' last declarations through the door catalogue.
 *
 * - CF-MSG-12: a notice event whose facts name a row a person must act on has a
 *   door that person may call to read it. `EVENT_READS` classes every event of
 *   the events list: the door, or null where there is nothing to act on. An
 *   event with no line is a finding, so a new one cannot arrive unclassed.
 * - CF-MSG-13: every reason the client's report sheet offers is one that
 *   `conversation_report`'s newest declaration accepts.
 */

export const EVENT_READS: Readonly<Record<NoticeEvent, string | null>> = {
  // the saver has nothing to do: the ad is gone
  "ads.saved_gone": null,
  "ads.saved_news": null,
  "appeal.result": "my_listing_result",
  "cases.answered": "my_case",
  "listing.held": "my_listing_result",
  "listing.needs_edits": "my_listing_result",
  "listing.person_decision": "my_listing_result",
  "listing.refused": "my_listing_result",
  "messages.received_buying": "conversation_messages",
  "messages.received_selling": "conversation_messages",
  "messages.received_shop": "conversation_messages",
  // the reporter is told the outcome; nothing to do
  "messages.report_closed": null,
  // the asker is told the answer is up; it is public on the ad
  "questions.published": null,
  "questions.to_answer": "my_listing_questions",
  // the owner is told what changed; the shop's own page shows its people
  "shop.member_changed": null,
  "shop.strike": "shop_activity",
  // the AI features page reads the providers' credit state (cursor-stage2-scr)
  "staff.ai_credit_low": "admin_ai_providers",
  // the provider works again; nothing to do
  "staff.ai_provider_back": null,
  "staff.ai_provider_stopped": "admin_ai_providers",
  "staff.item_failed": "admin_screening_exceptions",
  "staff.legal_case": "admin_cases",
  "staff.privacy_case": "admin_cases",
  // names a setting's change, not a row awaiting a decision
  "staff.setting_changed": null,
  "staff.severe_hold": "admin_screening_exceptions",
  "staff.standing_case": "admin_standing_cases",
  "staff.support_case": "admin_cases",
  "standing.limit": "my_standing",
  "standing.paused": "my_standing",
  "standing.strike": "my_standing",
};

/** CF-MSG-12 over a catalogue and the events it must class. */
export function eventDoorFindings(
  catalogue: Catalogue,
  events: readonly string[] = NOTICE_EVENTS,
  reads: Readonly<Partial<Record<string, string | null>>> = EVENT_READS,
): string[] {
  const functions = [...catalogue.functions.values()];
  return events.flatMap((event) => {
    const door = reads[event];
    if (door === undefined)
      return [`${event} has no line in EVENT_READS: name its reading door, or null`];
    if (door === null) return [];
    const callable = functions.some((fn) => fn.name === door && callableBy(fn, "authenticated"));
    return callable
      ? []
      : [`${event} names a row to act on and no signed-in person may call ${door}`];
  });
}

export const SERVICE_FILE = "src/features/messages/messages-service.ts";
export const REPORT_DOOR = "conversation_report";

const quoted = (list: string): string[] =>
  [...list.matchAll(/["']([a-z_]+)["']/g)].map((hit) => hit[1] ?? "");

/** The reasons the client offers: the literal list `REPORT_REASONS` of its text. */
export function clientReasons(serviceText: string): string[] {
  const list = /export\s+const\s+REPORT_REASONS\s*=\s*\[([^\]]*)\]/.exec(serviceText)?.[1];
  return list === undefined ? [] : quoted(list);
}

/** The reasons the door accepts: the `p_reason NOT IN (…)` of its declaration. */
export function doorReasons(catalogue: Catalogue): string[] {
  const fn = [...catalogue.functions.values()].find((entry) => entry.name === REPORT_DOOR);
  const list = /\bp_reason\s+NOT\s+IN\s*\(([^)]*)\)/i.exec(fn?.body ?? "")?.[1];
  return list === undefined ? [] : quoted(list);
}

/** CF-MSG-13: both lists are read, and the client's is inside the door's. */
export function reasonFindings(client: string[], door: string[]): string[] {
  if (client.length === 0) return [`REPORT_REASONS is not a literal list in ${SERVICE_FILE}`];
  if (door.length === 0) return [`${REPORT_DOOR} has no list of reasons to read`];
  return client
    .filter((reason) => !door.includes(reason))
    .map((reason) => `the client reports '${reason}', which ${REPORT_DOOR} refuses`);
}

export function serviceText(root: string): string {
  return readFileSync(join(root, SERVICE_FILE), "utf8");
}
