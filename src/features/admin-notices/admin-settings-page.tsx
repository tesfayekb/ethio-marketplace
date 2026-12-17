import { Link } from "@tanstack/react-router";

import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { NoticeSettings } from "@/features/notices/notice-settings";
import { NOTICE_SETTINGS } from "@/features/notices/notice-words";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";

/**
 * LS3B (INC-1658) — ADMIN'S SETTINGS PAGE: a staff member's own settings, built of sections. It is
 * no admin section (no home card, no permission of its own): the page asks what /admin asks and
 * nothing more. Its first section is Notifications: the staff kinds of notice, the door's one staff
 * switch, and under the heading the line that these choices are the person's own, with the link to
 * the control page for a holder of that page's permission (visibility only; the page's door decides).
 */
export function AdminSettingsPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const mayOpenControl = !loading && mayCall({ door: "admin_notice_matrix" });
  return (
    <div data-testid="admin-settings-page" className="min-w-0 space-y-4">
      <TableActions testid="admin-settings-header" title={t("settings.title")} />
      {error === null || error === undefined ? null : (
        // F4 — a permission read that failed is said as a failure, never as "no permission".
        <FailureNotice error={error} testid="admin-settings-permissions-error" size="line" />
      )}
      <NoticeSettings
        panel="admin"
        intro={
          <p data-testid="notice-settings-scope" className="mt-1 text-sm text-muted-foreground">
            {t(NOTICE_SETTINGS.scope)}{" "}
            {mayOpenControl ? (
              <Link
                to="/admin/notices"
                data-testid="notice-settings-control-link"
                className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t(NOTICE_SETTINGS.openControl)}
              </Link>
            ) : null}
          </p>
        }
      />
    </div>
  );
}

export default AdminSettingsPage;
