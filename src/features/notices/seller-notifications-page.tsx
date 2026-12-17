import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { useI18n } from "@/i18n";

import { PanelNotices } from "./panel-notices";

/** The page's Guide: a row, its unseen dot and the link to the settings; texts under `notifications.guide.*`; next: My listings. */
const GUIDE: BlockGuideSpec = { prefix: "notifications", next: { to: "/my-listings" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "item" },
  { key: "unseen" },
  { key: "settingsLink" },
];

/**
 * Stage 3 (LS3A, DEC-659) — the Seller panel's Notifications page: the notices about a person's
 * ads and appeals, and the link to that panel's notice settings (PanelNotices).
 */
export function SellerNotificationsPage() {
  const { t } = useI18n();
  return (
    <PageShell as="main" width="wide" data-testid="seller-notifications-page">
      <PageHeader
        title={t("nav.notifications")}
        guide={<PageGuide spec={GUIDE} title={t("nav.notifications")} parts={GUIDE_PARTS} />}
      />
      <PanelNotices panel="selling" />
    </PageShell>
  );
}

export default SellerNotificationsPage;
