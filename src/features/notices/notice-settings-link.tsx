import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import type { NoticePanel } from "@/config/panels.types";
import { useI18n } from "@/i18n";

import { NOTICE_SETTINGS, NOTICE_SETTINGS_ANCHOR } from "./notice-words";
import { NOTICE_PREFS_KEY, readNoticePrefs } from "./notices-service";

/** Each panel's Settings page: the page that holds its Notifications section. */
const SETTINGS_PAGE = {
  account: "/settings",
  selling: "/my-listings/settings",
  admin: "/admin/settings",
} as const satisfies Record<NoticePanel, string>;

/**
 * LS3B (INC-1658) — THE LINK FROM A PANEL'S NOTIFICATIONS PAGE TO ITS NOTICE SETTINGS: the settings
 * sit in the panel's Settings page, as its Notifications section, and the list's page keeps this
 * one link under the list in every state of it. The Account panel's section exists only while the
 * door answers a kind of notice for that panel (none today), so its link is drawn from the same
 * answer: no link while the answer is out, failed, or holds no Account kind.
 */
export function NoticeSettingsLink({ panel }: { panel: NoticePanel }) {
  const { t } = useI18n();
  const account = panel === "account";
  const prefs = useQuery({
    queryKey: NOTICE_PREFS_KEY,
    queryFn: readNoticePrefs,
    retry: false,
    enabled: account,
  });
  if (account && !(prefs.data?.events.some((event) => event.panel === panel) ?? false)) return null;
  return (
    <p className="mt-4">
      <Link
        to={SETTINGS_PAGE[panel]}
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
