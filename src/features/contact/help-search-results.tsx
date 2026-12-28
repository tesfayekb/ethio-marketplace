import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import type { HelpFound } from "@/lib/help-search";

import { ContactAsk } from "./contact-ask";
import type { HelpAnswer } from "./contact-service";

/**
 * lovable-lx6 (item 1) — WHAT HELP'S SEARCH FOUND, from the page's own read: each answer's
 * question with its topic's name; pressing one opens that answer in its topic. With nothing found
 * it says so and offers Contact us, which carries the words typed as the request's subject
 * (lovable-lx8).
 */
export function HelpSearchResults({
  found,
  onOpen,
  words,
}: {
  found: readonly HelpFound<HelpAnswer>[];
  onOpen: (topic: string, answer: string) => void;
  /** The search box's words. */
  words: string;
}) {
  const { t } = useI18n();
  if (found.length === 0)
    return (
      <div data-testid="help-search-none" role="status" className="space-y-3">
        <p className="text-sm text-muted-foreground">{t("help.search.none")}</p>
        <ContactAsk from={{ words }} testid="help-search-contact" line={false} />
      </div>
    );
  return (
    <ul data-testid="help-search-results" className="divide-y divide-border">
      {found.map((one) => (
        <li key={one.answer.key}>
          <Button
            type="button"
            variant="ghost"
            data-testid={`help-found-${one.answer.key}`}
            onClick={() => onOpen(one.topic, one.answer.key)}
            className="flex h-auto min-h-11 w-full flex-col items-start justify-center gap-0.5 px-0 py-2 text-start text-sm font-normal whitespace-normal"
          >
            <span
              className="min-w-0 break-words font-medium text-foreground"
              lang={one.answer.language}
            >
              {one.answer.question}
            </span>
            <span className="min-w-0 break-words text-muted-foreground">{one.topicName}</span>
          </Button>
        </li>
      ))}
    </ul>
  );
}

export default HelpSearchResults;
