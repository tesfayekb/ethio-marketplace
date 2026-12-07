import { describe, expect, it, vi } from "vitest";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({ rpc: door.rpc }));

import { ReaderError } from "@/lib/reader-failure";
import { parseScreeningReasons, readScreeningReasons } from "./screening-reasons";

describe("screening_reasons public reader", () => {
  it("WFR-1 reads code and kind only, including an empty answer", async () => {
    expect(parseScreeningReasons([])).toEqual([]);
    door.rpc.mockResolvedValueOnce({
      data: [
        { code: "weapons", kind: "rule" },
        { code: "contact_in_text", kind: "fixable" },
      ],
      error: null,
    });
    await expect(readScreeningReasons()).resolves.toEqual([
      { code: "weapons", kind: "rule" },
      { code: "contact_in_text", kind: "fixable" },
    ]);
    expect(door.rpc).toHaveBeenLastCalledWith("screening_reasons");
  });

  it("WFR-2 a failed or malformed read throws a typed ReaderError", async () => {
    door.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "TypeError: Failed to fetch" },
    });
    await expect(readScreeningReasons()).rejects.toBeInstanceOf(ReaderError);
    door.rpc.mockResolvedValueOnce({ data: [{ code: "weapons" }], error: null });
    await expect(readScreeningReasons()).rejects.toBeInstanceOf(ReaderError);
  });
});
