import { Check, Scale } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

import { say, useChoosing } from "./choosing-state";
import { CompareBar } from "./compare-bar";
import { tickAd, useCompareList } from "./compare-list";
import { useOffersCompare } from "./use-offers-compare";

/**
 * STAGE 5, LANE L5K — COMPARE ON AN AD'S PAGE: Add to compare beside Save and Share, pressed again
 * to take it out; while the list holds an ad of this category, the bar at the foot opens it.
 * An ad of a category that offers no Compare draws nothing of it.
 */
export function CompareOnAd({
  publicId,
  category,
  ink,
}: {
  publicId: string;
  category: string;
  ink: string;
}) {
  const { t } = useI18n();
  const held = useCompareList();
  const offered = useOffersCompare([category])(category);
  const { said } = useChoosing();
  useEffect(() => () => say(null), [publicId]);
  const picked = held.ads.includes(publicId);
  const refused = held.ads.length > 0 && held.category !== category;
  if (!offered) return null;
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className={cn("h-auto min-h-11 gap-2 px-0 font-semibold hover:bg-transparent", ink)}
        data-testid="compare-add"
        aria-pressed={picked}
        onClick={() => {
          const did = tickAd(publicId, category);
          say(
            did === "full"
              ? { kind: "full" }
              : did === "other"
                ? { kind: "other", publicId, category }
                : null,
          );
        }}
      >
        {picked ? (
          <Check className="size-5" aria-hidden="true" />
        ) : (
          <Scale className="size-5" aria-hidden="true" />
        )}
        {t(picked ? "compare.added" : "compare.add")}
      </Button>
      {/* Another category's list keeps its bar to itself, but for what a refused press has to say. */}
      {refused && said === null ? null : <CompareBar choosing={false} />}
    </>
  );
}
