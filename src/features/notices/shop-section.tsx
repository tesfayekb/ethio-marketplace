import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { MY_SHOPS_KEY, readMyShops } from "@/features/shops/shops-service";
import { useI18n } from "@/i18n";
export function ShopSection() {
  const { t } = useI18n();
  const shops = useQuery({ queryKey: MY_SHOPS_KEY, queryFn: readMyShops, retry: false });
  if (shops.error)
    return (
      <FailureNotice
        error={shops.error}
        onRetry={() => void shops.refetch()}
        testid="seller-settings-shops-failed"
      />
    );
  if (shops.data === undefined || (!shops.data.can_open && shops.data.rows.length === 0))
    return null;
  return (
    <Section title={t("shop.title")} testid="seller-settings-shop">
      <Link
        to="/my-listings/shop"
        data-testid="seller-settings-shop-open"
        className="inline-flex min-h-11 items-center text-primary underline"
      >
        {t("shop.page.open")}
      </Link>
    </Section>
  );
}
