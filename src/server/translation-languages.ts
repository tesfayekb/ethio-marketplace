import { FALLBACK_LANGUAGE } from "@/lib/locale";
import { compareNames } from "@/lib/name-collator";

/**
 * Stage 2, part 3 (DEC-580) — THE PICKER'S LIST: the languages the guided "add a language" picker
 * offers, read from the runtime and from no provider: every two-letter code the runtime names in
 * English and holds as its own canonical form (`Intl.DisplayNames` of type language with no fallback;
 * `Intl.getCanonicalLocales`), each with that name, ordered by name. Computed once per process.
 */
export type PickerLanguage = { code: string; name: string };

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
let list: readonly PickerLanguage[] | null = null;

function compute(): PickerLanguage[] {
  const names = new Intl.DisplayNames([FALLBACK_LANGUAGE], { type: "language", fallback: "none" });
  const found: PickerLanguage[] = [];
  for (const first of LETTERS) {
    for (const second of LETTERS) {
      const code = `${first}${second}`;
      let canonical: string | undefined;
      try {
        canonical = Intl.getCanonicalLocales(code)[0];
      } catch {
        // A code the runtime refuses is not a language it knows: left out, never an error.
        canonical = undefined;
      }
      if (canonical !== code) continue;
      const name = names.of(code);
      if (name === undefined || name === code) continue;
      found.push({ code, name });
    }
  }
  return found.sort((a, b) => compareNames(a.name, b.name) || compareNames(a.code, b.code));
}

/** The list, in the shape of today's answer (`code` and `name`). */
export function pickerLanguages(): readonly PickerLanguage[] {
  list ??= compute();
  return list;
}
