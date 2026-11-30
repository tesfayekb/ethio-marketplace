import { useState } from "react";

import { useI18n, type MessageKey } from "@/i18n";
import { PARSE_INVALID_KEY } from "@/lib/parse-input";
import type { DoorFamily } from "@/lib/door-family";
import { ownValue } from "@/lib/own-key";
import { readRefusal, refusalCode, refusalText } from "@/lib/refusal";
import { splitRefusal } from "@/lib/refusal-split";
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
    // DEC-339 — the editor's own Fields: the gate's blank and the parser's unreadable number.
    required: "post.refusal.required",
    badType: PARSE_INVALID_KEY,
  },
  sentences: [[/step[ -]?up/i, "admin.countries.error.stepUp"]],
  generic: "admin.countries.error.unknown",
} as const satisfies DoorFamily<{
  doors:
    | "admin_upsert_country"
    | "admin_set_country_active"
    | "admin_set_country_root_order"
    | "admin_export_locations"
    | "admin_set_market";
  also: { forbidden: "route"; required: "formGate"; badType: "parser" };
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
};

/** The field words of a `badValue:<key>` refusal, or undefined for any other refusal. */
export function marketValueWords(error: unknown): MessageKey | undefined {
  if (refusalCode(error) !== "badValue") return undefined;
  const record =
    typeof error === "object" && error !== null ? (error as { message?: unknown }) : {};
  const text =
    typeof error === "string" ? error : typeof record.message === "string" ? record.message : "";
  const tail = splitRefusal(text.trim()).tail?.trim();
  return tail === undefined ? undefined : ownValue(MARKET_VALUE_WORDS, tail);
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
    const field = marketValueWords(error);
    if (field !== undefined) {
      setMessage(t(field));
      return;
    }
    const read = readRefusal(error, COUNTRY_REFUSALS, has);
    setMessage(read.silent ? null : refusalText(read, t, undefined, language));
  };
  const render = (key: MessageKey) => setMessage(t(key));
  return { message, clear, fail, render };
}
