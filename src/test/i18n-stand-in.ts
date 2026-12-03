import { fill } from "@/lib/fill";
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
 * no placeholder, so `tv` does not call the reader. A MARK — an answer that holds its own key (the
 * key itself, `T(<key>)`, `<key>:{name}`) — proves a word was read and is no catalogue text: it is
 * never a form and never judged, and `tv` fills it as written. A test spreads it into its
 * `useI18n` stand-in and adds the fields its screen reads (`has`, `entities`, …).
 */
export function i18nStandIn(
  catalogue?: StandInCatalogue,
  language = "en",
): Translate & { language: string } {
  if (catalogue === undefined)
    return { language, t: (key: MessageKey) => key, tv: (key: string) => key };
  const own =
    typeof catalogue === "function" ? catalogue : (key: string) => ownValue(catalogue, key);
  // A MARK is an answer that holds its own key (the key itself, `T(<key>)`, `<key>:{name}`): it
  // proves a word was read and is no text of the catalogue, so it is never a form and is never
  // judged; `tv` fills it as written.
  const marked = (key: string, answer: string | undefined): answer is string =>
    answer !== undefined && answer.includes(key);
  const text = (key: string) => {
    const answer = own(key);
    return marked(key, answer) ? undefined : answer;
  };
  return {
    language,
    t: (key: MessageKey) => own(key) ?? key,
    tv: (key, values) => {
      const answer = own(key);
      return marked(key, answer)
        ? fill(answer, values)
        : readWithValues(key, values, language, text, text);
    },
  };
}
