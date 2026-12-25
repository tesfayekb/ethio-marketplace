import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { PageGuide, type BlockGuideSpec, type GuidePart } from "@/components/shell/page-guide";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Field } from "@/components/forms/field";
import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { MY_SHOPS_KEY, readMyShops } from "@/features/shops/shops-service";
import { SHOP_OWNER, SHOP_MESSAGES_RIGHT } from "@/features/shops/shop-values";
import { useI18n } from "@/i18n";
import type { ShopFilter, SellerMessagesSearch } from "@/lib/shop-search";
import { MessagesPage } from "./messages-page";
import { MessagesViews } from "./messages-views";
import { SellerQuestions } from "./seller-questions";
const GUIDE: BlockGuideSpec = { prefix: "sellerMessages", next: { to: "/my-listings" } };
const GUIDE_PARTS: readonly GuidePart[] = [
  { key: "row" },
  { key: "conversation" },
  { key: "archived" },
  { key: "questions" },
];
/** One shop read per page. The address selects a returned shop; no identity is guessed from names. */
export function SellerMessagesPage() {
  const { t } = useI18n(),
    search = useSearch({ from: "/my-listings_/messages" }),
    navigate = useNavigate({ from: "/my-listings/messages" });
  const shops = useQuery({
    queryKey: MY_SHOPS_KEY,
    queryFn: readMyShops,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const { refetch: refetchShops, data: myShops } = shops;
  const [removed, setRemoved] = useState(false);
  const missing = useCallback(() => {
    void refetchShops().then((answer) => {
      if (
        answer.data !== undefined &&
        (search.shop ?? myShops?.rows[0]?.id) !== undefined &&
        !answer.data.rows.some((row) => row.id === (search.shop ?? myShops?.rows[0]?.id))
      ) {
        setRemoved(true);
        const first = answer.data.rows[0];
        void navigate({
          to: ".",
          search: first === undefined || first.role === SHOP_OWNER ? {} : { shop: first.id },
          replace: true,
        });
      }
    });
  }, [refetchShops, myShops, search.shop, navigate]);
  useEffect(() => {
    if (
      myShops !== undefined &&
      search.shop !== undefined &&
      !myShops.rows.some((row) => row.id === search.shop)
    ) {
      setRemoved(true);
      const first = myShops.rows[0];
      void navigate({
        to: ".",
        search: first === undefined || first.role === SHOP_OWNER ? {} : { shop: first.id },
        replace: true,
      });
    }
  }, [myShops, search.shop, navigate]);
  const guide = <PageGuide spec={GUIDE} title={t("nav.messages")} parts={GUIDE_PARTS} />;
  if (search.c === undefined && search.view === "questions")
    return (
      <PageShell as="main" width="wide" data-testid="seller-messages-page">
        <PageHeader title={t("nav.messages")} guide={guide} />
        <MessagesViews current="questions" />
        <SellerQuestions />
      </PageShell>
    );
  if (shops.isPending || shops.error)
    return (
      <PageShell as="main" width="wide" data-testid="seller-messages-page">
        <PageHeader title={t("nav.messages")} guide={guide} />
        <MessagesViews current="messages" />
        {shops.error ? (
          <FailureNotice
            error={shops.error}
            onRetry={() => void shops.refetch()}
            testid="messages-shops-failed"
          />
        ) : (
          <LoadingState label={t("common.loading")} testid="messages-shops-loading" />
        )}
      </PageShell>
    );
  const rows = shops.data.rows;
  const own = !rows.some((row) => row.role === SHOP_OWNER);
  // An explicit own-ads selection is the absence of shop only when the first choice is own ads.
  const selected =
    search.shop === undefined
      ? own
        ? undefined
        : rows[0]
      : rows.find((row) => row.id === search.shop);
  const current = selected;
  const change = (id: string) => {
    setRemoved(false);
    void navigate({
      to: ".",
      search: id === "" ? {} : !own && id === rows[0]?.id ? {} : { shop: id },
    });
  };
  const filters: readonly (ShopFilter | undefined)[] = [undefined, "nobody", "mine"];
  const views = (
    <>
      <MessagesViews current="messages" />
      {removed ? (
        <p role="status" data-testid="shop-membership-lost">
          {t("shop.refused.shopNotFound")}
        </p>
      ) : null}
      {rows.length + (own ? 1 : 0) > 1 ? (
        <Field
          id="messages-whose"
          label={t("shop.messages.whose")}
          required={false}
          refusal={null}
          labelHidden
        >
          <NativeSelect
            aria-label={t("shop.messages.whose")}
            value={current?.id ?? ""}
            data-testid="messages-whose"
            className="mt-3 max-w-full"
            onChange={(event) => change(event.target.value)}
          >
            {rows.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name ?? t("shop.title")}
              </option>
            ))}
            {own ? <option value="">{t("shop.messages.own")}</option> : null}
          </NativeSelect>
        </Field>
      ) : null}
      {current === undefined ? null : (
        <div className="mt-3 flex flex-wrap gap-2" data-testid="shop-message-filters">
          {filters.map((who) => (
            <Button
              key={who ?? "all"}
              variant={search.who === who ? "default" : "outline"}
              size="touch"
              aria-pressed={search.who === who}
              data-testid={`shop-filter-${who ?? "all"}`}
              onClick={() => {
                const next: SellerMessagesSearch = {
                  ...(!own && current.id === rows[0]?.id ? {} : { shop: current.id }),
                  ...(who === undefined ? {} : { who }),
                };
                void navigate({ to: ".", search: next });
              }}
            >
              {t(
                who === "nobody"
                  ? "shop.messages.nobody"
                  : who === "mine"
                    ? "shop.messages.mine"
                    : "shop.messages.all",
              )}
            </Button>
          ))}
        </div>
      )}
    </>
  );
  if (current !== undefined && !current.rights.includes(SHOP_MESSAGES_RIGHT))
    return (
      <PageShell as="main" width="wide">
        <PageHeader title={t("nav.messages")} guide={guide} />
        {views}
        <p>{t("shop.messages.noRight")}</p>
      </PageShell>
    );
  return (
    <MessagesPage
      key={current?.id ?? "own"}
      role="seller"
      conversation={search.c ?? null}
      guide={guide}
      views={views}
      shop={current}
      search={search}
      onShopMissing={missing}
    />
  );
}
export default SellerMessagesPage;
