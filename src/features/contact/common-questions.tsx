import { useQuery } from "@tanstack/react-query";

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
    <section data-testid="contact-questions" aria-labelledby="contact-questions-title">
      <h2 id="contact-questions-title" className="text-lg font-semibold text-foreground">
        {t("contact.questions.title")}
      </h2>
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
                  <summary className="flex min-h-11 cursor-pointer items-center py-2 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="min-w-0 break-words" lang={row.language}>
                      {row.question}
                    </span>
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
    </section>
  );
}

export default CommonQuestions;
