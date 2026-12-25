import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ActionFailure } from "@/features/messages/action-failure";
import { useI18n } from "@/i18n";
import { readRefusal, refusalCode } from "@/lib/refusal";
import { SHOP_REFUSALS } from "./shop-refusals";
const LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";
export function ShopFailure({
  failure,
  onRetry,
  name,
  testid = "shop-action-failed",
}: {
  failure: unknown;
  onRetry: () => void;
  name?: string;
  testid?: string;
}) {
  const { t, tv } = useI18n();
  if (
    refusalCode(failure) === "twoStepRequired" &&
    readRefusal(failure, SHOP_REFUSALS).tail === "member"
  )
    return (
      <p role="alert" data-testid={testid} className="text-sm text-destructive">
        {tv("shop.refused.memberTwoStep", { name: name ?? t("shop.person.left") })}
      </p>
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
        twoStepRequired: (
          <Link to="/settings" className={LINK} data-testid="shop-two-step">
            {t("head.settings.title")}
          </Link>
        ),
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
