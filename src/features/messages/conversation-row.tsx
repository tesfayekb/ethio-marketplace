import { Link } from "@tanstack/react-router";

import { VIEW_LINK_ACTIVE } from "@/components/shell/menu-current";
import { useI18n } from "@/i18n";
import { formatNumber } from "@/lib/format";
import { relativeTime } from "@/lib/relative-time";
import { cn } from "@/lib/utils";

import type { SellerMessagesSearch } from "@/lib/shop-search";

import type { ConversationRow } from "./messages-service";

/** The two inboxes' pages: the row opens its conversation on its own panel's page. */
export type MessagesPath = "/account/messages" | "/my-listings/messages";

/**
 * LX1 part 1 — one conversation in an inbox: the ad's title, the other person's public name, when
 * the last message came and the unread count when above 0. The row is one link to its
 * conversation (`?c=`). LX1 part 2 — a conversation either person ended draws muted, with "Ended".
 */
export function ConversationRowLink({
  row,
  to,
  current,
  search,
}: {
  row: ConversationRow;
  to: MessagesPath;
  current: boolean;
  search?: SellerMessagesSearch;
}) {
  const { t, tv, language } = useI18n();
  return (
    <li
      data-testid="conversation-row"
      data-unread={row.unread > 0 ? "true" : "false"}
      data-ended={row.ended === true ? "true" : "false"}
    >
      <Link
        to={to}
        search={{ ...search, c: row.conversation }}
        activeOptions={VIEW_LINK_ACTIVE}
        aria-current={current ? "true" : undefined}
        data-testid="conversation-row-link"
        className={cn(
          "grid min-h-11 grid-cols-[minmax(0,1fr)_auto] gap-x-3 rounded-md px-2 py-3 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
          current && "bg-muted",
          (row.ended === true || row.archived) && "text-muted-foreground",
        )}
      >
        <span className="min-w-0">
          <span
            data-testid="conversation-row-title"
            className={cn(
              "block truncate text-sm",
              row.unread > 0 ? "font-semibold" : "font-medium",
            )}
          >
            {row.title === "" ? t("messages.head.fallback") : row.title}
          </span>
          {row.assignee === undefined ? null : (
            <span data-testid="conversation-row-assignee" className="block text-sm">
              {/* lovable-lx6 (item 8): the reader's own is said by the door's fact, in any scope. */}
              {row.assignedToMe === true
                ? t("shop.messages.you")
                : row.assignee === null
                  ? t("shop.messages.nobody")
                  : tv("shop.messages.with", { name: row.assignee })}
            </span>
          )}
          {row.assignee !== undefined && row.archived ? (
            <span data-testid="conversation-row-archived">{t("messages.filter.archived")}</span>
          ) : null}
          {row.otherName === null ? null : (
            <span
              data-testid="conversation-row-name"
              className="block truncate text-sm text-muted-foreground"
            >
              {row.otherName}
            </span>
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 text-xs text-muted-foreground">
          {row.ended === true ? (
            <span data-testid="conversation-row-ended">{t("messages.row.ended")}</span>
          ) : null}
          {row.lastMessageAt === null ? null : (
            <time dateTime={row.lastMessageAt} data-testid="conversation-row-when">
              {relativeTime(row.lastMessageAt, language)}
            </time>
          )}
          {row.unread > 0 ? (
            <span
              data-testid="conversation-row-unread"
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground"
            >
              <span aria-hidden="true">{formatNumber(row.unread, language)}</span>
              <span className="sr-only">{tv("messages.row.unread", { count: row.unread })}</span>
            </span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}

export default ConversationRowLink;
