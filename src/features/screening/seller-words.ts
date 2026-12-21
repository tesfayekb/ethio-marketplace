import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";

/**
 * Stage 2 part C (DEC-440) — THE SELLER'S WORDS FOR A POLICY CODE: our own fixed
 * sentence and one line on how to fix it, for every code the public reader
 * `screening_reasons` can answer (kind `rule` or `fixable`). Never a model's text,
 * never the evidence. A code with no line here (one staff added later) is said by
 * `screening.reason.general`, never by its raw identifier. Read by the seller's
 * result, the appeal and the public page "Why an ad is refused"; the staff map
 * (src/features/admin-safety/policy-words.ts) stays staff-only.
 * Guard: seller-words.census.test.ts against the policy list's seed.
 */
export const SELLER_WORDS = {
  weapons: {
    reason: "screening.reason.weapons",
    fix: "screening.fix.weapons",
    name: "screening.policy.weapons",
  },
  drugs: {
    reason: "screening.reason.drugs",
    fix: "screening.fix.drugs",
    name: "screening.policy.drugs",
  },
  khat: {
    reason: "screening.reason.khat",
    fix: "screening.fix.khat",
    name: "screening.policy.khat",
  },
  prescription_medicines: {
    reason: "screening.reason.prescription_medicines",
    fix: "screening.fix.prescription_medicines",
    name: "screening.policy.prescription_medicines",
  },
  health_claims: {
    reason: "screening.reason.health_claims",
    fix: "screening.fix.health_claims",
    name: "screening.policy.health_claims",
  },
  alcohol_tobacco: {
    reason: "screening.reason.alcohol_tobacco",
    fix: "screening.fix.alcohol_tobacco",
    name: "screening.policy.alcohol_tobacco",
  },
  currency_trading: {
    reason: "screening.reason.currency_trading",
    fix: "screening.fix.currency_trading",
    name: "screening.policy.currency_trading",
  },
  money_transfer: {
    reason: "screening.reason.money_transfer",
    fix: "screening.fix.money_transfer",
    name: "screening.policy.money_transfer",
  },
  wildlife: {
    reason: "screening.reason.wildlife",
    fix: "screening.fix.wildlife",
    name: "screening.policy.wildlife",
  },
  heritage: {
    reason: "screening.reason.heritage",
    fix: "screening.fix.heritage",
    name: "screening.policy.heritage",
  },
  adult: {
    reason: "screening.reason.adult",
    fix: "screening.fix.adult",
    name: "screening.policy.adult",
  },
  documents: {
    reason: "screening.reason.documents",
    fix: "screening.fix.documents",
    name: "screening.policy.documents",
  },
  gambling: {
    reason: "screening.reason.gambling",
    fix: "screening.fix.gambling",
    name: "screening.policy.gambling",
  },
  counterfeit: {
    reason: "screening.reason.counterfeit",
    fix: "screening.fix.counterfeit",
    name: "screening.policy.counterfeit",
  },
  pirated: {
    reason: "screening.reason.pirated",
    fix: "screening.fix.pirated",
    name: "screening.policy.pirated",
  },
  stolen: {
    reason: "screening.reason.stolen",
    fix: "screening.fix.stolen",
    name: "screening.policy.stolen",
  },
  land_et: {
    reason: "screening.reason.land_et",
    fix: "screening.fix.land_et",
    name: "screening.policy.land_et",
  },
  human_body: {
    reason: "screening.reason.human_body",
    fix: "screening.fix.human_body",
    name: "screening.policy.human_body",
  },
  hacking_tools: {
    reason: "screening.reason.hacking_tools",
    fix: "screening.fix.hacking_tools",
    name: "screening.policy.hacking_tools",
  },
  personal_data: {
    reason: "screening.reason.personal_data",
    fix: "screening.fix.personal_data",
    name: "screening.policy.personal_data",
  },
  work_abroad: {
    reason: "screening.reason.work_abroad",
    fix: "screening.fix.work_abroad",
    name: "screening.policy.work_abroad",
  },
  scam: {
    reason: "screening.reason.scam",
    fix: "screening.fix.scam",
    name: "screening.policy.scam",
  },
  deceptive: {
    reason: "screening.reason.deceptive",
    fix: "screening.fix.deceptive",
    name: "screening.policy.deceptive",
  },
  hate_harassment: {
    reason: "screening.reason.hate_harassment",
    fix: "screening.fix.hate_harassment",
    name: "screening.policy.hate_harassment",
  },
  wrong_category: {
    reason: "screening.reason.wrong_category",
    fix: "screening.fix.wrong_category",
    name: "screening.policy.wrong_category",
  },
  contact_in_text: {
    reason: "screening.reason.contact_in_text",
    fix: "screening.fix.contact_in_text",
    name: "screening.policy.contact_in_text",
  },
  not_an_ad: {
    reason: "screening.reason.not_an_ad",
    fix: "screening.fix.not_an_ad",
    name: "screening.policy.not_an_ad",
  },
} as const satisfies Record<string, { reason: MessageKey; fix: MessageKey; name: MessageKey }>;

export const GENERAL_REASON: MessageKey = "screening.reason.general";

/** A code's two keys, or null for a code with no words (said by GENERAL_REASON). */
export function sellerWords(code: string): { reason: MessageKey; fix: MessageKey } | null {
  return ownValue(SELLER_WORDS, code) ?? null;
}

/**
 * LX1 part 3 — a policy's short name (a few words that speak of no ad), for a strike's row on
 * either track; null for a code with no words (a severe code, one staff added later), which the
 * row says with its own general line, never the raw code.
 */
export function policyName(code: string): MessageKey | null {
  return ownValue(SELLER_WORDS, code)?.name ?? null;
}
