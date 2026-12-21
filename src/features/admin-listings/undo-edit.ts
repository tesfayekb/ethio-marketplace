import type { Refusal } from "@/features/posting/types";
import type { MessageKey } from "@/i18n";
import { badValueWords } from "@/lib/bad-value-words";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal } from "@/lib/refusal";

import { groupOf, groupsOf, type FieldGroup } from "./history";
import { EDIT_BAD_VALUES, EDIT_REFUSALS } from "./listing-refusals";
import type { AdminListingHistoryEntry } from "./use-admin-listing";

/**
 * Bundle 11, the Listings console, turn L4d (D141) — UNDO AN ADMIN'S EDIT.
 *
 * "Undo this edit" sits on the newest line of a listing's History when that line
 * is an edit by staff (not an undo, and no photo removed). The door
 * `admin_undo_listing_edit` decides (F3): it also checks that nothing changed
 * the listing since, then sends the edit's before-values back through the edit
 * door with the reason "Undo" — the same rules, a new History line, and the
 * seller is told.
 */

/** True when this History line offers "Undo this edit". */
export function mayUndo(entry: AdminListingHistoryEntry, index: number): boolean {
  return (
    index === 0 &&
    entry.kind === "edit" &&
    entry.by === "staff" &&
    entry.reason !== "undo" &&
    !("photos_removed" in entry.before) &&
    !("photos_removed" in entry.after)
  );
}

/** The words of a refused undo: the edit's, and the one line for a listing that moved on. */
const UNDO_REFUSALS = {
  words: {
    ...EDIT_REFUSALS.words,
    listingChanged: "admin.listings.undo.changed",
    nothingToUndo: "admin.listings.undo.changed",
    // INC-1280 (10a-2, D33) — a removed photo is final.
    photoRemovalFinal: "admin.listings.undo.photoFinal",
  },
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_undo_listing_edit";
  unreachable: {
    badShape: "the undo door replays the typed values an earlier accepted edit stored, never a text typed by the caller";
    badValue: "the undo door replays a revision's stored keys with its own reason, undo";
    categoryFixed: "the undo door turns app.listing_undo on for its own call, which lets a category back";
    photoNotFound: "a photo removal is never offered for undo, and its door refuses it as photoRemovalFinal";
  };
}>;

/** The undo door's refusal (`code[:detail]`), as the person reads it. */
export function undoErrorKey(refusal: unknown): MessageKey {
  return badValueWords(refusal, EDIT_BAD_VALUES) ?? readRefusal(refusal, UNDO_REFUSALS).key;
}

/** Refusal fields that are not a specification's key, and not a listing column either. */
const NOT_SPECS = new Set([
  "door",
  "residency",
  "rate",
  "coverage",
  "alias",
  "business_name",
  "first_name",
  "last_name",
  "renew",
]);

/**
 * What the door's refusals name, as groups: the before-values break today's
 * rules there. A specification's refusal names its answer's key, which reads as
 * Specifications.
 */
export function undoRefusalGroups(refusals: Refusal[]): FieldGroup[] {
  return groupsOf(
    refusals.map((refusal) =>
      groupOf(refusal.field) === "other" && !NOT_SPECS.has(refusal.field)
        ? "attributes"
        : refusal.field,
    ),
  );
}
