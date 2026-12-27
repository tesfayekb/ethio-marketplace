import { FailureNotice } from "@/components/shell/failure-notice";
import { useI18n } from "@/i18n";

/**
 * lovable-lx6 (DEC-464) — the Help topics name what a list, an answer or a request shows and feed
 * the filter Topic. When their read fails the page stands with each topic's key, and says so here
 * with Retry: never silent. It draws nothing while the read is out or answered.
 */
export function TopicsUnread({ topics }: { topics: { error: unknown; refetch: () => unknown } }) {
  const { t } = useI18n();
  return topics.error === null ? null : (
    <FailureNotice
      error={topics.error}
      size="line"
      subject={t("admin.inbox.topics.read")}
      testid="inbox-topics-unread"
      onRetry={() => void topics.refetch()}
    />
  );
}
