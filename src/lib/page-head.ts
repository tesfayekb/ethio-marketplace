import { enBase } from "@/i18n/locales/en-base";
import { readWithValues } from "@/i18n/read-with-values";
import type { MessageKey } from "@/i18n/types";

/** INC-990: base-first head. Layer fallbacks stay in the route that already carried them. */
export function pageHead(
  titleKey: MessageKey,
  descriptionKey: MessageKey | null,
  nameKey: MessageKey | null = null,
  name: string | null = null,
  titleFallback?: string | null,
  descriptionFallback?: string | null,
) {
  const base = enBase as Partial<Record<MessageKey, string>>;
  const value = name ?? (nameKey ? base[nameKey] : "") ?? "";
  const own = (key: string) => base[key as MessageKey];
  /** L11b — the base text filled by the one reader with values; undefined when base lacks it. */
  const read = (key: MessageKey) => {
    const text = base[key];
    if (text === undefined) return undefined;
    return readWithValues(key, text.includes("{name}") ? { name: value } : {}, "en", own, own);
  };
  const title =
    (nameKey && base[nameKey] === undefined ? titleFallback : read(titleKey)) ??
    titleFallback ??
    "";
  const description = descriptionKey
    ? read(descriptionKey) || descriptionFallback || ""
    : (descriptionFallback ?? "");
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "ethio-head", content: JSON.stringify([titleKey, descriptionKey, nameKey, name]) },
    ],
  };
}
