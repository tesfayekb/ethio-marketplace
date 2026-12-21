import { Link } from "@tanstack/react-router";
import { Fragment, useCallback, useRef, useState, type ReactNode } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { goneReading } from "@/components/shell/failure-reason";
import { LoadingState } from "@/components/ui/loading-state";
import { canonicalSegment } from "@/features/ad-page/address";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { refusalCode } from "@/lib/refusal";

import type { MessagesPath } from "./conversation-row";
import { FirstMessageNotice } from "./first-message-notice";
import { MessageBubble } from "./message-bubble";
import { MessageComposer, type ComposerFailure } from "./message-composer";
import { sendRefusal } from "./message-refusals";
import { newClientId, sendMessage, type ConversationRow } from "./messages-service";
import { useConversationPoll } from "./use-conversation-poll";

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/**
 * LX1 part 1 (INC-1689) — ONE CONVERSATION, for both panels: the head (the ad's title as its link
 * and the other person's name, from the inbox's loaded row; the fallback with no link when no row
 * holds it), the note above the first message, the messages oldest first with a day line between
 * days, and the composer. A conversation the caller cannot write in draws no composer: one closed
 * line with the way to the ad, or the blocker's own line. A failed send keeps its words and, when
 * it is sent again unchanged, its client id, so the route stores it once.
 */
export function ConversationView({
  conversation,
  head,
  listPath,
  onChanged,
}: {
  conversation: string;
  /** The inbox's loaded row of this conversation, or null when none holds it. */
  head: ConversationRow | null;
  listPath: MessagesPath;
  /** A message was sent or the conversation was marked seen: the inbox reads again. */
  onChanged: () => void;
}) {
  const { t, language } = useI18n();
  const phone = useIsMobile();
  const poll = useConversationPoll(conversation, onChanged);
  const refresh = poll.refresh;
  const attempt = useRef<{ clientId: string; words: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);

  const send = useCallback(
    async (words: string): Promise<boolean> => {
      // The same words sent again are the same message: its client id is kept.
      const kept =
        attempt.current !== null && attempt.current.words === words
          ? attempt.current
          : { clientId: newClientId(), words };
      attempt.current = kept;
      setSending(true);
      setFailure(undefined);
      try {
        await sendMessage(conversation, kept.clientId, words);
      } catch (error) {
        setFailure(error);
        setSending(false);
        return false;
      }
      attempt.current = null;
      setSending(false);
      await refresh();
      onChanged();
      return true;
    },
    [conversation, onChanged, refresh],
  );

  const adLink = (testid: string, label: ReactNode, className: string) =>
    head === null ? null : (
      <Link
        to="/l/$slug"
        params={{ slug: canonicalSegment(head.title, head.listing) }}
        data-testid={testid}
        className={className}
      >
        {label}
      </Link>
    );
  const allMessages = (
    <Link to={listPath} data-testid="message-step-all" className={STEP_LINK}>
      {t("messages.back")}
    </Link>
  );

  const composerFailure = ((): ComposerFailure | null => {
    if (failure === undefined) return null;
    const refusal = sendRefusal(failure);
    const step =
      refusal.step === "notifications" ? (
        <Link to="/account/notifications" data-testid="message-step-notices" className={STEP_LINK}>
          {t("nav.notifications")}
        </Link>
      ) : refusal.step === "setName" ? (
        <Link to="/settings" data-testid="message-step-name" className={STEP_LINK}>
          {t("messages.refused.setName")}
        </Link>
      ) : refusal.step === "allMessages" ? (
        allMessages
      ) : refusal.step === "viewAd" ? (
        adLink("message-step-ad", t("messages.head.viewAd"), STEP_LINK)
      ) : null;
    return { words: refusal.words(t, language), retry: refusal.step === "retry", step };
  })();

  // The door answers a conversation that is not there (or not the caller's) as a bad id (400):
  // on this screen that is a conversation gone, with the way back to the list (INC-1339).
  const failed =
    refusalCode(poll.error) === "conversationNotFound"
      ? { reading: goneReading() }
      : { error: poll.error };
  const exit = { label: "messages.back", to: listPath } as const;

  let day = "";
  return (
    <div data-testid="conversation" className="flex min-w-0 flex-col gap-3">
      <header data-testid="conversation-head" className="min-w-0 border-b border-border pb-3">
        {head === null ? (
          <h2 className="truncate text-base font-semibold text-foreground">
            {t("messages.head.fallback")}
          </h2>
        ) : (
          <>
            <h2 className="min-w-0 text-base font-semibold text-foreground">
              {adLink(
                "conversation-head-ad",
                <span className="truncate">
                  {head.title === "" ? t("messages.head.fallback") : head.title}
                </span>,
                "inline-flex min-h-11 max-w-full items-center underline-offset-4 hover:underline",
              )}
            </h2>
            {head.otherName === null ? null : (
              <p
                data-testid="conversation-head-name"
                className="truncate text-sm text-muted-foreground"
              >
                {head.otherName}
              </p>
            )}
          </>
        )}
      </header>
      {poll.status === "loading" ? (
        <LoadingState label={t("common.loading")} shape="rows" testid="conversation-loading" />
      ) : poll.status === "failed" ? (
        <FailureNotice {...failed} onRetry={poll.retry} exit={exit} testid="conversation-failed" />
      ) : (
        <>
          <FirstMessageNotice />
          {poll.messages.length === 0 ? (
            <p data-testid="conversation-none" className="text-sm text-muted-foreground">
              {t("messages.none")}
            </p>
          ) : (
            <ol data-testid="conversation-messages" className="flex min-w-0 flex-col gap-2">
              {poll.messages.map((message) => {
                const own = message.at === null ? day : formatDate("day", message.at, language);
                const line = own !== day;
                day = own;
                return (
                  <Fragment key={message.seq}>
                    {line ? (
                      <li
                        data-testid="conversation-day"
                        className="py-1 text-center text-xs text-muted-foreground"
                      >
                        {own}
                      </li>
                    ) : null}
                    <MessageBubble message={message} seenSeq={poll.seenSeq} />
                  </Fragment>
                );
              })}
            </ol>
          )}
          {poll.error === undefined ? null : (
            <FailureNotice
              {...failed}
              onRetry={poll.retry}
              exit={exit}
              size="line"
              testid="conversation-poll-failed"
            />
          )}
          {poll.blockedByMe ? (
            <p data-testid="conversation-blocked" className="text-sm text-muted-foreground">
              {t("messages.blockedByMe")}
            </p>
          ) : !poll.open ? (
            <p
              data-testid="conversation-closed"
              className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground"
            >
              <span>{t("messages.closed")}</span>
              {adLink("conversation-closed-ad", t("messages.head.viewAd"), STEP_LINK)}
            </p>
          ) : (
            <MessageComposer
              sending={sending}
              enterSends={!phone}
              failure={composerFailure}
              onSend={send}
            />
          )}
        </>
      )}
    </div>
  );
}

export default ConversationView;
