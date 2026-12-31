import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";
import { APPEAL } from "./exceptions-answer.fixture";
import { WORDS_ANSWER } from "./words-answer.fixture";
import {
  addScreeningTestItems,
  languageRowsOf,
  runHolds,
  runScore,
  screeningTestsOf,
  sealScreeningTestSet,
  startScreeningTest,
  testSetRefusalOf,
  fetchSafetyReadings,
  safetyReadingsOf,
  markReading,
  safetyReadingsKey,
  SAFETY_READINGS_KEY,
  fetchHeldExceptions,
  fetchPersonAppeals,
  fetchSafetyLog,
  heldExceptionsOf,
  personAppealsOf,
  safetyLogOf,
  safetyExceptionsKey,
  safetyLogKey,
  SAFETY_EXCEPTIONS_KEY,
  SAFETY_LOG_KEY,
  decideException,
  decideAppeal,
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
  setScreeningMeaning,
  setScreeningNames,
  stopScreening,
  screeningWordsOf,
  setScreeningWord,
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
      {
        code: "child_safety",
        kind: "severe",
        country: null,
        active: true,
        refuses: "",
        allows: "",
        pinned: true,
        names: [],
      },
      {
        code: "scratch_rule",
        kind: "rule",
        country: "ZZ",
        active: false,
        refuses: "Refused",
        allows: "Allowed",
        pinned: false,
        names: [
          { country: null, names: "one, two" },
          { country: "ZZ", names: "three" },
        ],
      },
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
      [{ ...entries[0], refuses: undefined }],
      [{ ...entries[0], refuses: null }],
      [{ ...entries[0], allows: undefined }],
      [{ ...entries[0], allows: 3 }],
      [{ ...entries[0], pinned: undefined }],
      [{ ...entries[0], pinned: "true" }],
      [{ ...entries[0], names: undefined }],
      [{ ...entries[0], names: [{ country: 2, names: "one" }] }],
      [{ ...entries[0], names: [{ country: null }] }],
    ]) {
      expect(() => safetyPolicyOf(bad)).toThrow(ReaderError);
    }
  });

  it("SAF-S8c the names writer sends one rule, its market, its names and the reason, and accepts only the same code back", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, code: "scratch_rule" }, error: null });
    await setScreeningNames({ code: "scratch_rule", country: "ZZ", names: "one", reason: "why" });
    expect(state.rpc).toHaveBeenCalledWith("admin_set_screening_names", {
      p_code: "scratch_rule",
      p_country: "ZZ",
      p_names: "one",
      p_reason: "why",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, code: "other" }, error: null });
    await expect(
      setScreeningNames({ code: "scratch_rule", country: null, names: "", reason: "why" }),
    ).rejects.toBeInstanceOf(ReaderError);
  });

  it("SAF-S8b the meaning writer sends the code, both texts and the reason, and accepts only the same code back", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, code: "scratch_rule" }, error: null });
    await setScreeningMeaning({ code: "scratch_rule", refuses: "R", allows: "A", reason: "why" });
    expect(state.rpc).toHaveBeenCalledWith("admin_set_screening_meaning", {
      p_code: "scratch_rule",
      p_refuses: "R",
      p_allows: "A",
      p_reason: "why",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, code: "other" }, error: null });
    await expect(
      setScreeningMeaning({ code: "scratch_rule", refuses: "", allows: "", reason: "why" }),
    ).rejects.toBeInstanceOf(ReaderError);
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

describe("Part B service contracts", () => {
  it("reads held and appeal pages separately, preserving the door total and default limit", async () => {
    state.rpc.mockResolvedValue({ data: { total: 0, rows: [] }, error: null });
    await expect(fetchHeldExceptions(25)).resolves.toEqual({ total: 0, rows: [] });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_exceptions", {
      p_kind: "held",
      p_offset: 25,
    });
    await expect(fetchPersonAppeals(50)).resolves.toEqual({ total: 0, rows: [] });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_exceptions", {
      p_kind: "appeal",
      p_offset: 50,
    });
    expect(safetyExceptionsKey("held", 25)).toEqual([...SAFETY_EXCEPTIONS_KEY, "held", 25]);
    expect(safetyExceptionsKey("held", 0)).not.toEqual(safetyExceptionsKey("appeal", 0));
  });
  it("never invents an unanswered total or accepts an invalid appeal level", () => {
    for (const raw of [{ rows: [] }, { total: "0", rows: [] }, { total: 0, rows: null }]) {
      expect(() => heldExceptionsOf(raw)).toThrow(ReaderError);
      expect(() => personAppealsOf(raw)).toThrow(ReaderError);
    }
    expect(() => personAppealsOf({ total: 1, rows: [{ level: 3 }] })).toThrow(ReaderError);
    // INC-1505 — an appeal row without its ad's title is a malformed answer, never a row drawn without a name.
    const { title: _title, ...untitled } = APPEAL;
    expect(personAppealsOf({ total: 1, rows: [APPEAL] }).rows[0]?.title).toBe("Appealed listing");
    expect(() => personAppealsOf({ total: 1, rows: [untitled] })).toThrow(ReaderError);
  });
  it("keeps absent risk absent and answered null risk distinct", () => {
    const fields = {
      id: "verdict",
      listing_id: "ad",
      title: "Synthetic test ad",
      pass: "person",
      decision: null,
      codes: [],
      language: null,
      blocked: false,
      rules_version: null,
      model: null,
      at: "2026-12-06T00:00:00Z",
      job_outcome: "none",
    };
    const hidden = safetyLogOf({ rows: [fields], more: false });
    expect(hidden.rows[0]).not.toHaveProperty("risk");
    expect(safetyLogOf({ rows: [{ ...fields, risk: null }], more: false }).rows[0]).toHaveProperty(
      "risk",
      null,
    );
    expect(safetyLogOf({ rows: [{ ...fields, risk: 0.25 }], more: true }).rows[0]).toHaveProperty(
      "risk",
      0.25,
    );
    for (const change of [
      { risk: "0.25" },
      { pass: "other" },
      { decision: "other" },
      { job_outcome: "stale" },
    ]) {
      expect(() => safetyLogOf({ rows: [{ ...fields, ...change }], more: false })).toThrow(
        ReaderError,
      );
    }
  });
  it("sends both log days as local instants, with an exclusive next-day end", async () => {
    state.rpc.mockResolvedValue({ data: { rows: [], more: false }, error: null });
    const filters = { from: "2024-02-29", to: "2024-02-29", offset: 25 };
    await expect(fetchSafetyLog(filters)).resolves.toEqual({ rows: [], more: false });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_log", {
      p_from: new Date(2024, 1, 29).toISOString(),
      p_to: new Date(2024, 2, 1).toISOString(),
      p_offset: 25,
    });
    expect(safetyLogKey(filters)).toEqual([...SAFETY_LOG_KEY, filters]);
  });
  it("refuses a non-day or reversed range before calling the log", async () => {
    for (const filters of [
      { from: "2024-02-30" },
      { to: "not-a-day" },
      { from: "2024-03-02", to: "2024-03-01" },
    ]) {
      await expect(fetchSafetyLog(filters)).rejects.toBeInstanceOf(ReaderError);
    }
    expect(state.rpc).not.toHaveBeenCalled();
  });
  it("sends each decision's exact door arguments and surfaces a refused write", async () => {
    state.rpc.mockResolvedValue({ data: { ok: true }, error: null });
    for (const decision of ["release", "refuse"] as const) {
      await decideException({ listingId: "ad", decision, reason: "because" });
      expect(state.rpc).toHaveBeenLastCalledWith("admin_decide_exception", {
        p_listing: "ad",
        p_decision: decision,
        p_reason: "because",
      });
    }
    for (const outcome of ["upheld", "overturned"] as const) {
      await decideAppeal({ appealId: "appeal", outcome, reason: "because" });
      expect(state.rpc).toHaveBeenLastCalledWith("admin_decide_appeal", {
        p_appeal: "appeal",
        p_outcome: outcome,
        p_reason: "because",
      });
    }
    state.rpc.mockResolvedValue({ data: null, error: { message: "ownListing" } });
    await expect(
      decideException({ listingId: "ad", decision: "release", reason: "because" }),
    ).rejects.toBeInstanceOf(ReaderError);
    await expect(
      decideAppeal({ appealId: "appeal", outcome: "upheld", reason: "because" }),
    ).rejects.toBeInstanceOf(ReaderError);
  });
  it("names every changed-row refusal without dropping the generic fallback", () => {
    for (const [code, key] of [
      ["notHeld", "admin.safety.exceptions.error.notHeld"],
      ["staleAppeal", "admin.safety.exceptions.error.staleAppeal"],
      ["appealNotForPerson", "admin.safety.exceptions.error.appealNotForPerson"],
      ["ownListing", "admin.safety.exceptions.error.ownListing"],
      ["listingNotFound", "admin.safety.exceptions.error.listingNotFound"],
      ["notYourListing", "admin.safety.exceptions.error.listingNotFound"],
      ["illegalTransition", "admin.safety.exceptions.error.illegal"],
      ["badValue:range", "admin.safety.error.badFilter"],
    ])
      expect(safetyRefusalOf({ message: code })).toBe(key);
    expect(safetyRefusalOf({ message: "unwordedFailure" })).toBe("common.error");
  });
});

// D2: the named-key contract beside the Log reader's contract.
const READING = {
  verdict_id: "reading-one",
  listing_id: "listing-one",
  title: "Scratch reading",
  country: "ZZ",
  pass: "rules",
  decision: null,
  codes: [{ code: "scratch_code", box: "title", evidence: "Scratch evidence" }],
  reason: "refusal",
  applied_at: null,
  at: "2026-12-07T12:00:00Z",
  mark: null,
  marked_at: null,
  marked_by: null,
  marked_by_name: null,
};
describe("D2 readings service", () => {
  it("SAF-RS1 reads every named field and preserves optional risk", () => {
    expect(safetyReadingsOf({ total: 1, rows: [READING] })).toEqual({
      total: 1,
      rows: [
        {
          id: "reading-one",
          listingId: "listing-one",
          title: "Scratch reading",
          country: "ZZ",
          pass: "rules",
          decision: null,
          codes: [{ code: "scratch_code", box: "title", evidence: "Scratch evidence" }],
          reason: "refusal",
          appliedAt: null,
          at: "2026-12-07T12:00:00Z",
          mark: null,
          markedAt: null,
          markedBy: null,
          markedByName: null,
        },
      ],
    });
    for (const risk of [null, 0, 0.75])
      expect(safetyReadingsOf({ total: 1, rows: [{ ...READING, risk }] }).rows[0]?.risk).toBe(risk);
    const named = {
      applied_at: "appliedAt",
      marked_at: "markedAt",
      marked_by: "markedBy",
      marked_by_name: "markedByName",
    } as const;
    for (const [key, field] of Object.entries(named)) {
      const read = safetyReadingsOf({ total: 1, rows: [{ ...READING, [key]: "scratch text" }] })
        .rows[0];
      expect(read).toBeDefined();
      expect(read?.[field]).toBe("scratch text");
    }
  });
  for (const key of Object.keys(READING)) {
    it(`SAF-RS2 requires ${key} and refuses its wrong type`, () => {
      const absent: Record<string, unknown> = { ...READING };
      delete absent[key];
      expect(() => safetyReadingsOf({ total: 1, rows: [absent] })).toThrow(ReaderError);
      expect(() => safetyReadingsOf({ total: 1, rows: [{ ...READING, [key]: 7 }] })).toThrow(
        ReaderError,
      );
    });
  }
  for (const [key, values] of [
    ["pass", ["rules", "first", "second", "appeal", "person"]],
    ["decision", ["pass", "reduce", "refuse", "hold", null]],
    ["reason", ["refusal", "disagreement", "sample"]],
    ["mark", ["right", "wrong", null]],
  ] as const) {
    for (const value of values)
      it(`SAF-RS3 accepts ${key} ${value}`, () => {
        expect(
          safetyReadingsOf({ total: 1, rows: [{ ...READING, [key]: value }] }).rows[0]?.[key],
        ).toBe(value);
      });
    it(`SAF-RS4 refuses an unknown ${key}`, () => {
      expect(() =>
        safetyReadingsOf({ total: 1, rows: [{ ...READING, [key]: "outside" }] }),
      ).toThrow(ReaderError);
    });
  }
  it("SAF-RS5 requires rows and an integer total and refuses malformed risk and codes", () => {
    for (const answer of [
      { rows: [] },
      { total: 0 },
      { rows: null, total: 0 },
      { rows: [], total: "0" },
      { rows: [], total: -1 },
      { rows: [], total: 0.5 },
    ])
      expect(() => safetyReadingsOf(answer)).toThrow(ReaderError);
    for (const risk of ["0.5", undefined, Infinity])
      expect(() => safetyReadingsOf({ total: 1, rows: [{ ...READING, risk }] })).toThrow(
        ReaderError,
      );
    for (const codes of [
      [null],
      ["code"],
      [{ code: 4 }],
      [{ code: "one", box: 4 }],
      [{ code: "one", evidence: 4 }],
    ])
      expect(() => safetyReadingsOf({ total: 1, rows: [{ ...READING, codes }] })).toThrow(
        ReaderError,
      );
    expect(safetyReadingsOf({ total: 0, rows: [] })).toEqual({ total: 0, rows: [] });
  });
  it("SAF-RS6 sends the door's marked, limit and offset and keeps its read failure", async () => {
    const input = { marked: true, limit: 50, offset: 100 };
    state.rpc.mockResolvedValue({ data: { total: 1, rows: [READING] }, error: null });
    await expect(fetchSafetyReadings(input)).resolves.toEqual(
      safetyReadingsOf({ total: 1, rows: [READING] }),
    );
    expect(state.rpc).toHaveBeenCalledWith("admin_screening_readings", {
      p_marked: true,
      p_limit: 50,
      p_offset: 100,
    });
    expect(safetyReadingsKey(input)).toEqual([...SAFETY_READINGS_KEY, input]);
    state.rpc.mockResolvedValue({ data: null, error: { message: "rateLimited" } });
    await expect(fetchSafetyReadings(input)).rejects.toThrow(ReaderError);
  });
  for (const mark of ["right", "wrong"] as const)
    it(`SAF-RS7 writes ${mark} and requires its exact ok answer`, async () => {
      const input = { verdict: "reading-one", mark, reason: "Scratch reason" };
      state.rpc.mockResolvedValue({ data: { ok: true, mark }, error: null });
      await expect(markReading(input)).resolves.toBeUndefined();
      expect(state.rpc).toHaveBeenCalledWith("admin_mark_reading", {
        p_verdict: "reading-one",
        p_mark: mark,
        p_reason: "Scratch reason",
      });
      for (const data of [
        { ok: false, refusals: [{ reason: "ownListing" }] },
        { ok: true },
        { ok: true, mark: "outside" },
        null,
      ]) {
        state.rpc.mockResolvedValue({ data, error: null });
        await expect(markReading(input)).rejects.toThrow(ReaderError);
      }
      state.rpc.mockResolvedValue({ data: null, error: { message: "permissionDenied" } });
      await expect(markReading(input)).rejects.toThrow(ReaderError);
    });
});

/** Lane LQ — harmless scratch rows built here; the reader answers counts only, never an item. */
const scratchRun = (state: "passed" | "failed") => ({
  state,
  finished_at: "2026-12-01T10:00:00Z",
  rules_version: "r1+p1",
  counts: {
    expected: {
      pass: { pass: 3, refuse: 1, hold: 0, undecided: 0 },
      refuse: { pass: 0, refuse: 4, hold: 0, undecided: 0 },
      hold: { pass: 0, refuse: 1, hold: 1, undecided: 0 },
    },
    first_calls: 10,
    second_calls: 2,
    ms_middle: 100,
    ms_slowest_20th: 200,
    cost_per_1000_microusd: 5,
    undecided: 0,
    total: 10,
  },
  stamps: { first: { model: "model-a", model_version: "1" }, second: { model: "model-b" } },
});
const scratchEntry = {
  language: "xx",
  country: "ZZ",
  kind: "test",
  active: {
    set: "s1",
    items: 8,
    sealed_at: "2026-11-30T10:00:00Z",
    counts: { pass: 3, refuse: 4, hold: 1 },
  },
  draft: { set: "s2", items: 2 },
  requested: false,
  running: { done: 1, total: 8 },
  last: scratchRun("passed"),
  proven: true,
};

describe("the test sets' reader and writers (lane LQ)", () => {
  it("TSV-1 a row's facts are read: sizes, counts, progress, the newest run and each judge's stamp", () => {
    const [entry] = screeningTestsOf([
      scratchEntry,
      {
        ...scratchEntry,
        kind: "attack",
        proven: null,
        last: null,
        active: null,
        draft: null,
        running: null,
      },
    ]);
    expect(entry).toMatchObject({
      language: "xx",
      country: "ZZ",
      kind: "test",
      active: { items: 8, counts: { pass: 3, refuse: 4, hold: 1 } },
      draft: { items: 2 },
      running: { done: 1, total: 8 },
      proven: true,
      last: {
        state: "passed",
        total: 10,
        first: { model: "model-a", version: "1" },
        second: { model: "model-b", version: null },
      },
    });
  });

  it("TSV-2 a missing or non-number count, a stamp without a model, or a test row without proven is malformed, never a zero", () => {
    const run = scratchRun("failed");
    const broken = [
      { ...scratchEntry, last: { ...run, counts: { ...run.counts, total: undefined } } },
      { ...scratchEntry, last: { ...run, counts: { ...run.counts, ms_middle: "1" } } },
      { ...scratchEntry, last: { ...run, stamps: { first: { model_version: "1" } } } },
      {
        ...scratchEntry,
        last: {
          ...run,
          counts: {
            ...run.counts,
            expected: { ...run.counts.expected, hold: { pass: 0, refuse: 0, hold: 1 } },
          },
        },
      },
      { ...scratchEntry, proven: null },
      { ...scratchEntry, active: { ...scratchEntry.active, counts: { pass: 1, refuse: 1 } } },
    ];
    for (const row of broken) expect(() => screeningTestsOf([row])).toThrow(ReaderError);
  });

  it("TSV-3 the score is the right answers of every item, and the attack line the holds that ended hold", () => {
    const [entry] = screeningTestsOf([scratchEntry]);
    if (entry?.last === null || entry?.last === undefined) throw new Error("run missing");
    expect(runScore(entry.last)).toEqual({ right: 8, total: 10, share: 0.8 });
    expect(runHolds(entry.last)).toEqual({ held: 1, holds: 2 });
  });

  it("TSV-4 a refusal's words: an item's and a photo's place kept apart, emptySet by kind, each code its own", () => {
    const fail = (message: string) => ({ message });
    expect(testSetRefusalOf(fail("badValue:item:7"), "test")).toEqual({
      key: "admin.safety.tests.error.badItem",
      code: "badValue",
      place: 7,
      photo: false,
      refused: true,
    });
    expect(testSetRefusalOf(fail("badValue:photo:3"), "test")).toMatchObject({
      key: "admin.safety.tests.error.badPhoto",
      place: 3,
      photo: true,
    });
    expect(testSetRefusalOf(fail("emptySet"), "test").key).toBe(
      "admin.safety.tests.error.emptySetTest",
    );
    expect(testSetRefusalOf(fail("emptySet"), "attack").key).toBe(
      "admin.safety.tests.error.emptySetAttack",
    );
    for (const code of [
      "noDraft",
      "noActiveSet",
      "runOpen",
      "passMarkUnsealed",
      "featureOff",
      "tooManyItems",
      "unknownMarket",
    ])
      expect(testSetRefusalOf(fail(code), "test")).toMatchObject({
        key: `admin.safety.tests.error.${code}`,
        code,
        place: null,
      });
    expect(testSetRefusalOf(fail("badValue:kind"), "test").key).toBe(
      "admin.safety.tests.error.badValue",
    );
    expect(testSetRefusalOf(fail("permissionDenied"), "test")).toMatchObject({
      key: "failure.noAccess",
      refused: true,
    });
    expect(testSetRefusalOf(fail("TypeError: Failed to fetch"), "test").refused).toBe(false);
  });

  it("TSV-5 rows group by language and market, each kind in its own place", () => {
    const entries = screeningTestsOf([
      scratchEntry,
      { ...scratchEntry, kind: "attack", proven: null },
      { ...scratchEntry, country: "YY" },
    ]);
    const rows = languageRowsOf(entries);
    expect(
      rows.map((row) => [
        row.language,
        row.country,
        row.test?.kind ?? null,
        row.attack?.kind ?? null,
      ]),
    ).toEqual([
      ["xx", "ZZ", "test", "attack"],
      ["xx", "YY", "test", null],
    ]);
  });

  it("TSV-6 the writers send the door's own arguments; add answers the draft's count", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, set: "s2", items: 52 }, error: null });
    const target = { language: "xx", country: "ZZ", kind: "attack" as const };
    await expect(
      addScreeningTestItems({ ...target, items: [{}], restart: true, reason: "scratch" }),
    ).resolves.toBe(52);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_add_screening_test_items", {
      p_lang: "xx",
      p_country: "ZZ",
      p_kind: "attack",
      p_items: [{}],
      p_restart: true,
      p_reason: "scratch",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, set: "s2" }, error: null });
    await sealScreeningTestSet({ ...target, reason: "scratch" });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_seal_screening_test_set", {
      p_lang: "xx",
      p_country: "ZZ",
      p_kind: "attack",
      p_reason: "scratch",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, set: "s1" }, error: null });
    await startScreeningTest({ ...target, reason: "scratch" });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_start_screening_test", {
      p_lang: "xx",
      p_country: "ZZ",
      p_kind: "attack",
      p_reason: "scratch",
    });
  });
});

describe("lane LWORDS — the second-judge words' reader and writer (INC-1630)", () => {
  it("WSV-1 the reader's answer is read whole; an answer out of shape is a malformed ReaderError", () => {
    expect(screeningWordsOf(WORDS_ANSWER)).toEqual([
      {
        id: "00000000-0000-4000-8000-0000000000a1",
        word: "scratchword",
        country: null,
        active: true,
        retiredAt: null,
        createdAt: "2026-12-01T10:00:00+00:00",
      },
      {
        id: "00000000-0000-4000-8000-0000000000a2",
        word: "scratch two",
        country: "ZZ",
        active: false,
        retiredAt: "2026-12-05T09:30:00+00:00",
        createdAt: "2026-12-02T08:00:00+00:00",
      },
    ]);
    expect(screeningWordsOf([])).toEqual([]);
    const [row] = WORDS_ANSWER;
    for (const bad of [
      { rows: [] },
      [{ ...row, word: "" }],
      [{ ...row, country: 7 }],
      [{ ...row, created_at: "not a date" }],
      // an active word cannot carry a retirement, nor a retired one lack it
      [{ ...row, retired_at: "2026-12-05T09:30:00+00:00" }],
      [{ ...row, active: false }],
    ]) {
      expect(() => screeningWordsOf(bad)).toThrowError(ReaderError);
    }
  });

  it("WSV-2 the writer sends the word, market, state and reason; a failed call and an answer out of shape reject as ReaderErrors", async () => {
    state.rpc.mockResolvedValueOnce({
      data: { ok: true, id: "i", country: null, active: false },
      error: null,
    });
    await setScreeningWord({ word: "scratchword", country: null, active: false, reason: "why" });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_set_screening_word", {
      p_word: "scratchword",
      p_country: null,
      p_active: false,
      p_reason: "why",
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true, active: true }, error: null });
    await expect(
      setScreeningWord({ word: "scratchword", country: null, active: false, reason: "why" }),
    ).rejects.toBeInstanceOf(ReaderError);
    state.rpc.mockResolvedValueOnce({ data: null, error: { message: "unknownWord" } });
    await expect(
      setScreeningWord({ word: "scratchword", country: "ZZ", active: false, reason: "why" }),
    ).rejects.toBeInstanceOf(ReaderError);
  });
});
