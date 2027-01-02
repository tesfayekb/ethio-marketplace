import { isStepUpRequiredError } from "@/features/auth/mfa/mfa-service";
import { refusalCode } from "@/lib/refusal";

import { markMarketFeatureReady, setMarketFeature } from "./countries-service";
import type { FeatureState, MarketFeature, MarketRow } from "./market-readiness";

/**
 * lovable-lset11 (INC-1820, DEC-720) — ONE FEATURE IN MANY MARKETS. The doors change one market at a
 * time, each with its note; this asks them in turn for the markets a person ticked, with one note.
 */

/** A market the change would touch, with whether its checks are marked as passed on the way. */
export interface ManyTarget {
  code: string;
  /** The checks are not passed yet: turning on marks them first (`admin_market_feature_ready`). */
  ready: boolean;
}

export interface ManyFailure {
  code: string;
  error: unknown;
}

const stateOf = (row: MarketRow, feature: string): FeatureState | undefined =>
  row.features.find((one) => one.feature === feature)?.state;

/** The features offered: every one an open market has that charges nobody, each once. */
export function manyFeatures(markets: readonly MarketRow[]): MarketFeature[] {
  const seen = new Map<string, MarketFeature>();
  for (const market of markets)
    if (market.status === "open")
      for (const one of market.features)
        if (!one.charges && !seen.has(one.feature)) seen.set(one.feature, one);
  return [...seen.values()];
}

/** The open markets in which the change would change something; the rest have it so already. */
export function manyTargets(
  markets: readonly MarketRow[],
  feature: string,
  on: boolean,
): ManyTarget[] {
  return markets.flatMap((market) => {
    const state = market.status === "open" ? stateOf(market, feature) : undefined;
    const touched = on ? state === "not_ready" || state === "off" : state === "on";
    return touched ? [{ code: market.countryCode, ready: on && state === "not_ready" }] : [];
  });
}

/** An act somebody already did is done: the change goes on. */
async function unlessDone(act: () => Promise<void>): Promise<void> {
  try {
    await act();
  } catch (error) {
    if (refusalCode(error) !== "nothingChanged") throw error;
  }
}

/**
 * The change, one market after the other. A market that is refused is kept with its reason and the
 * next one is asked; only an owed second step stops the whole, so that the one guard asks for it and
 * begins again (what is done answers `nothingChanged` then, which is no failure).
 */
export async function changeFeatureInMarkets({
  targets,
  feature,
  on,
  note,
  onEach,
}: {
  targets: readonly ManyTarget[];
  feature: string;
  on: boolean;
  note: string;
  /** How many markets have been asked so far. */
  onEach: (asked: number) => void;
}): Promise<ManyFailure[]> {
  const failures: ManyFailure[] = [];
  let asked = 0;
  onEach(asked);
  for (const { code, ready } of targets) {
    try {
      if (ready) await unlessDone(() => markMarketFeatureReady({ code, feature, note }));
      await unlessDone(() => setMarketFeature({ code, feature, on, note }));
    } catch (error) {
      if (isStepUpRequiredError(error)) throw error;
      failures.push({ code, error });
    }
    asked += 1;
    onEach(asked);
  }
  return failures;
}
