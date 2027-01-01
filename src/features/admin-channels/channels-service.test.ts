import { beforeEach, describe, expect, it, vi } from "vitest";
import { providerError } from "@/test/provider-errors";

import { errorText } from "@/lib/error-text";

import { CHANNEL_ID, POST_ID, channelRow, postRow, refused } from "./channels-fixture";

const state = vi.hoisted(() => ({ rpc: vi.fn(), callRoute: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: state.callRoute,
}));

import {
  BOT_KEY,
  CHANNELS_KEY,
  checkSiteChannel,
  connectBot,
  fetchBotConnected,
  fetchChannelPosts,
  fetchSiteChannels,
  setChannelObjection,
  setSiteChannel,
} from "./channels-service";

const answered = (status: number, payload: Record<string, unknown> | null) => ({
  kind: "answered" as const,
  ok: status >= 200 && status < 300,
  status,
  payload,
  error: typeof payload?.["error"] === "string" ? payload["error"] : null,
  detail: null,
  response: new Response(payload === null ? null : JSON.stringify(payload), { status }),
});
const failure = async (work: Promise<unknown>) =>
  work.then(
    () => null,
    (error: unknown) => errorText(error),
  );

beforeEach(() => {
  state.rpc.mockReset();
  state.callRoute.mockReset();
});

describe("our channels' doors (lovable-lx6 item 6)", () => {
  it("CHS-1 the list is one call with no argument, each row read key by key; a row that lacks a key, or an answer that is no object, is malformed and never a blank table", async () => {
    state.rpc.mockResolvedValueOnce({
      data: {
        rows: [
          channelRow({
            on: true,
            category: "c1",
            place: "p1",
            checked_at: "2026-12-20T08:00:00+00:00",
            posted: 4,
            marked: 3,
            removed: 2,
            failed: 1,
            last_failure: "cannotPost",
          }),
        ],
      },
      error: null,
    });
    expect(await fetchSiteChannels()).toEqual([
      {
        id: CHANNEL_ID,
        service: "telegram",
        name: "scratch_channel",
        country: "ET",
        category: "c1",
        place: "p1",
        language: "en",
        on: true,
        checkedAt: "2026-12-20T08:00:00+00:00",
        posted: 4,
        marked: 3,
        removed: 2,
        failed: 1,
        lastFailure: "cannotPost",
      },
    ]);
    expect(state.rpc.mock.calls).toEqual([["admin_site_channels", undefined]]);

    const { name: _gone, ...lacking } = channelRow();
    state.rpc.mockResolvedValueOnce({ data: { rows: [lacking] }, error: null });
    expect(await failure(fetchSiteChannels())).not.toBeNull();
    state.rpc.mockResolvedValueOnce({ data: [], error: null });
    expect(await failure(fetchSiteChannels())).not.toBeNull();
    state.rpc.mockResolvedValueOnce({ data: null, error: providerError("TypeError") });
    expect(await failure(fetchSiteChannels())).not.toBeNull();
  });

  it("CHS-2 a save sends every stored field by its own name and answers the channel's id; a refusal carries its code and detail", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, id: CHANNEL_ID }, error: null });
    expect(
      await setSiteChannel({
        id: null,
        name: "scratch_channel",
        country: "KE",
        category: "c1",
        place: null,
        language: "am",
        on: false,
      }),
    ).toBe(CHANNEL_ID);
    expect(state.rpc.mock.calls).toEqual([
      [
        "admin_site_channel_set",
        {
          p_id: null,
          p_name: "scratch_channel",
          p_country: "KE",
          p_category: "c1",
          p_place: null,
          p_language: "am",
          p_on: false,
        },
      ],
    ]);
    state.rpc.mockResolvedValueOnce({ data: refused("badName", "taken"), error: null });
    expect(
      await failure(
        setSiteChannel({
          id: CHANNEL_ID,
          name: "scratch_channel",
          country: "KE",
          category: null,
          place: null,
          language: "am",
          on: true,
        }),
      ),
    ).toBe("badName:taken");
  });

  it("CHS-3 a check posts the channel's id alone to the route, signed in, and reads a good check, or the code of what the bot may not do; an answer with neither is malformed", async () => {
    state.callRoute.mockResolvedValueOnce(answered(200, { checked: true }));
    expect(await checkSiteChannel(CHANNEL_ID)).toEqual({ checked: true });
    expect(state.callRoute.mock.calls).toEqual([
      [
        "/api/admin/site-channels/check",
        { method: "POST", auth: "required", json: { id: CHANNEL_ID } },
      ],
    ]);
    state.callRoute.mockResolvedValueOnce(answered(200, { checked: false, code: "notAdmin" }));
    expect(await checkSiteChannel(CHANNEL_ID)).toEqual({ checked: false, code: "notAdmin" });
    state.callRoute.mockResolvedValueOnce(answered(200, { checked: false }));
    expect(await failure(checkSiteChannel(CHANNEL_ID))).not.toBeNull();
    state.callRoute.mockResolvedValueOnce(answered(200, {}));
    expect(await failure(checkSiteChannel(CHANNEL_ID))).not.toBeNull();
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("CHS-4 a channel that is gone and a provider that gave no answer are the route's own failures, never a good check", async () => {
    state.callRoute.mockResolvedValueOnce(answered(404, { error: "channelNotFound" }));
    expect(await failure(checkSiteChannel(CHANNEL_ID))).not.toBeNull();
    state.callRoute.mockResolvedValueOnce(answered(503, { error: "providerUnavailable" }));
    expect(await failure(checkSiteChannel(CHANNEL_ID))).not.toBeNull();
  });

  it("CHS-5 a channel's posts are read newest first; the next page is asked from the last row's instant and id, and only when the door says more", async () => {
    state.rpc.mockResolvedValueOnce({
      data: {
        rows: [
          postRow(),
          postRow({ id: "last", listing: null, state: "failed", failure: "cannotPost" }),
        ],
        more: true,
      },
      error: null,
    });
    const first = await fetchChannelPosts(CHANNEL_ID, null);
    expect(first.items).toEqual([
      {
        id: POST_ID,
        listing: "scratch-ad-1",
        state: "posted",
        failure: null,
        at: "2026-12-20T08:00:00+00:00",
      },
      {
        id: "last",
        listing: null,
        state: "failed",
        failure: "cannotPost",
        at: "2026-12-20T08:00:00+00:00",
      },
    ]);
    expect(first.next).toBe("2026-12-20T08:00:00+00:00|last");
    state.rpc.mockResolvedValueOnce({ data: { rows: [postRow()], more: false }, error: null });
    expect((await fetchChannelPosts(CHANNEL_ID, first.next)).next).toBeNull();
    expect(state.rpc.mock.calls).toEqual([
      ["admin_site_channel_posts", { p_channel: CHANNEL_ID }],
      [
        "admin_site_channel_posts",
        { p_channel: CHANNEL_ID, p_before: "2026-12-20T08:00:00+00:00", p_before_id: "last" },
      ],
    ]);
    state.rpc.mockResolvedValueOnce({ data: { rows: [postRow()] }, error: null });
    expect(await failure(fetchChannelPosts(CHANNEL_ID, null))).not.toBeNull();
  });

  it("CHS-6 keeping a person's ads out of our channels sends the person, the choice and the reason; the door's nothingChanged is a refusal, never a success", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, on: true }, error: null });
    await setChannelObjection("person-1", true, "The person asked for it.");
    expect(state.rpc.mock.calls).toEqual([
      [
        "admin_channel_objection_set",
        { p_person: "person-1", p_on: true, p_reason: "The person asked for it." },
      ],
    ]);
    state.rpc.mockResolvedValueOnce({ data: refused("nothingChanged"), error: null });
    expect(await failure(setChannelObjection("person-1", false, "The person asked for it."))).toBe(
      "nothingChanged",
    );
  });

  it("CHS-7 the bot's connection is read signed in from its route and answers the state alone; a provider that gave no answer, and an answer with no state, are failures and never not connected", async () => {
    const route = "/api/admin/site-channels/telegram-webhook";
    state.callRoute.mockResolvedValueOnce(answered(200, { connected: true }));
    expect(await fetchBotConnected()).toBe(true);
    expect(state.callRoute.mock.calls).toEqual([[route, { auth: "required" }]]);
    state.callRoute.mockResolvedValueOnce(answered(200, { connected: false }));
    expect(await fetchBotConnected()).toBe(false);
    state.callRoute.mockResolvedValueOnce(answered(503, { error: "providerUnavailable" }));
    expect(await failure(fetchBotConnected())).toBe("providerUnavailable");
    state.callRoute.mockResolvedValueOnce(answered(200, {}));
    expect(await failure(fetchBotConnected())).not.toBeNull();
    expect(BOT_KEY).toEqual([...CHANNELS_KEY, "bot"]);
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("CHS-8 connecting posts an empty body, signed in, and names no address; it reads connected, or the code of why not; an answer with neither, and a refused call, are failures", async () => {
    const route = "/api/admin/site-channels/telegram-webhook";
    state.callRoute.mockResolvedValueOnce(answered(200, { connected: true }));
    expect(await connectBot()).toEqual({ connected: true });
    expect(state.callRoute.mock.calls).toEqual([
      [route, { method: "POST", auth: "required", json: {} }],
    ]);
    state.callRoute.mockResolvedValueOnce(
      answered(200, { connected: false, code: "notConfigured" }),
    );
    expect(await connectBot()).toEqual({ connected: false, code: "notConfigured" });
    state.callRoute.mockResolvedValueOnce(answered(200, { connected: false }));
    expect(await failure(connectBot())).not.toBeNull();
    state.callRoute.mockResolvedValueOnce(answered(403, { error: "permissionDenied" }));
    expect(await failure(connectBot())).toBe("permissionDenied");
  });
});
