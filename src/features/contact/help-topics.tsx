import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { useI18n } from "@/i18n";

import type { HelpTopic } from "./contact-service";

/**
 * lovable-lx6 (item 1) — HELP'S TOPICS: one row for each, its name and how many answers it holds,
 * a link to the same page with the topic in its address (`?topic=`), so Back returns here. A topic
 * with no answer is still a row: a person can write from it.
 */
export function HelpTopics({ topics }: { topics: readonly HelpTopic[] }) {
  const { tv } = useI18n();
  return (
    <ul data-testid="help-topics" className="divide-y divide-border">
      {topics.map((topic) => (
        <li key={topic.key}>
          <Link
            to="/help"
            search={{ topic: topic.key }}
            data-testid={`help-topic-${topic.key}`}
            className="flex min-h-11 items-center gap-3 rounded py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="min-w-0 break-words font-medium">{topic.name}</span>
            <span className="ms-auto shrink-0 text-muted-foreground">
              {tv("help.answerCount", { count: topic.answers.length })}
            </span>
            <ChevronRight
              className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180"
              aria-hidden="true"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default HelpTopics;
