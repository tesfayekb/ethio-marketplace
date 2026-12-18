import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { FailureNotice } from "@/components/shell/failure-notice";
import type { NoticePanel } from "@/config/panels.types";
import { useI18n } from "@/i18n";

import {
  NOTICE_SETTINGS_PATH,
  noticeSettingsPageOf,
  panelHasNoticeSettings,
} from "./notice-settings-rows";
import { NOTICE_SETTINGS, NOTICE_SETTINGS_ANCHOR } from "./notice-words";
import { NOTICE_PREFS_KEY, readNoticePrefs } from "./notices-service";

/**
 * LS3B (INC-1658, DEC-702) — THE LINK FROM A PANEL'S NOTIFICATIONS PAGE TO ITS NOTICE SETTINGS: the
 * settings sit in a Settings page, as its Notifications section, and the list's page keeps this one
 * link under the list in every state of it. It leads to the section that holds the panel's own
 * kinds (notice-settings-rows.ts): the Seller Centre's to Seller settings, the Account's and the
 * Admin's to My settings. Those two are drawn from the door's answer, while My settings has rows
 * for them: nothing while the answer is out, no link when it holds none.
 *
 * INC-1666 — a failed read is said in the link's place, one line with Retry; never a silent gap.
 */
export function NoticeSettingsLink({ panel }: { panel: NoticePanel }) {
  const { t } = useI18n();
  const asks = panel !== "selling";
  const prefs = useQuery({
    queryKey: NOTICE_PREFS_KEY,
    queryFn: readNoticePrefs,
    retry: false,
    enabled: asks,
  });
  if (asks) {
    if (prefs.error !== null)
      return (
        <div className="mt-4">
          <FailureNotice
            error={prefs.error}
            onRetry={() => void prefs.refetch()}
            testid="notice-settings-link-failed"
            size="line"
          />
        </div>
      );
    if (prefs.data === undefined || !panelHasNoticeSettings(prefs.data, panel)) return null;
  }
  return (
    <p className="mt-4">
      <Link
        to={NOTICE_SETTINGS_PATH[noticeSettingsPageOf(panel)]}
        hash={NOTICE_SETTINGS_ANCHOR}
        data-testid="notice-settings-link"
        className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {t(NOTICE_SETTINGS.link)}
      </Link>
    </p>
  );
}

export default NoticeSettingsLink;
