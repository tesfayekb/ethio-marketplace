/**
 * Lane LTR-2 (DEC-580) — the console's closed lists of what the AI's verdict on a text can name:
 * the checks' codes and the review's words (their words: translation-codes-words.ts). The lists
 * equal the server's own (`TRANSLATION_CHECK_CODES`, `TRANSLATION_REVIEW_CODES`);
 * translation-codes.test.ts compares them.
 * This module reads nothing of the server. A code or a word outside the lists reads as the one
 * fixed line `outside`, never as the raw value.
 */
export const OUTSIDE = "outside" as const;

/** The console's checks' codes, in the server's order (without the fixed line). */
export const CONSOLE_CHECK_CODES = [
  "empty",
  "placeholders",
  "unchanged",
  "length",
  "markup",
  "link",
  "numbers",
  "script",
  "termMissing",
  "keepChanged",
  "edges",
  "added",
  "reviewUnavailable",
  "tooLong",
] as const;

/** The console's review words, in the server's order (without the fixed line). */
export const CONSOLE_REVIEW_CODES = [
  "ok",
  "meaning",
  "term",
  "tone",
  "grammar",
  "untranslated",
  "other",
] as const;

export type CheckReason = (typeof CONSOLE_CHECK_CODES)[number] | typeof OUTSIDE;
export type ReviewReason = (typeof CONSOLE_REVIEW_CODES)[number] | typeof OUTSIDE;

/** A code as the console can say it: one of its list, else the fixed line. */
export function checkReasonOf(value: string): CheckReason {
  return CONSOLE_CHECK_CODES.find((code) => code === value) ?? OUTSIDE;
}

/** A review word as the console can say it: one of its list, else the fixed line. */
export function reviewReasonOf(value: string): ReviewReason {
  return CONSOLE_REVIEW_CODES.find((code) => code === value) ?? OUTSIDE;
}
