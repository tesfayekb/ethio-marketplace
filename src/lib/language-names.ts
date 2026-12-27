import { formatLocale } from "@/lib/format-locale";
import { FALLBACK_TAG } from "@/lib/locale";

/**
 * Language and currency names stay in the chunks of the screens that ask, outside the shared
 * reader-locale module, which every page downloads first.
 */
type NameKind = "language" | "currency";
const nameReaders = new Map<string, Intl.DisplayNames>();

function namesFor(tag: string, type: NameKind): Intl.DisplayNames {
  const key = `${type} ${tag}`;
  let names = nameReaders.get(key);
  if (names === undefined) {
    names = new Intl.DisplayNames([tag], { type, fallback: "none" });
    nameReaders.set(key, names);
  }
  return names;
}

/** The name in the reader's language, else in English, else undefined; so is a malformed code's. */
function nameOf(code: string, language: string, type: NameKind): string | undefined {
  try {
    return namesFor(formatLocale(language), type).of(code) ?? namesFor(FALLBACK_TAG, type).of(code);
  } catch (error) {
    if (error instanceof RangeError) return undefined;
    throw error;
  }
}

/** Reader's language, then English, then the code; malformed codes stay unchanged. */
export function formatLanguageName(code: string, language: string): string {
  return nameOf(code, language, "language") ?? code;
}

/** DEC-944 — a currency as a buyer reads it in a list: its code and its name, else the code. */
export function formatCurrencyName(code: string, language: string): string {
  const name = nameOf(code, language, "currency");
  return name === undefined ? code : `${code} — ${name}`;
}
