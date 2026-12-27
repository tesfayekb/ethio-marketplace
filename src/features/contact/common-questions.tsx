import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { helpStep, type HelpStep } from "@/lib/help-step";

import type { HelpAnswer } from "./contact-service";

/**
 * lovable-lx2 part 2b; lovable-lx6 (item 1) — A TOPIC'S ANSWERS, in the reader's language (one
 * with no words in it comes in the site's base language and says which it is in, by its `lang`).
 * Each opens in place, and the page is told which was opened last. A question and an answer are
 * drawn as plain text. An answer with a step has its one button: a page of our own site is a
 * link, and a step to the form opens the form in place (help-step.ts).
 */
export function CommonQuestions({
  answers,
  open,
  onOpened,
  onForm,
}: {
  answers: readonly HelpAnswer[];
  /** The answer a search result opened, or null. */
  open: string | null;
  onOpened: (answer: string) => void;
  onForm: (step: Extract<HelpStep, { kind: "form" }>) => void;
}) {
  return (
    <ul className="divide-y divide-border">
      {answers.map((row) => {
        const step = row.button === null ? null : helpStep(row.step);
        return (
          <li key={row.key} data-testid="contact-question">
            <details
              className="group"
              open={row.key === open ? true : undefined}
              onToggle={(event) => {
                if (event.currentTarget.open) onOpened(row.key);
              }}
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="min-w-0 break-words" lang={row.language}>
                  {row.question}
                </span>
                <ChevronDown
                  className="ms-auto h-4 w-4 shrink-0 text-muted-foreground group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="space-y-3 pb-3">
                <p
                  data-testid="contact-answer"
                  lang={row.language}
                  className="text-sm break-words whitespace-pre-wrap text-foreground"
                >
                  {row.answer}
                </p>
                {step === null ? null : step.kind === "link" ? (
                  <Button asChild size="touch" variant="outline">
                    <a href={step.href} data-testid="contact-answer-step" lang={row.language}>
                      {row.button}
                    </a>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="touch"
                    variant="outline"
                    data-testid="contact-answer-step"
                    lang={row.language}
                    onClick={() => {
                      onOpened(row.key);
                      onForm(step);
                    }}
                  >
                    {row.button}
                  </Button>
                )}
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}

export default CommonQuestions;
