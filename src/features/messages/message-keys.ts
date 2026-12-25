import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

import type { ConversationRole } from "./messages-service";

/** The messages' query keys, apart from the service so a key never pulls a door into a chunk. */
export const MESSAGES_KEY = [AUTH_DERIVED_ROOT, "messages"] as const;

/** One inbox: a role's conversations, kept or archived. */
export function conversationsKey(role: ConversationRole, archived: boolean) {
  return [...MESSAGES_KEY, "list", role, archived ? "archived" : "kept"] as const;
}

/** The questions that wait for the seller's answer (the Seller Centre's Questions view). */
export const QUESTIONS_KEY = [...MESSAGES_KEY, "questions"] as const;

/** The seller's own tools (the saved replies), read by Seller settings and the composer's picker. */
export const SELLER_TOOLS_KEY = [AUTH_DERIVED_ROOT, "seller-tools"] as const;

/** The caller's own standing, read by Account's card. */
export const STANDING_KEY = [AUTH_DERIVED_ROOT, "standing"] as const;
