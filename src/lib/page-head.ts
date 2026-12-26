import { enBase } from "@/i18n/locales/en-base";
import type { MessageKey } from "@/i18n/types";
import { fill } from "@/lib/fill";
import { wordsOf } from "@/lib/own-key";

/** INC-1616 — a head's `{name}` is filled by the one filler, every occurrence. */
const fillName = (written: string | undefined, name: string) =>
  written === undefined ? undefined : fill(written, { name });

/** L5B — a list asked for a buyer's words is no page for a search engine's index: its words are endless. */
export function searchRobots(search: unknown) {
  return wordsOf(search) === "" ? [] : [{ name: "robots", content: "noindex" }];
}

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
  const title =
    (nameKey && base[nameKey] === undefined ? titleFallback : fillName(base[titleKey], value)) ??
    titleFallback ??
    "";
  const description = descriptionKey
    ? fillName(base[descriptionKey], value) || descriptionFallback || ""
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
