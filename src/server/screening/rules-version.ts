import { createHash } from "node:crypto";
import { taskStamp } from "@/server/ai/gateway";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — THE CODE'S HALF OF THE RULES VERSION, from one
 * function. Every verdict is recorded under a version that names the rules as they stood at the
 * claim: the claim door adds the policy's own half (`screening_rules_version`, a plus sign and the
 * market's policy version), so a standing decision is reused only while BOTH halves are unchanged.
 *
 * This half is: the rules constant (the rules check, the cleaning, the masking and the judge's
 * material — the RULES MODULES), the three tasks' versions, and eight hexadecimal characters of the
 * sha256 of the three model identifiers a call made now would use (`taskStamp`). A change of any of
 * them is a new version and re-judges what was judged under the old. At most 40 characters (the
 * claim door's bound): `c<n>.f<n>.s<n>.a<n>.<8 hex>`.
 *
 * Stage 2 B3, Part B: the half names the THIRD task too, the appeal's (`screening_appeal`): a new
 * task is a new rules version (the work pack's law 9). Its version stands as `a<n>` and its model
 * joins the digest.
 *
 * `RULES_CONSTANT` is raised whenever the text of a rules module changes: the record
 * `scripts/conformance/screening-rules-hash.txt` fails the commit that changes the text and not the
 * constant (scripts/conformance/screening-rules.test.ts).
 */
export const RULES_CONSTANT = 4;

/** Eight hexadecimal characters of the sha256 of the three model identifiers. */
export function modelsDigest(firstModel: string, secondModel: string, appealModel: string): string {
  return createHash("sha256")
    .update(`${firstModel}\n${secondModel}\n${appealModel}`)
    .digest("hex")
    .slice(0, 8);
}

/** The code's half of the rules version, for the models a call made now would use. */
export function codeRulesVersion(): string {
  const first = taskStamp("screening_first");
  const second = taskStamp("screening_second");
  const appeal = taskStamp("screening_appeal");
  return `c${RULES_CONSTANT}.f${first.version}.s${second.version}.a${appeal.version}.${modelsDigest(first.model, second.model, appeal.model)}`;
}
