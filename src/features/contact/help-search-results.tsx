import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import type { HelpFound } from "@/lib/help-search";

import type { HelpAnswer } from "./contact-service";

/**
 * lovable-lx6 (item 1) — WHAT HELP'S SEARCH FOUND, from the page's own read: each answer's
 * question with its topic's name; pressing one opens that answer in its topic. With nothing found
 * it says so and offers Contact us.
 */
export function HelpSearchResults({
  found,
  onOpen,
  onContact,
}: {
  found: readonly HelpFound<HelpAnswer>[];
  onOpen: (topic: string, answer: string) => void;
  onContact: () => void;
}) {
  const { t } = useI18n();
  if (found.length === 0)
    return (
      <div data-testid="help-search-none" role="status" className="space-y-3">
        <p className="text-sm text-muted-foreground">{t("help.search.none")}</p>
        <Button type="button" size="touch" data-testid="help-search-contact" onClick={onContact}>
          {t("contact.write.title")}
        </Button>
      </div>
    );
  return (
    <ul data-testid="help-search-results" className="divide-y divide-border">
      {found.map((one) => (
        <li key={one.answer.key}>
          <button
            type="button"
            data-testid={`help-found-${one.answer.key}`}
            onClick={() => onOpen(one.topic, one.answer.key)}
            className="flex min-h-11 w-full flex-col items-start justify-center gap-0.5 rounded py-2 text-start text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className="min-w-0 break-words font-medium text-foreground"
              lang={one.answer.language}
            >
              {one.answer.question}
            </span>
            <span className="min-w-0 break-words text-muted-foreground">{one.topicName}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default HelpSearchResults;
