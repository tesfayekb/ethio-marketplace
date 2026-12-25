import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";

import type { FeatureState, MarketFeature, StaysOffReason } from "./market-readiness";

/** lovable-lx2 part 1 (DEC-720) — the features the site has names for, by their own keys. */
const NAMES: Readonly<Record<string, MessageKey>> = {
  messages: "admin.countries.features.name.messages",
  shops: "admin.countries.features.name.shops",
  paid_ads: "admin.countries.features.name.paid_ads",
};

/** One line of what each named feature does. */
const LINES: Readonly<Record<string, MessageKey>> = {
  messages: "admin.countries.features.line.messages",
  shops: "admin.countries.features.line.shops",
  paid_ads: "admin.countries.features.line.paid_ads",
};

export const FEATURE_STATE_WORDS: Readonly<Record<FeatureState, MessageKey>> = {
  not_ready: "admin.countries.features.state.not_ready",
  off: "admin.countries.features.state.off",
  on: "admin.countries.features.state.on",
};

export const STAYS_OFF_WORDS: Readonly<Record<StaysOffReason, MessageKey>> = {
  notReady: "admin.countries.features.reason.notReady",
  charges: "admin.countries.features.reason.charges",
};

/**
 * A feature's name. One the site does not know yet draws its key's plain form (its underscores as
 * spaces), never nothing: the list of features is the door's, not this file's.
 */
export function featureName(feature: MarketFeature, t: (key: MessageKey) => string): string {
  const key = ownValue(NAMES, feature.feature);
  return key === undefined ? feature.feature.replaceAll("_", " ") : t(key);
}

/** The line of what a feature does; null for one the site has no line for. */
export function featureLine(feature: MarketFeature): MessageKey | null {
  return ownValue(LINES, feature.feature) ?? null;
}
