import { Link } from "@tanstack/react-router";

import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { RequestRow } from "./contact-service";
import { requestStateWord } from "./request-words";

/**
 * lovable-lx2 part 2b — MY REQUESTS' LIST, its data as props: loading, the one failure notice with
 * Retry, the empty place with its one step (Contact us), the rows newest letter first, and Show
 * more while the door says there is a further page. A row is one link to its request (`?r=`): the
 * subject, the state in the person's words, the day, and a mark with the number of unread letters
 * (said in words for a screen reader, never by colour alone).
 */
export function RequestList({
  items,
  next,
  loading,
  error,
  onRetry,
  onMore,
  moreLoading,
  current,
}: {
  items: readonly RequestRow[];
  next: string | null;
  loading: boolean;
  error?: unknown;
  onRetry: () => void;
  onMore: () => void;
  moreLoading: boolean;
  /** The request that is open, or null. */
  current: string | null;
}) {
  const { t, tv, language } = useI18n();
  if (error !== undefined)
    return (
      <FailureNotice
        error={error}
        onRetry={onRetry}
        testid="request-list-failed"
        subject={t("requests.readFailed")}
      />
    );
  if (loading)
    return <LoadingState label={t("common.loading")} shape="rows" testid="request-list-loading" />;
  if (items.length === 0)
    return (
      <div data-testid="request-list-empty" className="space-y-2 text-sm">
        <p className="text-muted-foreground">{t("requests.empty")}</p>
        <Link
          to="/contact"
          data-testid="request-list-contact"
          className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
        >
          {t("contact.title")}
        </Link>
      </div>
    );
  return (
    <div data-testid="request-list">
      <ul className="divide-y divide-border">
        {items.map((row) => {
          const state = requestStateWord(row.state);
          return (
            <li
              key={row.id}
              data-testid="request-row"
              data-state={row.state}
              data-unread={row.unread > 0 ? "true" : "false"}
            >
              <Link
                to="/account/requests"
                search={{ r: row.id }}
                aria-current={row.id === current ? "true" : undefined}
                data-testid="request-row-link"
                className={cn(
                  "grid min-h-11 grid-cols-[minmax(0,1fr)_auto] gap-x-3 rounded-md px-2 py-3 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                  row.id === current && "bg-muted",
                )}
              >
                <span className="min-w-0">
                  <span
                    data-testid="request-row-subject"
                    className={cn(
                      "block truncate text-sm",
                      row.unread > 0 ? "font-semibold" : "font-medium",
                    )}
                  >
                    {row.subject}
                  </span>
                  <span
                    data-testid="request-row-state"
                    className="block truncate text-sm text-muted-foreground"
                  >
                    {state === null ? row.state : t(state)}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1 text-xs text-muted-foreground">
                  <time dateTime={row.lastLetterAt} data-testid="request-row-day">
                    {formatDate("day", row.lastLetterAt, language)}
                  </time>
                  {row.unread > 0 ? (
                    <span
                      data-testid="request-row-unread"
                      className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground"
                    >
                      <span aria-hidden="true">{formatNumber(row.unread, language)}</span>
                      <span className="sr-only">
                        {tv("requests.row.unread", { count: row.unread })}
                      </span>
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {next === null ? null : (
        <Button
          variant="outline"
          className="mt-3 min-h-11"
          data-testid="request-list-more"
          disabled={moreLoading}
          onClick={onMore}
        >
          {t("messages.more")}
        </Button>
      )}
    </div>
  );
}

export default RequestList;
