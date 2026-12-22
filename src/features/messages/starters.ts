import type { MessageKey } from "@/i18n";

import { STARTERS, type Starter } from "./messages-service";

/** LX1 part 2 (DEC-680) — each starter's sentence, by the route's own code. */
export const STARTER_WORDS: Readonly<Record<Starter, MessageKey>> = {
  still_available: "messages.starter.still_available",
  is_negotiable: "messages.starter.is_negotiable",
  where_is_it: "messages.starter.where_is_it",
};

/**
 * The starter a text goes out as: the one whose sentence, in the reader's language, the box still
 * holds unchanged; null once the words were edited (an ordinary message) or were never a starter's.
 */
export function starterOf(words: string, t: (key: MessageKey) => string): Starter | null {
  return STARTERS.find((starter) => t(STARTER_WORDS[starter]) === words) ?? null;
}
