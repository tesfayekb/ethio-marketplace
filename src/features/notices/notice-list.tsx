import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n, type MessageKey } from "@/i18n";

import type { MemberNotice } from "./notices-service";
import { NOTICE_LABELS } from "./notice-words";
import { NoticeRow } from "./notice-row";

/**
 * Stage 2 (LS2H Part 1) — the member notice list, its data as props: loading, the one failure
 * notice, the empty line, the rows newest first, and Show more while the door names a next id.
 */
export function NoticeList({
  items,
  next,
  loading = false,
  error,
  onRetry,
  onMore,
  moreLoading = false,
  empty = NOTICE_LABELS.empty,
  moreError,
}: {
  items: readonly MemberNotice[];
  next: string | null;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  onMore?: (before: string) => void;
  moreLoading?: boolean;
  /** The line an empty list draws: each panel's own words. */
  empty?: MessageKey;
  moreError?: unknown;
}) {
  const { t } = useI18n();
  if (error !== undefined)
    return <FailureNotice error={error} onRetry={onRetry} testid="notice-list-failed" />;
  if (loading)
    return <LoadingState label={t("common.loading")} shape="rows" testid="notice-list-loading" />;
  if (items.length === 0)
    return (
      <p data-testid="notice-list-empty" className="text-sm text-muted-foreground">
        {t(empty)}
      </p>
    );
  return (
    <div data-testid="notice-list">
      <ul className="divide-y divide-border">
        {items.map((notice) => (
          <NoticeRow key={notice.id} notice={notice} />
        ))}
      </ul>
      {moreError === undefined ? null : (
        <FailureNotice
          error={moreError}
          onRetry={next === null || onMore === undefined ? undefined : () => onMore(next)}
          testid="notice-list-more-failed"
        />
      )}
      {next === null || onMore === undefined ? null : (
        <Button
          variant="outline"
          className="mt-3 min-h-11"
          data-testid="notice-list-more"
          disabled={moreLoading}
          onClick={() => onMore(next)}
        >
          {t(NOTICE_LABELS.more)}
        </Button>
      )}
    </div>
  );
}

export default NoticeList;
