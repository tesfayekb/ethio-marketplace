import { useI18n } from "@/i18n";

import { featureName, STAYS_OFF_WORDS } from "./market-feature-words";
import { featuresOnOpen, type MarketFeature } from "./market-readiness";

/**
 * lovable-lx2 part 1 (DEC-720) — WHAT OPENING THE MARKET STARTS, in the Open confirm: the
 * features that start with the market, and those that stay off with the reason of each (its
 * checks are not passed; it charges people). Nothing is drawn where neither list has a feature.
 */
export function MarketOpenFeatures({ features }: { features: readonly MarketFeature[] }) {
  const { t, tv } = useI18n();
  const { start, stayOff } = featuresOnOpen(features);
  if (start.length === 0 && stayOff.length === 0) return null;
  return (
    <div className="space-y-1 text-sm" data-testid="country-market-confirm-features">
      {start.length === 0 ? null : (
        <p data-testid="country-market-confirm-start">
          {tv("admin.countries.features.startWith", {
            list: start.map((feature) => featureName(feature, t)).join(", "),
          })}
        </p>
      )}
      {stayOff.length === 0 ? null : (
        <p data-testid="country-market-confirm-stay-off">
          {tv("admin.countries.features.stayOff", {
            list: stayOff
              .map(
                ({ feature, reason }) =>
                  `${featureName(feature, t)} (${t(STAYS_OFF_WORDS[reason])})`,
              )
              .join(", "),
          })}
        </p>
      )}
    </div>
  );
}

export default MarketOpenFeatures;
