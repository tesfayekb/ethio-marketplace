import type { MessageKey } from "@/i18n/types";

import type { AgainLeftWhy, CheckReason, PressOutcome, ReviewReason } from "./translation-codes";

/**
 * Lane LTR-2 — the words of the console's closed lists (translation-codes.ts), apart from the
 * lists themselves so that the service, which narrows a note on every page's path, carries no key.
 */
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
} as const satisfies Record<CheckReason, MessageKey>;

const REVIEW_WORDS = {
  ok: "admin.translations.mark.review.ok",
  meaning: "admin.translations.mark.review.meaning",
  term: "admin.translations.mark.review.term",
  tone: "admin.translations.mark.review.tone",
  grammar: "admin.translations.mark.review.grammar",
  untranslated: "admin.translations.mark.review.untranslated",
  other: "admin.translations.mark.review.other",
  outside: "admin.translations.mark.review.outside",
} as const satisfies Record<ReviewReason, MessageKey>;

export function checkReasonKey(code: CheckReason): MessageKey {
  return CHECK_WORDS[code];
}

export function reviewReasonKey(code: ReviewReason): MessageKey {
  return REVIEW_WORDS[code];
}

/** Lane LTR-4 — one line of a press's summary per outcome; each carries {count}. */
const OUTCOME_WORDS = {
  approved: "admin.translations.ai.outcome.approved",
  passed: "admin.translations.ai.outcome.passed",
  held: "admin.translations.ai.outcome.held",
  stale: "admin.translations.ai.outcome.stale",
  gone: "admin.translations.ai.outcome.gone",
  unrecorded: "admin.translations.ai.outcome.unrecorded",
} as const satisfies Record<PressOutcome, MessageKey>;

export function pressOutcomeKey(outcome: PressOutcome): MessageKey {
  return OUTCOME_WORDS[outcome];
}

/** Lane LRT — one line of a "translate again" run's summary per reason; each carries {count}. */
const LEFT_WORDS = {
  kept: "admin.translations.ai.again.left.kept",
  held: "admin.translations.ai.again.left.held",
  person: "admin.translations.ai.again.left.person",
  approvalOff: "admin.translations.ai.again.left.approvalOff",
  changed: "admin.translations.ai.again.left.changed",
  catalogue: "admin.translations.ai.again.left.catalogue",
  outside: "admin.translations.ai.again.left.outside",
} as const satisfies Record<AgainLeftWhy, MessageKey>;

export function leftWhyKey(why: AgainLeftWhy): MessageKey {
  return LEFT_WORDS[why];
}
