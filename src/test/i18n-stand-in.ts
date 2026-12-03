import { readWithValues, type Translate } from "@/i18n/read-with-values";
import type { MessageKey } from "@/i18n/types";
import { ownValue } from "@/lib/own-key";

/** A catalogue a test reads: a locale object, or a reader that answers undefined for a missing key. */
export type StandInCatalogue =
  | Readonly<Partial<Record<string, string>>>
  | ((key: string) => string | undefined);

/**
 * L11b — THE ONE STAND-IN for the translation hook in tests (src/test/i18n-stand-in.census.test.ts
 * judges, ISC-1/ISC-2). With a catalogue, `t` reads it (the key when it lacks one) and `tv` goes
 * through the real reader with values (src/i18n/read-with-values.ts), so a placeholder with no
 * value fails the test, never a screen. With no catalogue, both answer the key itself: a key holds
 * no placeholder, so `tv` does not call the reader (nor for a key a reader answers with itself). A test spreads it into its `useI18n` stand-in
 * and adds the fields its screen reads (`has`, `entities`, …).
 */
export function i18nStandIn(
  catalogue?: StandInCatalogue,
  language = "en",
): Translate & { language: string } {
  if (catalogue === undefined)
    return { language, t: (key: MessageKey) => key, tv: (key: string) => key };
  const own =
    typeof catalogue === "function" ? catalogue : (key: string) => ownValue(catalogue, key);
  // A reader that echoes keys would claim every `.one`; only a real text counts as known.
  const known = (key: string) => {
    const text = own(key);
    return text === key ? undefined : text;
  };
  return {
    language,
    t: (key: MessageKey) => own(key) ?? key,
    // A reader that answers the key itself for a key stands in as the key, as with no catalogue.
    tv: (key, values) =>
      own(key) === key ? key : readWithValues(key, values, language, known, known),
  };
}
