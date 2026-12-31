import { useCallback } from "react";
import { FailureNotice } from "@/components/shell/failure-notice";
import { LoadingState } from "@/components/ui/loading-state";
import { Button } from "@/components/ui/button";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { ShopFailure } from "./shop-failure";
import { readShopActivity, SHOPS_KEY } from "./shops-service";
import { SHOP_ACTIVITY_WORDS, SHOP_ROLES, shopWord } from "./shop-values";
export function ShopActivityList({ shop }: { shop: string }) {
  const { t, tv, language } = useI18n();
  const read = useCallback((before: string | null) => readShopActivity(shop, before), [shop]);
  const list = useNoticePages([...SHOPS_KEY, shop, "activity"], read);
  return (
    <section data-testid="shop-activity" className="space-y-3">
      <h3 className="font-semibold">{t("shop.activity.title")}</h3>
      {list.loading ? (
        <LoadingState label={t("common.loading")} />
      ) : list.error !== undefined ? (
        <ShopFailure failure={list.error} onRetry={list.onRetry} testid="shop-activity-failed" />
      ) : list.items.length === 0 ? (
        <p>{t("shop.activity.empty")}</p>
      ) : (
        <ul className="space-y-2">
          {list.items.map((row) => {
            const key = ownValue(SHOP_ACTIVITY_WORDS, row.kind);
            return (
              <li key={row.id} data-testid="shop-activity-row" className="text-sm">
                <p>
                  {key === undefined
                    ? row.kind
                    : tv(
                        key,
                        offered({
                          // The staff act as the staff: a row they made names no person.
                          actor: row.byStaff
                            ? t("shop.activity.staff")
                            : (row.actor ?? t("shop.person.left")),
                          member: row.member ?? t("shop.person.left"),
                          role: row.role === null ? "" : shopWord(SHOP_ROLES, row.role, t),
                        }),
                      )}
                </p>
                <time dateTime={row.at}>{formatDate("dayTime", row.at, language)}</time>
              </li>
            );
          })}
        </ul>
      )}
      {list.moreError === undefined ? null : (
        <FailureNotice
          error={list.moreError}
          onRetry={list.onMore}
          testid="shop-activity-more-failed"
        />
      )}
      {list.next === null ? null : (
        <Button
          variant="outline"
          size="touch"
          disabled={list.moreLoading}
          onClick={list.onMore}
          data-testid="shop-activity-more"
        >
          {t("messages.more")}
        </Button>
      )}
    </section>
  );
}
