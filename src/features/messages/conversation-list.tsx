import type { SellerMessagesSearch } from "@/lib/shop-search";
import type { ReactNode } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";

import { ConversationRowLink, type MessagesPath } from "./conversation-row";
import type { ConversationRow } from "./messages-service";

/**
 * LX1 part 1 — one inbox's list, its data as props, for both panels: loading, the one failure
 * notice with Retry, the empty place (each panel's own words and step), the rows newest message
 * first, and Show more while the door says there is a further page.
 */
export function ConversationList({
  items,
  next,
  loading,
  error,
  onRetry,
  onMore,
  moreLoading,
  empty,
  to,
  current,
  search,
  moreError,
}: {
  items: readonly ConversationRow[];
  next: string | null;
  loading: boolean;
  error?: unknown;
  onRetry: () => void;
  onMore: () => void;
  moreLoading: boolean;
  /** What an empty list draws. */
  empty: ReactNode;
  to: MessagesPath;
  /** The conversation that is open, or null. */
  current: string | null;
  search?: SellerMessagesSearch;
  moreError?: unknown;
}) {
  const { t } = useI18n();
  if (error !== undefined)
    return <FailureNotice error={error} onRetry={onRetry} testid="conversation-list-failed" />;
  if (loading)
    return (
      <LoadingState label={t("common.loading")} shape="rows" testid="conversation-list-loading" />
    );
  if (items.length === 0) return <div data-testid="conversation-list-empty">{empty}</div>;
  return (
    <div data-testid="conversation-list">
      <ul className="divide-y divide-border">
        {items.map((row) => (
          <ConversationRowLink
            key={row.conversation}
            row={row}
            to={to}
            current={row.conversation === current}
            search={search}
          />
        ))}
      </ul>
      {moreError === undefined ? null : (
        <FailureNotice error={moreError} onRetry={onMore} testid="conversation-list-more-failed" />
      )}
      {next === null ? null : (
        <Button
          variant="outline"
          className="mt-3 min-h-11"
          data-testid="conversation-list-more"
          disabled={moreLoading}
          onClick={onMore}
        >
          {t("messages.more")}
        </Button>
      )}
    </div>
  );
}

export default ConversationList;
