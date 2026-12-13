import { inScratchNamespace } from "./scratch";

/**
 * INC-1590 (Stage 2 b12) — A SCRATCH STAFF ACCOUNT'S SCOPED BASE ROLE GOES WITH ITS ACCOUNT, BEFORE
 * THE MARKET.
 *
 * A scratch market's remover (`removeScratchMarketRows`, e2e/helpers/scratch-market-rows.ts) deletes
 * the `user_roles` rows scoped to the market. A base `user` role row is protected while its account
 * exists (`user_roles_protect`: "base user role cannot be removed"), so a stale market whose scratch
 * staff account kept its base role scoped to it stopped the setup's reaper at that step, and the
 * market stayed (the nightly of 12 December; QM, XC and XK on ethio-staging). The account is the
 * harness's own — its e-mail is in the scratch namespace — so the reaper removes the ACCOUNT first
 * (the role row goes with it, which the trigger allows once the account is gone) and then the market.
 *
 * Pure (imports only the scratch namespace's one reading): it plans, the setup deletes. A holder whose
 * e-mail is not in the namespace — a person's account, or one that cannot be read — is never planned
 * for deletion: it is REFUSED, and the setup stops naming it.
 */
export interface ScopedBaseHolder {
  userId: string;
  /** The account's e-mail; undefined when the account has none or could not be read. */
  email: string | undefined;
}

export interface ScopedBaseReapPlan {
  /** The scratch accounts to remove, once each, in the order they came. */
  accounts: string[];
  /** The holders that are not scratch accounts: never removed. */
  refused: string[];
}

export function planScopedBaseReap(holders: readonly ScopedBaseHolder[]): ScopedBaseReapPlan {
  const accounts: string[] = [];
  const refused: string[] = [];
  for (const holder of holders) {
    const into = inScratchNamespace(holder.email) ? accounts : refused;
    if (!into.includes(holder.userId)) into.push(holder.userId);
  }
  return { accounts, refused };
}
