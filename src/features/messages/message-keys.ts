import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

import type { ConversationRole } from "./messages-service";

/** The messages' query keys, apart from the service so a key never pulls a door into a chunk. */
export const MESSAGES_KEY = [AUTH_DERIVED_ROOT, "messages"] as const;

/** One inbox: a role's conversations, kept or archived. */
export function conversationsKey(role: ConversationRole, archived: boolean) {
  return [...MESSAGES_KEY, "list", role, archived ? "archived" : "kept"] as const;
}
