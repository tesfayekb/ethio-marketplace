import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";

/**
 * lovable-lx2 part 2b — A REQUEST'S STATE AND A LETTER'S AUTHOR, in the person's words. The staff's
 * own states (new, assigned) are one thing to the person: we have it. A code this build has no
 * word for answers null, and its drawer writes the code as plain text: never nothing.
 */
const STATE = {
  new: "requests.state.waitingUs",
  assigned: "requests.state.waitingUs",
  waiting: "requests.state.waitingYou",
  answered: "requests.state.answered",
  closed: "requests.state.closed",
} as const satisfies Record<string, MessageKey>;

export function requestStateWord(state: string): MessageKey | null {
  return ownValue(STATE, state) ?? null;
}

const AUTHOR = {
  person: "requests.author.you",
  staff: "requests.author.support",
  system: "requests.author.support",
  assistant: "requests.author.assistant",
} as const satisfies Record<string, MessageKey>;

export function letterAuthorWord(author: string): MessageKey | null {
  return ownValue(AUTHOR, author) ?? null;
}
