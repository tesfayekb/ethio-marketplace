import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";

import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";

import { HELP_ANSWERS_KEY, readHelpAnswers } from "./contact-service";

/**
 * lovable-lx2 part 2b — THE COMMON QUESTIONS, before the form: the approved answers in the
 * reader's language (`help_answers`; one with no words in it comes in the site's base language and
 * says which it is in, by its `lang`). Each opens in place. With none the block is not drawn; a
 * failed read draws its one line with Retry, and the form under it stays usable. A question and an
 * answer are drawn as plain text.
 */
export function CommonQuestions() {
  const { t, language } = useI18n();
  const query = useQuery({
    queryKey: [...HELP_ANSWERS_KEY, language],
    queryFn: () => readHelpAnswers(language),
    retry: false,
  });
  if (query.isSuccess && query.data.length === 0) return null;
  return (
    <Section testid="contact-questions" title={t("contact.questions.title")}>
      <div className="mt-2">
        {query.isPending ? (
          <LoadingState
            label={t("common.loading")}
            shape="rows"
            rows={3}
            testid="contact-questions-loading"
          />
        ) : query.isError ? (
          <FailureNotice
            error={query.error}
            size="line"
            testid="contact-questions-failed"
            subject={t("contact.questions.failed")}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <ul className="divide-y divide-border">
            {query.data.map((row) => (
              <li key={row.key} data-testid="contact-question">
                <details className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="min-w-0 break-words" lang={row.language}>
                      {row.question}
                    </span>
                    <ChevronDown
                      className="ms-auto h-4 w-4 shrink-0 text-muted-foreground group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p
                    data-testid="contact-answer"
                    lang={row.language}
                    className="pb-3 text-sm break-words whitespace-pre-wrap text-foreground"
                  >
                    {row.answer}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}

export default CommonQuestions;
