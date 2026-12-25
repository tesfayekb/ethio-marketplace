import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useCallback, useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { QUESTIONS_KEY } from "./message-keys";
import { readMyQuestions } from "./messages-service";
import { answerRefusal } from "./question-refusals";
import { QuestionRow } from "./question-row";

/** What the list says above its rows after an answer: sent in public, sent in private, or a question no longer the person's to answer. */
type Said =
  | Readonly<{ kind: "public" }>
  | Readonly<{ kind: "private"; conversation: string }>
  | Readonly<{ kind: "gone"; failure: unknown }>;

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/** The list's reader, stable across renders: Show more depends on it. */
const read = (before: string | null) => readMyQuestions(before);

/**
 * lovable-lx2 part 1 (DEC-672) — "QUESTIONS", THE SELLER'S QUESTIONS TO ANSWER: the public
 * questions asked under the person's ads (or their shop's), 20 at a time, each with its ad, the
 * asker's public name, the words and how long ago, and Answer under it. An answered question
 * leaves the list and the list says what became of the answer: in public it shows under the ad
 * after a short safety check; in private it went to the buyer, with Open conversation. A question
 * someone already answered, or one of an ad the person no longer answers for, leaves too: the
 * list reads itself again and says so.
 */
export function SellerQuestions() {
  const { t, language } = useI18n();
  const list = useNoticePages(QUESTIONS_KEY, read);
  const client = useQueryClient();
  const [said, setSaid] = useState<Said | null>(null);
  /** The questions answered here: gone from the list at once, before it has read itself again. */
  const [left, setLeft] = useState<readonly string[]>([]);
  const leave = useCallback(
    (question: string, next: Said) => {
      setLeft((now) => (now.includes(question) ? now : [...now, question]));
      setSaid(next);
      void refreshAfterWrite(client, { queryKey: QUESTIONS_KEY });
    },
    [client],
  );
  const onAnswered = useCallback(
    (question: string, conversation: string | null) =>
      leave(
        question,
        conversation === null ? { kind: "public" } : { kind: "private", conversation },
      ),
    [leave],
  );
  const onGone = useCallback(
    (question: string, failure: unknown) => leave(question, { kind: "gone", failure }),
    [leave],
  );
  const rows = list.items.filter((row) => !left.includes(row.question));
  return (
    <section
      data-testid="seller-questions"
      aria-label={t("messages.view.questions")}
      className="mt-4 min-w-0"
    >
      {said === null ? null : (
        <div
          role="status"
          data-testid="seller-questions-said"
          data-kind={said.kind}
          className="mb-3 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-foreground"
        >
          <span className="min-w-0">
            {said.kind === "public"
              ? t("questions.sentPublic")
              : said.kind === "private"
                ? t("questions.sentPrivate")
                : answerRefusal(said.failure).words(t, language)}
          </span>
          {said.kind === "private" ? (
            <Link
              to="/my-listings/messages"
              search={{ c: said.conversation }}
              data-testid="seller-questions-open-conversation"
              className={STEP_LINK}
            >
              {t("messages.sheet.open")}
            </Link>
          ) : null}
        </div>
      )}
      {list.error !== undefined ? (
        <FailureNotice error={list.error} onRetry={list.onRetry} testid="seller-questions-failed" />
      ) : list.loading ? (
        <LoadingState label={t("common.loading")} shape="rows" testid="seller-questions-loading" />
      ) : rows.length === 0 ? (
        <div data-testid="seller-questions-empty" className="space-y-1 text-sm">
          <p className="font-medium text-foreground">{t("questions.empty")}</p>
          <p className="text-muted-foreground">{t("questions.emptyHelp")}</p>
        </div>
      ) : (
        <div data-testid="seller-questions-list">
          <ul className="divide-y divide-border">
            {rows.map((row) => (
              <QuestionRow key={row.question} row={row} onAnswered={onAnswered} onGone={onGone} />
            ))}
          </ul>
          {list.moreError === undefined ? null : (
            <FailureNotice
              error={list.moreError}
              onRetry={list.onMore}
              testid="seller-questions-more-failed"
            />
          )}
          {list.next === null ? null : (
            <Button
              variant="outline"
              className="mt-3 min-h-11"
              data-testid="seller-questions-more"
              disabled={list.moreLoading}
              onClick={list.onMore}
            >
              {t("messages.more")}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

export default SellerQuestions;
