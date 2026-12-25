import { useI18n, type MessageKey } from "@/i18n";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { ConversationMessage } from "./messages-service";

/** My message's state line: waiting for its check, removed, seen by the other person, or sent. */
function stateKey(sent: ConversationMessage, seenSeq: number | null): MessageKey {
  if (sent.state === "pending") return "messages.state.pending";
  if (sent.state === "hidden") return "messages.state.hidden";
  return seenSeq !== null && sent.seq <= seenSeq ? "messages.state.seen" : "messages.state.sent";
}

/**
 * LX1 part 1 — one message: mine on the end side with its state, the other person's on the start
 * side; the other person's hidden message is a stub that says it was removed. The words are drawn
 * as text, never as markup and never as a link the page builds. LX1 part 3: a message of the other
 * person the door marks `warn` carries the safety warning under it.
 */
export function MessageBubble({
  message,
  seenSeq,
}: {
  message: ConversationMessage;
  seenSeq: number | null;
}) {
  const { t, language } = useI18n();
  const removed = message.body === null;
  const ourSide = message.mine || message.ours === true;
  return (
    <li
      data-testid="message"
      data-mine={ourSide ? "true" : "false"}
      data-state={message.state}
      className={cn("flex min-w-0 flex-col", ourSide ? "items-end" : "items-start")}
    >
      <div
        className={cn(
          "max-w-[85%] min-w-0 rounded-lg px-3 py-2 text-sm",
          ourSide ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
          (removed || message.state === "hidden") && "opacity-70",
        )}
      >
        {message.ours === true ? (
          <p data-testid="message-member" className="mb-1 font-semibold">
            {message.member ?? t("shop.messages.automatic")}
          </p>
        ) : null}
        {removed ? (
          <p className="italic">{t("messages.state.hidden")}</p>
        ) : (
          <p className="break-words whitespace-pre-wrap">{message.body}</p>
        )}
        {message.at === null && !ourSide ? null : (
          <p className="mt-1 text-xs opacity-80">
            {message.at === null ? null : (
              <time dateTime={message.at}>{formatDate("dayTime", message.at, language)}</time>
            )}
            {ourSide ? (
              <span data-testid="message-state">
                {" · "}
                {t(stateKey(message, seenSeq))}
              </span>
            ) : null}
          </p>
        )}
      </div>
      {message.warn === true && !ourSide ? (
        // REQ-028 — the warning is joined to the risky message; only its receiver is given `warn`.
        <p
          role="note"
          data-testid="message-warning"
          className="mt-1 max-w-[85%] min-w-0 rounded-lg border border-warning-line bg-warning-soft px-3 py-2 text-sm break-words text-warning"
        >
          {t("messages.warn")}
        </p>
      ) : null}
    </li>
  );
}

export default MessageBubble;
