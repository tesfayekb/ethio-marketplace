import { describe, expect, it, vi } from "vitest";

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: door.rpc } }));

import { ReaderError } from "@/lib/reader-failure";
import { getAuditStats } from "./audit-service";

describe("a failed call is the typed failure (INC-1256)", () => {
  it("TFS-6 a failed getAuditStats rejects as a ReaderError with the database's message and code", async () => {
    const raw = { message: "permissionDenied", code: "42501", details: "d", hint: "h" };
    door.rpc.mockResolvedValueOnce({ data: null, error: raw });
    const thrown: unknown = await getAuditStats(14).then(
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

it("SFD-16 an answer that holds no counts is a failed read, never 'no events'", async () => {
  for (const data of [
    null,
    [],
    {},
    { crawl: "malformed" },
    [{}],
    [{ count_24h: 1, count_7d: null }],
  ]) {
    door.rpc.mockResolvedValueOnce({ data, error: null });
    await expect(getAuditStats(14), JSON.stringify(data)).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
  }
});
