import { createHash } from "node:crypto";

import { beforeEach, describe, expect, it, vi } from "vitest";
import { DIALS } from "@/lib/dials";
import { countAdShare } from "./ad-share";

/** The key of an address: its sha256 in hex, computed here and not by the code under test. */
const hashAddress = (text: string) => createHash("sha256").update(text).digest("hex");
const mocks = vi.hoisted(() => ({ rate: vi.fn(), rpc: vi.fn(), caller: vi.fn(), log: vi.fn() }));
vi.mock("@/server/supabase/user-client", async (original) => ({
  ...(await original<typeof import("@/server/supabase/user-client")>()),
  consumeRate: mocks.rate,
  userClientFromRequest: mocks.caller,
  logRouteError: mocks.log,
  envDial: (_name: string, fallback: number) => fallback,
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc } }));
const ID = "2345678923";
const request = (body: unknown) =>
  new Request("http://local/api/listings/share", {
    method: "POST",
    headers: { "cf-connecting-ip": "192.0.2.7", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
/** Foundations turn 3 — the module takes the route's typed ctx. */
const ctx = (body: { publicId: string; channel: string }, userId: string | null = "viewer") => ({
  body,
  userId,
  request: request(body),
});
/** The route itself, for the shape the module no longer checks. */
const { Route } = await import("@/routes/api/listings/share");
const viaRoute = (body: unknown) =>
  (
    Route.options as unknown as {
      server: {
        handlers: { POST: (c: { request: Request; params: unknown }) => Promise<Response> };
      };
    }
  ).server.handlers.POST({ request: request(body), params: {} });
beforeEach(() => {
  vi.clearAllMocks();
  mocks.rate.mockResolvedValue({ allowed: true });
  mocks.rpc.mockResolvedValue({ data: true, error: null, status: 200 });
  mocks.caller.mockResolvedValue({ userId: "viewer", reason: null });
});
describe("share count route", () => {
  it("SH-1 a good body sends the channel, hashed address and viewer", async () => {
    const answer = await countAdShare(ctx({ publicId: ID, channel: "copy" }));
    expect(await answer.json()).toEqual({ counted: true });
    expect(mocks.rpc).toHaveBeenCalledExactlyOnceWith("count_listing_share", {
      p_public_id: ID,
      p_channel: "copy",
      p_rate_key: hashAddress("192.0.2.7"),
      p_viewer: "viewer",
    });
    expect(mocks.rate.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.rpc.mock.invocationCallOrder[0] ?? 0,
    );
  });
  it("SH-2 malformed channel, id and empty body are refused before a dial or door", async () => {
    for (const body of [
      { publicId: ID, channel: "email" },
      { publicId: "nope", channel: "copy" },
      {},
    ]) {
      const answer = await viaRoute(body);
      expect(answer.status).toBe(400);
      expect(await answer.json()).toEqual({ error: "badShape" });
    }
    expect(mocks.rate).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("SH-3 the address limit is 120 an hour and refusal never reaches the door", async () => {
    expect(DIALS.listingShareAddress.limit.fallback).toBe(120);
    mocks.rate.mockResolvedValue({ allowed: false });
    const answer = await countAdShare(ctx({ publicId: ID, channel: "qr" }));
    expect(await answer.json()).toEqual({ counted: false });
    expect(mocks.rate).toHaveBeenCalledWith(
      "listing-share:address",
      hashAddress("192.0.2.7"),
      120,
      "3600 seconds",
    );
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("SH-4 upstream failure answers 503, a door error answers counted false", async () => {
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { message: "gateway" }, status: 504 });
    const unavailable = await countAdShare(ctx({ publicId: ID, channel: "copy" }));
    expect(unavailable.status).toBe(503);
    // raised: supabase/migrations/20261117040300_e79b19f6-6059-4f30-93e5-7040e78f536e.sql:79
    mocks.rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "unknown share channel" },
      status: 400,
    });
    const refused = await countAdShare(ctx({ publicId: ID, channel: "copy" }));
    expect(await refused.json()).toEqual({ counted: false });
    expect(mocks.log).toHaveBeenCalledWith("/api/listings/share", "unknown share channel");
  });
  it("SH-5 INC-1383: a counter answer that is not a boolean is a failed read, never counted false; true and false answer as they are", async () => {
    for (const data of [[], null, "true", 1, { counted: true }]) {
      mocks.rpc.mockResolvedValueOnce({ data, error: null, status: 200 });
      const answer = await countAdShare(ctx({ publicId: ID, channel: "copy" }));
      expect(answer.status).toBe(500);
      expect(await answer.json()).toMatchObject({ error: "server error" });
    }
    for (const counted of [true, false]) {
      mocks.rpc.mockResolvedValueOnce({ data: counted, error: null, status: 200 });
      const answer = await countAdShare(ctx({ publicId: ID, channel: "copy" }));
      expect(await answer.json()).toEqual({ counted });
    }
  });
});
