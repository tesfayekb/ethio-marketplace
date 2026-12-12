import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { memberPage, staffPage } from "./notice-fixture";
import { markSeen, readMyNotices, readStaffNotices, readUnseen } from "./notices-service";

const ok = (data: unknown) => ({ data, error: null });
const refused = (reason: string) => ({
  data: null,
  error: { message: reason, code: "P0D01", details: null, hint: null },
});

beforeEach(() => state.rpc.mockReset());

describe("the notices' service (Stage 2, LS2H Part 2)", () => {
  it("NSV-1 readMyNotices asks my_notices for a page, and for the next page after an id", async () => {
    state.rpc.mockResolvedValue(ok(memberPage));
    expect(await readMyNotices()).toEqual(memberPage);
    expect(state.rpc).toHaveBeenLastCalledWith("my_notices", { p_limit: 20 });
    await readMyNotices(3, "00000000-0000-4000-8000-000000000099");
    expect(state.rpc).toHaveBeenLastCalledWith("my_notices", {
      p_limit: 3,
      p_before: "00000000-0000-4000-8000-000000000099",
    });
  });

  it("NSV-2 readStaffNotices asks admin_screening_notices and keeps each row's market", async () => {
    state.rpc.mockResolvedValue(ok(staffPage));
    const page = await readStaffNotices(20, null);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_screening_notices", { p_limit: 20 });
    // The fixture's last row is the notice written for no market: its country reads null, the rest read "ET".
    expect(page.items.map((item) => item.country)).toEqual([
      ...staffPage.items.slice(0, -1).map(() => "ET"),
      null,
    ]);
    expect(page.next).toBeNull();
    // A country that is neither null nor a string — a number, or no key at all — is still malformed.
    const [row] = staffPage.items;
    if (row === undefined) throw new Error("fixture empty");
    const noCountry = {
      id: row.id,
      event: row.event,
      facts: row.facts,
      created_at: row.created_at,
      seen: row.seen,
    };
    for (const answered of [{ ...row, country: 7 }, noCountry]) {
      state.rpc.mockResolvedValue(ok({ items: [answered], next: null, unseen: 0 }));
      const error = await readStaffNotices(20, null).catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect((error as ReaderError).failure.class).toBe("malformed");
    }
  });

  it("NSV-3 an answer out of shape is a malformed ReaderError, never a half-read row", async () => {
    const [first] = memberPage.items;
    for (const data of [
      null,
      { items: "x", next: null, unseen: 0 },
      { items: [], next: 5, unseen: 0 },
      { items: [], next: null, unseen: -1 },
      { items: [{ ...first, seen: "no" }], next: null, unseen: 0 },
      { items: [{ ...first, facts: { listing: 7 } }], next: null, unseen: 0 },
      { items: [{ ...first, listing: { id: "a" } }], next: null, unseen: 0 },
    ]) {
      state.rpc.mockResolvedValue(ok(data));
      const error = await readMyNotices().catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect((error as ReaderError).failure.class).toBe("malformed");
    }
  });

  it("NSV-4 a refusal (notSignedIn, badValue) reaches the screen as a ReaderError the refusal reader reads", async () => {
    for (const reason of ["notSignedIn", "badValue"]) {
      state.rpc.mockResolvedValue(refused(reason));
      const error = await readMyNotices().catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect(refusalCode(error)).toBe(reason);
    }
  });

  it("NSV-5 readUnseen reads both counts, and a null staff count for a person who holds none", async () => {
    state.rpc.mockResolvedValue(ok({ member: 7, staff: null }));
    expect(await readUnseen()).toEqual({ member: 7, staff: null });
    expect(state.rpc).toHaveBeenLastCalledWith("my_notices_unseen", undefined);
    state.rpc.mockResolvedValue(ok({ member: 100, staff: 3 }));
    expect(await readUnseen()).toEqual({ member: 100, staff: 3 });
    state.rpc.mockResolvedValue(ok({ member: "7", staff: null }));
    await expect(readUnseen()).rejects.toBeInstanceOf(ReaderError);
  });

  it("NSV-6 markSeen names its audience; the door's returned refusal is a ReaderError too", async () => {
    state.rpc.mockResolvedValue(ok({ seen_at: "2026-12-12T11:00:00Z" }));
    await markSeen("staff");
    expect(state.rpc).toHaveBeenLastCalledWith("my_notices_seen", { p_audience: "staff" });
    state.rpc.mockResolvedValue(
      ok({
        ok: false,
        code: "P0D01",
        message: "rateLimited:notice_seen",
        refusals: [{ reason: "rateLimited", detail: "notice_seen" }],
      }),
    );
    const error = await markSeen("member").catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ReaderError);
    expect(refusalCode(error)).toBe("rateLimited");
  });
});
