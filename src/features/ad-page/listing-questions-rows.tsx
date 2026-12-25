import { useEffect, useRef, useState } from "react";

import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";

import {
  readPublicQuestions,
  type PublicQuestion,
  type PublicQuestionPage,
} from "./public-questions";

/** What the section's place says of its read. */
export type QuestionsState = "waiting" | "empty" | "shown" | "failed";

/**
 * What became of the tap on Ask seller, held by the page (it asks `listing_messaging` as Show
 * contact does): nothing yet, the ask on its way, a seller who takes no message now, the caller's
 * own ad, or a failed ask.
 */
export type AskSellerState = "idle" | "loading" | "closed" | "own" | "failed";
export type AskSeller = Readonly<{ state: AskSellerState; onAsk: () => void }>;

export type ListingQuestionsRowsProps = {
  /** The ad's public id. */
  listing: string;
  /** Ask seller, for a signed-in person who is not the owner where messages are not off; else null. */
  ask: AskSeller | null;
  onState: (state: QuestionsState) => void;
};

const ASK_LINE: Readonly<Partial<Record<AskSellerState, MessageKey>>> = {
  closed: "adPage.contact.sellerClosed",
  own: "messages.refused.ownListing",
  failed: "adPage.contact.failed",
};

/**
 * lovable-lx2 part 1 (DEC-672) — THE PAIRS UNDER AN AD: each question, under it "Seller's answer"
 * with the answer, and its day; five at a time, newest first, "Show more questions" while the
 * door says there is more. A question and an answer are plain text, drawn as text. The asker's
 * public name stands before the question when the row carries it (INC-1740). No pair, or an ad
 * that is not live: nothing at all. A failed read draws the failure notice's line with Retry.
 * At the section's end, Ask seller: a seller who takes no message and a failed ask are said
 * beside the button, the caller's own ad in its place.
 */
export function ListingQuestionsRows({ listing, ask, onState }: ListingQuestionsRowsProps) {
  const { t, language } = useI18n();
  const [pairs, setPairs] = useState<readonly PublicQuestion[] | null>(null);
  const [next, setNext] = useState<PublicQuestionPage["next"]>(null);
  const [failure, setFailure] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const [moreBusy, setMoreBusy] = useState(false);
  const [moreFailure, setMoreFailure] = useState<unknown>(null);
  const reading = useRef(false);
  useEffect(() => {
    let active = true;
    setFailure(null);
    void readPublicQuestions(listing).then(
      (page) => {
        if (!active) return;
        setPairs(page?.items ?? []);
        setNext(page?.next ?? null);
      },
      (error: unknown) => {
        if (active) setFailure(error);
      },
    );
    return () => {
      active = false;
    };
  }, [listing, attempt]);
  const state: QuestionsState =
    failure !== null
      ? "failed"
      : pairs === null
        ? "waiting"
        : pairs.length === 0
          ? "empty"
          : "shown";
  useEffect(() => onState(state), [onState, state]);
  const more = () => {
    if (next === null || reading.current) return;
    reading.current = true;
    setMoreBusy(true);
    setMoreFailure(null);
    void readPublicQuestions(listing, next)
      .then(
        (page) => {
          setPairs((now) => [...(now ?? []), ...(page?.items ?? [])]);
          setNext(page?.next ?? null);
        },
        (error: unknown) => setMoreFailure(error),
      )
      .finally(() => {
        reading.current = false;
        setMoreBusy(false);
      });
  };
  if (failure !== null)
    return (
      <FailureNotice
        error={failure}
        testid="listing-questions-failed"
        size="line"
        subject={t("adPage.questions.title")}
        onRetry={() => setAttempt((n) => n + 1)}
        className="mt-6"
      />
    );
  if (pairs === null || pairs.length === 0) return null;
  const askLine = ask === null ? undefined : ASK_LINE[ask.state];
  return (
    <Section title={t("adPage.questions.title")} testid="listing-questions" className="mt-6">
      <ul className="mt-3 divide-y divide-border">
        {pairs.map((pair) => (
          <li key={pair.question} data-testid="listing-question" className="min-w-0 space-y-2 py-3">
            <div className="min-w-0 text-sm">
              {pair.askerName === null ? null : (
                <p
                  data-testid="listing-question-asker"
                  className="font-medium break-words text-foreground"
                >
                  {pair.askerName}
                </p>
              )}
              <p
                data-testid="listing-question-text"
                className="break-words whitespace-pre-wrap text-foreground"
              >
                {pair.text}
              </p>
            </div>
            <div className="min-w-0 border-s-2 border-s-border ps-3 text-sm">
              <p className="text-xs font-semibold text-muted-foreground">
                {t("adPage.questions.answer")}
              </p>
              <p
                data-testid="listing-question-answer"
                className="break-words whitespace-pre-wrap text-foreground"
              >
                {pair.answer}
              </p>
            </div>
            <p data-testid="listing-question-day" className="text-xs text-muted-foreground">
              <time dateTime={pair.publishedAt}>
                {formatDate("day", pair.publishedAt, language)}
              </time>
            </p>
          </li>
        ))}
      </ul>
      {moreFailure === null ? null : (
        <FailureNotice
          error={moreFailure}
          testid="listing-questions-more-failed"
          size="line"
          subject={t("adPage.questions.title")}
          onRetry={more}
        />
      )}
      {next === null || moreFailure !== null ? null : (
        <Button
          type="button"
          variant="outline"
          size="touch"
          className="mt-3"
          data-testid="listing-questions-more"
          disabled={moreBusy}
          onClick={more}
        >
          {t("adPage.questions.more")}
        </Button>
      )}
      {ask === null ? null : (
        <div className="mt-4 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-4">
          {ask.state === "own" ? null : (
            <Button
              type="button"
              size="touch"
              data-testid="listing-questions-ask"
              disabled={ask.state === "loading"}
              onClick={ask.onAsk}
            >
              {t("adPage.questions.ask")}
            </Button>
          )}
          {askLine === undefined ? null : (
            <p
              role="status"
              data-testid="listing-questions-ask-line"
              data-state={ask.state}
              className="min-w-0 text-sm text-muted-foreground"
            >
              {t(askLine)}
            </p>
          )}
        </div>
      )}
    </Section>
  );
}

export default ListingQuestionsRows;
