import type { DoorFamily } from "@/lib/door-family";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";

/**
 * L5B2 (Stage 5) — THE SEARCH CONSOLE'S WORDS FOR ITS SIX DOORS' CODES, for the one reader
 * (DEC-339). A family for each dialog: `badValue` and `nothingChanged` mean another thing at each
 * door. A code no family words draws the console's generic line, and its text goes to the console
 * (D51, DEC-464).
 */
const GATE = {
  notSignedIn: "admin.search.error.denied",
  permissionDenied: "admin.search.error.denied",
  accountDeactivated: "admin.search.error.denied",
  stepUpRequired: "admin.search.error.stepUp",
  // The step-up gate's own SQLSTATE, when it arrives with no message.
  P0009: "admin.search.error.stepUp",
  rateLimited: RATE_LIMITED_KEY,
} as const;
/** A dialog with fields also words the form gate's mark on a blank one. */
const FORM = { ...GATE, required: "post.refusal.required" } as const;
const COMMON = {
  when: ADMIN_WHEN,
  // The step-up gate's raise is a sentence (`step-up required: …`), matched while the gate stays one.
  sentences: [[/step[ -]?up/i, "admin.search.error.stepUp"]],
  generic: "admin.search.error.unknown",
} as const;
type Raised = { P0009: "raise" };
type Typed = Raised & { required: "formGate" };

export const LETTER_REFUSALS = {
  ...COMMON,
  words: {
    ...FORM,
    badValue: "admin.search.letters.error.badValue",
    foldChain: "admin.search.letters.error.chain",
    nothingChanged: "admin.search.letters.error.nothingChanged",
  },
} as const satisfies DoorFamily<{
  doors: "admin_search_fold_set" | "admin_search_fold_clear";
  also: Typed;
}>;

export const NAME_REFUSALS = {
  ...COMMON,
  words: {
    ...FORM,
    badValue: "admin.search.names.error.badValue",
    oneWord: "admin.search.names.error.oneWord",
    sameWord: "admin.search.names.error.sameWord",
    pairExists: "admin.search.names.error.pairExists",
    nothingChanged: "admin.search.names.error.gone",
  },
} as const satisfies DoorFamily<{
  doors: "admin_search_name_set" | "admin_search_name_clear";
  also: Typed;
}>;

export const NUMBER_REFUSALS = {
  ...COMMON,
  words: {
    ...FORM,
    badValue: "admin.search.numbers.error.badValue",
    numbersCross: "admin.search.numbers.error.cross",
    nothingChanged: "admin.search.numbers.error.nothingChanged",
  },
} as const satisfies DoorFamily<{ doors: "admin_search_number_set"; also: Typed }>;

export const PREPARE_REFUSALS = {
  ...COMMON,
  words: {
    ...GATE,
    languageNotReady: "admin.search.languages.error.notReady",
    nothingChanged: "admin.search.languages.error.nothingLeft",
  },
} as const satisfies DoorFamily<{ doors: "admin_search_prepare"; also: Raised }>;
