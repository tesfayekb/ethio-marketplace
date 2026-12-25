import { ContentGrid } from "@/components/layout/content-grid";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { AwaySection } from "@/features/messages/away-section";
import { SavedRepliesSection } from "@/features/messages/saved-replies-section";
import { useI18n } from "@/i18n";

import { NoticeSettings } from "./notice-settings";
import { ShopSection } from "./shop-section";

/** The page's Guide: the page and its Notifications section; texts under `sellerSettings.guide.*`; next: the Seller panel's notices. */
const GUIDE: BlockGuideSpec = {
  prefix: "sellerSettings",
  next: { to: "/my-listings/notifications" },
};
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "page" },
  { key: "notifications" },
  { key: "away" },
  { key: "savedReplies" },
];

/**
 * LS3B (INC-1658, DEC-702) — "SELLER SETTINGS", THE SELLER CENTRE'S SETTINGS PAGE, built of sections as the account's Settings
 * page is. Its first section is Notifications: the Seller panel's kinds of notice and how each goes
 * out (NoticeSettings). Then Away mode (LX1 part 2, AwaySection) and Saved replies (LX1 part 3,
 * SavedRepliesSection), which share one read of the seller's tools. Later
 * settings of the Seller Centre join as further sections.
 */
export function SellerSettingsPage() {
  const { t } = useI18n();
  return (
    <PageShell as="main" width="wide" data-testid="seller-settings-page">
      <PageHeader
        title={t("settings.seller")}
        guide={<PageGuide spec={GUIDE} title={t("settings.seller")} parts={GUIDE_PARTS} />}
      />
      <ContentGrid className="mt-6">
        <NoticeSettings panel="selling" />
        <AwaySection />
        <SavedRepliesSection />
        <ShopSection />
      </ContentGrid>
    </PageShell>
  );
}

export default SellerSettingsPage;
