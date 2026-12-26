import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { useI18n, type MessageKey } from "@/i18n";
import { PARSE_INVALID_KEY } from "@/lib/parse-input";
import type { DoorFamily } from "@/lib/door-family";
import { ownValue } from "@/lib/own-key";
import { readRefusal, refusalText } from "@/lib/refusal";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";

/**
 * DEC-333 (F1-4b) — the markets console's own words for its doors' codes. Every id the console
 * spoke before the doors moved to codes keeps its line; `permissionDenied` (with or without its
 * `:scope`) reads the console's denied line, the gate's step-up sentence (SQLSTATE P0009) its own
 * line, and a code with no words of its own (`notSignedIn`, `accountDeactivated`) draws the
 * console's generic line.
 */
export const COUNTRY_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    rateLimited: RATE_LIMITED_KEY,
    permissionDenied: "admin.countries.error.denied",
    // INC-1280 (10a-2, D55) — the export route's 403.
    forbidden: "admin.countries.error.denied",
    badCountryCode: "admin.countries.error.badCountryCode",
    badUnitSystem: "admin.countries.error.badUnitSystem",
    badCurrency: "admin.countries.error.badCurrency",
    nameRequired: "admin.countries.error.nameRequired",
    unknownCountry: "admin.countries.error.unknownCountry",
    // C2b — the row check on a per-market row: a country that is not a market (`badValue:country`).
    badValue: "admin.countries.error.unknownCountry",
    scopedRolesExist: "admin.countries.error.scopedRolesExist",
    duplicateCategory: "admin.countries.error.duplicateCategory",
    notARoot: "admin.countries.error.notARoot",
    // lovable-lx2 part 1 (DEC-720) — a market's features: the two doors' own codes.
    launchRequired: "admin.countries.error.launchRequired",
    notReady: "admin.countries.error.notReady",
    nothingChanged: "admin.countries.error.featureUnchanged",
    unknownFeature: "admin.countries.error.unknownFeature",
    // DEC-339 — the editor's own Fields: the gate's blank and the parser's unreadable number.
    required: "post.refusal.required",
    badType: PARSE_INVALID_KEY,
    // lovable-lx2 part 1 — the feature note's length, said by its own Field: the box's limit and the
    // door's `badValue:note`.
    noteLength: "admin.countries.error.badValue.note",
  },
  sentences: [[/step[ -]?up/i, "admin.countries.error.stepUp"]],
  generic: "admin.countries.error.unknown",
} as const satisfies DoorFamily<{
  doors:
    | "admin_upsert_country"
    | "admin_set_country_active"
    | "admin_set_country_root_order"
    | "admin_export_locations"
    | "admin_set_market"
    | "admin_market_feature_ready"
    | "admin_market_feature_set";
  also: { forbidden: "route"; required: "formGate"; badType: "parser"; noteLength: "formGate" };
  unreachable: Record<
    | "badCoordinates"
    | "badSlug"
    | "crossCountry"
    | "levelMismatch"
    | "missingCoordinates"
    | "parentInactive"
    | "parentMissing"
    | "rootMustBeCountry",
    "the doors write only the market's root place (level country, no parent, a slug location_slug_candidate builds), which the ancestry trigger passes"
  >;
}>;

/**
 * L5 part 3 — `admin_set_market`'s `badValue:<key>` names the field it refused; each has its words.
 * `badValue:country` (the row check) keeps the family's line above.
 */
export const MARKET_VALUE_WORDS: Readonly<Record<string, MessageKey>> = {
  status: "admin.countries.error.badValue.status",
  legal_entity: "admin.countries.error.badValue.legal_entity",
  default_language: "admin.countries.error.badValue.default_language",
  time_zone: "admin.countries.error.badValue.time_zone",
  changes: "admin.countries.error.badValue.changes",
  key: "admin.countries.error.badValue.changes",
  // lovable-lx2 part 1 — the feature doors' note (said under the note) and their `on`.
  note: "admin.countries.error.badValue.note",
  on: "admin.countries.error.badValue.changes",
};

type Reader = Pick<ReturnType<typeof useI18n>, "t" | "has" | "language">;

/**
 * A refused markets call, read once through the one reader with this family's words: its sentence,
 * or null for a failure that says nothing (a cancelled step-up). `badValue:<key>` draws the words
 * of the field it names.
 */
export function countryRefusalWords(error: unknown, { t, has, language }: Reader): string | null {
  const read = readRefusal(error, COUNTRY_REFUSALS, has);
  // L5 part 3 — the reader's own tail of `badValue:<key>` picks the field's words.
  const field =
    read.branch === "family" && read.key === COUNTRY_REFUSALS.words.badValue && read.tail
      ? ownValue(MARKET_VALUE_WORDS, read.tail.trim())
      : undefined;
  if (field !== undefined) return t(field);
  return read.silent ? null : refusalText(read, t, undefined, language);
}

/**
 * A markets screen's refusal state: `fail` reads a door's refusal through the one reader with this
 * family's words; a cancelled step-up says nothing. `render` shows a client-side check's own key.
 */
export function useCountryRefusal() {
  const { t, has, language } = useI18n();
  const [message, setMessage] = useState<string | null>(null);
  const clear = () => setMessage(null);
  const fail = (error: unknown) => {
    if (readRefusal(error, COUNTRY_REFUSALS, has).branch === "generic")
      noteFailure("[countries] unmapped refusal", error);
    setMessage(countryRefusalWords(error, { t, has, language }));
  };
  const render = (key: MessageKey) => setMessage(t(key));
  return { message, clear, fail, render };
}
