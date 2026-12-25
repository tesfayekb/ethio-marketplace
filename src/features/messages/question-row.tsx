import { Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { canonicalSegment } from "@/features/ad-page/address";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/i18n";
import { refusalCode } from "@/lib/refusal";
import { relativeTime } from "@/lib/relative-time";

import { AudienceChoice, type AudienceOption } from "./audience-choice";
import { MessageComposer, type ComposerFailure } from "./message-composer";
import { answerQuestion, type QuestionRow as Question } from "./messages-service";
import { answerRefusal } from "./question-refusals";

/** Who sees the seller's answer: everyone under the ad, or the buyer alone as a message. */
type AnswerChoice = "public" | "private";

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/**
 * lovable-lx2 part 1 (DEC-672) — ONE QUESTION TO ANSWER: the ad's title as the link to the ad, the
 * asker's public name, the question as text and how long ago. "Answer" opens the one composer box
 * with one choice under it, Public (chosen at first) or Private, and "Send answer". A refused
 * answer keeps its words with its sentence and one next step; a question already answered and an
 * ad no longer the person's are the list's to say (`onGone`), since the row leaves it.
 */
export function QuestionRow({
  row,
  onAnswered,
  onGone,
}: {
  row: Question;
  /** The answer went: in private it names the conversation it went to, in public none. */
  onAnswered: (question: string, conversation: string | null) => void;
  onGone: (question: string, failure: unknown) => void;
}) {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const phone = useIsMobile();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<AnswerChoice>("public");
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const busy = useRef(false);
  const ad = { slug: canonicalSegment(row.title, row.listing) };

  const send = async (words: string): Promise<boolean> => {
    // A double tap sends once: the second finds the first still on its way.
    if (busy.current) return false;
    busy.current = true;
    setSending(true);
    setFailure(undefined);
    try {
      const done = await answerQuestion(row.question, words, choice === "public");
      onAnswered(row.question, done.conversation);
      return true;
    } catch (error) {
      // An owed acceptance is mended on its own screen, which brings the person back here.
      if (certifyRefusal(refusalCode(error) ?? "", navigate)) return false;
      if (answerRefusal(error).step === "reload") onGone(row.question, error);
      else setFailure(error);
      return false;
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const composerFailure = ((): ComposerFailure | null => {
    if (failure === undefined) return null;
    const refusal = answerRefusal(failure);
    const step: ReactNode =
      refusal.step === "notifications" ? (
        <Link to="/account/notifications" data-testid="question-step-notices" className={STEP_LINK}>
          {t("nav.notifications")}
        </Link>
      ) : refusal.step === "setName" ? (
        <Link to="/settings" data-testid="question-step-name" className={STEP_LINK}>
          {t("messages.refused.setName")}
        </Link>
      ) : refusal.step === "allMessages" ? (
        <Link to="/my-listings/messages" data-testid="question-step-all" className={STEP_LINK}>
          {t("messages.back")}
        </Link>
      ) : refusal.step === "viewAd" ? (
        <Link to="/l/$slug" params={ad} data-testid="question-step-ad" className={STEP_LINK}>
          {t("messages.head.viewAd")}
        </Link>
      ) : refusal.step === "leave" ? (
        // Nothing here can work any more: the one step is to close the box.
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid="question-step-close"
          onClick={() => {
            setFailure(undefined);
            setOpen(false);
          }}
        >
          {t("common.close")}
        </Button>
      ) : null;
    return { words: refusal.words(t, language), retry: refusal.step === "retry", step };
  })();

  const audience: readonly AudienceOption<AnswerChoice>[] = [
    { value: "public", label: t("questions.public"), help: t("questions.publicHelp") },
    { value: "private", label: t("questions.private"), help: t("questions.privateHelp") },
  ];

  return (
    <li data-testid="question-row" className="min-w-0 space-y-2 py-3">
      <div className="min-w-0 text-sm">
        <Link
          to="/l/$slug"
          params={ad}
          data-testid="question-row-ad"
          className="inline-flex min-h-11 max-w-full items-center font-medium break-words text-primary underline underline-offset-4"
        >
          {row.title === "" ? t("messages.head.viewAd") : row.title}
        </Link>
        <p className="flex min-w-0 flex-wrap gap-x-2 text-xs text-muted-foreground">
          {row.askerName === null ? null : (
            <span data-testid="question-row-name" className="min-w-0 break-words">
              {row.askerName}
            </span>
          )}
          <time dateTime={row.askedAt} data-testid="question-row-when">
            {relativeTime(row.askedAt, language)}
          </time>
        </p>
        <p
          data-testid="question-row-text"
          className="mt-1 break-words whitespace-pre-wrap text-foreground"
        >
          {row.text}
        </p>
      </div>
      {open ? (
        <MessageComposer
          sending={sending}
          enterSends={!phone}
          failure={composerFailure}
          onSend={send}
          label={t("questions.label")}
          sendLabel={t("questions.send")}
          under={
            <AudienceChoice
              legend={t("questions.who")}
              options={audience}
              value={choice}
              disabled={sending}
              onChange={setChoice}
              testid="question-answer-choice"
            />
          }
        />
      ) : (
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid="question-row-answer"
          onClick={() => setOpen(true)}
        >
          {t("questions.answer")}
        </Button>
      )}
    </li>
  );
}

export default QuestionRow;
