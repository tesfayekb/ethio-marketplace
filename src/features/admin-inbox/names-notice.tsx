import { useQuery } from "@tanstack/react-query";

import { useI18n } from "@/i18n";
import { shippedCatalogues } from "@/i18n/compiled-catalog";
import { controlNames } from "@/lib/control-names";

import { unknownNames } from "./names-check";

const SHIPPED_WORDS_KEY = ["i18n", "shipped-words"] as const;

/**
 * lovable-lx10 — A WARNING UNDER A HELP ANSWER BEING WRITTEN (DEC-751): each name between
 * quotation marks that is no word of the site in the answer's language is listed, so that a
 * person is never sent to look for a button that is not there. It warns and refuses nothing:
 * staff may still save. The site's words are fetched once, on demand, only when the text names
 * something; while they are on their way, and when they cannot be read, nothing is said.
 */
export function NamesNotice({ text, language }: { text: string; language: string }) {
  const { tv } = useI18n();
  const named = controlNames(text).length > 0;
  const shipped = useQuery({
    queryKey: SHIPPED_WORDS_KEY,
    queryFn: shippedCatalogues,
    staleTime: Number.POSITIVE_INFINITY,
    enabled: named,
  });
  const unknown = unknownNames(text, language, shipped.data);
  if (unknown.length === 0) return null;
  return (
    <p
      data-testid="inbox-answer-names"
      role="status"
      className="text-sm text-warning"
      lang={language}
    >
      {tv("admin.inbox.answers.names", { names: unknown.join(", ") })}
    </p>
  );
}

export default NamesNotice;
