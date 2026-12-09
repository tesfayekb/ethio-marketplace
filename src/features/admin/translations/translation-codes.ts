import type { MessageKey } from "@/i18n/types";

/**
 * Lane LTR-2 (DEC-580) — the console's closed lists of what the AI's verdict on a text can name:
 * the checks' codes and the review's words, each with its key. The lists equal the server's own
 * (`TRANSLATION_CHECK_CODES`, `TRANSLATION_REVIEW_CODES`); translation-codes.test.ts compares them.
 * This module reads nothing of the server. A code or a word outside the lists reads as the one
 * fixed line `outside`, never as the raw value.
 */
export const OUTSIDE = "outside" as const;

const CHECK_WORDS = {
  empty: "admin.translations.mark.code.empty",
  placeholders: "admin.translations.mark.code.placeholders",
  unchanged: "admin.translations.mark.code.unchanged",
  length: "admin.translations.mark.code.length",
  markup: "admin.translations.mark.code.markup",
  link: "admin.translations.mark.code.link",
  numbers: "admin.translations.mark.code.numbers",
  script: "admin.translations.mark.code.script",
  termMissing: "admin.translations.mark.code.termMissing",
  keepChanged: "admin.translations.mark.code.keepChanged",
  edges: "admin.translations.mark.code.edges",
  added: "admin.translations.mark.code.added",
  reviewUnavailable: "admin.translations.mark.code.reviewUnavailable",
  tooLong: "admin.translations.mark.code.tooLong",
  outside: "admin.translations.mark.code.outside",
} as const satisfies Record<string, MessageKey>;

const REVIEW_WORDS = {
  ok: "admin.translations.mark.review.ok",
  meaning: "admin.translations.mark.review.meaning",
  term: "admin.translations.mark.review.term",
  tone: "admin.translations.mark.review.tone",
  grammar: "admin.translations.mark.review.grammar",
  untranslated: "admin.translations.mark.review.untranslated",
  other: "admin.translations.mark.review.other",
  outside: "admin.translations.mark.review.outside",
} as const satisfies Record<string, MessageKey>;

export type CheckReason = keyof typeof CHECK_WORDS;
export type ReviewReason = keyof typeof REVIEW_WORDS;

/** The console's checks' codes, in the server's order (without the fixed line). */
export const CONSOLE_CHECK_CODES: readonly CheckReason[] = (
  Object.keys(CHECK_WORDS) as CheckReason[]
).filter((code) => code !== OUTSIDE);

/** The console's review words, in the server's order (without the fixed line). */
export const CONSOLE_REVIEW_CODES: readonly ReviewReason[] = (
  Object.keys(REVIEW_WORDS) as ReviewReason[]
).filter((code) => code !== OUTSIDE);

/** A code as the console can say it: one of its list, else the fixed line. */
export function checkReasonOf(value: string): CheckReason {
  return CONSOLE_CHECK_CODES.find((code) => code === value) ?? OUTSIDE;
}

/** A review word as the console can say it: one of its list, else the fixed line. */
export function reviewReasonOf(value: string): ReviewReason {
  return CONSOLE_REVIEW_CODES.find((code) => code === value) ?? OUTSIDE;
}

export function checkReasonKey(code: CheckReason): MessageKey {
  return CHECK_WORDS[code];
}

export function reviewReasonKey(code: ReviewReason): MessageKey {
  return REVIEW_WORDS[code];
}
