import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { useI18n } from "@/i18n";

import { NoticeList } from "./notice-list";
import { useMarkSeenOnce } from "./use-mark-seen-once";
import { useNoticePages } from "./use-notice-pages";
import { MEMBER_NOTICES_KEY, NOTICE_PAGE, readMyNotices } from "./notices-service";

/** The page's Guide: a row and its unseen dot; texts under `notifications.guide.*`; next: My listings. */
const GUIDE: BlockGuideSpec = { prefix: "notifications", next: { to: "/my-listings" } };
const GUIDE_PARTS: readonly GuidePart[] = [{ key: "item" }, { key: "unseen" }];

/**
 * Stage 2 (LS2H Part 2) — the member's Notifications page: the caller's notices newest first, Show
 * more while the door names a next id, and the member notices marked seen once after the first read
 * that succeeds (never on a failed read, never again on Show more); the bell's count is read again
 * after the mark. A failed mark changes nothing on the page: the rows are already drawn.
 */
const readPage = (before: string | null) => readMyNotices(NOTICE_PAGE, before);

export function NotificationsPage() {
  const { t } = useI18n();
  const list = useNoticePages(MEMBER_NOTICES_KEY, readPage);
  useMarkSeenOnce("member", list.read);
  return (
    <PageShell as="main" width="wide" data-testid="notifications-page">
      <PageHeader
        title={t("nav.notifications")}
        guide={<PageGuide spec={GUIDE} title={t("nav.notifications")} parts={GUIDE_PARTS} />}
      />
      <div className="mt-4">
        <NoticeList
          items={list.items}
          next={list.next}
          loading={list.loading}
          error={list.error}
          onRetry={list.onRetry}
          onMore={list.onMore}
          moreLoading={list.moreLoading}
        />
      </div>
    </PageShell>
  );
}

export default NotificationsPage;
