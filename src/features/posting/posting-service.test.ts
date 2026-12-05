import { afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { ReaderError, readerFailure } from "@/lib/reader-failure";

// The posting doors' transport is the route client (Foundations turn 14); the
// tests mock IT, not fetch/XHR — the request bytes are route-client's own
// contract (RCL-1…15). Assertions on RESULTS stay byte for byte.
const { callRoute, uploadRoute } = vi.hoisted(() => ({
  callRoute: vi.fn(),
  uploadRoute: vi.fn(),
}));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute,
  uploadRoute,
}));

/** Turn T1 — the owner's draft read: each table's rows, and the select each read sent. */
const tables = vi.hoisted(() => ({
  rows: {} as Record<string, unknown>,
  selects: [] as Array<[string, string]>,
  /** The owner's door's answer beyond `contact_pref` (PSV-8's `caps`). */
  own: {} as Record<string, unknown>,
  /** F1-5a — a door's answer in place of the owner's door's, for a test that reads another door. */
  doorAnswer: null as { data: unknown; error: { message: string; code?: string } | null } | null,
}));
vi.mock("@/integrations/supabase/client", () => {
  const builderFor = (table: string) => {
    const answer = () => ({ data: tables.rows[table] ?? null, error: null });
    const builder = {
      select: (columns: string) => {
        tables.selects.push([table, columns]);
        return builder;
      },
      eq: () => builder,
      order: () => builder,
      maybeSingle: () => Promise.resolve(answer()),
      then: (done: (value: unknown) => unknown) => Promise.resolve(answer()).then(done),
    };
    return builder;
  };
  return {
    supabase: {
      from: builderFor,
      rpc: () =>
        Promise.resolve(
          tables.doorAnswer ?? {
            data: { contact_pref: { messages: true }, ...tables.own },
            error: null,
          },
        ),
    },
  };
});

import {
  call,
  clearPin,
  clearPinAnswer,
  clearSellerPlace,
  mayResumePosting,
  savePhotosSoon,
  saveSellerPlace,
  publishListing,
  readDraft,
  readPostingSchemaAnswer,
  savePin,
  savePlaceText,
  savePlaceTextAnswer,
  removeBackground,
  SAVE_TIMEOUT_MS,
  saveDraft,
  shapePostingSchema,
  uploadPhoto,
} from "./posting-service";

const UNREACHABLE = { status: 0, ok: false, refusals: [], payload: {}, unreachable: true };
const answered = (status: number, payload: Record<string, unknown> | null, headers?: Headers) => ({
  kind: "answered" as const,
  status,
  ok: status >= 200 && status < 300,
  payload,
  error: null,
  detail: null,
  headers: headers ?? new Headers(),
  bytes: null,
});

beforeEach(() => {
  callRoute.mockReset().mockResolvedValue(answered(200, { ok: true }));
  uploadRoute.mockReset().mockResolvedValue(answered(200, { ok: true }));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it("INC-824 only a draft resumes posting", () => {
  expect(mayResumePosting("draft")).toBe(true);
  for (const status of ["screening", "active", "sold", "expired", "removed", "rejected", ""]) {
    expect(mayResumePosting(status)).toBe(false);
  }
});

describe("the door adapter (PSV)", () => {
  it("PSV-1 INC-1274 — the no-token answer and a 401 are the signed-out state, never unreachable (which retries) and never a refusal", async () => {
    const SIGNED_OUT = {
      status: 401,
      ok: false,
      refusals: [],
      payload: {},
      unreachable: false,
      signedOut: true,
    };
    callRoute.mockResolvedValue({ kind: "signedOut" });
    expect(await saveDraft({ listingId: null, step: 1 })).toEqual(SIGNED_OUT);
    callRoute.mockResolvedValue(answered(401, { error: "notSignedIn" }));
    expect(await saveDraft({ listingId: null, step: 1 })).toEqual(SIGNED_OUT);
    uploadRoute.mockResolvedValue({ kind: "signedOut" });
    const image = new Blob(["photo"]);
    expect(
      await uploadPhoto("listing", { cover: image, mid: image, card: image, thumb: image }, "jpg"),
    ).toEqual(SIGNED_OUT);
  });
  it("PSV-1b INC-1274 — the background tool reads the signed-out answer as signed out, not as a failure to reach the server", async () => {
    callRoute.mockResolvedValue({ kind: "signedOut" });
    expect(await removeBackground("l-1", "p-1")).toEqual({
      ok: false,
      reason: "",
      unreachable: false,
      signedOut: true,
    });
    callRoute.mockResolvedValue(answered(401, null));
    expect(await removeBackground("l-1", "p-1")).toMatchObject({ signedOut: true });
  });
  it("PSV-2 a 200 refusal keeps its refusals, attr_key resolving to field", async () => {
    callRoute.mockResolvedValue(
      answered(200, { ok: false, refusals: [{ attr_key: "x", reason: "y" }] }),
    );
    const answer = await saveDraft({ listingId: null, step: 1 });
    expect(answer.ok).toBe(false);
    expect(answer.unreachable).toBe(false);
    expect(answer.refusals).toEqual([{ field: "x", reason: "y" }]);
  });
  it("PSV-3 a 503 is unreachable, never a verdict", async () => {
    callRoute.mockResolvedValue(answered(503, null));
    const answer = await saveDraft({ listingId: null, step: 1 });
    expect(answer).toEqual({ ...UNREACHABLE, status: 503 });
  });
  it("PSV-4 uploadPhoto reports Math.min(99, …) percents and a dropped upload is UNREACHABLE", async () => {
    const image = new Blob(["photo"]);
    const variants = { cover: image, mid: image, card: image, thumb: image };
    const percents: number[] = [];
    uploadRoute.mockImplementation(async (_path, _form, init) => {
      init?.onProgress?.(1, 4);
      init?.onProgress?.(4, 4);
      return answered(200, { ok: true });
    });
    const answer = await uploadPhoto("listing", variants, "jpg", (p) => percents.push(p));
    expect(percents).toEqual([25, 99]);
    expect(answer.ok).toBe(true);
    uploadRoute.mockResolvedValue({ kind: "unreachable", reason: "network" });
    expect(await uploadPhoto("listing", variants, "jpg")).toEqual(UNREACHABLE);
  });
  it("PSV-5 removeBackground returns the image Blob and triesLeft, or the refusal's first reason", async () => {
    const picture = new Blob(["cutout"], { type: "image/png" });
    callRoute.mockResolvedValue({
      ...answered(200, null, new Headers({ "content-type": "image/png", "x-tries-left": "2" })),
      bytes: picture,
    });
    const cut = await removeBackground("l-1", "p-1");
    expect(cut).toEqual({ ok: true, picture, triesLeft: 2 });
    callRoute.mockResolvedValue(
      answered(200, { ok: false, refusals: [{ attr_key: "photo", reason: "noTriesLeft" }] }),
    );
    expect(await removeBackground("l-1", "p-1")).toEqual({
      ok: false,
      reason: "noTriesLeft",
      unreachable: false,
    });
  });
  it("PSV-6 saveDraft passes SAVE_TIMEOUT_MS as timeoutMs", async () => {
    await saveDraft({ listingId: null, step: 1 });
    expect(callRoute).toHaveBeenCalledWith("/api/listings/draft", {
      json: { listingId: null, step: 1 },
      timeoutMs: SAVE_TIMEOUT_MS,
    });
  });
});

describe("call() — DEC-135 save timeout", () => {
  it("an unreachable transport answer is UNREACHABLE, never a refusal", async () => {
    callRoute.mockResolvedValue({ kind: "unreachable", reason: "timeout" });
    const answer = await call("/api/listings/draft", "{}", {});
    expect(answer.unreachable).toBe(true);
    expect(answer.ok).toBe(false);
    expect(answer.refusals).toEqual([]);
  });
});

describe("shapePostingSchema — K5 failed read", () => {
  it("a payload without an attributes array is a failed read", () => {
    expect(shapePostingSchema({ category: {} })).toBeNull();
    expect(shapePostingSchema({ attributes: "x" })).toBeNull();
  });
  it("an empty attributes array is an empty list", () => {
    const schema = shapePostingSchema({ attributes: [] });
    expect(schema).not.toBeNull();
    expect(schema?.details).toBe(0);
  });
});

describe("the publish route's certification (bundle 22 turn 4; the schema is the rule, Foundations turn 2)", () => {
  const ID = "0b9a6c1e-2f3d-4e5a-8b7c-9d0e1f2a3b4c";
  it("passes certified and language only when sent", async () => {
    const { PublishBody } = await import("@/routes/api/listings/publish");
    expect(PublishBody.safeParse({ listingId: ID }).success).toBe(true);
    const full = PublishBody.safeParse({ listingId: ID, certified: [ID], language: "am" });
    expect(full.success).toBe(true);
    if (full.success) {
      expect(full.data).toEqual({ listingId: ID, certified: [ID], language: "am" });
    }
  });
  it("refuses a non-uuid entry, more than 20 entries and a long language, by field", async () => {
    const { PublishBody } = await import("@/routes/api/listings/publish");
    const fieldOf = (body: Record<string, unknown>) => {
      const parsed = PublishBody.safeParse({ listingId: ID, ...body });
      // The refusal's field is the path's first segment ("certified.1" → "certified").
      return parsed.success ? null : String(parsed.error.issues[0]?.path[0]);
    };
    expect(fieldOf({ certified: [ID, "not-a-uuid"] })).toBe("certified");
    expect(fieldOf({ certified: Array.from({ length: 21 }, () => ID) })).toBe("certified");
    expect(fieldOf({ certified: Array.from({ length: 20 }, () => ID) })).toBeNull();
    expect(fieldOf({ language: "x".repeat(11) })).toBe("language");
    const missing = PublishBody.safeParse({ certified: [ID] });
    expect(missing.success).toBe(false);
    if (!missing.success) expect(missing.error.issues[0]?.path.join(".")).toBe("listingId");
  });
  it("publishListing sends certified and language only when given", async () => {
    await publishListing("l-1");
    await publishListing("l-1", { certified: [ID], language: "en" });
    expect(callRoute.mock.calls[0][1].json).toEqual({ listingId: "l-1" });
    expect(callRoute.mock.calls[1][1].json).toEqual({
      listingId: "l-1",
      certified: [ID],
      language: "en",
    });
  });
});

describe("photo upload certification (bundle 22 turn 6)", () => {
  const ids = ["0b9a6c1e-2f3d-4e5a-8b7c-9d0e1f2a3b4c", "1b9a6c1e-2f3d-4e5a-8b7c-9d0e1f2a3b4c"];
  async function sent(certification?: { certified: string[]; language: string }) {
    const image = new Blob(["photo"]);
    await uploadPhoto(
      "listing",
      { cover: image, mid: image, card: image, thumb: image },
      "jpg",
      undefined,
      undefined,
      certification,
    );
    return uploadRoute.mock.calls[0][1] as FormData;
  }
  it("sends the exact version ids joined by commas and language when given", async () => {
    const form = await sent({ certified: ids, language: "en" });
    expect(form.get("certified")).toBe(ids.join(","));
    expect(form.get("language")).toBe("en");
  });
  it("omits both fields without certification", async () => {
    const form = await sent();
    expect(form.has("certified")).toBe(false);
    expect(form.has("language")).toBe(false);
  });
});

describe("the owner's draft read (turn T1)", () => {
  it("PSV-7 readDraft selects the tier and reads it through tierOf: any level key as it is (P-2 (c) c2a), none null", async () => {
    const row = (tier: unknown) => ({
      id: "psv-7",
      category_id: null,
      draft_step: 8,
      status: "active",
      title: "Scratch",
      description: null,
      video_url: null,
      attributes: {},
      price_mode: null,
      price_amount: null,
      price_currency: null,
      price_period: null,
      price_bp: null,
      price_negotiable: false,
      poster_expires_at: null,
      pin_precision: null,
      pin_zoom: null,
      street_address: null,
      directions: null,
      photos_soon: false,
      tier,
    });
    tables.rows = { listing_photos: [], listing_locations: [] };
    tables.selects.length = 0;
    try {
      for (const [stored, read] of [
        ["lvl-base", "lvl-base"],
        ["lvl-fourth", "lvl-fourth"],
        ["", null],
        [7, null],
        [null, null],
      ] as const) {
        tables.rows["listings"] = row(stored);
        const found = await readDraft("psv-7");
        expect(found?.draft.tier, String(stored)).toBe(read);
      }
      const listingSelect = tables.selects.find(([table]) => table === "listings")?.[1] ?? "";
      expect(listingSelect.split(",")).toContain("tier");
    } finally {
      tables.rows = {};
    }
  });

  it("PSV-8 readDraft carries the owner's door's caps through the one caps parser; a JSON null cap is no limit, no caps is not known (DEC-356)", async () => {
    tables.rows = {
      listings: { id: "psv-8", draft_step: 8, status: "active", attributes: {}, tier: null },
      listing_photos: [],
      listing_locations: [],
    };
    try {
      tables.own = {
        caps: {
          plan: "nationwide",
          max_photos: 8,
          max_cities: null,
          max_regions: null,
          max_countries: 1,
        },
      };
      expect((await readDraft("psv-8"))?.caps).toEqual({
        plan: "nationwide",
        maxPhotos: 8,
        maxCities: null,
        maxRegions: null,
        maxCountries: 1,
      });
      tables.own = {};
      expect((await readDraft("psv-8"))?.caps).toBeNull();
      tables.own = { caps: null };
      expect((await readDraft("psv-8"))?.caps).toBeNull();
    } finally {
      tables.rows = {};
      tables.own = {};
    }
  });

  /**
   * F1-7a — `my_listing_private` is on the gate: another seller's ad answers the code `notYourListing`
   * (the old sentence is gone), and the draft read says "not this account's" by null; any other
   * refusal is a failure the caller sees, never a null.
   */
  it("PSV-10 readDraft: the gate's notYourListing is a null draft; any other refusal throws", async () => {
    tables.rows = {
      listings: { id: "psv-10", draft_step: 1, status: "draft", attributes: {}, tier: null },
      listing_photos: [],
      listing_locations: [],
    };
    try {
      tables.doorAnswer = { data: null, error: { message: "notYourListing", code: "P0D01" } };
      expect(await readDraft("psv-10")).toBeNull();
      // DEC-429 — the failure is typed and its class is read from the door's mark: the gate's two
      // session codes are `auth`, a code-shaped head is `refused`, a sentence is `malformed`.
      for (const [message, failureClass] of [
        ["notSignedIn", "auth"],
        ["accountDeactivated", "auth"],
        ["not your listing", "malformed"],
        ["boom", "refused"],
      ] as const) {
        tables.doorAnswer = { data: null, error: { message, code: "P0D01" } };
        const thrown = await readDraft("psv-10").catch((caught: unknown) => caught);
        expect(thrown, message).toBeInstanceOf(ReaderError);
        expect(readerFailure(thrown), message).toMatchObject({ class: failureClass, message });
      }
    } finally {
      tables.rows = {};
      tables.doorAnswer = null;
    }
  });

  it("RTW-23 a pin save answers saved, or the door's refusal with its code and detail; a failure that names no code carries none (INC-1341)", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const text = { street: null, directions: null };
    try {
      for (const message of [
        "badLatitude:95",
        "badLongitude:200",
        "badPrecision:missing",
        "badZoom:30",
        "directionsTooLong:400",
        "contactInNote",
        "rateLimited:2030-01-01T00:00:00Z",
      ]) {
        tables.doorAnswer = { data: null, error: { message, code: "P0D01" } };
        expect(await savePin("listing-1", 9, 38, "exact", text, 16), message).toEqual({
          ok: false,
          refusal: message,
        });
      }
      // A failure that is no code-shaped word (the network's, a server's) carries no refusal.
      tables.doorAnswer = { data: null, error: { message: "TypeError: Failed to fetch" } };
      expect(await savePin("listing-1", 9, 38, "exact", text)).toEqual({
        ok: false,
        refusal: null,
      });
      tables.doorAnswer = { data: null, error: null };
      expect(await savePin("listing-1", 9, 38, "exact", text)).toEqual({ ok: true });
    } finally {
      tables.doorAnswer = null;
      logged.mockRestore();
    }
  });

  /**
   * F1-5a — `get_posting_schema` is on the shell: its refusal is the call's error, `message` =
   * `code[:detail]`; the details step's "too many reads" line reads it through the one reader.
   */
  it("RTW-24 a pin removal and a place-text save keep what failed: the door's refusal when it named a code, none otherwise; clearPin stays a boolean (INC-1351)", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const text = { street: null, directions: "Behind the school" };
    try {
      tables.doorAnswer = {
        data: null,
        error: { message: "directionsTooLong:400", code: "P0D01" },
      };
      expect(await clearPinAnswer("listing-1", text)).toEqual({
        ok: false,
        refusal: "directionsTooLong:400",
      });
      expect(await clearPin("listing-1", text)).toBe(false);
      expect(await savePlaceTextAnswer("listing-1", text, null)).toEqual({
        answer: "failed",
        refusal: "directionsTooLong:400",
      });
      // A failure that is no code-shaped word carries none, and the answer keeps its old shape.
      tables.doorAnswer = { data: null, error: { message: "TypeError: Failed to fetch" } };
      expect(await clearPinAnswer("listing-1", text)).toEqual({ ok: false, refusal: null });
      expect(await savePlaceTextAnswer("listing-1", text, null)).toEqual({ answer: "failed" });
      tables.doorAnswer = { data: null, error: null };
      expect(await clearPinAnswer("listing-1", text)).toEqual({ ok: true });
      expect(await clearPin("listing-1", text)).toBe(true);
    } finally {
      tables.doorAnswer = null;
      logged.mockRestore();
    }
  });

  it("RTW-25 the photos-soon and shop doors keep what failed: the door's refusal when it named a code, none otherwise (Cursor 8c-3a ruling 1)", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      tables.doorAnswer = {
        data: null,
        error: { message: "photosSoonNotEditable", code: "P0D01" },
      };
      expect(await savePhotosSoon("listing-1", true)).toEqual({
        ok: false,
        refusal: "photosSoonNotEditable",
      });
      expect(await saveSellerPlace("listing-1")).toEqual({
        ok: false,
        refusal: "photosSoonNotEditable",
      });
      expect(await clearSellerPlace()).toEqual({ ok: false, refusal: "photosSoonNotEditable" });
      tables.doorAnswer = { data: null, error: { message: "TypeError: Failed to fetch" } };
      expect(await savePhotosSoon("listing-1", true)).toEqual({ ok: false, refusal: null });
      expect(await saveSellerPlace("listing-1")).toEqual({ ok: false, refusal: null });
      expect(await clearSellerPlace()).toEqual({ ok: false, refusal: null });
      // An answer that is not the door's {ok: true} is a failure that names no code.
      tables.doorAnswer = { data: { ok: false }, error: null };
      expect(await saveSellerPlace("listing-1")).toEqual({ ok: false, refusal: null });
      tables.doorAnswer = { data: { ok: true }, error: null };
      expect(await saveSellerPlace("listing-1")).toEqual({ ok: true });
      expect(await savePhotosSoon("listing-1", false)).toEqual({ ok: true });
      expect(await clearSellerPlace()).toEqual({ ok: true });
    } finally {
      tables.doorAnswer = null;
      logged.mockRestore();
    }
  });

  it("RTW-20 the pin's text door and the schema door keep their answers and carry the dial's instant beside them, only when it names one", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const until = "2030-01-01T00:00:00Z";
    const text = { street: null, directions: "Behind the school" };
    try {
      tables.doorAnswer = { data: null, error: { message: `rateLimited:${until}`, code: "P0D01" } };
      expect(await savePlaceTextAnswer("listing-1", text, null)).toEqual({
        answer: "rateLimited",
        until,
      });
      expect(await savePlaceText("listing-1", text, null)).toBe("rateLimited");
      expect(await readPostingSchemaAnswer("cat-1")).toEqual({
        schema: null,
        rateLimited: true,
        until,
      });
      tables.doorAnswer = { data: null, error: { message: "rateLimited", code: "P0D01" } };
      const plain = await savePlaceTextAnswer("listing-1", text, null);
      expect(plain).toEqual({ answer: "rateLimited" });
      expect(plain).not.toHaveProperty("until");
      expect(await readPostingSchemaAnswer("cat-1")).not.toHaveProperty("until");
      tables.doorAnswer = {
        data: null,
        error: { message: `contactInNote:${until}`, code: "P0D01" },
      };
      expect(await savePlaceTextAnswer("listing-1", text, null)).toEqual({
        answer: "contactInNote",
      });
      tables.doorAnswer = { data: null, error: null };
      expect(await savePlaceTextAnswer("listing-1", text, null)).toEqual({ answer: "saved" });
      expectTypeOf<Awaited<ReturnType<typeof savePlaceTextAnswer>>["until"]>().toEqualTypeOf<
        string | undefined
      >();
    } finally {
      tables.doorAnswer = null;
      logged.mockRestore();
    }
  });

  it("PSV-9 the schema door's rate refusal is read by the one reader; any other refusal is a plain failure", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      tables.doorAnswer = { data: null, error: { message: "rateLimited", code: "P0D01" } };
      expect(await readPostingSchemaAnswer("cat-1")).toEqual({ schema: null, rateLimited: true });
      expect(logged).not.toHaveBeenCalled();
      for (const message of [
        "categoryNotFound",
        "notSignedIn",
        "accountDeactivated",
        "a sentence that names rateLimited",
        "",
      ]) {
        tables.doorAnswer = { data: null, error: { message, code: "P0D01" } };
        expect(await readPostingSchemaAnswer("cat-1"), message).toEqual({
          schema: null,
          rateLimited: false,
          failure: expect.any(ReaderError),
        });
      }
      expect(logged).toHaveBeenCalledTimes(5);
    } finally {
      tables.doorAnswer = null;
      logged.mockRestore();
    }
  });

  it("PSV-11 a schema answer that does not parse is a typed failure the step hands on; a parsed one carries none", async () => {
    try {
      for (const data of [null, "a sentence", { attributes: "none" }]) {
        tables.doorAnswer = { data, error: null };
        const read = await readPostingSchemaAnswer("cat-1");
        expect(read.schema, JSON.stringify(data)).toBeNull();
        expect(read.rateLimited).toBe(false);
        expect(read.failure).toBeInstanceOf(ReaderError);
      }
      tables.doorAnswer = { data: { attributes: [] }, error: null };
      const read = await readPostingSchemaAnswer("cat-1");
      expect(read.schema).not.toBeNull();
      expect(read).not.toHaveProperty("failure");
    } finally {
      tables.doorAnswer = null;
    }
  });
});
