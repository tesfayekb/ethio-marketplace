import { describe, expect, it, vi } from "vitest";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
const startScreening = vi.hoisted(() => vi.fn());
vi.mock("./screen-start", () => ({ startScreening }));
vi.mock("@/lib/supabase-door", () => ({ rpc: door.rpc }));

import { ReaderError } from "@/lib/reader-failure";
import { parseListingResult, readListingResult, sendAppeal } from "./listing-result";

const refused = {
  decision: "refuse",
  by: "automatic",
  codes: [{ code: "weapons", kind: "rule", box: "title" }],
  appeal: null,
  may_appeal: true,
  appeal_last_day: "2026-12-20",
  may_ask_person: false,
};

describe("my_listing_result answer", () => {
  it("STS-6 only an appeal answered ok starts; refused, failed and malformed answers do not", async () => {
    door.rpc.mockResolvedValueOnce({ data: { ok: true }, error: null });
    startScreening.mockClear();
    expect(await sendAppeal("ad-1", "Please read again.")).toEqual({ ok: true });
    expect(startScreening).toHaveBeenCalledExactlyOnceWith("ad-1");
    for (const result of [
      { data: { ok: false, reason: "alreadyAppealed" }, error: null },
      { data: null, error: { message: "rateLimited" } },
      { data: { ok: "yes" }, error: null },
    ]) {
      startScreening.mockClear();
      door.rpc.mockResolvedValueOnce(result);
      expect((await sendAppeal("ad-1", "Please read again.")).ok).toBe(false);
      expect(startScreening).not.toHaveBeenCalled();
    }
  });
  it("SRR-1 no decision answers an empty result", () => {
    expect(parseListingResult({ decision: null })?.decision).toBeNull();
  });
  it("SRR-2 a refusal keeps its codes, appeal and last day", () => {
    expect(parseListingResult(refused)).toEqual({
      decision: "refuse",
      by: "automatic",
      codes: [{ code: "weapons", kind: "rule", box: "title" }],
      appeal: null,
      mayAppeal: true,
      appealLastDay: "2026-12-20",
      mayAskPerson: false,
    });
  });
  it("SRR-3 a code no longer on the list answers kind null", () => {
    const value = { ...refused, codes: [{ code: "gone", kind: null, box: "all" }] };
    expect(parseListingResult(value)?.codes).toEqual([{ code: "gone", kind: null, box: "all" }]);
  });
  it("SRR-4 a hold carries no codes", () => {
    expect(parseListingResult({ decision: "hold", by: "automatic" })?.codes).toEqual([]);
  });
  it("SRR-5 a mismatch answers null", () => {
    expect(parseListingResult({ decision: "maybe", by: "automatic" })).toBeNull();
    expect(parseListingResult({ ...refused, by: "robot" })).toBeNull();
    expect(
      parseListingResult({ ...refused, codes: [{ code: "x", kind: "odd", box: null }] }),
    ).toBeNull();
    expect(
      parseListingResult({
        ...refused,
        appeal: { appeal_id: "11111111-1111-1111-1111-111111111111", level: 1, state: "lost" },
      }),
    ).toBeNull();
    expect(parseListingResult({ ...refused, may_appeal: "yes" })).toBeNull();
  });
  it("LR-A1 an appeal carries its UUID and accepts only levels 1 and 2", () => {
    for (const level of [1, 2]) {
      expect(
        parseListingResult({
          ...refused,
          appeal: { appeal_id: "11111111-1111-1111-1111-111111111111", level, state: "upheld" },
        })?.appeal,
      ).toEqual({ id: "11111111-1111-1111-1111-111111111111", level, state: "upheld" });
    }
  });
  it("LR-A2 an appeal without an id is a malformed answer", () => {
    expect(parseListingResult({ ...refused, appeal: { level: 1, state: "upheld" } })).toBeNull();
  });
  it("LR-A3 an appeal with a malformed id is a malformed answer", () => {
    for (const appeal_id of ["not-a-uuid", "", null, 123]) {
      expect(
        parseListingResult({ ...refused, appeal: { appeal_id, level: 1, state: "upheld" } }),
      ).toBeNull();
    }
  });
  it("LR-A4 level 3 is refused until a screen takes that level", () => {
    expect(
      parseListingResult({
        ...refused,
        appeal: { appeal_id: "11111111-1111-1111-1111-111111111111", level: 3, state: "upheld" },
      }),
    ).toBeNull();
  });
  it("SRR-6 a failed read and a malformed answer throw a typed ReaderError", async () => {
    door.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "notYourListing", code: "P0001" },
    });
    await expect(readListingResult("id")).rejects.toBeInstanceOf(ReaderError);
    door.rpc.mockResolvedValueOnce({ data: { decision: "maybe" }, error: null });
    await expect(readListingResult("id")).rejects.toBeInstanceOf(ReaderError);
    door.rpc.mockResolvedValueOnce({ data: refused, error: null });
    await expect(readListingResult("id")).resolves.toMatchObject({ decision: "refuse" });
    expect(door.rpc).toHaveBeenLastCalledWith("my_listing_result", { p_listing: "id" });
  });
});
