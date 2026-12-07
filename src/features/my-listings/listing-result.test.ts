import { describe, expect, it, vi } from "vitest";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({ rpc: door.rpc }));

import { ReaderError } from "@/lib/reader-failure";
import { parseListingResult, readListingResult } from "./listing-result";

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
    expect(parseListingResult({ ...refused, appeal: { level: 1, state: "lost" } })).toBeNull();
    expect(parseListingResult({ ...refused, may_appeal: "yes" })).toBeNull();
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
