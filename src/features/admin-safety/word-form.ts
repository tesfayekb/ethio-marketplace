import { WORD_LIMITS } from "./safety-service";

/**
 * Lane LWORDS (INC-1630) — what the Add a word form sends. The door (`screening_word_ok`) is the
 * judge of a word; this only helps a person type one that passes: white space off both ends, the
 * Unicode NFKC form, lower case, and the ends once more (a wide space becomes a plain one).
 */
export function cleanWord(typed: string): string {
  return typed.trim().normalize("NFKC").toLowerCase().trim();
}

/** A word's length as the door counts it: characters, not UTF-16 units. */
export function wordLength(word: string): number {
  return [...word].length;
}

export type WordProblem = "tooShort" | "tooLong";

/** The cleaned word's length against the door's 2 to 64; a blank word is the form gate's. */
export function wordProblem(word: string): WordProblem | null {
  const length = wordLength(word);
  if (length < WORD_LIMITS.min) return "tooShort";
  if (length > WORD_LIMITS.max) return "tooLong";
  return null;
}

/** The door's own test, in the browser's terms: the reason, NFKC and lower case, holds the word. */
export function reasonHoldsWord(reason: string, word: string): boolean {
  return word !== "" && reason.normalize("NFKC").toLowerCase().includes(word);
}
