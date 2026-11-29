import { describe, expect, it, vi } from "vitest";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: door.rpc } }));

import { ReaderError } from "@/lib/reader-failure";
import { reviewPhotoChange } from "./use-photo-changes";

describe("a failed call is the typed failure (INC-1256)", () => {
  it("TFS-4 a failed reviewPhotoChange rejects as a ReaderError with the database's message and code", async () => {
    const raw = { message: "permissionDenied", code: "42501", details: "d", hint: "h" };
    door.rpc.mockResolvedValueOnce({ data: null, error: raw });
    const thrown: unknown = await reviewPhotoChange("c-1").then(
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
});
