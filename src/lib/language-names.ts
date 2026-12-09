import { formatLocale } from "@/lib/format-locale";
import { FALLBACK_TAG } from "@/lib/locale";

/** Staff language names stay in the hook's chunk, outside the shared reader-locale module. */
const languageNames = new Map<string, Intl.DisplayNames>();

function namesFor(tag: string): Intl.DisplayNames {
  let names = languageNames.get(tag);
  if (names === undefined) {
    names = new Intl.DisplayNames([tag], { type: "language", fallback: "none" });
    languageNames.set(tag, names);
  }
  return names;
}

/** Reader's language, then English, then the code; malformed codes stay unchanged. */
export function formatLanguageName(code: string, language: string): string {
  try {
    return namesFor(formatLocale(language)).of(code) ?? namesFor(FALLBACK_TAG).of(code) ?? code;
  } catch (error) {
    if (error instanceof RangeError) return code;
    throw error;
  }
}
