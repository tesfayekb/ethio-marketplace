import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { useI18n, type MessageKey } from "@/i18n";
import { badValueWords } from "@/lib/bad-value-words";
import { PARSE_INVALID_KEY } from "@/lib/parse-input";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal, refusalText } from "@/lib/refusal";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";

/**
 * DEC-333 (F1-4a) — the categories console's own words for its doors' codes. Each code that
 * replaced a console key reads that key's words; a code without words draws the console's generic
 * line, and the type below names each one with its reason. A count travels as the code's tail.
 */
/** The categories console's doors and codes, shared by its two word lists below. */
type CategoryDeclaration = {
  doors:
    | "admin_create_category"
    | "admin_update_category"
    | "admin_set_category_window"
    | "admin_set_category_markets"
    | "admin_retire_category"
    | "admin_reactivate_category"
    | "admin_delete_category"
    | "admin_reorder_categories"
    | "admin_add_category_pointer"
    | "admin_move_category_pointer"
    | "admin_set_primary_pointer"
    | "admin_remove_category_pointer"
    | "admin_set_category_images"
    | "admin_accept_category_image"
    | "admin_export_categories"
    | "admin_preview_category_import"
    | "admin_commit_category_import"
    | "admin_undo_category_import";
  also: { forbidden: "route"; required: "formGate"; badType: "parser"; featureOff: "route" };
  unreachable: {
    unknownBatch: "handled elsewhere: the import dialog words it with its shared import words";
    unknownParent: "the commit's plan, read in the same transaction, refuses the same row first";
    baseLocked: "the import doors save only the pair language's name of the row just written";
    unknownEntity: "the import doors save only the pair language's name of the row just written";
  };
  generic: {
    alreadyActive: "Reactivate is drawn on a retired row alone: only someone else's reactivation first meets it";
    importRunning: "another import of this console is still running: the general line asks to try again";
  };
};

export const CATEGORY_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    rateLimited: RATE_LIMITED_KEY,
    catchallParent: "admin.categories.error.catchallParent",
    reassignRequired: "admin.categories.error.reassignRequired",
    deleteActive: "admin.categories.error.delete_active",
    deleteSlugMismatch: "admin.categories.error.delete_slug_mismatch",
    deleteHasListings: "admin.categories.error.delete_has_listings",
    deleteHasChildren: "admin.categories.error.delete_has_children",
    acceptNoImage: "admin.categories.error.acceptNoImage",
    // INC-1280 (10a-2, D50 categories part; D55 the export's codes).
    unknownCategory: "admin.categories.error.unknownCategory",
    unknownPointer: "admin.categories.error.unknownPointer",
    parentInactive: "admin.categories.error.parentInactive",
    // INC-1307 — the owed words (badValue:visible_until; a scope's is read through CATEGORY_BAD_VALUES).
    slugTaken: "admin.categories.error.slugTaken",
    reassignTargetInvalid: "admin.categories.error.reassignTargetInvalid",
    badValue: "admin.categories.error.windowOrder",
    // INC-1373 — the picture tool switched off (generate-image's `featureOff`); the icon
    // suggestion's own words are CATEGORY_ICON_REFUSALS' below.
    featureOff: "admin.categories.error.imageFeatureOff",
    forbidden: "admin.ai.error.denied",
    // DEC-339 — the console's own Fields: the gate's blank and the parser's unreadable number.
    required: "post.refusal.required",
    badType: PARSE_INVALID_KEY,
  },
  generic: "admin.categories.error.saveFailed",
} as const satisfies DoorFamily<CategoryDeclaration>;

/**
 * INC-1373 — the icon field's words: the console's family, with the icon suggestion's own words for
 * its tool switched off (suggest-icon's `featureOff`).
 */
export const CATEGORY_ICON_REFUSALS = {
  ...CATEGORY_REFUSALS,
  words: { ...CATEGORY_REFUSALS.words, featureOff: "admin.categories.error.iconFeatureOff" },
} as const satisfies DoorFamily<CategoryDeclaration>;

/** A refused scope's own words: the window's stand for any other value (LWM part 2). */
const CATEGORY_BAD_VALUES = {
  market_scope: "admin.markets.error.refused",
} as const satisfies Record<string, MessageKey>;

/**
 * A categories screen's refusal state: `fail` reads a door's refusal through the one reader, with
 * this family's words and the catalogue's own check for a key another table's trigger still
 * raises (`admin.attributes.error.parentAfterChild:…`); a cancelled step-up says nothing.
 */
export function useCategoryRefusal() {
  const { t, has, language } = useI18n();
  const [message, setMessage] = useState<string | null>(null);
  const fail = (error: unknown) => {
    const read = readRefusal(error, CATEGORY_REFUSALS, has);
    if (read.branch === "generic") noteFailure("[categories] unmapped refusal", error);
    const scoped = badValueWords(error, CATEGORY_BAD_VALUES);
    setMessage(
      read.silent ? null : scoped === null ? refusalText(read, t, undefined, language) : t(scoped),
    );
  };
  return { message, setMessage, fail };
}
