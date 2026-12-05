import type { MessageKey } from "@/i18n";

/** Staff's names for the policy codes on record; an added code draws its code until words join it. */
export const POLICY_WORDS: Readonly<Record<string, MessageKey>> = {
  child_safety: "admin.safety.policy.code.childSafety",
  trafficking: "admin.safety.policy.code.trafficking",
  violence_terror: "admin.safety.policy.code.violenceTerror",
  intimate_no_consent: "admin.safety.policy.code.intimateNoConsent",
  provider_block: "admin.safety.policy.code.providerBlock",
};

export const POLICY_KIND_WORDS = {
  severe: "admin.safety.policy.kind.severe",
  rule: "admin.safety.policy.kind.rule",
  fixable: "admin.safety.policy.kind.fixable",
} as const;

export const POLICY_KIND_HELP = {
  severe: "admin.safety.policy.kindHelp.severe",
  rule: "admin.safety.policy.kindHelp.rule",
  fixable: "admin.safety.policy.kindHelp.fixable",
} as const;
