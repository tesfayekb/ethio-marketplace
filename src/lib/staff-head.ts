import type { MessageKey } from "@/i18n/types";

import { pageHead } from "./page-head";

/**
 * lovable-lpw (INC-1750) — THE HEAD OF A STAFF PAGE: its own name in the one pattern, a line that
 * says it is the staff panel's, and never in a search engine's index. A route file's head rides
 * every visitor's first download, so a staff page writes its name here and nothing else. A module of
 * its own: the shell imports page-head.ts, and a word it named would ride every page with it.
 */
export function staffHead(
  nameKey: MessageKey,
  name: string,
  descriptionKey: MessageKey = "head.admin.pattern.description",
) {
  return {
    meta: [
      ...pageHead(
        "head.admin.pattern.title",
        descriptionKey,
        nameKey,
        null,
        `${name} — ethio.com Admin`,
        `${name} in the ethio.com staff panel.`,
      ).meta,
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
