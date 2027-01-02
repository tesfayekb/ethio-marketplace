import { Link } from "@tanstack/react-router";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/button";
import { ActionFailure } from "@/features/messages/action-failure";
import { useI18n } from "@/i18n";
import { readRefusal, refusalCode } from "@/lib/refusal";
import { SHOP_REFUSALS } from "./shop-refusals";
import { LazyShopStepUp } from "./shop-step-up-lazy";
const LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";
/** INC-1819 — the way to the two-factor part of Settings itself, in the words of what it does. */
export function ShopTwoStepLink() {
  const { t } = useI18n();
  return (
    <Link to="/settings" hash="settings-mfa" className={LINK} data-testid="shop-two-step">
      {t("shop.people.twoStepSet")}
    </Link>
  );
}
export function ShopFailure({
  failure,
  onRetry,
  again,
  name,
  testid = "shop-action-failed",
}: {
  failure: unknown;
  onRetry: () => void;
  /** The act its door refused, done again after the second step; without it the retry is that act. */
  again?: () => void;
  name?: string;
  testid?: string;
}) {
  const { t, tv } = useI18n();
  // the code step is asked for: its part is fetched then, and draws on the top layer alone
  const [asking, setAsking] = useState(false);
  // whose second step is owed: the person added (`member`), or this sign-in's own (`session`)
  const owed =
    refusalCode(failure) === "twoStepRequired"
      ? readRefusal(failure, SHOP_REFUSALS).tail
      : undefined;
  if (owed === "member")
    return (
      <p role="alert" data-testid={testid} className="text-sm text-destructive">
        {tv("shop.refused.memberTwoStep", { name: name ?? t("shop.person.left") })}
      </p>
    );
  if (owed === "session")
    return (
      <div
        role="alert"
        data-testid={testid}
        data-code="twoStepRequired"
        className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-destructive"
      >
        <span className="min-w-0 break-words">{t("shop.refused.sessionTwoStep")}</span>
        <Button
          variant="outline"
          size="touch"
          data-testid="shop-step-up"
          disabled={asking}
          onClick={() => setAsking(true)}
        >
          {t("shop.refused.enterCode")}
        </Button>
        {asking ? (
          <Suspense fallback={null}>
            <LazyShopStepUp again={again ?? onRetry} onClose={() => setAsking(false)} />
          </Suspense>
        ) : null}
      </div>
    );
  const reread = (
    <Button variant="outline" size="touch" onClick={onRetry} data-testid="shop-reread">
      {t("common.retry")}
    </Button>
  );
  return (
    <ActionFailure
      failure={failure}
      family={SHOP_REFUSALS}
      testid={testid}
      onRetry={onRetry}
      steps={{
        noPublicName: (
          <Link to="/settings" className={LINK} data-testid="shop-settings">
            {t("messages.refused.setName")}
          </Link>
        ),
        twoStepRequired: <ShopTwoStepLink />,
        shopNotFound: reread,
        memberNotFound: reread,
        shopExists: reread,
        nothingChanged: reread,
        shopSuspended: (
          <Link to="/account" className={LINK}>
            {t("notices.link.account")}
          </Link>
        ),
      }}
    />
  );
}
