import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { StaffNoticeList } from "@/features/notices/staff-notice-list";
import {
  NOTICE_PAGE,
  STAFF_NOTICES_KEY,
  UNSEEN_NOTICES_KEY,
  markSeen,
  readStaffNotices,
} from "@/features/notices/notices-service";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { SafetyTabs } from "./safety-tabs";

/**
 * Stage 2 (LS2H Part 2) — the staff Notices page of the AI and safety area: the screening notices the
 * caller may read in its markets, newest first, Show more while the door names a next id, and the
 * staff notices marked seen once after the first read that succeeds (never on a failed read, never
 * again on Show more); the tab's mark is read again after the mark.
 */
const readPage = (before: string | null) => readStaffNotices(NOTICE_PAGE, before);

export function SafetyNoticesPage() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const permissions = useMayCall();
  const mayRead = !permissions.loading && permissions.mayCall({ door: "admin_screening_notices" });
  const list = useNoticePages(STAFF_NOTICES_KEY, readPage, mayRead);
  const marked = useRef(false);
  const read = list.read;
  useEffect(() => {
    if (!read || marked.current) return;
    marked.current = true;
    markSeen("staff").then(
      () => void refreshAfterWrite(queryClient, { queryKey: UNSEEN_NOTICES_KEY }),
      () => undefined,
    );
  }, [read, queryClient]);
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
        <StaffNoticeList
          items={list.items}
          next={list.next}
          loading={list.loading}
          error={list.error}
          onRetry={list.onRetry}
          onMore={list.onMore}
          moreLoading={list.moreLoading}
        />
      ) : null}
    </div>
  );
}

export default SafetyNoticesPage;
