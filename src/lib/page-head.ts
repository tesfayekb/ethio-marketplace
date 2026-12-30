import { enBase } from "@/i18n/locales/en-base";
import type { MessageKey } from "@/i18n/types";
import { fill } from "@/lib/fill";

/** INC-1616 — a head's `{name}` is filled by the one filler, every occurrence. */
const fillName = (written: string | undefined, name: string) =>
  written === undefined ? undefined : fill(written, { name });

/**
 * L5B, widened by the Stage 5 review (finding E) — a list's bare address is its page for a search
 * engine's index, in each language (`lang`, the one parameter the root itself reads:
 * src/routes/__root.tsx). Asked with words, a filter, a sort, a price or any other parameter it is
 * one of endless variations of that page, and says so. Every parameter but the language decides,
 * never a list of names: a find's name added later is covered the day it is added.
 */
export function searchRobots(search: unknown) {
  const asked =
    typeof search === "object" &&
    search !== null &&
    Object.keys(search).some((name) => name !== "lang");
  return asked ? [{ name: "robots", content: "noindex" }] : [];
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
