import { beforeEach, describe, expect, it, vi } from "vitest";

import { PROVIDER_ERRORS } from "@/test/provider-errors";

const rpc = vi.fn();
vi.mock("@/server/supabase/user-client", () => ({
  anonymousClient: () => ({ rpc: (...args: unknown[]) => rpc(...args) }),
}));
vi.mock("@/server/log", () => ({ log: { error: vi.fn(), warn: vi.fn() } }));

import { sellerExists } from "./seller-page";

/**
 * INC-1224 (Cursor bundle C2a) — does a seller's page exist? The door's refusal is `code[:detail]`
 * (`door_refuse`), read by the one accessor of a refusal's code; any other failure is an error
 * for the page to report, never a phantom 404 (F4).
 */
describe("sellerExists", () => {
  beforeEach(() => rpc.mockReset());

  it("SPE-1 a well-formed name the door answers is a page; the door's unknownSeller is none", async () => {
    rpc.mockResolvedValue({ data: {}, error: null });
    expect(await sellerExists("Scratch_Seller")).toBe(true);
    expect(rpc).toHaveBeenCalledWith("seller_feed_page", {
      p_seller_key: "scratch_seller",
      p_after: null,
      p_size: 1,
    });
    rpc.mockResolvedValue({ data: null, error: { message: "unknownSeller", code: "P0D01" } });
    expect(await sellerExists("nobody")).toBe(false);
  });

  it("SPE-2 a malformed name is none without a database call; another failure throws, never a 404", async () => {
    expect(await sellerExists("bad name!")).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
    rpc.mockResolvedValue({ data: null, error: { message: "seller_feed_page: unknownSeller" } });
    await expect(sellerExists("nobody")).rejects.toThrow("seller_feed_page");
    rpc.mockResolvedValue({ data: null, error: { message: PROVIDER_ERRORS.TypeError.message } });
    await expect(sellerExists("nobody")).rejects.toThrow(PROVIDER_ERRORS.TypeError.message);
  });
});
