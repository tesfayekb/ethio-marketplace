import { useI18n, type MessageKey } from "@/i18n";
import { formatCurrencyName, formatLanguageName } from "@/lib/language-names";
import { ownValue } from "@/lib/own-key";

const LANGUAGE_WORDS = {
  en: "legal.lang.en",
  am: "legal.lang.am",
} as const satisfies Record<string, MessageKey>;

export type LanguageNameRow = { code: string; name_en: string };

/** One reader of language names, using the already subscribed public-language catalogue. */
export function useLanguageName() {
  const { t, publicLanguages, language } = useI18n();
  return (code: string, rows?: readonly LanguageNameRow[]): string => {
    const key = ownValue(LANGUAGE_WORDS, code);
    if (key !== undefined) return t(key);
    return rows === undefined
      ? (publicLanguages.find((row) => row.code === code)?.name_native ??
          formatLanguageName(code, language))
      : (rows.find((row) => row.code === code)?.name_en ?? formatLanguageName(code, language));
  };
}

/** DEC-944 — a currency's code and name for a list. Beside the languages', so both stay one download. */
export function useCurrencyName() {
  const { language } = useI18n();
  return (code: string): string => formatCurrencyName(code, language);
}
