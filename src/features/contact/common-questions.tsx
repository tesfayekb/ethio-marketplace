import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { helpStep } from "@/lib/help-step";

import { AnswerText } from "./answer-text";
import { contactAddress } from "./contact-address";
import { ContactAsk } from "./contact-ask";
import type { HelpAnswer } from "./contact-service";

/**
 * lovable-lx2 part 2b; lovable-lx6 (item 1) — A TOPIC'S ANSWERS, in the reader's language (one
 * with no words in it comes in the site's base language and says which it is in, by its `lang`).
 * Each opens in place, and the page is told which was opened last. A question and an answer are
 * drawn as plain text. An answer with a step has its one button: a page of our own site is a
 * link, and a step to the form is a link to "Contact us" (help-step.ts).
 *
 * lovable-lx8 (DEC-747); lovable-lx9 — ON HELP (`from`) every opened answer ends with "Ask
 * about this", told the topic and this answer. INSIDE THE FORM ("These may answer it",
 * no `from`) an answer leads to no form: the person is writing in it.
 */
const MARKED = "rounded-md border border-primary bg-accent px-3";

/** A row a link or a search result led to is brought into view as it is drawn. */
function intoView(row: HTMLLIElement | null): void {
  row?.scrollIntoView?.({ block: "center" });
}

export function CommonQuestions({
  answers,
  open,
  onOpened,
  from,
  marked = false,
  testid = "contact-question",
}: {
  answers: readonly HelpAnswer[];
  /** The answer a search result opened, or null. */
  open: string | null;
  onOpened?: (answer: string) => void;
  /** Help's open topic and its search box's words; none inside the form. */
  from?: Readonly<{ topic: string | null; words: string }>;
  /** The open answer is marked and brought into view: a link or a search result led to it. */
  marked?: boolean;
  testid?: string;
}) {
  return (
    <ul className="divide-y divide-border">
      {answers.map((row) => {
        const step = row.button === null ? null : helpStep(row.step);
        return (
          <li
            key={row.key}
            ref={marked && row.key === open ? intoView : undefined}
            data-testid={testid}
            data-marked={marked && row.key === open ? "true" : undefined}
            className={marked && row.key === open ? MARKED : undefined}
          >
            <details
              className="group"
              open={row.key === open ? true : undefined}
              onToggle={(event) => {
                if (event.currentTarget.open) onOpened?.(row.key);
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
                  <AnswerText text={row.answer} />
                </p>
                {step === null ? null : step.kind === "link" ? (
                  <Button asChild size="touch" variant="outline">
                    <a href={step.href} data-testid="contact-answer-step" lang={row.language}>
                      {row.button}
                    </a>
                  </Button>
                ) : from === undefined ? null : (
                  <Button asChild size="touch" variant="outline">
                    <Link
                      to="/help/contact"
                      search={contactAddress({
                        about: step.about,
                        topic: step.topic ?? from.topic,
                        question: row.key,
                      })}
                      data-testid="contact-answer-step"
                      lang={row.language}
                    >
                      {row.button}
                    </Link>
                  </Button>
                )}
                {from === undefined ? null : (
                  <ContactAsk
                    from={{ topic: from.topic, question: row.key, words: from.words }}
                    testid="contact-answer-ask"
                    about={true}
                  />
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
