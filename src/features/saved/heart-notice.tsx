import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";

import { ActionMessage } from "@/components/ui/action-message";
import { IconButtonBare } from "@/components/ui/icon-button";
import { rateText } from "@/features/ad-page/ad-page-refusals";
import { useI18n } from "@/i18n";

import { setMark, type HeartMark } from "./saved-marks";

/**
 * STAGE 5, LANE L5C — WHY A HEART WENT BACK, said on the card itself over its picture, with the
 * one next step that works (DEC-464): at the limit of saved ads, the Saved page. On demand.
 */
export function HeartNotice({
  viewerId,
  publicId,
  refusal,
}: {
  viewerId: string;
  publicId: string;
  refusal: NonNullable<HeartMark["refusal"]>;
}) {
  const { t, tv, language } = useI18n();
  const words = () => {
    switch (refusal.reason) {
      case "rateLimited":
        return rateText("save", refusal.until, t, language);
      case "ownListing":
        return t("adPage.save.own");
      case "listingNotAvailable":
        return t("failure.gone");
      case "savedLimit":
        return tv("adPage.save.limit", { count: refusal.most ?? "" });
      default:
        return t("adPage.save.failed");
    }
  };
  return (
    <div
      data-testid="listing-card-heart-notice"
      className="absolute inset-x-1 top-1 z-20 rounded-md border bg-card p-2 text-foreground shadow-md"
    >
      <div className="flex items-start gap-1">
        <ActionMessage tone="error" text={words()} className="min-w-0 flex-1 text-xs" />
        <IconButtonBare
          label={t("common.close")}
          icon={<X />}
          size="touch"
          className="-me-2 -mt-2 shrink-0"
          data-testid="listing-card-heart-notice-close"
          onClick={() => setMark(viewerId, publicId, { refusal: null })}
        />
      </div>
      {refusal.reason === "savedLimit" ? (
        <Link
          to="/account/saved"
          data-testid="listing-card-heart-saved"
          className="flex min-h-11 items-center text-xs font-medium underline"
        >
          {t("nav.saved")}
        </Link>
      ) : null}
    </div>
  );
}
