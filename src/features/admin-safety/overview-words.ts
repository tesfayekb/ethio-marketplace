import type { MessageKey } from "@/i18n";

/**
 * Stage 2 screens, part A — the Overview's words for the values its door answers. A value the
 * door adds later and these maps lack is drawn as the door wrote it (read through `ownValue`).
 * Object order is the pipeline's display order; an unknown value sorts last.
 */
export const STAGE_KEY: Readonly<Record<string, MessageKey>> = {
  rules: "admin.safety.overview.stage.rules",
  first: "admin.safety.overview.stage.first",
  second: "admin.safety.overview.stage.second",
  apply: "admin.safety.overview.stage.apply",
};

export const BAND_KEY: Readonly<Record<string, MessageKey>> = {
  under_1m: "admin.safety.overview.band.under1m",
  under_10m: "admin.safety.overview.band.under10m",
  under_1h: "admin.safety.overview.band.under1h",
  older: "admin.safety.overview.band.older",
};

export const DECISION_KEY: Readonly<Record<string, MessageKey>> = {
  pass: "admin.safety.overview.decision.pass",
  reduce: "admin.safety.overview.decision.reduce",
  refuse: "admin.safety.overview.decision.refuse",
  hold: "admin.safety.overview.decision.hold",
};

/** The same outcome words as the AI call log; only reserved and no recorded cause are new. */
export const FAILURE_KEY: Readonly<Record<string, MessageKey>> = {
  reserved: "admin.ai.log.outcome.reserved",
  featureOff: "admin.ai.log.outcome.featureOff",
  budget: "admin.ai.log.outcome.budget",
  unavailable: "admin.ai.log.outcome.unavailable",
  timeout: "admin.ai.log.outcome.timeout",
  providerError: "admin.ai.log.outcome.providerError",
  unusableAnswer: "admin.ai.log.outcome.unusableAnswer",
};
