import { FALLBACK_TAG, localeTagOf } from "@/lib/locale";

/**
 * DEC-229 (bundle 22 turn 24) — one language rule for dates and numbers: the
 * reader's language, else English. A known language formats as its tag in
 * src/lib/locale.ts (Amharic am-ET, English en-GB); any other code formats as
 * itself when the runtime knows it, else the fallback tag.
 */
export function formatLocale(language: string): string {
  const known = localeTagOf(language);
  if (known !== undefined) return known;
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([language]).length > 0 ? language : FALLBACK_TAG;
  } catch {
    // A code that is not a well-formed language tag formats in English.
    return FALLBACK_TAG;
  }
}

/**
 * L5A2 (ruling 5) — A LANGUAGE'S SECOND CALENDAR, as its own row names it. The provider hands
 * over what its one languages read answered (src/i18n/provider.tsx); the date formatter asks by
 * language (src/lib/format.ts) and builds the calendar there. A language whose row names none
 * has none: no code names a calendar, a language or a country.
 */
const calendars = new Map<string, string>();

/** The languages' rows as read: each row's own calendar replaces what was held before. */
export function registerCalendars(
  rows: readonly { code: string; calendar?: string | null }[],
): void {
  calendars.clear();
  for (const row of rows) {
    if (typeof row.calendar === "string" && row.calendar !== "")
      calendars.set(row.code, row.calendar);
  }
}

/** The second calendar the language's row names, or null for none. */
export function calendarOf(language: string): string | null {
  return calendars.get(language) ?? null;
}
