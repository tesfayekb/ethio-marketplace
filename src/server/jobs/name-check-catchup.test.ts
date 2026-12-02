import { beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

/**
 * Cursor bundle C11, item 3 (INC-1383) — THE SELLER-NAME CATCH-UP READS ITS TWO BOOLEAN DOORS
 * THROUGH A SHAPE CHECK. `job_lease_take` and `name_check_mark` answer a boolean; any other answer
 * fails the run (`failed`, `server_error`, the lease released, the run finished) and is never read
 * as `busy` or as a name that changed. The service client is a counted fake; the gateway answers a
 * clean name.
 */

const state = {
  rpc: [] as string[],
  lease: true as unknown,
  mark: true as unknown,
  finished: [] as Array<Record<string, unknown>>,
  logs: [] as string[],
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.logs.push(errorText(error));
  },
}));

vi.mock("@/server/ai/gateway", () => ({
  aiCall: async () => ({ ok: true, value: { imitates: false } }),
}));

const batch = [{ profile_id: "p-1", subject: "alias", checked_text: "a name" }];

const admin = {
  rpc: async (name: string, args?: Record<string, unknown>) => {
    state.rpc.push(name);
    if (name === "job_pause_read") return { data: { paused: false }, error: null };
    if (name === "job_lease_take") return { data: state.lease, error: null };
    if (name === "name_check_mark") return { data: state.mark, error: null };
    if (name === "job_run_finish") state.finished.push(args ?? {});
    return { data: true, error: null };
  },
  from: () => {
    const select = {
      eq: () => select,
      order: () => select,
      limit: async () => ({ data: batch, error: null }),
    };
    return { select: () => select };
  },
};

const { runNameCheckCatchup } = await import("@/server/jobs/name-check-catchup");
const run = () => runNameCheckCatchup(admin as never, "run-1", { holder: "holder-1" });

beforeEach(() => {
  state.rpc = [];
  state.lease = true;
  state.mark = true;
  state.finished = [];
  state.logs = [];
});

describe("the seller-name catch-up's boolean doors (INC-1383)", () => {
  it("NCC-1 a boolean lease and mark answer as before: a taken lease counts the clean name, a false mark counts none", async () => {
    expect(await run()).toMatchObject({ outcome: "ok", asked: 1, clean: 1 });
    state.mark = false;
    expect(await run()).toMatchObject({ outcome: "ok", asked: 1, clean: 0 });
    state.lease = false;
    expect(await run()).toMatchObject({ outcome: "busy", asked: 0 });
  });

  it.each([
    ["an empty list", []],
    ["null", null],
    ["the text true", "true"],
    ["the number one", 1],
  ])("NCC-2 a lease answered as %s fails the run and is never 'busy'", async (_name, answer) => {
    state.lease = answer;
    const result = await run();
    expect(result).toMatchObject({ outcome: "failed", reason: "server_error", asked: 0 });
    // The lease was never taken, so none is released; the run is still finished.
    expect(state.rpc).not.toContain("job_lease_release");
    expect(state.finished).toHaveLength(1);
    expect(state.logs.join("\n")).toContain("job_lease_take: answer out of shape");
  });

  it.each([
    ["an empty list", []],
    ["null", null],
    ["the text true", "true"],
    ["the number one", 1],
  ])(
    "NCC-3 a mark answered as %s fails the run, releases the lease and counts nothing",
    async (_name, answer) => {
      state.mark = answer;
      const result = await run();
      expect(result).toMatchObject({ outcome: "failed", reason: "server_error", clean: 0 });
      expect(state.rpc).toContain("job_lease_release");
      expect(state.finished).toHaveLength(1);
      expect(state.logs.join("\n")).toContain("name_check_mark: answer out of shape");
    },
  );
});
