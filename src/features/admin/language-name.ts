import { useI18n, type MessageKey } from "@/i18n";
import { languageRowName } from "@/lib/format-locale";
import { ownValue } from "@/lib/own-key";

const LANGUAGE_WORDS = {
  en: "admin.legal.lang.en",
  am: "admin.legal.lang.am",
} as const satisfies Record<string, MessageKey>;

/** One reader of language names, using the already subscribed public-language catalogue. */
export function useLanguageName() {
  const { t, publicLanguages } = useI18n();
  return (code: string): string => {
    const key = ownValue(LANGUAGE_WORDS, code);
    return key === undefined ? languageRowName(code, publicLanguages) : t(key);
  };
}
