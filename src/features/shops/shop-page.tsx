import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { PageHeader } from "@/components/layout/page-header";
import { ContentGrid } from "@/components/layout/content-grid";
import { Section } from "@/components/layout/section";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { readPublicName } from "@/features/seller/seller-review";
import { useI18n } from "@/i18n";
import { refusalCode } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { SHOPS_KEY, MY_SHOPS_KEY, readMyShops, openShop } from "./shops-service";
import { ShopCard } from "./shop-card";
import { ShopFailure } from "./shop-failure";
import { ShopJoin } from "./shop-join";
const GUIDE: BlockGuideSpec = { prefix: "sellerShop", next: { to: "/my-listings/messages" } };
const PARTS: readonly GuidePart[] = [
  { key: "open" },
  { key: "join" },
  { key: "people" },
  { key: "activity" },
];
export function ShopPage() {
  const { t, tv } = useI18n(),
    client = useQueryClient(),
    navigate = useNavigate();
  const shops = useQuery({ queryKey: MY_SHOPS_KEY, queryFn: readMyShops, retry: false });
  const name = useQuery({
    queryKey: [...SHOPS_KEY, "public-name"],
    queryFn: readPublicName,
    enabled: shops.data?.can_open === true,
    retry: false,
  });
  const [busy, setBusy] = useState(false),
    [failure, setFailure] = useState<unknown>(undefined);
  const run = async () => {
    if (busy) return;
    setBusy(true);
    setFailure(undefined);
    try {
      await openShop();
      await refreshAfterWrite(client, { queryKey: SHOPS_KEY });
    } catch (error) {
      if (!certifyRefusal(refusalCode(error) ?? "", navigate)) setFailure(error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <PageShell as="main" width="wide" data-testid="seller-shop-page">
      <PageHeader
        title={t("shop.title")}
        guide={<PageGuide spec={GUIDE} title={t("shop.title")} parts={PARTS} />}
      />
      {shops.isPending ? (
        <LoadingState label={t("common.loading")} testid="shops-loading" />
      ) : shops.error ? (
        <FailureNotice
          error={shops.error}
          onRetry={() => void shops.refetch()}
          testid="shops-failed"
        />
      ) : (
        <ContentGrid className="mt-6">
          {shops.data.can_open ? (
            <Section title={t("shop.open.title")} testid="shop-open">
              <div className="mt-3 space-y-3">
                {name.isPending ? (
                  <LoadingState label={t("common.loading")} />
                ) : name.error ? (
                  <FailureNotice
                    error={name.error}
                    onRetry={() => void name.refetch()}
                    testid="shop-name-failed"
                  />
                ) : name.data === null ? (
                  <ShopFailure
                    failure="noPublicName"
                    onRetry={() => void name.refetch()}
                    testid="shop-name-needed"
                  />
                ) : (
                  <>
                    <p>{tv("shop.open.body", { name: name.data })}</p>
                    <Button
                      size="touch"
                      data-testid="shop-open-action"
                      disabled={busy}
                      onClick={() => void run()}
                    >
                      {t("shop.open.action")}
                    </Button>
                  </>
                )}
                {failure === undefined ? null : (
                  <ShopFailure
                    failure={failure}
                    onRetry={() => void run()}
                    testid="shop-open-failed"
                  />
                )}
              </div>
            </Section>
          ) : null}
          {shops.data.rows.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </ContentGrid>
      )}
      <div className="mt-6">
        <ShopJoin />
      </div>
    </PageShell>
  );
}
export default ShopPage;
