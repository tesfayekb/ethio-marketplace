import { describe, expect, it } from "vitest";

import { queueOrphans } from "@/server/media/purge-queue";

/**
 * C2b (Part F) — the files a route put before its photo row existed are queued as orphans for the
 * storage-purge job (the one deleter); a key already queued is left as it is.
 */

type Upsert = { rows: unknown; options: unknown };

function fake(error: { message: string } | null) {
  const upserts: Upsert[] = [];
  const tables: string[] = [];
  const service = {
    from: (table: string) => {
      tables.push(table);
      return {
        upsert: async (rows: unknown, options: unknown) => {
          upserts.push({ rows, options });
          return { error };
        },
      };
    },
  };
  return { service: service as unknown as Parameters<typeof queueOrphans>[0], upserts, tables };
}

describe("queueing the files of a refused upload (C2b, Part F)", () => {
  it("PQ-1 each file becomes one orphan row on the queue, a key already queued left as it is", async () => {
    const { service, upserts, tables } = fake(null);
    await queueOrphans(service, [
      { partition: "test-region", key: "test-region/u/l/p/cover.webp" },
      { partition: "test-region", key: "test-region/u/l/p/thumb.webp" },
    ]);
    expect(tables).toEqual(["storage_purges"]);
    expect(upserts).toEqual([
      {
        rows: [
          { partition: "test-region", key: "test-region/u/l/p/cover.webp", reason: "orphan" },
          { partition: "test-region", key: "test-region/u/l/p/thumb.webp", reason: "orphan" },
        ],
        options: { onConflict: "bucket,key", ignoreDuplicates: true },
      },
    ]);
  });

  it("PQ-2 no file writes nothing", async () => {
    const { service, upserts, tables } = fake(null);
    await queueOrphans(service, []);
    expect(tables).toEqual([]);
    expect(upserts).toEqual([]);
  });

  it("PQ-3 a failed write throws by name, so the route logs it", async () => {
    const { service } = fake({ message: "permission denied for table storage_purges" });
    await expect(queueOrphans(service, [{ partition: "test-region", key: "k" }])).rejects.toThrow(
      "storage_purges: permission denied for table storage_purges",
    );
  });
});
