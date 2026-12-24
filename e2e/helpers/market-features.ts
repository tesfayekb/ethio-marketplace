import { adminClient } from "./users";

/**
 * Cursor stage 3 x2 (DEC-720) — A SCRATCH MARKET'S FEATURE, WRITTEN AND READ ONE WAY (K1).
 *
 * A market is born with a row of `market_features` for every feature (the fill trigger), and a
 * door asks `market_feature_on`. A test that needs a feature on (or off) writes that row, never a
 * real market's and never the row for every other market; `on_since` is stamped by the table.
 */

export type MarketFeature = "messages" | "shops" | "paid_ads";

/** Switches `feature` of the scratch market `code`; fails unless exactly its one row was written. */
export async function writeMarketFeature(
  code: string,
  feature: MarketFeature,
  on: boolean,
): Promise<void> {
  const written = await adminClient()
    .from("market_features")
    .update({ state: on ? "on" : "off", own: true })
    .eq("country_code", code)
    .eq("feature", feature)
    .select("feature");
  if (written.error || (written.data ?? []).length !== 1)
    throw new Error(
      `[e2e:market] switching ${feature} of ${code} failed: ${written.error?.message ?? "no row"}`,
    );
}

/** DB truth (J4): the market's row of `feature`; `null` names the row for every other market. */
export async function readMarketFeature(code: string | null, feature: MarketFeature) {
  const query = adminClient()
    .from("market_features")
    .select("state, on_since")
    .eq("feature", feature);
  const read = await (
    code === null ? query.is("country_code", null) : query.eq("country_code", code)
  ).maybeSingle();
  if (read.error)
    throw new Error(`[e2e:market] reading ${feature} of ${code}: ${read.error.message}`);
  return read.data;
}
