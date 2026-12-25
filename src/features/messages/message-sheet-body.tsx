import { Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { ContactChannel, ContactState } from "@/features/ad-page/contact";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { policyName } from "@/features/screening/seller-words";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { refusalCode } from "@/lib/refusal";

import { AskPreview } from "./ask-preview";
import { AudienceChoice, type AudienceOption } from "./audience-choice";
import { FirstMessageNotice } from "./first-message-notice";
import { MessageComposer, type ComposerDraft, type ComposerFailure } from "./message-composer";
import { sendRefusal } from "./message-refusals";
import {
  askQuestion,
  newClientId,
  sendFirstMessage,
  STARTERS,
  type MessageState,
  type SentMessage,
} from "./messages-service";
import { askRefusal } from "./question-refusals";
import { SheetOtherWays } from "./sheet-other-ways";
import { STARTER_WORDS, starterOf } from "./starters";

/** DEC-672 — who sees what the box holds: the seller alone, or everyone under the ad. */
export type AskChoice = "private" | "public";

/** What became of the message this sheet sent, kept by the sheet until the page is left. */
export type SheetSent = Pick<SentMessage, "conversation" | "state" | "code">;

const SENT_WORDS: Readonly<Record<MessageState, MessageKey>> = {
  delivered: "messages.sent.delivered",
  pending: "messages.sent.pending",
  hidden: "messages.sent.hidden",
};

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

export type MessageSheetBodyProps = {
  /** The ad's public id. */
  listing: string;
  /** The caller's conversation about this ad, when one exists already. */
  conversation: string | null;
  /** The words in the box, held by the sheet. */
  draft: ComposerDraft;
  sent: SheetSent | null;
  onSent: (sent: SheetSent) => void;
  onClose: () => void;
  /** The sheet's own reveal of the seller's contacts: its state and its tap. */
  contact: ContactState;
  onReveal: () => void;
  /** DEC-721 — whether the seller shows any channel; with none there is nothing to reveal. */
  offered: boolean;
  whatsappText: string;
  /** Enter sends on a computer, never on a phone. */
  enterSends: boolean;
  /** INC-1715 — the end of the seller's away time, said above the box; null while not away. */
  awayUntil?: string | null;
  /** DEC-722 — the channel the seller put first: listed first with the mark; null for Messages. */
  preferred?: ContactChannel | null;
  /** DEC-672 — a private message or a public question, held by the sheet. */
  choice: AskChoice;
  onChoice: (choice: AskChoice) => void;
  /** A public question was sent from this sheet. */
  asked: boolean;
  onAsked: () => void;
  /** The person's own public name for the question's card; null while it is not known. */
  publicName: string | null;
};

/**
 * LX1 part 2 (DEC-658, DEC-680) — THE MESSAGE SHEET'S BODY, inside the member layer's gate. With
 * no conversation yet: the first-message note, three starters (a tap fills the box and sends
 * nothing; the send carries `starter` only while the box holds that sentence unchanged), the
 * composer and its refusals, each with one next step and the words kept. After a send: what
 * became of the message, with "Open conversation". With a conversation already: its line and the
 * same link, no box. Under a rule, always: "Other ways to reach the seller", whose one button
 * reveals the contacts through the door the contact block calls and lists them by the same list.
 *
 * lovable-lx2 part 1 (DEC-672) — under the box, one choice: Private message (chosen at first) or
 * Public question. In public the starters only fill the box (no `starter` goes and the
 * instant-answer line is not drawn), a card shows how the question will look, and the button asks
 * through `listing_question_ask`; a refused question keeps its words with its sentence and one
 * step, as a refused message does. With a conversation already there, its line keeps its link and
 * "Public question" opens the public form alone.
 */
export function MessageSheetBody({
  listing,
  conversation,
  draft,
  sent,
  onSent,
  onClose,
  contact,
  onReveal,
  offered,
  whatsappText,
  enterSends,
  awayUntil = null,
  preferred = null,
  choice,
  onChoice,
  asked,
  onAsked,
  publicName,
}: MessageSheetBodyProps) {
  const { t, tv, language } = useI18n();
  const navigate = useNavigate();
  const attempt = useRef<{ clientId: string; words: string } | null>(null);
  const busy = useRef(false);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  /** The refused call was a question: its sentence is read by the questions' own family. */
  const [failedAsk, setFailedAsk] = useState(false);
  const inPublic = choice === "public";
  const choose = (next: AskChoice) => {
    // A refusal belongs to the way it was sent: the other way starts with none.
    setFailure(undefined);
    onChoice(next);
  };

  const ask = async (words: string): Promise<boolean> => {
    // A double tap asks once: the second finds the first still on its way.
    if (busy.current) return false;
    busy.current = true;
    setSending(true);
    setFailure(undefined);
    try {
      await askQuestion(listing, words);
      onAsked();
      return true;
    } catch (error) {
      if (!certifyRefusal(refusalCode(error) ?? "", navigate)) {
        setFailedAsk(true);
        setFailure(error);
      }
      return false;
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const send = async (words: string): Promise<boolean> => {
    // A double tap sends once: the second finds the first still on its way.
    if (busy.current) return false;
    busy.current = true;
    // The same words sent again are the same message: its client id is kept.
    const kept =
      attempt.current !== null && attempt.current.words === words
        ? attempt.current
        : { clientId: newClientId(), words };
    attempt.current = kept;
    setSending(true);
    setFailure(undefined);
    try {
      const answer = await sendFirstMessage(listing, kept.clientId, words, starterOf(words, t));
      attempt.current = null;
      onSent({
        conversation: answer.conversation,
        state: answer.state,
        ...(answer.code === undefined ? {} : { code: answer.code }),
      });
      return true;
    } catch (error) {
      // An owed acceptance is mended on its own screen, which brings the person back to the ad.
      if (!certifyRefusal(refusalCode(error) ?? "", navigate)) {
        setFailedAsk(false);
        setFailure(error);
      }
      return false;
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  const close = (
    <Button
      type="button"
      variant="outline"
      size="touch"
      data-testid="message-sheet-close"
      onClick={onClose}
    >
      {t("common.close")}
    </Button>
  );
  const composerFailure = ((): ComposerFailure | null => {
    if (failure === undefined) return null;
    const refusal = failedAsk ? askRefusal(failure) : sendRefusal(failure);
    const step: ReactNode =
      refusal.step === "notifications" ? (
        <Link to="/account/notifications" data-testid="message-step-notices" className={STEP_LINK}>
          {t("nav.notifications")}
        </Link>
      ) : refusal.step === "setName" ? (
        <Link to="/settings" data-testid="message-step-name" className={STEP_LINK}>
          {t("messages.refused.setName")}
        </Link>
      ) : refusal.step === "allMessages" ? (
        <Link to="/account/messages" data-testid="message-step-all" className={STEP_LINK}>
          {t("messages.back")}
        </Link>
      ) : refusal.step === "leave" || refusal.step === "viewAd" ? (
        // The person is on the ad already: nothing here can work, so the one step is to close.
        close
      ) : null;
    return { words: refusal.words(t, language), retry: refusal.step === "retry", step };
  })();

  const openConversation = (id: string) => (
    <Link
      to="/account/messages"
      search={{ c: id }}
      data-testid="message-sheet-open-conversation"
      className={STEP_LINK}
      onClick={onClose}
    >
      {t("messages.sheet.open")}
    </Link>
  );

  const audience: readonly AudienceOption<AskChoice>[] = [
    { value: "private", label: t("messages.ask.private"), help: t("messages.ask.privateHelp") },
    { value: "public", label: t("messages.ask.public"), help: t("messages.ask.publicHelp") },
  ];
  return (
    <div data-testid="message-sheet-body" className="flex min-w-0 flex-col gap-4">
      {asked ? (
        <div role="status" data-testid="message-sheet-asked" className="space-y-2 text-sm">
          <p className="font-medium text-foreground">{t("messages.ask.sent")}</p>
          {close}
        </div>
      ) : sent !== null && !inPublic ? (
        <div
          role="status"
          data-testid="message-sheet-sent"
          data-state={sent.state}
          className="space-y-1 text-sm"
        >
          <p className="font-medium text-foreground">{t(SENT_WORDS[sent.state])}</p>
          {sent.state === "hidden" ? (
            <p data-testid="message-sheet-sent-reason" className="text-muted-foreground">
              {t(
                (sent.code === undefined ? null : policyName(sent.code)) ??
                  "standing.reason.general",
              )}
            </p>
          ) : null}
          {openConversation(sent.conversation)}
        </div>
      ) : conversation !== null && !inPublic ? (
        <div data-testid="message-sheet-already" className="space-y-1 text-sm">
          <p className="text-foreground">{t("messages.sheet.already")}</p>
          {openConversation(conversation)}
          <div>
            <Button
              type="button"
              variant="outline"
              size="touch"
              data-testid="message-sheet-ask-public"
              onClick={() => choose("public")}
            >
              {t("messages.ask.public")}
            </Button>
          </div>
        </div>
      ) : (
        <>
          <FirstMessageNotice />
          <div className="space-y-2">
            <div data-testid="message-starters" className="flex min-w-0 flex-wrap gap-2">
              {STARTERS.map((starter) => (
                <Button
                  key={starter}
                  type="button"
                  variant="outline"
                  size="touch"
                  className="h-auto min-h-11 max-w-full whitespace-normal text-start"
                  data-testid={`message-starter-${starter}`}
                  disabled={sending}
                  onClick={() => draft.onWords(t(STARTER_WORDS[starter]))}
                >
                  {t(STARTER_WORDS[starter])}
                </Button>
              ))}
            </div>
            {inPublic ? null : (
              <p data-testid="message-starter-hint" className="text-xs text-muted-foreground">
                {t("messages.starter.hint")}
              </p>
            )}
          </div>
          {awayUntil === null ? null : (
            <p role="status" data-testid="message-sheet-away" className="text-sm text-foreground">
              {tv("messages.sheet.away", { date: formatDate("day", awayUntil, language) })}
            </p>
          )}
          <MessageComposer
            sending={sending}
            enterSends={enterSends}
            failure={composerFailure}
            onSend={inPublic ? ask : send}
            draft={draft}
            {...(inPublic
              ? { label: t("messages.ask.label"), sendLabel: t("messages.ask.send") }
              : {})}
            under={
              <div className="space-y-3">
                {conversation !== null || sent !== null ? null : (
                  <AudienceChoice
                    legend={t("messages.ask.who")}
                    options={audience}
                    value={choice}
                    disabled={sending}
                    onChange={choose}
                    testid="message-ask-choice"
                  />
                )}
                {inPublic ? (
                  <>
                    <AskPreview name={publicName} words={draft.words} />
                    <p data-testid="message-ask-no-contacts" className="text-sm text-foreground">
                      {t("messages.ask.noContacts")}
                    </p>
                  </>
                ) : null}
              </div>
            }
          />
        </>
      )}
      <SheetOtherWays
        contact={contact}
        onReveal={onReveal}
        offered={offered}
        whatsappText={whatsappText}
        preferred={preferred}
      />
    </div>
  );
}

export default MessageSheetBody;
