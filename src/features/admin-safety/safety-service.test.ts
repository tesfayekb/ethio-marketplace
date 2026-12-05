import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";
import { fetchSafetyOverview, safetyOverviewOf } from "./safety-service";

beforeEach(() => state.rpc.mockReset());

describe("SAF-S the area's service", () => {
  it("SAF-S1 the overview's answer is read field by field", () => {
    const read = safetyOverviewOf(OVERVIEW_ANSWER);
    expect(read.jobsWaiting).toEqual([{ stage: "rules", band: "under_1m", count: 3 }]);
    expect(read.jobsFailed.count).toBe(1);
    expect(read.jobsFailed.rows[0]?.failure).toBe("<b>provider timed out</b>");
    expect(read.automaticShare7d).toBe(0.75);
    expect(read.held).toEqual({ count: 2, oldestSeconds: 7200 });
    expect(read.appealsForPerson).toEqual({ count: 0, oldestSeconds: null });
    expect(read.siteSwitch).toBe(false);
    expect(read.markets).toEqual([{ country: "ZZ", on: true }]);
    expect(read.passMarksSet).toBe(false);
  });

  it("SAF-S2 an answer out of shape is a typed failure, never zeros", () => {
    for (const bad of [
      null,
      [],
      { ...OVERVIEW_ANSWER, pass_marks_set: "yes" },
      { ...OVERVIEW_ANSWER, jobs_waiting: {} },
      { ...OVERVIEW_ANSWER, held: { count: -1, oldest_seconds: null } },
      { ...OVERVIEW_ANSWER, switches: { site: 1, markets: [] } },
      { ...OVERVIEW_ANSWER, automatic_share_7d: 3 },
    ]) {
      expect(() => safetyOverviewOf(bad)).toThrow(ReaderError);
    }
  });

  it("SAF-S3 the overview calls its door alone; a refused read is thrown as a typed failure", async () => {
    state.rpc.mockResolvedValueOnce({ data: OVERVIEW_ANSWER, error: null });
    await expect(fetchSafetyOverview()).resolves.toMatchObject({ blocked1d: 1 });
    expect(state.rpc).toHaveBeenCalledWith("admin_screening_overview", undefined);
    state.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "permissionDenied", code: "P0001" },
    });
    await expect(fetchSafetyOverview()).rejects.toBeInstanceOf(ReaderError);
  });
});
