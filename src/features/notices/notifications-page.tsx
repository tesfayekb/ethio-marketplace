import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { useI18n } from "@/i18n";

import { PanelNotices } from "./panel-notices";

/** The page's Guide: a row, its unseen dot and the link to the settings; texts under `accountNotifications.guide.*`; next: Settings. */
const GUIDE: BlockGuideSpec = { prefix: "accountNotifications", next: { to: "/settings" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "item" },
  { key: "unseen" },
  { key: "settingsLink" },
];

/**
 * Stage 3 (LS3A, DEC-659) — the Account panel's Notifications page: that panel's own notices and
 * the link to its notice settings (PanelNotices). The notices about a person's ads belong to the Seller panel,
 * and the empty line here says so.
 */
export function NotificationsPage() {
  const { t } = useI18n();
  return (
    <PageShell as="main" width="wide" data-testid="notifications-page">
      <PageHeader
        title={t("nav.notifications")}
        guide={<PageGuide spec={GUIDE} title={t("nav.notifications")} parts={GUIDE_PARTS} />}
      />
      <PanelNotices panel="account" />
    </PageShell>
  );
}

export default NotificationsPage;
