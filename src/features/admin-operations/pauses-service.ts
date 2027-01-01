import { useQuery } from "@tanstack/react-query";

import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";
import { rpc } from "@/lib/supabase-door";

/**
 * L5 Part A — THE INCIDENT PAUSES, the browser's side of two doors (Cursor C2a):
 *
 *   pause_state()                      public reader: one boolean for each switch
 *   admin_set_pause(p_switch, p_paused) its permission → step-up → `{ok, switch, paused, changed}`
 *
 * A failed read, or one out of shape, is a typed ReaderError — never the switches drawn off.
 */

/**
 * The switches, in the page's order; a new one is one more name here and its words. CF-PAUSE-13
 * (scripts/conformance/pause-switches.test.ts) holds the list equal to the switches the database
 * allows, so a pause that is built is one that staff can press (INC-1668).
 */
export const PAUSE_SWITCHES = [
  "signups",
  "posting",
  "reveals",
  "messages",
  "channel_posts",
] as const;
export type PauseSwitch = (typeof PAUSE_SWITCHES)[number];
export type PauseState = Readonly<Record<PauseSwitch, boolean>>;

/** Each switch's words: its name (the switch's accessible name) and what it stops. */
export const PAUSE_WORDS: Readonly<Record<PauseSwitch, { name: MessageKey; help: MessageKey }>> = {
  signups: {
    name: "admin.operations.pauses.signups.name",
    help: "admin.operations.pauses.signups.help",
  },
  posting: {
    name: "admin.operations.pauses.posting.name",
    help: "admin.operations.pauses.posting.help",
  },
  reveals: {
    name: "admin.operations.pauses.reveals.name",
    help: "admin.operations.pauses.reveals.help",
  },
  messages: {
    name: "admin.operations.pauses.messages.name",
    help: "admin.operations.pauses.messages.help",
  },
  channel_posts: {
    name: "admin.operations.pauses.channelPosts.name",
    help: "admin.operations.pauses.channelPosts.help",
  },
};

/** The set door's words for the one refusal reader (`readRefusal`): the shell's codes and its own. */
export const PAUSE_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    notSignedIn: "failure.noAccess",
    permissionDenied: "failure.noAccess",
    accountDeactivated: "failure.noAccess",
    stepUpRequired: "failure.stepUp",
    P0009: "failure.stepUp",
    rateLimited: RATE_LIMITED_KEY,
    badValue: "failure.refused",
  },
  sentences: [[/step[ -]?up/i, "failure.stepUp"]],
  generic: "common.error",
} as const satisfies DoorFamily<{ doors: "admin_set_pause"; also: { P0009: "raise" } }>;

export const OPERATIONS_KEY = [AUTH_DERIVED_ROOT, "admin", "operations"] as const;
export const PAUSES_KEY = [...OPERATIONS_KEY, "pauses"] as const;

export function pauseStateOf(raw: unknown): PauseState {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) throw malformed("pause_state");
  const answer = raw as Record<string, unknown>;
  const read = (name: PauseSwitch): boolean => {
    const on = answer[name];
    if (typeof on !== "boolean") throw malformed("pause_state");
    return on;
  };
  return {
    signups: read("signups"),
    posting: read("posting"),
    reveals: read("reveals"),
    messages: read("messages"),
    channel_posts: read("channel_posts"),
  };
}

export async function fetchPauseState(): Promise<PauseState> {
  const { data, error } = await rpc("pause_state");
  if (error) throw readFailed(error);
  return pauseStateOf(data);
}

export function usePauses() {
  return useQuery({ queryKey: PAUSES_KEY, queryFn: fetchPauseState });
}

/** Turns one switch; answers whether anything changed. A refusal is thrown as the door raised it. */
export async function setPause(name: PauseSwitch, paused: boolean): Promise<boolean> {
  const { data, error } = await rpc("admin_set_pause", { p_switch: name, p_paused: paused });
  if (error) throw readFailed(error);
  const answer = data as { ok?: unknown; changed?: unknown } | null;
  if (answer?.ok === true && typeof answer.changed === "boolean") return answer.changed;
  throw malformed("admin_set_pause");
}

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
