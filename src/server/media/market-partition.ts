import { doorRefusal } from "@/lib/door-error";
import { upstreamFailed } from "@/server/answer";
import { versionCache } from "@/server/version-cache";

import { isPartition, type Partition } from "./storage";

/**
 * C2b (Part A, DEC-252) — THE STORAGE PARTITION OF A MARKET, FROM THE REGISTRY.
 *
 * `market_partition(country)` (service-only) answers the market's `storage_partition`, or the typed
 * refusal `badValue:country` for a country that is not a market. The upload route asks it for the
 * ad's `home_country_code`; an ad whose country is not a market is refused there, never given a
 * default partition. One primary-key read per upload, version-cached: the registry has no counter
 * (a partition changes by migration, when its data moves), so the partition is its own version and
 * a changed answer is read again once the entry's window is over.
 */
const partitions = versionCache<string, Partition>({ ttlMs: 60_000, max: 64 });

/** A country's partition, or null when it is not a market; any other failure throws. */
async function readPartition(country: string): Promise<Partition | null> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error, status } = await supabaseAdmin.rpc("market_partition", {
    p_country: country,
  });
  if (error) {
    if (!upstreamFailed(error, status) && doorRefusal(error.message).reason === "badValue:country")
      return null;
    throw new Error(`market_partition: ${error.message}`);
  }
  if (!isPartition(data)) throw new Error("market_partition: an answer outside the shape");
  return data;
}

/**
 * The partition the market's files are stored on, or null for a country that is not a market (a
 * typed absence the route answers); a failed read throws for the route's 500 or 503.
 */
export async function marketPartitionFor(country: string): Promise<Partition | null> {
  const found = await partitions.get(
    country,
    () => readPartition(country),
    async (version) => version,
  );
  return found === null ? null : found.value;
}
