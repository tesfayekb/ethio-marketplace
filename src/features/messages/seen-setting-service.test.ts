import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";
import { providerError } from "@/test/provider-errors";

/**
 * lovable-lset3 (INC-1701) — the Seen switch's two doors: the read's one key, the write's two
 * arguments, a returned refusal thrown as the door's own failure, and an answer out of shape
 * refused at the call.
 */
const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { MESSAGING_PREFS_KEY, readMessagingPrefs, setSeenMarks } from "./seen-setting-service";

const ok = (data: unknown) => ({ data, error: null });

beforeEach(() => state.rpc.mockReset());

describe("the Seen switch's service (lovable-lset3)", () => {
  it("SEEN-5 the read asks my_messaging_prefs with no argument and answers the switch; its key is the person's own", async () => {
    state.rpc.mockResolvedValueOnce(ok({ seen_marks: false }));
    await expect(readMessagingPrefs()).resolves.toEqual({ seenMarks: false });
    expect(state.rpc.mock.calls).toEqual([["my_messaging_prefs", undefined]]);
    expect(MESSAGING_PREFS_KEY.slice(-2)).toEqual(["messages", "prefs"]);
  });

  it("SEEN-6 a read out of shape, and a failed read, are typed failures", async () => {
    for (const data of [null, [], {}, { seen_marks: "yes" }]) {
      state.rpc.mockResolvedValueOnce(ok(data));
      await expect(readMessagingPrefs()).rejects.toMatchObject({
        failure: { class: "malformed" },
      });
    }
    state.rpc.mockResolvedValueOnce({ data: null, error: providerError("TypeError") });
    await expect(readMessagingPrefs()).rejects.toBeInstanceOf(ReaderError);
  });

  it("SEEN-7 the write names the one key and the new state; a returned refusal is the door's failure, and an answer without the state is out of shape", async () => {
    state.rpc.mockResolvedValueOnce(ok({ seen_marks: true }));
    await expect(setSeenMarks(true)).resolves.toBeUndefined();
    expect(state.rpc.mock.calls).toEqual([
      ["my_messaging_pref_set", { p_key: "seen_marks", p_on: true }],
    ]);
    // A returned refusal, key by key as `door_refused` builds it.
    state.rpc.mockResolvedValueOnce(
      ok({
        ok: false,
        code: "P0D01",
        message: "rateLimited:notice_pref",
        refusals: [{ reason: "rateLimited", detail: "notice_pref" }],
      }),
    );
    const refused = await setSeenMarks(false).catch((caught: unknown) => caught);
    expect(refused).toBeInstanceOf(ReaderError);
    expect(refusalCode(refused)).toBe("rateLimited");
    state.rpc.mockResolvedValueOnce(ok({ ok: true }));
    await expect(setSeenMarks(false)).rejects.toMatchObject({ failure: { class: "malformed" } });
    state.rpc.mockResolvedValueOnce({ data: null, error: providerError("TypeError") });
    await expect(setSeenMarks(false)).rejects.toBeInstanceOf(ReaderError);
  });
});
