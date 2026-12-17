import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { StaffNoticeList } from "@/features/notices/staff-notice-list";
import { NoticeSettingsLink } from "@/features/notices/notice-settings-link";
import { NOTICE_EMPTY } from "@/features/notices/notice-words";
import {
  NOTICE_PAGE,
  STAFF_NOTICES_KEY,
  readAdminNotices,
} from "@/features/notices/notices-service";
import { useMarkSeenOnce } from "@/features/notices/use-mark-seen-once";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";

import { SafetyTabs } from "./safety-tabs";

/**
 * Stage 2 (LS2H Part 2), Stage 3 (LS3A, DEC-659) — the staff Notices page of the AI and safety area:
 * the Admin panel's notices (the staff notices the caller may read in its markets), newest first,
 * Show more while the door names a next id, and the Admin panel alone marked seen once after the
 * first read that succeeds (never on a failed read, never again on Show more); the panel's count is
 * read again after the mark. Under the list, the link to the staff notice settings on Admin's
 * Settings page (LS3B, INC-1658). The section's
 * own door stays `admin_screening_notices` (PL1): the panel door asks no permission.
 */
const readPage = (before: string | null) => readAdminNotices(NOTICE_PAGE, before);

export function SafetyNoticesPage() {
  const { t } = useI18n();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_screening_notices" });
  const list = useNoticePages(STAFF_NOTICES_KEY, readPage, mayRead);
  useMarkSeenOnce("admin", list.read);
  return (
    <div data-testid="admin-section-safetyNotices" className="min-w-0 space-y-4">
      <TableActions testid="safety-notices-header" title={t("admin.section.safetyNotices.title")} />
      <SafetyTabs active="notices" />
      {permissions.error == null ? null : (
        <FailureNotice
          error={permissions.error}
          testid="safety-notices-permissions-error"
          size="line"
        />
      )}
      {mayRead ? (
        <>
          <StaffNoticeList
            items={list.items}
            next={list.next}
            loading={list.loading}
            error={list.error}
            onRetry={list.onRetry}
            onMore={list.onMore}
            moreLoading={list.moreLoading}
            empty={NOTICE_EMPTY.admin}
          />
          <NoticeSettingsLink panel="admin" />
        </>
      ) : null}
    </div>
  );
}

export default SafetyNoticesPage;
