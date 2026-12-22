import { entityName, type EntityBundle } from "@/i18n/entity";
import type { StarterKey } from "@/lib/schemas/messages";
import { ownValue } from "@/lib/own-key";

/**
 * cursor-stage3-x1b (contract 3, INC-1698) — THE STARTER'S ANSWER, as words.
 * Pure: the facts, the language's words and the place names are all handed in.
 *
 * The facts are the ad's published ones and nothing else: its live status (with
 * the reserved mark), its negotiable switch, and the names of its city and
 * area. No pin, street or directions can be told (DEC-106): the facts have no
 * field for them.
 *
 * The words are keys the app already has; this module adds none. It answers
 * null when it cannot say something true: the word is missing, or the ad names
 * no place.
 */

export type Place = { id: string; nameEn: string; nameAm: string | null };

export type AnswerFacts = {
  status: string;
  soldWord: "sold" | "rented" | "filled" | null;
  reserved: boolean;
  negotiable: boolean;
  city: Place | null;
  area: Place | null;
};

/** The keys an answer may be made of; the reader of the words keeps these. */
export const ANSWER_WORD =
  /^(?:post\.review\.(?:yes|no)|feed\.reserved|feed\.ribbon\.(?:sold|rented|filled|closed))$/;

/** The statuses the store opens a conversation on (`message_store`). */
const LIVE: readonly string[] = ["active", "reduced"];

function availabilityKey(facts: AnswerFacts): string {
  if (LIVE.includes(facts.status)) return facts.reserved ? "feed.reserved" : "post.review.yes";
  if (facts.status === "sold") return `feed.ribbon.${facts.soldWord ?? "sold"}`;
  return "feed.ribbon.closed";
}

function placeLine(facts: AnswerFacts, entities: EntityBundle): string {
  return [facts.area, facts.city]
    .filter((place): place is Place => place !== null)
    .map((place) => entityName("location", place, entities))
    .filter((name) => name !== "")
    .join(", ");
}

export function composeAnswer(
  starter: StarterKey,
  facts: AnswerFacts,
  words: Readonly<Record<string, string>>,
  entities: EntityBundle,
): string | null {
  const word = (key: string): string | null => {
    const value = ownValue(words, key);
    return value === undefined || value.trim() === "" ? null : value;
  };
  switch (starter) {
    case "still_available":
      return word(availabilityKey(facts));
    case "is_negotiable":
      return word(facts.negotiable ? "post.review.yes" : "post.review.no");
    case "where_is_it": {
      const line = placeLine(facts, entities);
      return line === "" ? null : line;
    }
  }
}
