import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import type { TickProps } from "./choosing";
import { say } from "./choosing-state";
import { tickAd, useCompareList } from "./compare-list";
import { useOffersCompare } from "./use-offers-compare";

/**
 * STAGE 5, LANE L5K — A CARD'S TICK while ads are being chosen: the whole card is the control, so
 * a small card on a phone is an easy press and never opens its ad. A card of a category that offers
 * no Compare takes none and stays its ad's own link.
 */
export function CompareTick({ publicId, categoryId, title }: TickProps) {
  const { tv } = useI18n();
  const { ads } = useCompareList();
  const offered = useOffersCompare([categoryId])(categoryId);
  const picked = ads.includes(publicId);
  if (!offered) return null;
  return (
    <Button
      type="button"
      bare
      role="checkbox"
      aria-checked={picked}
      aria-label={tv("compare.tick", { title })}
      data-testid="compare-tick"
      className={cn(
        "absolute inset-0 z-20 flex min-h-11 items-start justify-start rounded-card p-1.5",
        picked && "ring-2 ring-primary",
      )}
      onClick={() => {
        const did = tickAd(publicId, categoryId);
        say(
          did === "full"
            ? { kind: "full" }
            : did === "other"
              ? { kind: "other", publicId, category: categoryId }
              : null,
        );
      }}
    >
      <span
        className={cn(
          "flex size-7 items-center justify-center rounded-full border border-card-rule bg-card/90",
          picked && "border-primary bg-primary text-primary-foreground",
        )}
      >
        {picked ? <Check aria-hidden="true" className="size-4" /> : null}
      </span>
    </Button>
  );
}
