import { useId, useState } from "react";

import { useI18n } from "@/i18n";
import { suggestHelp } from "@/lib/help-search";

import { CommonQuestions } from "./common-questions";
import type { HelpTopic } from "./contact-service";

/**
 * lovable-lx8 (DEC-747) — "THESE MAY ANSWER IT", under the subject box of Contact us: at most
 * three questions of Help's one read that fit the subject's and the message's words together, the
 * best first (`suggestHelp`, in the browser: no call for a key press, no AI). Pressing one opens
 * its answer in place, inside the box, with its own button, and the page is told which was opened;
 * the typed words stay. An answer the person opened stays in the box while they go on writing.
 * The answer the request is about (`except`) is not named again (lovable-lx9). Nothing fits, or there is nothing to read: no box.
 */
export function ContactSuggestions({
  topics,
  typed,
  except = null,
  onOpened,
}: {
  topics: readonly HelpTopic[];
  typed: string;
  /** The answer the form already names: the person has read it. */
  except?: string | null;
  onOpened: (answer: string) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  /** The answers the person opened here, oldest first. */
  const [kept, setKept] = useState<readonly string[]>([]);
  const others = topics.map((topic) => ({
    ...topic,
    answers: topic.answers.filter((answer) => answer.key !== except),
  }));
  const found = suggestHelp(others, typed).map((one) => one.answer);
  const all = others.flatMap((topic) => topic.answers);
  const opened = kept.flatMap((key) => {
    if (found.some((one) => one.key === key)) return [];
    const answer = all.find((one) => one.key === key);
    return answer === undefined ? [] : [answer];
  });
  const shown = [...found, ...opened];
  if (shown.length === 0) return null;
  return (
    <section
      data-testid="contact-suggestions"
      aria-labelledby={id}
      className="min-w-0 rounded-md bg-muted px-3 py-2"
    >
      <h3 id={id} className="text-sm font-semibold text-foreground">
        {t("contact.suggest.title")}
      </h3>
      <CommonQuestions
        answers={shown}
        open={null}
        testid="contact-suggestion"
        onOpened={(key) => {
          setKept((before) => (before.includes(key) ? before : [...before, key]));
          onOpened(key);
        }}
      />
    </section>
  );
}

export default ContactSuggestions;
