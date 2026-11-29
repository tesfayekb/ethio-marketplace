import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { ObjectRef } from "@/server/media/storage";

/**
 * C2b (Part F, INC-1167) — A STORED FILE'S LIFETIME. A file leaves storage in one way: its key is a
 * row of `storage_purges` and the `storage-purge` job (src/server/jobs/storage-purge.ts) deletes it.
 * The trigger on `listing_photos` queues the files of every photo row that is deleted; this queues
 * the files a route put before its photo row was ever written (a refused or failed upload), as
 * `orphan`. A key already queued is left as it is.
 */
export async function queueOrphans(
  service: SupabaseClient<Database>,
  refs: readonly ObjectRef[],
): Promise<void> {
  if (refs.length === 0) return;
  const { error } = await service.from("storage_purges").upsert(
    refs.map((ref) => ({ partition: ref.partition, key: ref.key, reason: "orphan" })),
    { onConflict: "bucket,key", ignoreDuplicates: true },
  );
  if (error) throw new Error(`storage_purges: ${error.message}`);
}
