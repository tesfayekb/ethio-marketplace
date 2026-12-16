import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { MATRIX_ANSWER } from "./matrix-answer.fixture";
import {
  NOTICE_GROUPS,
  NOTICE_PANELS,
  NOTICE_PRIORITIES,
  readNoticeMatrix,
  setNoticeChannel,
  setNoticeEvent,
  setNoticeEventChannel,
} from "./notice-control-service";

const ok = (data: unknown) => ({ data, error: null });
const refused = (reason: string) => ({
  data: null,
  error: { message: reason, code: "P0D01", details: null, hint: null },
});
const malformed = async (call: Promise<unknown>) => {
  const error = await call.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ReaderError);
  expect((error as ReaderError).failure.class).toBe("malformed");
};

beforeEach(() => state.rpc.mockReset());

/** `admin_notice_matrix`'s answer as captured on ethio-staging on 2026-12-16 (LS3A ruling 3), untouched. */
const CAPTURED =
  '{"channels":[{"channel":"email","enabled":false,"queued":0,"failed_24h":0}],"events":[{"event":"appeal.result","audience":"member","group":"ads","priority":"important","panel":"selling","enabled":true,"locked":true,"hourly_cap":20,"permission":null,"channels":[{"channel":"email","enabled":true,"may_mute":false}]},{"event":"listing.held","audience":"member","group":"ads","priority":"important","panel":"selling","enabled":true,"locked":true,"hourly_cap":20,"permission":null,"channels":[{"channel":"email","enabled":true,"may_mute":false}]},{"event":"listing.needs_edits","audience":"member","group":"ads","priority":"important","panel":"selling","enabled":true,"locked":true,"hourly_cap":20,"permission":null,"channels":[{"channel":"email","enabled":true,"may_mute":false}]},{"event":"listing.person_decision","audience":"member","group":"ads","priority":"important","panel":"selling","enabled":true,"locked":true,"hourly_cap":20,"permission":null,"channels":[{"channel":"email","enabled":true,"may_mute":false}]},{"event":"listing.refused","audience":"member","group":"ads","priority":"important","panel":"selling","enabled":true,"locked":true,"hourly_cap":20,"permission":null,"channels":[{"channel":"email","enabled":true,"may_mute":false}]},{"event":"staff.item_failed","audience":"staff","group":"staff","priority":"important","panel":"admin","enabled":true,"locked":false,"hourly_cap":200,"permission":"screening:view","channels":[{"channel":"email","enabled":true,"may_mute":false}]},{"event":"staff.setting_changed","audience":"staff","group":"staff","priority":"routine","panel":"admin","enabled":true,"locked":false,"hourly_cap":200,"permission":"screening:switch","channels":[{"channel":"email","enabled":true,"may_mute":false}]},{"event":"staff.severe_hold","audience":"staff","group":"staff","priority":"urgent","panel":"admin","enabled":true,"locked":false,"hourly_cap":200,"permission":"screening:decide","channels":[{"channel":"email","enabled":true,"may_mute":false}]}]}';

describe("the notice control page's service (Stage 3, LS3A: the control doors)", () => {
  it("NCSV-7 the fixture is the captured answer, key for key", () => {
    expect(MATRIX_ANSWER).toEqual(JSON.parse(CAPTURED));
  });

  it("NCSV-1 readNoticeMatrix asks admin_notice_matrix and reads every channel with its counts and every kind with its switches", async () => {
    // The capture's counts are zero: this copy sets a waiting count of 4 and a failed count of 1.
    const [email] = MATRIX_ANSWER.channels;
    state.rpc.mockResolvedValue(
      ok({ ...MATRIX_ANSWER, channels: [{ ...email, queued: 4, failed_24h: 1 }] }),
    );
    const matrix = await readNoticeMatrix();
    expect(state.rpc).toHaveBeenLastCalledWith("admin_notice_matrix", undefined);
    expect(matrix.channels).toEqual([
      { channel: "email", enabled: false, queued: 4, failed24h: 1 },
    ]);
    expect(matrix.events).toHaveLength(MATRIX_ANSWER.events.length);
    const [first] = MATRIX_ANSWER.events;
    if (first === undefined) throw new Error("fixture empty");
    expect(matrix.events[0]).toEqual({
      event: first.event,
      group: first.group,
      priority: first.priority,
      panel: first.panel,
      enabled: true,
      locked: first.locked,
      channels: [{ channel: "email", enabled: true }],
    });
  });

  it("NCSV-2 an answer out of shape, or a group, priority or panel outside the tables' lists, is a malformed ReaderError, never a half-read switch", async () => {
    const [first] = MATRIX_ANSWER.events;
    const [channel] = MATRIX_ANSWER.channels;
    for (const data of [
      null,
      [],
      { channels: "x", events: [] },
      { channels: [], events: null },
      { channels: [{ ...channel, enabled: "yes" }], events: [] },
      { channels: [{ ...channel, queued: -1 }], events: [] },
      { channels: [{ ...channel, failed_24h: 1.5 }], events: [] },
      { channels: [], events: [{ ...first, group: "other" }] },
      { channels: [], events: [{ ...first, priority: "low" }] },
      { channels: [], events: [{ ...first, panel: "marketplace" }] },
      { channels: [], events: [{ ...first, locked: null }] },
      { channels: [], events: [{ ...first, channels: [{ channel: "", enabled: true }] }] },
    ]) {
      state.rpc.mockResolvedValue(ok(data));
      await malformed(readNoticeMatrix());
    }
  });

  it("NCSV-3 the lists are the values the tables' CHECKs allow, in their order", () => {
    expect(NOTICE_GROUPS).toEqual(["messages", "ads", "account", "community", "staff"]);
    expect(NOTICE_PRIORITIES).toEqual(["urgent", "important", "routine"]);
    expect(NOTICE_PANELS).toEqual(["account", "selling", "admin"]);
  });

  it("NCSV-4 a refused read (permissionDenied) reaches the screen as a ReaderError the refusal reader reads", async () => {
    state.rpc.mockResolvedValue(refused("permissionDenied"));
    const error = await readNoticeMatrix().catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ReaderError);
    expect(refusalCode(error)).toBe("permissionDenied");
  });

  it("NCSV-5 each setter names its door with its own arguments and takes the door's answer", async () => {
    state.rpc.mockResolvedValue(ok({ event: "a.b", enabled: false, priority: "urgent" }));
    await setNoticeEvent("a.b", false, "urgent");
    expect(state.rpc).toHaveBeenLastCalledWith("admin_notice_event_set", {
      p_event: "a.b",
      p_enabled: false,
      p_priority: "urgent",
    });
    state.rpc.mockResolvedValue(ok({ event: "a.b", channel: "email", enabled: true }));
    await setNoticeEventChannel("a.b", "email", true);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_notice_event_channel_set", {
      p_event: "a.b",
      p_channel: "email",
      p_enabled: true,
    });
    state.rpc.mockResolvedValue(ok({ channel: "email", enabled: true }));
    await setNoticeChannel("email", true);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_notice_channel_set", {
      p_channel: "email",
      p_enabled: true,
    });
  });

  it("NCSV-6 a setter's refusal (raised, or returned as the door's answer) is a ReaderError with its code; an answer out of shape is malformed", async () => {
    for (const reason of ["nothingChanged", "notEditable", "stepUpRequired"]) {
      state.rpc.mockResolvedValue(refused(reason));
      const error = await setNoticeEvent("a.b", false, "routine").catch(
        (caught: unknown) => caught,
      );
      expect(error).toBeInstanceOf(ReaderError);
      expect(refusalCode(error)).toBe(reason);
    }
    state.rpc.mockResolvedValue(
      ok({
        ok: false,
        code: "P0D01",
        message: "nothingChanged",
        refusals: [{ reason: "nothingChanged" }],
      }),
    );
    for (const call of [
      () => setNoticeChannel("email", true),
      () => setNoticeEventChannel("a.b", "email", true),
      () => setNoticeEvent("a.b", true, "routine"),
    ]) {
      const error = await call().catch((caught: unknown) => caught);
      expect(error).toBeInstanceOf(ReaderError);
      expect(refusalCode(error)).toBe("nothingChanged");
    }
    state.rpc.mockResolvedValue(ok({ channel: "email" }));
    await malformed(setNoticeChannel("email", true));
    state.rpc.mockResolvedValue(ok({ event: "a.b", enabled: true, priority: "low" }));
    await malformed(setNoticeEvent("a.b", true, "routine"));
    state.rpc.mockResolvedValue(ok(null));
    await malformed(setNoticeEventChannel("a.b", "email", false));
  });
});
