import type { DoorFamily } from "@/lib/door-family";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * lovable-lset3 (INC-1701, DEC-677, DEC-754) — A PERSON'S OWN MESSAGE SETTINGS: the one switch
 * today, the Seen mark. `my_messaging_prefs` answers the caller's own `seen_marks`, and
 * `my_messaging_pref_set` sets it. With the switch off for either person of a conversation,
 * neither sees a Seen mark (the conversation's read answers `seen_seq` null); the mark is still
 * recorded, so every unread count reads as before. A failed call, or an answer out of shape, is a
 * typed ReaderError made at the call.
 */
export const MESSAGING_PREFS_KEY = [AUTH_DERIVED_ROOT, "messages", "prefs"] as const;

/** The one key `my_messaging_pref_set` takes today. */
const SEEN_MARKS = "seen_marks";

export type MessagingPrefs = Readonly<{ seenMarks: boolean }>;

function malformed(door: string): ReaderError {
  return new ReaderError({ class: "malformed", message: `${door}: answer out of shape` });
}
function answerOf(data: unknown, door: string): Record<string, unknown> {
  if (data === null || typeof data !== "object" || Array.isArray(data)) throw malformed(door);
  return data as Record<string, unknown>;
}

export async function readMessagingPrefs(): Promise<MessagingPrefs> {
  const door = "my_messaging_prefs";
  const { data, error } = await rpc(door);
  if (error) throw readFailed(error);
  const seen = answerOf(data, door)[SEEN_MARKS];
  if (typeof seen !== "boolean") throw malformed(door);
  return { seenMarks: seen };
}

/** Sets the caller's own Seen switch; a returned refusal is thrown as the door's own failure. */
export async function setSeenMarks(on: boolean): Promise<void> {
  const door = "my_messaging_pref_set";
  const { data, error } = await rpc(door, { p_key: SEEN_MARKS, p_on: on });
  if (error) throw readFailed(error);
  const answer = answerOf(data, door);
  if (answer["ok"] === false) throw readFailed(answer);
  if (typeof answer[SEEN_MARKS] !== "boolean") throw malformed(door);
}

/**
 * The two doors as one typed family. Gate codes (notSignedIn, rateLimited) are read by the shared
 * refusal reader; any other failure says the shared generic line.
 */
export const SEEN_REFUSALS = {} as const satisfies DoorFamily<{
  doors: "my_messaging_prefs" | "my_messaging_pref_set";
  unreachable: {
    badValue: "the service sends the one key the door takes (seen_marks) and a boolean";
  };
}>;
