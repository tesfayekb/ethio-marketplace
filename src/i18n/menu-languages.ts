import { compareCodes } from "@/lib/reader-locale";

import type { PublicLanguage } from "./provider";

/**
 * LWM part 3 (the operator's rule of 23 Dec 2026) — WHICH LANGUAGES THE LANGUAGE MENU OFFERS.
 * The one decision, at every width: a language is offered when it has no country on record, or
 * when its countries include the country being looked at; with no country decided every public
 * language is offered. The language in use is always in the list, whatever its countries: a change
 * of place never takes a person's language away. The order is the languages' own (sort, then code).
 *
 * Only the menu's rows are narrowed. The publication gate, a language's activation, the saved
 * choice and the page head's language links read the whole public list, never this answer.
 * A row whose countries are missing or are not a list has none (an older answer, a stand-in).
 * Nothing here names a country or a language: both are rows.
 */
export function menuLanguages(
  languages: readonly PublicLanguage[],
  country: string | null,
  inUse: string,
): PublicLanguage[] {
  return languages
    .filter((row) => {
      if (row.code === inUse || country === null) return true;
      const countries: unknown = row.country_codes;
      if (!Array.isArray(countries) || countries.length === 0) return true;
      return countries.includes(country);
    })
    .sort((a, b) => a.sort - b.sort || compareCodes(a.code, b.code));
}
