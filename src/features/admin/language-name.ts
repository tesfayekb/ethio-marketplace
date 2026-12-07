import { useI18n, type MessageKey } from "@/i18n";
import { languageRowName } from "@/lib/format-locale";
import { ownValue } from "@/lib/own-key";

const LANGUAGE_WORDS = {
  en: "admin.legal.lang.en",
  am: "admin.legal.lang.am",
} as const satisfies Record<string, MessageKey>;

export type LanguageNameRow = { code: string; name_en: string };

/** One reader of language names, using the already subscribed public-language catalogue. */
export function useLanguageName() {
  const { t, publicLanguages } = useI18n();
  return (code: string, rows?: readonly LanguageNameRow[]): string => {
    const key = ownValue(LANGUAGE_WORDS, code);
    if (key !== undefined) return t(key);
    return rows === undefined
      ? languageRowName(code, publicLanguages)
      : (rows.find((row) => row.code === code)?.name_en ?? code);
  };
}
