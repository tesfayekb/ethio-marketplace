import { policyName } from "@/features/screening/seller-words";
import type { MessageKey } from "@/i18n";

/** A strike's rule in a few words, or the general line for a code with no name (never the raw code). */
export function strikeReason(code: string): MessageKey {
  return policyName(code) ?? "standing.reason.general";
}
