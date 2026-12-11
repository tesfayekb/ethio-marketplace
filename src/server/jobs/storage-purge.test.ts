import { beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

/**
 * C2b (Part F, INC-1167) — SP: THE STORAGE PURGE, the one deleter of stored photo files. The service
 * client is a counted fake; the storage adapter is the real one over its `remove`, so a file that is
 * not there counts as deleted as the adapter says, and a failure keeps its row with its code.
 */

type Row = { id: string; partition: string; key: string; attempts: number };

const state = {
  rows: [] as Row[],
  rpc: [] as string[],
  removed: [] as string[],
  updates: [] as Array<{ id: string; values: Record<string, unknown> }>,
  deletedIds: [] as string[],
  /** The lease door's answer: a boolean, or a value out of shape (SPG-9). */
  leaseFree: true as unknown,
  readError: null as { message: string } | null,
  deleteError: null as { message: string } | null,
  /** Per key: what the storage API answers to a remove (default: success). */
  removeAnswer: new Map<string, { message: string } | null>(),
  logs: [] as string[],
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.logs.push(errorText(error));
  },
}));

const admin = {
  rpc: async (name: string) => {
    state.rpc.push(name);
    if (name === "job_lease_take") return { data: state.leaseFree, error: null };
    return { data: true, error: null };
  },
  storage: {
    from: () => ({
      remove: async (keys: string[]) => {
        state.removed.push(...keys);
        const [key = ""] = keys;
        return { data: [], error: state.removeAnswer.get(key) ?? null };
      },
    }),
  },
  from: (table: string) => {
    if (table !== "storage_purges") throw new Error(`unexpected table ${table}`);
    const select = {
      order: () => select,
      limit: async () => ({
        data: state.readError ? null : state.rows,
        error: state.readError,
      }),
    };
    return {
      select: () => select,
      update: (values: Record<string, unknown>) => ({
        eq: async (_column: string, id: string) => {
          state.updates.push({ id, values });
          return { error: null };
        },
      }),
      delete: () => ({
        in: async (_column: string, ids: string[]) => {
          state.deletedIds.push(...ids);
          return { error: state.deleteError };
        },
      }),
    };
  },
};

const { runStoragePurge, failureCode, BATCH } = await import("@/server/jobs/storage-purge");
const run = (deps?: Parameters<typeof runStoragePurge>[2]) =>
  runStoragePurge(admin as never, "run-1", deps);

const row = (id: string, attempts = 0): Row => ({
  id,
  partition: "test-region",
  key: `test-region/u/l/${id}/cover.webp`,
  attempts,
});

beforeEach(() => {
  state.rows = [];
  state.rpc = [];
  state.removed = [];
  state.updates = [];
  state.deletedIds = [];
  state.leaseFree = true;
  state.readError = null;
  state.deleteError = null;
  state.removeAnswer = new Map();
  state.logs = [];
});

describe("the storage purge (C2b, Part F)", () => {
  it("SPG-1 every queued file is deleted through the adapter, its row removed, the lease taken and released, the run finished once", async () => {
    state.rows = [row("a"), row("b")];
    expect(await run()).toEqual({
      outcome: "ok",
      reason: null,
      asked: 2,
      clean: 2,
      imitates: 0,
      unavailable: 0,
    });
    expect(state.removed).toEqual([row("a").key, row("b").key]);
    expect(state.deletedIds).toEqual(["a", "b"]);
    expect(state.rpc).toEqual(["job_lease_take", "job_lease_release", "job_run_finish"]);
  });

  it("SPG-2 a file the storage API no longer has counts as deleted: its row goes", async () => {
    // The adapter answers success for a key that is not there; the job removes the row.
    state.rows = [row("gone")];
    state.removeAnswer.set(row("gone").key, null);
    const result = await run();
    expect(result.clean).toBe(1);
    expect(state.deletedIds).toEqual(["gone"]);
    expect(state.updates).toEqual([]);
  });

  it("SPG-3 a failed delete keeps its row with the attempt counted and a bounded code, and the others still go", async () => {
    state.rows = [row("bad", 2), row("good")];
    state.removeAnswer.set(row("bad").key, { message: "upstream returned 503" });
    const result = await run();
    expect(result).toMatchObject({ outcome: "ok", asked: 2, clean: 1, unavailable: 1 });
    expect(state.updates).toEqual([
      { id: "bad", values: { attempts: 3, last_error: "status_503" } },
    ]);
    expect(state.deletedIds).toEqual(["good"]);
    // Neither the key nor the provider's text reaches the row or the log of the attempt.
    expect(JSON.stringify(state.updates)).not.toContain("test-region/u/l");
  });

  it("SPG-4 a lease held by another run answers busy and reads and deletes nothing", async () => {
    state.leaseFree = false;
    state.rows = [row("a")];
    expect(await run()).toMatchObject({ outcome: "busy", asked: 0 });
    expect(state.removed).toEqual([]);
    expect(state.rpc).toEqual(["job_lease_take", "job_run_finish"]);
  });

  it("SPG-9 a lease answer that is not a boolean fails the run and reads nothing (INC-1383, through the one job core)", async () => {
    state.leaseFree = "yes";
    state.rows = [row("a")];
    expect(await run()).toMatchObject({ outcome: "failed", reason: "server_error", asked: 0 });
    expect(state.removed).toEqual([]);
    expect(state.rpc).toEqual(["job_lease_take", "job_run_finish"]);
  });

  it("SPG-5 no new file starts after the time cap, and the run says why", async () => {
    state.rows = [row("a"), row("b"), row("c")];
    let at = 0;
    const result = await run({ now: () => (at += 30_000) });
    expect(result).toMatchObject({ outcome: "ok", reason: "time_cap", asked: 1, clean: 1 });
    expect(state.deletedIds).toEqual(["a"]);
  });

  it("SPG-6 a failed queue read ends the run failed by name, the lease released and the run finished", async () => {
    state.readError = { message: "permission denied for table storage_purges" };
    expect(await run()).toMatchObject({ outcome: "failed", reason: "read_failed" });
    expect(state.rpc).toEqual(["job_lease_take", "job_lease_release", "job_run_finish"]);
    expect(state.logs.join("\n")).toContain("storage_purges read");
  });

  it("SPG-7 a queue delete that fails ends the run failed by name; the files are already gone and are retried as missing", async () => {
    state.rows = [row("a")];
    state.deleteError = { message: "canceling statement due to statement timeout" };
    expect(await run()).toMatchObject({
      outcome: "failed",
      reason: "queue_delete_failed",
      clean: 1,
    });
  });

  it("SPG-8 the failure code is a provider status or a fixed word, and the batch is bounded", () => {
    expect(failureCode(new Error("r2 delete k: 500"))).toBe("status_500");
    expect(failureCode(new Error("storage delete k: socket hang up"))).toBe("delete_failed");
    expect(failureCode("anything 404 at all")).toBe("status_404");
    expect(BATCH).toBe(100);
  });
});
