import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { useI18n, type MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal, refusalText } from "@/lib/refusal";
import { PARSE_INVALID_KEY } from "@/lib/parse-input";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";

/**
 * DEC-333 (F1-4b) — the places console's own words for its doors' codes. Every id the console
 * spoke before the doors moved to codes keeps its line, the eight the ancestry trigger refuses by
 * (`rootMustBeCountry`, `badSlug`, `missingCoordinates`, `badCoordinates`, `parentMissing`,
 * `levelMismatch`, `crossCountry`, `parentInactive`; F1-7b: `door_refuse` raises each, so a door's
 * shell answers it as a refusal, and `badCoordinates` is the new one) among them: whatever the
 * SQLSTATE, the reader hears an error's `message` as its code. `permissionDenied` (with or without its `:scope`) reads
 * the console's denied line; the gate's step-up sentence (SQLSTATE P0009) still reads its own
 * line. Bundle 1 part C — a signed-out or deactivated caller reads the console's denied line (as
 * the packages and AI consoles do); an import's undo is the import dialog's, read with its shared
 * import words. Any other code without words draws the console's generic line. Typed over the
 * console's doors (cursor-bundle-7c, `DoorFamily`).
 */
export const LOCATION_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    rateLimited: RATE_LIMITED_KEY,
    permissionDenied: "admin.locations.error.denied",
    // INC-1280 (10a-2, D55) — the export route's 403.
    forbidden: "admin.locations.error.denied",
    notSignedIn: "admin.locations.error.denied",
    accountDeactivated: "admin.locations.error.denied",
    locationMissing: "admin.locations.error.locationMissing",
    parentMissing: "admin.locations.error.parentMissing",
    parentInactive: "admin.locations.error.parentInactive",
    levelMismatch: "admin.locations.error.levelMismatch",
    crossCountry: "admin.locations.error.crossCountry",
    badSlug: "admin.locations.error.badSlug",
    missingCoordinates: "admin.locations.error.missingCoordinates",
    badCoordinates: "admin.locations.error.badCoordinates",
    rootMustBeCountry: "admin.locations.error.rootMustBeCountry",
    badLevel: "admin.locations.error.badLevel",
    isoOnRegionsOnly: "admin.locations.error.isoOnRegionsOnly",
    nameRequired: "admin.locations.error.nameRequired",
    unknownCountry: "admin.locations.error.unknownCountry",
    useMoveDoor: "admin.locations.error.useMoveDoor",
    cannotMoveCountry: "admin.locations.error.cannotMoveCountry",
    orderCountriesInProfile: "admin.locations.error.orderCountriesInProfile",
    notAChild: "admin.locations.error.notAChild",
    slugMismatch: "admin.locations.error.slugMismatch",
    retireInstead: "admin.locations.error.retireInstead",
    // DEC-339 — the one gate's blank and the one parser's unreadable answer, under their Field.
    required: "post.refusal.required",
    badType: PARSE_INVALID_KEY,
  },
  sentences: [[/step[ -]?up/i, "admin.locations.error.stepUp"]],
  generic: "admin.locations.error.unknown",
} as const satisfies DoorFamily<{
  doors:
    | "admin_upsert_location"
    | "admin_set_location_active"
    | "admin_move_location"
    | "admin_reorder_locations"
    | "admin_delete_location"
    | "admin_export_locations";
  also: { forbidden: "route"; required: "formGate"; badType: "parser" };
}>;

/** `retireInstead`'s closed list of details, each beside its sentence. */
const RETIRE_DETAILS = {
  hasChildren: "admin.locations.error.detail.hasChildren",
  hasListings: "admin.locations.error.detail.hasListings",
  hasCoverage: "admin.locations.error.detail.hasCoverage",
  hasProfileDefaults: "admin.locations.error.detail.hasProfileDefaults",
} as const satisfies Record<string, MessageKey>;

/**
 * A places screen's refusal state: `fail` reads a door's refusal through the one reader with this
 * family's words and the catalogue's own check for a key another table's trigger still raises; a
 * cancelled step-up says nothing, a refused delete names what still holds the place. `render`
 * shows a client-side check's own key.
 */
export function useLocationRefusal() {
  const { t, has, language } = useI18n();
  const [message, setMessage] = useState<string | null>(null);
  const clear = () => setMessage(null);
  const fail = (error: unknown) => {
    const read = readRefusal(error, LOCATION_REFUSALS, has);
    if (read.silent) {
      setMessage(null);
      return;
    }
    if (read.branch === "generic") noteFailure("[locations] unmapped refusal", error);
    const text = refusalText(read, t, undefined, language);
    const detail =
      read.key === LOCATION_REFUSALS.words.retireInstead && read.tail !== undefined
        ? ownValue(RETIRE_DETAILS, read.tail)
        : undefined;
    setMessage(detail === undefined ? text : `${text} — ${t(detail)}`);
  };
  const render = (key: MessageKey) => setMessage(t(key));
  return { message, clear, fail, render };
}
