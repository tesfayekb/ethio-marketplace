import { beforeEach, describe, expect, it, vi } from "vitest";

import { providerError } from "@/test/provider-errors";

/**
 * Foundations turn 4 (DEC-237) — THE UPLOAD ON defineRoute (C4). The form path's
 * first consumer: a multipart Request built from a FormData reaches the handler
 * with its fields (A7 smoke, UPH-5).
 */

const LISTING = "11111111-1111-4111-8111-111111111111";
/** A scratch market code for the ad (the registry is mocked). */
const COUNTRY = "XA";

const state = {
  signedIn: true,
  rateAllowed: true,
  rateCalls: [] as string[],
  pulls: 0,
  reads: 0,
  storage: 0,
  screens: 0,
  /** The caller's listing row; `null` keeps every read refused (UPH-1…5). */
  listing: null as Record<string, unknown> | null,
  /** INC-1405 — the caller's read answers no row (a listing that is not theirs). */
  notMine: false,
  /** The data API's refusal of a column outside the browser roles' grant (captured, the fixture's). */
  grantRefusal: providerError("42501"),
  /** Every column list the caller's client was asked to select from `listings`. */
  callerSelects: [] as string[],
  /** The service client's read of the ad's country, and the reads it was asked for. */
  country: {
    data: null as { home_country_code: string | null } | null,
    error: null as { message: string } | null,
  },
  serviceReads: [] as string[],
  photos: 0,
  cap: { data: null as unknown, error: null as { message: string } | null },
  adminCalls: [] as Array<[string, unknown]>,
  /** C2b — the registry's answer for the ad's country: a partition, or null (not a market). */
  partition: "test-region" as string | null,
  partitionCountries: [] as string[],
  partitionFails: false,
};

vi.mock("@/server/supabase/user-client", () => {
  const routeJson = (body: unknown, status: number) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    });
  return {
    routeJson,
    logRouteError: () => undefined,
    userClientFromRequest: async () =>
      state.signedIn
        ? {
            supabase: {
              from: (table: string) => {
                state.reads += 1;
                const listing = state.listing;
                if (listing === null) throw new Error("UPH: no read is expected");
                if (table === "listings") {
                  return {
                    // INC-1405 — `authenticated` holds `listings` column by column: a select that
                    // names `home_country_code` is refused whole, as PostgREST answers it.
                    select: (columns: string) => {
                      state.callerSelects.push(columns);
                      const single = {
                        maybeSingle: async () =>
                          columns.split(",").some((name) => name.trim() === "home_country_code")
                            ? { data: null, error: state.grantRefusal }
                            : { data: state.notMine ? null : listing, error: null },
                      };
                      return { eq: () => ({ eq: () => single }) };
                    },
                  };
                }
                if (table === "listing_photos") {
                  return {
                    select: () => ({ eq: async () => ({ count: state.photos, error: null }) }),
                  };
                }
                throw new Error(`UPH: no read of ${table} is expected`);
              },
              rpc: async () => {
                state.reads += 1;
                throw new Error("UPH: no rpc is expected");
              },
            },
            userId: "seller-1",
            reason: null,
            message: "",
          }
        : { supabase: null, userId: null, reason: "noToken", message: "no bearer" },
    refuseUserClient: (_path: string, caller: { userId: string | null }) =>
      caller.userId === null ? routeJson({ error: "unauthorized" }, 401) : null,
    anonymousClient: () => null,
    consumeRate: async (action: string) => {
      state.rateCalls.push(action);
      return { allowed: state.rateAllowed, resetsAt: "2026-10-24T13:00:00Z", remaining: 0 };
    },
    envDial: (_name: string, fallback: number) => fallback,
    upstreamFailed: () => false,
    upstreamUnavailable: () => routeJson({ error: "upstream unavailable" }, 503),
    doorAnswer: (data: unknown) => data,
  };
});
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));
vi.mock("@/server/media/market-partition", () => ({
  marketPartitionFor: async (country: string) => {
    state.partitionCountries.push(country);
    if (state.partitionFails) throw new Error("market_partition: boom");
    return state.partition;
  },
}));
vi.mock("@/server/media/storage", () => ({
  objectKey: () => "k",
  objectRefsOf: () => [],
  putObject: async () => {
    state.storage += 1;
  },
  deleteObject: async () => {
    state.storage += 1;
  },
}));
vi.mock("@/server/media/policy", () => ({
  // Turn 17 — the gateway's answer, mapped: a verdict (or the held outcome).
  screenPhotoPolicy: async () => {
    state.screens += 1;
    return { kind: "verdict", verdict: { ok: true } };
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: (table: string) => ({
      select: (columns: string) => {
        state.serviceReads.push(`${table}.${columns}`);
        return { eq: () => ({ maybeSingle: async () => state.country }) };
      },
    }),
    rpc: async (name: string, args: unknown) => {
      state.adminCalls.push([name, args]);
      return state.cap;
    },
  },
}));

const { Route } = await import("@/routes/api/upload/photo");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const POST = (Route.options as unknown as { server: { handlers: { POST: Handler } } }).server
  .handlers.POST;

/** A multipart body whose every pull is counted — proof of what was (not) read. */
async function countedUpload(form: FormData, headers: Record<string, string> = {}) {
  const built = new Request("http://local/api/upload/photo", { method: "POST", body: form });
  const encoded = new Uint8Array(await built.arrayBuffer());
  let sent = false;
  const stream = new ReadableStream<Uint8Array>(
    {
      pull(controller) {
        state.pulls += 1;
        if (sent) {
          controller.close();
          return;
        }
        sent = true;
        controller.enqueue(encoded);
      },
    },
    { highWaterMark: 0 },
  );
  return new Request("http://local/api/upload/photo", {
    method: "POST",
    headers: {
      "content-type": built.headers.get("content-type") ?? "",
      Authorization: "Bearer t",
      ...headers,
    },
    body: stream,
    duplex: "half",
  } as RequestInit);
}

function formOf(fields: Record<string, string>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  form.set("cover", new File([new Uint8Array([1, 2, 3])], "cover.jpg", { type: "image/jpeg" }));
  return form;
}

beforeEach(() => {
  state.signedIn = true;
  state.rateAllowed = true;
  state.rateCalls = [];
  state.pulls = 0;
  state.reads = 0;
  state.storage = 0;
  state.screens = 0;
  state.listing = null;
  state.notMine = false;
  state.callerSelects = [];
  state.country = { data: null, error: null };
  state.serviceReads = [];
  state.photos = 0;
  state.cap = { data: null, error: null };
  state.adminCalls = [];
  state.partition = "test-region";
  state.partitionCountries = [];
  state.partitionFails = false;
});

/** A draft of the caller's holding `photos`, its level's cap answering `cap`. */
function draftWith(photos: number, cap: typeof state.cap) {
  state.listing = {
    id: LISTING,
    status: "draft",
    title: "t",
    category_id: null,
  };
  state.country = { data: { home_country_code: COUNTRY }, error: null };
  state.photos = photos;
  state.cap = cap;
}

describe("/api/upload/photo on defineRoute (C4)", () => {
  it("UPH-1 a visitor answers 401 and the body's stream is never read", async () => {
    state.signedIn = false;
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(response.status).toBe(401);
    expect(state.pulls).toBe(0);
    expect(state.rateCalls).toEqual([]);
    expect(state.storage).toBe(0);
  });

  it("UPH-2 the hourly dial spent answers 200 {field:'rate'} before the body is read", async () => {
    state.rateAllowed = false;
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "rate", reason: "rateLimited", detail: "2026-10-24T13:00:00Z" }],
    });
    expect(state.rateCalls).toEqual(["upload"]);
    expect(state.pulls).toBe(0);
    expect(state.reads).toBe(0);
    expect(state.storage).toBe(0);
  });

  it("UPH-3 a body over 2 MiB by Content-Length answers 413 and no storage call", async () => {
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING }), {
        "content-length": String(2 * 1024 * 1024 + 1),
      }),
      params: {},
    });
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "payloadTooLarge" });
    expect(state.pulls).toBe(0);
    expect(state.rateCalls).toEqual([]);
    expect(state.storage).toBe(0);
  });

  it("UPH-4 a missing listingId answers {field:'listingId', reason:'required'}", async () => {
    const response = await POST({ request: await countedUpload(formOf({})), params: {} });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "listingId", reason: "required" }],
    });
    expect(state.reads).toBe(0);
    expect(state.storage).toBe(0);
  });

  it("UPH-5 a malformed `replaces` answers {field:'replaces', reason:'badValue'} and no storage call", async () => {
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING, replaces: "not-a-uuid" })),
      params: {},
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "replaces", reason: "badValue" }],
    });
    // The form reached the handler: its listingId passed, its `replaces` was judged.
    expect(state.pulls).toBeGreaterThan(0);
    expect(state.reads).toBe(0);
    expect(state.storage).toBe(0);
  });
});

describe("/api/upload/photo — the ad's level cap (P-2 (c), D311)", () => {
  it("UPH-6 at the ad's cap answers tooManyPhotos before the screen, read by listing_photo_cap(ad)", async () => {
    draftWith(4, { data: 4, error: null });
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "photos", reason: "tooManyPhotos" }],
    });
    expect(state.adminCalls).toEqual([["listing_photo_cap", { p_listing: LISTING }]]);
    expect(state.screens).toBe(0);
    expect(state.storage).toBe(0);
  });

  it("UPH-7 under a cap above ten the route keeps no ceiling of its own", async () => {
    draftWith(10, { data: 12, error: null });
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    const body = (await response.json()) as { refusals?: Array<{ field: string }> };
    // Past the cap, the cover's own checks answer: the three bytes are no image.
    expect(body.refusals?.[0]?.field).toBe("cover");
    expect(state.adminCalls).toEqual([["listing_photo_cap", { p_listing: LISTING }]]);
    expect(state.storage).toBe(0);
  });

  it("UPH-8 a level with no cap (null) answers levelNotAvailable before the screen", async () => {
    draftWith(0, { data: null, error: null });
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "photos", reason: "levelNotAvailable" }],
    });
    expect(state.screens).toBe(0);
    expect(state.storage).toBe(0);
  });

  it("UPH-9 a failed cap read answers 500 and stores nothing", async () => {
    draftWith(0, { data: null, error: { message: "boom" } });
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(response.status).toBe(500);
    expect(state.screens).toBe(0);
    expect(state.storage).toBe(0);
  });
});

describe("/api/upload/photo — the ad's market names the partition (C2b, Part A)", () => {
  it("UPH-10 an ad whose country is not a market is refused by name before the cap, the screen or any storage call", async () => {
    draftWith(0, { data: 4, error: null });
    state.partition = null;
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "country", reason: "unknownCountry" }],
    });
    expect(state.partitionCountries).toEqual([COUNTRY]);
    expect(state.adminCalls).toEqual([]);
    // The route's own hourly and daily dials ran before the body (defineRoute); the draft week's dial did not.
    expect(state.rateCalls).toEqual(["upload", "upload:day"]);
    expect(state.screens).toBe(0);
    expect(state.storage).toBe(0);
  });

  it("UPH-11 an ad with no country on its row is refused the same way, and the registry is not asked", async () => {
    draftWith(0, { data: 4, error: null });
    state.country = { data: { home_country_code: null }, error: null };
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "country", reason: "unknownCountry" }],
    });
    expect(state.partitionCountries).toEqual([]);
    expect(state.storage).toBe(0);
  });

  it("UPH-12 a registry read that fails answers 500 and stores nothing", async () => {
    draftWith(0, { data: 4, error: null });
    state.partitionFails = true;
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(response.status).toBe(500);
    expect(state.adminCalls).toEqual([]);
    expect(state.storage).toBe(0);
  });

  it("UPH-13 the caller's read names no column outside the grant; the ad's country is read by the service, by id, after it", async () => {
    draftWith(0, { data: 4, error: null });
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(response.status).toBe(200);
    expect(state.callerSelects).toEqual(["id, status, title, category_id"]);
    expect(state.serviceReads).toEqual(["listings.home_country_code"]);
    expect(state.partitionCountries).toEqual([COUNTRY]);
  });

  it("UPH-14 a listing that is not the caller's is refused before the service reads anything", async () => {
    draftWith(0, { data: 4, error: null });
    state.notMine = true;
    const response = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({
      ok: false,
      refusals: [{ field: "listingId", reason: "notYourListing" }],
    });
    expect(state.serviceReads).toEqual([]);
    expect(state.partitionCountries).toEqual([]);
    expect(state.adminCalls).toEqual([]);
    expect(state.screens).toBe(0);
    expect(state.storage).toBe(0);
  });

  it("UPH-15 a service read of the country that fails answers 500, and one that finds no row answers notYourListing", async () => {
    draftWith(0, { data: 4, error: null });
    state.country = { data: null, error: providerError("PGRST000") };
    const failed = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(failed.status).toBe(500);
    expect(state.partitionCountries).toEqual([]);
    state.country = { data: null, error: null };
    const absent = await POST({
      request: await countedUpload(formOf({ listingId: LISTING })),
      params: {},
    });
    expect(absent.status).toBe(404);
    expect(await absent.json()).toEqual({
      ok: false,
      refusals: [{ field: "listingId", reason: "notYourListing" }],
    });
    expect(state.partitionCountries).toEqual([]);
    expect(state.adminCalls).toEqual([]);
    expect(state.screens).toBe(0);
    expect(state.storage).toBe(0);
  });
});
