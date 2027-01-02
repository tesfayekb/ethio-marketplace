import { Flag } from "lucide-react";
import { Fragment, useEffect, useRef } from "react";

import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

import { CodeWord } from "./inbox-bits";
import type { OpenedMessage, OpenedPage } from "./inbox-service";
import { SIDE_WORDS } from "./inbox-words";
import { ReasonWord } from "./reason-word";

const SELLER = "seller";

/**
 * INC-1823 (the operator, 1 January 2027: "line a conversation with one party on one end, the other
 * in the other") — A CONVERSATION AS STAFF READ IT: the buyer on the start side, the seller on the
 * end side, each side headed by its name, a line where the day changes. Every message still says who
 * wrote it, so no reading hangs on a colour or a place. The reported message is marked in words and
 * brought into view. Read-only: every message is drawn as plain text.
 */
export function ConversationTalk({
  head,
  messages,
  reported,
}: {
  head: OpenedPage["head"];
  messages: readonly OpenedMessage[];
  /** The reported message's number, or null when it is read for no report of one message. */
  reported: number | null;
}) {
  const { t, language } = useI18n();
  const marked = useRef<HTMLLIElement | null>(null);
  const shown = reported !== null && messages.some((message) => message.seq === reported);
  useEffect(() => {
    if (shown && typeof marked.current?.scrollIntoView === "function")
      marked.current.scrollIntoView({ block: "center" });
  }, [shown]);
  const about = messages.find((message) => message.seq === reported)?.side ?? null;
  const side = (code: "buyer" | "seller", name: string | null) => (
    <p
      data-testid={`inbox-talk-${code}`}
      className={cn("min-w-0 text-sm", code === SELLER && "text-end")}
    >
      <span className="block text-xs text-muted-foreground">
        <CodeWord code={code} words={SIDE_WORDS} />
        {about === code ? ` · ${t("admin.inbox.conversations.reportedPerson")}` : ""}
      </span>
      <span className="block break-words font-semibold">{name ?? t("admin.inbox.noName")}</span>
    </p>
  );
  let day = "";
  return (
    <div className="min-w-0 space-y-3">
      <div className="grid min-w-0 grid-cols-2 gap-3 border-b border-border pb-2">
        {side("buyer", head.buyerName)}
        {side(SELLER, head.sellerName)}
      </div>
      {messages.length === 0 ? (
        <p data-testid="inbox-conversation-none" className="text-sm text-muted-foreground">
          {t("admin.inbox.conversations.noMessages")}
        </p>
      ) : (
        <ol className="flex min-w-0 flex-col gap-3">
          {messages.map((message) => {
            const own = formatDate("day", message.at, language);
            const line = own !== day;
            day = own;
            const told = message.seq === reported;
            return (
              <Fragment key={message.id}>
                {line ? (
                  <li
                    data-testid="inbox-talk-day"
                    className="py-1 text-center text-xs text-muted-foreground"
                  >
                    {own}
                  </li>
                ) : null}
                <li
                  ref={told ? marked : undefined}
                  data-testid={`inbox-message-${message.seq}`}
                  data-side={message.side}
                  data-hidden={message.hidden ? "true" : "false"}
                  data-reported={told ? "true" : "false"}
                  className={cn(
                    "flex min-w-0 flex-col",
                    message.side === SELLER ? "items-end" : "items-start",
                  )}
                >
                  {told ? (
                    <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-destructive">
                      <Flag aria-hidden="true" className="size-3.5" />
                      {t("admin.inbox.conversations.reported")}
                    </p>
                  ) : null}
                  <div
                    className={cn(
                      "max-w-[85%] min-w-0 rounded-lg border px-3 py-2 text-sm text-foreground",
                      message.side === SELLER ? "bg-primary/10" : "bg-muted",
                      told ? "border-destructive ring-1 ring-destructive" : "border-transparent",
                    )}
                  >
                    <p className="flex min-w-0 flex-wrap gap-x-2 text-xs font-medium">
                      <span>
                        <CodeWord code={message.side} words={SIDE_WORDS} />
                        {message.authorName === null ? "" : ` · ${message.authorName}`}
                      </span>
                      {message.kind === "person" ? null : (
                        <span>
                          {t(
                            message.kind === "auto"
                              ? "admin.inbox.conversations.auto"
                              : "admin.inbox.author.system",
                          )}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 min-w-0 whitespace-pre-wrap break-words">{message.text}</p>
                    {message.hidden ? (
                      <p className="mt-1 min-w-0 text-xs font-medium">
                        {t("admin.inbox.decisions.message.hidden")}
                        {message.code === null ? null : (
                          <>
                            {" · "}
                            <ReasonWord code={message.code} />
                          </>
                        )}
                      </p>
                    ) : null}
                    {message.warn ? (
                      <p className="mt-1 text-xs font-medium">
                        {t("admin.inbox.conversations.warned")}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs tabular-nums opacity-80">
                      {formatDate("dayTime", message.at, language)}
                    </p>
                  </div>
                </li>
              </Fragment>
            );
          })}
        </ol>
      )}
    </div>
  );
}

export default ConversationTalk;
