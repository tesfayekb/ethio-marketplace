import { describe, expect, it, vi } from "vitest";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: door.rpc } }));

import { ReaderError } from "@/lib/reader-failure";
import { getUser, revokeRole } from "./admin-users-service";

describe("a failed call is the typed failure (INC-1256)", () => {
  it("TFS-10 a failed revokeRole rejects as a ReaderError with the database's message and code", async () => {
    const raw = { message: "permissionDenied", code: "42501", details: "d", hint: "h" };
    door.rpc.mockResolvedValueOnce({ data: null, error: raw });
    const thrown: unknown = await revokeRole("u-1", "staff").then(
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

it("SFD-17 an answer that is no list, or whose row names no one, is a failed read; an empty list is no such user", async () => {
  for (const data of [null, {}, { crawl: "malformed" }, [{}]]) {
    door.rpc.mockResolvedValueOnce({ data, error: null });
    await expect(getUser("u-1"), JSON.stringify(data)).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
  }
  door.rpc.mockResolvedValueOnce({ data: [], error: null });
  await expect(getUser("u-1")).resolves.toBeNull();
});
