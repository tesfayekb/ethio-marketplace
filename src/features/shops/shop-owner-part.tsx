import { useCallback, type ReactNode } from "react";
import { SafetyNote } from "@/components/shell/safety-note";
import { useNoticePages } from "@/features/notices/use-notice-pages";
import { useI18n } from "@/i18n";
import { readRefusal, refusalCode } from "@/lib/refusal";
import { ShopActivityList } from "./shop-activity";
import { ShopAddPerson } from "./shop-add-person";
import { ShopFailure, ShopTwoStepLink } from "./shop-failure";
import { SHOP_REFUSALS } from "./shop-refusals";
import { readShopActivity, SHOPS_KEY } from "./shops-service";
/**
 * INC-1819 — THE OWNER'S PART OF A SHOP: who may be added and what that gives them, said before the
 * code is asked for; then what happened in the shop. Both need the second step (`shop_gate`), and the
 * history's read is the first to say so: while it is owed this part asks for it once, in place of a
 * form that could not work and a history that could not be read.
 */
export function ShopOwnerPart({
  shop,
  onChanged,
  children,
}: {
  shop: string;
  onChanged: () => void;
  /** The shop's own act (Close, Open it again), between the two. */
  children: ReactNode;
}) {
  const { t } = useI18n();
  const read = useCallback((before: string | null) => readShopActivity(shop, before), [shop]);
  const list = useNoticePages([...SHOPS_KEY, shop, "activity"], read);
  const owed = refusalCode(list.error) === "twoStepRequired";
  const bySession = owed && readRefusal(list.error, SHOP_REFUSALS).tail === "session";
  return (
    <>
      <section data-testid="shop-people-add" className="space-y-3">
        <h3 className="font-semibold">{t("shop.people.add")}</h3>
        {list.loading || !owed ? null : bySession ? (
          <ShopFailure failure={list.error} onRetry={list.onRetry} testid="shop-second-step" />
        ) : (
          <div data-testid="shop-second-step" className="space-y-1">
            <p>{t("shop.people.twoStep")}</p>
            <ShopTwoStepLink />
          </div>
        )}
        <SafetyNote
          testid="shop-people-note"
          lines={[
            t("shop.people.canDo"),
            t("shop.people.cannotDo"),
            t("shop.people.onlyKnown"),
            t("shop.people.askedFirst"),
            t("shop.people.removeAnyTime"),
          ]}
        />
        {list.loading || owed ? null : <ShopAddPerson shop={shop} onChanged={onChanged} />}
      </section>
      {children}
      {owed ? null : <ShopActivityList list={list} />}
    </>
  );
}
