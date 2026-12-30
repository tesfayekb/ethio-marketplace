import { controlNames } from "@/lib/control-names";
import { ownValue } from "@/lib/own-key";

/**
 * lovable-lx10 — THE NAMES IN AN ANSWER THAT THE SITE DOES NOT SHOW (DEC-751): each name an
 * answer puts between quotation marks is looked for among the site's own shipped words of the
 * answer's language, letter for letter. A language the site ships no words for is not judged
 * (none is named), and neither is a text while the words are still on their way.
 */
export function unknownNames(
  text: string,
  language: string,
  shipped: Readonly<Record<string, Readonly<Record<string, string>>>> | undefined,
): string[] {
  const names = controlNames(text);
  if (names.length === 0 || shipped === undefined) return [];
  const words = ownValue(shipped, language);
  if (words === undefined) return [];
  const shown = new Set(Object.values(words).map((word) => word.trim()));
  return names.filter((name) => !shown.has(name));
}
