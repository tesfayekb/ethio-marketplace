import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
vi.mock("@/lib/supabase-door", () => ({ rpc: (...args: unknown[]) => rpc(...args) }));
const { readPublicName, readSellerReview } = await import("./seller-review");
const { ReaderError } = await import("@/lib/reader-failure");

/** N1b-2c (INC-977, SPA-6d) — the owner's review flag: true, false, or a typed failure; never a guess. */
describe("readSellerReview", () => {
  beforeEach(() => rpc.mockReset());

  it("SPA-6d reads under_review from my_seller_line", async () => {
    rpc.mockResolvedValueOnce({ data: { alias: "x", under_review: true }, error: null });
    await expect(readSellerReview()).resolves.toBe(true);
    rpc.mockResolvedValueOnce({ data: { alias: "x", under_review: false }, error: null });
    await expect(readSellerReview()).resolves.toBe(false);
    expect(rpc).toHaveBeenCalledWith("my_seller_line");
  });

  it("SPA-6e a door error or a missing flag is a ReaderError, never 'not held'", async () => {
    rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "not authenticated", code: "P0001", details: "", hint: "" },
    });
    await expect(readSellerReview()).rejects.toBeInstanceOf(ReaderError);
    rpc.mockResolvedValueOnce({ data: { alias: "x" }, error: null });
    await expect(readSellerReview()).rejects.toBeInstanceOf(ReaderError);
  });
});

/** lovable-lx2 part 1 (DEC-672) — the person's own public name for the public question's card. */
describe("readPublicName", () => {
  beforeEach(() => rpc.mockReset());

  it("SPN-1 reads the same door's alias; none set and a blank one read as no name", async () => {
    rpc.mockResolvedValueOnce({ data: { alias: "Hana T.", under_review: false }, error: null });
    await expect(readPublicName()).resolves.toBe("Hana T.");
    expect(rpc).toHaveBeenCalledWith("my_seller_line");
    for (const alias of [null, undefined, "", "   "]) {
      rpc.mockResolvedValueOnce({ data: { alias, under_review: false }, error: null });
      await expect(readPublicName()).resolves.toBeNull();
    }
  });

  it("SPN-2 a door error and an answer out of shape are ReaderErrors, never 'no name'", async () => {
    rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "not authenticated", code: "P0001", details: "", hint: "" },
    });
    await expect(readPublicName()).rejects.toBeInstanceOf(ReaderError);
    for (const data of [null, [], "x", { alias: 7 }]) {
      rpc.mockResolvedValueOnce({ data, error: null });
      await expect(readPublicName()).rejects.toBeInstanceOf(ReaderError);
    }
  });
});
