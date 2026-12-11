import type { MessageKey } from "@/i18n";
import { badValueWords } from "@/lib/bad-value-words";
import { parseNumber } from "@/lib/parse-input";
import { authKey } from "@/lib/query-keys";
import { readFailed } from "@/lib/reader-failure";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { getSupabase, rpc } from "@/lib/supabase-door";
import type { DoorFamily } from "@/lib/door-family";
import { readRefusal } from "@/lib/refusal";

/**
 * Bundle 16 turn R2 (D174 3, D175 2) — THE RENEW SETTINGS as `listing_policy` holds
 * them (one row): whether a seller may renew an expired ad, and the days a renewal
 * gives. The reader, the days box's rule and the door's refusal in words, for the
 * Settings dialog (`ListingSettings`).
 */

export interface ListingPolicy {
  renewAllowed: boolean;
  renewDays: number;
}

export const POLICY_KEY = authKey("listing-policy");

/** The row as the door holds it, or null on any mismatch (F4). */
export function parsePolicy(value: unknown): ListingPolicy | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const days = row["renew_days"];
  if (typeof row["renew_allowed"] !== "boolean") return null;
  if (typeof days !== "number" || !Number.isInteger(days) || days < 1 || days > 365) return null;
  return { renewAllowed: row["renew_allowed"], renewDays: days };
}

/** The days the box holds: a whole number from 1 to 365, or null. */
export function daysOf(text: string): number | null {
  const parsed = parseNumber(text, { integer: true, min: 1, max: 365 });
  return parsed.kind === "number" ? parsed.value : null;
}

/** The renew settings' words: the days box's line for a bad day count, else "failed". */
const POLICY_REFUSALS = {
  words: {},
  generic: "admin.listings.settings.failed",
} as const satisfies DoorFamily<{
  doors: "admin_set_listing_policy";
  unreachable: {
    badValue: "handled elsewhere: POLICY_BAD_VALUES words the door's one field, renew_days";
  };
}>;

const POLICY_BAD_VALUES = {
  renew_days: "admin.listings.settings.daysHelp",
} as const satisfies Record<string, MessageKey>;

/** The door's refusal (`code[:detail]`), in the admin's words. */
export function settingsErrorKey(refusal: unknown): MessageKey {
  return badValueWords(refusal, POLICY_BAD_VALUES) ?? readRefusal(refusal, POLICY_REFUSALS).key;
}

/**
 * INC-1567 (b) — the renew settings' row, read through the door seam (the component calls no door itself, DW-9).
 */
export async function readPolicy(): Promise<ListingPolicy> {
  let client: Awaited<ReturnType<typeof getSupabase>>;
  try {
    client = await getSupabase();
  } catch (failure) {
    // A failed download of the client says so through the one on-demand mechanism (INC-911).
    reportOnDemandFailure("the listing settings", failure);
    throw failure;
  }
  const { data, error } = await client
    .from("listing_policy")
    .select("renew_allowed, renew_days")
    .maybeSingle();
  if (error) throw readFailed(error);
  const policy = parsePolicy(data);
  if (policy === null) throw new Error("listing_policy: malformed answer");
  return policy;
}

/** INC-1567 (b) — the renew settings saved through `admin_set_listing_policy`; a refusal throws its read. */
export async function setListingPolicy(renewAllowed: boolean, renewDays: number): Promise<void> {
  const { error } = await rpc("admin_set_listing_policy", {
    p_renew_allowed: renewAllowed,
    p_renew_days: renewDays,
  });
  if (error) throw readFailed(error);
}
