import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";
import {
  fetchSafetyDials,
  fetchSafetyOverview,
  fetchSafetyPolicy,
  openScreeningMarket,
  safetyDialsOf,
  safetyOverviewOf,
  safetyPolicyOf,
  safetyRefusalOf,
  sealSafetyDial,
  setSafetyDial,
  setSafetyPolicy,
  stopScreening,
} from "./safety-service";

const DIALS = [
  {
    dial: "tries.max",
    country: null,
    is_switch: false,
    sealed: true,
    private: false,
    value: 3,
    floor: 1,
    ceiling: 5,
  },
  {
    dial: "first.pass_mark.new",
    country: null,
    is_switch: false,
    sealed: false,
    private: true,
    set: false,
  },
];

beforeEach(() => state.rpc.mockReset());

describe("SAF-S the area's service", () => {
  it("SAF-S1 the overview's answer is read field by field uf:A31.3", () => {
    const read = safetyOverviewOf(OVERVIEW_ANSWER);
    expect(read.jobsWaiting).toEqual([{ stage: "rules", band: "under_1m", count: 3 }]);
    expect(read.jobsFailed.count).toBe(1);
    expect(read.jobsFailed.rows[0]?.failure).toBe("providerError");
    expect(read.automaticShare7d).toBe(0.75);
    expect(read.held).toEqual({ count: 2, oldestSeconds: 7200 });
    expect(read.appealsForPerson).toEqual({ count: 0, oldestSeconds: null });
    expect(read.siteSwitch).toBe(false);
    expect(read.markets).toEqual([{ country: "ZZ", on: true }]);
    expect(read.passMarksSet).toBe(false);
  });

  it("SAF-S2 an answer out of shape, including a numeric string or an empty failure, is a typed failure, never zeros uf:A31.7", () => {
    for (const bad of [
      null,
      [],
      { ...OVERVIEW_ANSWER, pass_marks_set: "yes" },
      { ...OVERVIEW_ANSWER, jobs_waiting: {} },
      { ...OVERVIEW_ANSWER, held: { count: -1, oldest_seconds: null } },
      { ...OVERVIEW_ANSWER, held: { count: "", oldest_seconds: null } },
      { ...OVERVIEW_ANSWER, switches: { site: 1, markets: [] } },
      { ...OVERVIEW_ANSWER, automatic_share_7d: 3 },
      {
        ...OVERVIEW_ANSWER,
        jobs_failed: {
          count: 1,
          rows: [{ ...OVERVIEW_ANSWER.jobs_failed.rows[0], failure: "" }],
        },
      },
    ]) {
      expect(() => safetyOverviewOf(bad)).toThrow(ReaderError);
    }
  });

  it("SAF-S3 the overview calls its door alone; a refused read is thrown as a typed failure uf:A31.7", async () => {
    state.rpc.mockResolvedValueOnce({ data: OVERVIEW_ANSWER, error: null });
    await expect(fetchSafetyOverview()).resolves.toMatchObject({ blocked1d: 1 });
    expect(state.rpc).toHaveBeenCalledWith("admin_screening_overview", undefined);
    state.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "permissionDenied", code: "P0001" },
    });
    await expect(fetchSafetyOverview()).rejects.toBeInstanceOf(ReaderError);
  });

  it("SAF-S4 dials read numbers only when the answer carries them; a private answer carries only set", async () => {
    expect(safetyDialsOf(DIALS)).toEqual([
      {
        dial: "tries.max",
        country: null,
        isSwitch: false,
        sealed: true,
        private: false,
        numbers: true,
        value: 3,
        floor: 1,
        ceiling: 5,
      },
      {
        dial: "first.pass_mark.new",
        country: null,
        isSwitch: false,
        sealed: false,
        private: true,
        numbers: false,
        set: false,
      },
    ]);
    state.rpc.mockResolvedValueOnce({ data: DIALS, error: null });
    await expect(fetchSafetyDials()).resolves.toHaveLength(2);
    expect(state.rpc).toHaveBeenCalledWith("admin_screening_dials", undefined);
  });

  it("SAF-S5 a dial answer with a numeric string, mixed private fields or a bad flag is out of shape", () => {
    for (const bad of [
      [{ ...DIALS[0], value: "3" }],
      [{ ...DIALS[1], value: 0 }],
      [{ ...DIALS[0], sealed: "yes" }],
      {},
    ]) {
      expect(() => safetyDialsOf(bad)).toThrow(ReaderError);
    }
  });

  it("SAF-S7 reason and dialing refusals use the area's own next steps", () => {
    expect(safetyRefusalOf({ message: "noteRequired" })).toBe(
      "admin.safety.confirm.reasonRequired",
    );
    expect(safetyRefusalOf({ message: "noteTooLong" })).toBe("admin.safety.confirm.reasonTooLong");
    expect(safetyRefusalOf({ message: "badValue:value" })).toBe(
      "admin.safety.dials.error.badValue",
    );
    expect(safetyRefusalOf({ message: "badValue:limits" })).toBe(
      "admin.safety.dials.error.badLimits",
    );
  });

  it("SAF-S6 the two writes send their door's own arguments and accept only its ok answer", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await setSafetyDial({ dial: "tries.max", country: "ZZ", value: 4, reason: "why" });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_screening_dial", {
      p_dial: "tries.max",
      p_country: "ZZ",
      p_value: 4,
      p_reason: "why",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await sealSafetyDial({
      dial: "first.pass_mark.new",
      value: 0.5,
      floor: 0,
      ceiling: 1,
      reason: "why",
    });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_seal_screening_dial", {
      p_dial: "first.pass_mark.new",
      p_value: 0.5,
      p_floor: 0,
      p_ceiling: 1,
      p_reason: "why",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: false }, error: null });
    await expect(
      setSafetyDial({ dial: "tries.max", country: null, value: 4, reason: "why" }),
    ).rejects.toBeInstanceOf(ReaderError);
  });

  it("SAF-S8 policy entries keep their closed kind and market; a bad entry is a typed failure", async () => {
    const entries = [
      { code: "child_safety", kind: "severe", country: null, active: true },
      { code: "scratch_rule", kind: "rule", country: "ZZ", active: false },
    ];
    expect(safetyPolicyOf(entries)).toEqual(entries);
    state.rpc.mockResolvedValueOnce({ data: entries, error: null });
    await expect(fetchSafetyPolicy()).resolves.toHaveLength(2);
    expect(state.rpc).toHaveBeenCalledWith("admin_screening_policy", undefined);
    for (const bad of [
      {},
      [{ ...entries[0], kind: "other" }],
      [{ ...entries[0], active: "yes" }],
      [{ ...entries[0], country: 2 }],
    ]) {
      expect(() => safetyPolicyOf(bad)).toThrow(ReaderError);
    }
  });

  it("SAF-S9 the policy writer sends one whole code and accepts only the same code back", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, code: "scratch_rule" }, error: null });
    await setSafetyPolicy({
      code: "scratch_rule",
      kind: "fixable",
      country: "ZZ",
      active: false,
      reason: "why",
    });
    expect(state.rpc).toHaveBeenCalledWith("admin_set_screening_policy", {
      p_code: "scratch_rule",
      p_kind: "fixable",
      p_country: "ZZ",
      p_active: false,
      p_reason: "why",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, code: "another" }, error: null });
    await expect(
      setSafetyPolicy({
        code: "scratch_rule",
        kind: "rule",
        country: null,
        active: true,
        reason: "why",
      }),
    ).rejects.toBeInstanceOf(ReaderError);
  });

  it("SAF-S10 stop accepts a JSON number, never a numeric string", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, closed: 2 }, error: null });
    await expect(stopScreening("why")).resolves.toBe(2);
    expect(state.rpc).toHaveBeenCalledWith("admin_stop_screening", { p_reason: "why" });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, closed: "2" }, error: null });
    await expect(stopScreening("why")).rejects.toBeInstanceOf(ReaderError);
  });

  it("SAF-S11 opening sends the listed market and accepts only that market back", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, country: "ZZ" }, error: null });
    await openScreeningMarket("ZZ", "why");
    expect(state.rpc).toHaveBeenCalledWith("admin_open_screening_market", {
      p_country: "ZZ",
      p_reason: "why",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, country: "XX" }, error: null });
    await expect(openScreeningMarket("ZZ", "why")).rejects.toBeInstanceOf(ReaderError);
  });
});
