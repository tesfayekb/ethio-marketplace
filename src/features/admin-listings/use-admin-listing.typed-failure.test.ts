import { describe, expect, it, vi } from "vitest";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: door.rpc } }));

import { ReaderError } from "@/lib/reader-failure";
import { readAdminListing, undoAdminListingEdit } from "./use-admin-listing";

describe("a failed call is the typed failure (INC-1256)", () => {
  it("TFS-1 a failed undoAdminListingEdit rejects as a ReaderError with the database's message and code", async () => {
    const raw = { message: "permissionDenied", code: "42501", details: "d", hint: "h" };
    door.rpc.mockResolvedValueOnce({ data: null, error: raw });
    const thrown: unknown = await undoAdminListingEdit("l-1", "2026-01-01T00:00:00Z", "").then(
      () => null,
      (error: unknown) => error,
    );
    expect(thrown).toBeInstanceOf(ReaderError);
    expect(thrown).toMatchObject({
      message: raw.message,
      code: raw.code,
      failure: { code: raw.code },
    });
  });

  it("SFD-3 an answer that holds no ad is a failed read, never an ad with empty fields", async () => {
    for (const data of [null, [], {}, { listing: null }, { listing: { title: "Scratch" } }]) {
      door.rpc.mockResolvedValueOnce({ data, error: null });
      await expect(readAdminListing("l-1"), JSON.stringify(data)).rejects.toMatchObject({
        failure: { class: "malformed" },
      });
    }
    door.rpc.mockResolvedValueOnce({ data: { listing: { id: "l-1", title: "Scratch" } } });
    expect((await readAdminListing("l-1")).listing.title).toBe("Scratch");
  });
});
