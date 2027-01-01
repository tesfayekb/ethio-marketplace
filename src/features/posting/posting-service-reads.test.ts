import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * DEC-429, INC-1257 — THE POSTING READS FAIL AS ONE TYPED FAILURE. Every read the posting
 * service makes of the database throws `readFailed(error)`: a `ReaderError` whose class is read
 * from the door mechanism's mark, never a bare message. "Nothing found" is still `null`.
 */
type Failure = { message: string; code?: string; status?: number };
const db = vi.hoisted(() => ({
  /** A table's read answer: its error (when set) in place of its rows. */
  tables: {} as Record<string, { data?: unknown; error?: Failure | null }>,
  /** A door's answer, by function name. */
  doors: {} as Record<string, { data?: unknown; error?: Failure | null }>,
  selects: [] as string[],
  /** Every door asked, with its market. */
  asked: [] as string[],
}));

vi.mock("@/integrations/supabase/client", () => {
  const builderFor = (table: string) => {
    const answer = () => {
      const held = db.tables[table] ?? {};
      return { data: held.data ?? null, error: held.error ?? null };
    };
    const builder: Record<string, unknown> = {
      select: () => {
        db.selects.push(table);
        return builder;
      },
      eq: () => builder,
      neq: () => builder,
      not: () => builder,
      limit: () => builder,
      order: () => builder,
      maybeSingle: () => Promise.resolve(answer()),
      then: (done: (value: unknown) => unknown) => Promise.resolve(answer()).then(done),
    };
    return builder;
  };
  return {
    supabase: {
      from: builderFor,
      rpc: (name: string, args?: { p_market?: string }) => {
        db.asked.push(`${name}:${args?.p_market ?? ""}`);
        const held = db.doors[`${name}:${args?.p_market ?? ""}`] ?? db.doors[name] ?? {};
        return Promise.resolve({ data: held.data ?? null, error: held.error ?? null });
      },
    },
  };
});
vi.mock("@/lib/supabase-door", () => ({
  currentSession: () =>
    Promise.resolve({ session: { user: { id: "seller-1" } }, failed: false as const }),
}));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: vi.fn(),
  uploadRoute: vi.fn(),
}));

import { ReaderError, readerFailure } from "@/lib/reader-failure";
import { callRoute, type RouteAnswer } from "@/lib/route-client";
import {
  suggestAliases,
  readCountries,
  readDraft,
  readLastListingContact,
  readLastListingPlaces,
  readPlaceText,
  readPlaceCountry,
  readPostingSchema,
  readPostingSchemaAnswer,
  readRecentCategories,
  readSellerLine,
  readSellerPlace,
} from "./posting-service";

const REFUSED: Failure = { message: "permissionDenied", code: "P0D01", status: 403 };
const SESSION: Failure = { message: "notSignedIn", code: "P0D01", status: 401 };
const DOWN: Failure = { message: "Unavailable", status: 503 };

/** The failure a read threw: its type and its class. */
async function failureOf(read: () => Promise<unknown>) {
  const thrown = await read().catch((caught: unknown) => caught);
  expect(thrown).toBeInstanceOf(ReaderError);
  return readerFailure(thrown);
}

beforeEach(() => {
  db.tables = {};
  db.doors = {};
  db.selects = [];
  db.asked = [];
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("the posting reads throw the typed failure (DEC-429)", () => {
  it.each([
    ["the listing", "listings"],
    ["its photos", "listing_photos"],
    ["its places", "listing_locations"],
  ])(
    "PSR-1 readDraft: a failed read of %s is a ReaderError classed by the mark",
    async (_what, table) => {
      db.tables = {
        listings: { data: { id: "d1", draft_step: 1, status: "draft", attributes: {} } },
        listing_photos: { data: [] },
        listing_locations: { data: [] },
      };
      db.doors["my_listing_private"] = { data: { contact_pref: { messages: true } } };
      for (const [error, failureClass] of [
        [REFUSED, "refused"],
        [SESSION, "auth"],
        [DOWN, "server"],
      ] as const) {
        db.tables[table] = { error };
        expect(await failureOf(() => readDraft("d1")), error.message).toMatchObject({
          class: failureClass,
          message: error.message,
        });
      }
    },
  );

  it("PSR-2 readDraft: a failed private read is the typed failure; notYourListing is still a null draft", async () => {
    db.tables = {
      listings: { data: { id: "d1", draft_step: 1, status: "draft", attributes: {} } },
    };
    db.doors["my_listing_private"] = { error: REFUSED };
    expect(await failureOf(() => readDraft("d1"))).toMatchObject({ class: "refused" });
    db.doors["my_listing_private"] = { error: { message: "notYourListing", code: "P0D01" } };
    expect(await readDraft("d1")).toBeNull();
  });

  it("PSR-3 the seller's place, line, last contact, countries and place text throw the typed failure", async () => {
    const reads: Array<[string, () => Promise<unknown>, "door" | "table", string]> = [
      ["my_seller_place", () => readSellerPlace(), "door", "my_seller_place"],
      ["my_seller_line", () => readSellerLine(), "door", "my_seller_line"],
      [
        "my_last_listing_private",
        () => readLastListingContact(null),
        "door",
        "my_last_listing_private",
      ],
      ["countries", () => readCountries(), "table", "countries"],
      ["listings (place text)", () => readPlaceText("d1"), "table", "listings"],
    ];
    for (const [what, read, kind, name] of reads) {
      for (const [error, failureClass] of [
        [REFUSED, "refused"],
        [SESSION, "auth"],
        [DOWN, "server"],
      ] as const) {
        if (kind === "door") db.doors[name] = { error };
        else db.tables[name] = { error };
        expect(await failureOf(read), `${what} ${error.message}`).toMatchObject({
          class: failureClass,
          message: error.message,
        });
      }
    }
  });

  it("PSR-4 INC-1257 readLastListingPlaces: nothing found is null; a failed read of the last post or of its places throws the typed failure", async () => {
    // Nothing found: no earlier post.
    db.tables = { listings: { data: null } };
    expect(await readLastListingPlaces("d1")).toBeNull();
    // A failed read of the last post.
    for (const [error, failureClass] of [
      [REFUSED, "refused"],
      [DOWN, "server"],
    ] as const) {
      db.tables = { listings: { error } };
      expect(await failureOf(() => readLastListingPlaces("d1"))).toMatchObject({
        class: failureClass,
        message: error.message,
      });
    }
    // A failed read of its places.
    db.tables = {
      listings: {
        data: {
          id: "p1",
          location_id: "loc-1",
          created_at: "x",
          pin_precision: null,
          pin_zoom: null,
          street_address: null,
          directions: null,
        },
      },
      listing_locations: { error: DOWN },
    };
    expect(await failureOf(() => readLastListingPlaces("d1"))).toMatchObject({
      class: "server",
      message: "Unavailable",
    });
    // Its places answered: the prefill is read as before.
    db.tables["listing_locations"] = {
      data: [{ location_id: "loc-1", created_at: "x", locations: { country_code: "ET" } }],
    };
    expect(await readLastListingPlaces("d1")).toMatchObject({
      country: "ET",
      itemId: "loc-1",
      placeIds: ["loc-1"],
      pin: null,
    });
  });

  it("PSR-5 INC-1305 suggestAliases: a failed ask throws the typed failure, never an empty list", async () => {
    const answered = (
      status: number,
      payload: Record<string, unknown> | null,
      error: string | null = null,
    ): RouteAnswer => ({
      kind: "answered",
      status,
      ok: status < 400,
      payload,
      error,
      detail: null,
      headers: new Headers(),
      bytes: null,
    });
    const route = vi.mocked(callRoute);
    route.mockResolvedValueOnce(answered(200, { ok: true, suggestions: ["abebe", 3, "kebede"] }));
    expect(await suggestAliases({ firstName: "Abebe" })).toEqual(["abebe", "kebede"]);
    expect(route).toHaveBeenLastCalledWith(
      "/api/listings/alias",
      expect.objectContaining({ json: { firstName: "Abebe", suggest: true } }),
    );

    route.mockResolvedValueOnce({ kind: "unreachable", reason: "network" });
    expect(await failureOf(() => suggestAliases({}))).toMatchObject({ class: "network" });
    route.mockResolvedValueOnce({ kind: "signedOut" });
    expect(await failureOf(() => suggestAliases({}))).toMatchObject({ class: "auth" });
    route.mockResolvedValueOnce(
      answered(503, { error: "upstream unavailable" }, "upstream unavailable"),
    );
    expect(await failureOf(() => suggestAliases({}))).toMatchObject({ class: "server" });
    route.mockResolvedValueOnce(
      answered(200, { ok: false, refusals: [{ field: "alias", reason: "rateLimited" }] }),
    );
    expect(await failureOf(() => suggestAliases({}))).toMatchObject({ message: "rateLimited" });
  });
});

/** LWM — the form's questions are its market's, and nothing the ad answers is put out of sight. */
describe("the posting schema by market", () => {
  const question = (key: string) => ({ attribute_id: `id-${key}`, attr_key: key, name_en: key });
  const schema = (...keys: string[]) => ({
    data: { category: null, attributes: keys.map(question), plan: null },
  });
  const keysOf = (answer: Awaited<ReturnType<typeof readPostingSchemaAnswer>>) =>
    answer.schema?.attributes.map((def) => def.attrKey) ?? null;

  it("PSR-6 the market's own questions, one read; an answer to one it does not ask keeps that question", async () => {
    db.doors = {
      "get_posting_schema:KE": schema("size", "colour"),
      "get_posting_schema:": schema("size", "plate", "gone", "colour"),
    };
    expect(keysOf(await readPostingSchemaAnswer("c", { market: "KE", held: ["size"] }))).toEqual([
      "size",
      "colour",
    ]);
    expect(db.asked).toEqual(["get_posting_schema:KE"]);
    expect(keysOf(await readPostingSchemaAnswer("c", { market: "KE", held: ["plate"] }))).toEqual([
      "size",
      "colour",
      "plate",
    ]);
    // Without the whole list an unasked question cannot be told from a removed one: a failed read.
    db.doors["get_posting_schema:"] = { error: DOWN };
    const failed = await readPostingSchemaAnswer("c", { market: "KE", held: ["plate"] });
    expect(failed.schema).toBeNull();
    expect(failed.failure).toBeInstanceOf(ReaderError);
  });

  it("PSR-7 a category the market does not offer keeps its whole form; no market asks as before", async () => {
    db.doors = {
      "get_posting_schema:KE": { error: { message: "categoryNotInMarket", code: "P0D01" } },
      "get_posting_schema:": schema("size"),
      my_recent_categories: { data: { categories: [{ id: "a" }] } },
    };
    expect(keysOf(await readPostingSchemaAnswer("c", { market: "KE" }))).toEqual(["size"]);
    db.asked = [];
    expect(keysOf(await readPostingSchemaAnswer("c"))).toEqual(["size"]);
    expect(await readRecentCategories("KE")).toEqual(["a"]);
    expect(await readRecentCategories(null)).toEqual(["a"]);
    expect(db.asked).toEqual([
      "get_posting_schema:",
      "my_recent_categories:KE",
      "my_recent_categories:",
    ]);
  });
});

describe("INC-1278 — a failed read is thrown, never an empty answer", () => {
  it("SFD-8 the place's country: a failure and an answer out of shape throw; no such place is null", async () => {
    db.tables["locations"] = { error: { message: "TypeError: Failed to fetch" } };
    expect(await failureOf(() => readPlaceCountry("p"))).toMatchObject({ class: "network" });
    db.tables["locations"] = { data: { crawl: "malformed" } };
    expect(await failureOf(() => readPlaceCountry("p"))).toMatchObject({ class: "malformed" });
    db.tables["locations"] = { data: null };
    expect(await readPlaceCountry("p")).toBeNull();
    db.tables["locations"] = { data: { country_code: "KE" } };
    expect(await readPlaceCountry("p")).toBe("KE");
  });

  it("SFD-9 the ad's row and the seller's line: an answer out of shape throws", async () => {
    db.tables["listings"] = { data: { crawl: "malformed" } };
    expect(await failureOf(() => readDraft("d1"))).toMatchObject({ class: "malformed" });
    for (const data of [null, [], "line"]) {
      db.doors["my_seller_line"] = { data };
      expect(await failureOf(() => readSellerLine()), JSON.stringify(data)).toMatchObject({
        class: "malformed",
      });
    }
  });

  it("SFD-10 the category's questions: a failure, a malformed answer and the hourly limit throw; a category with none is an answer", async () => {
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const [answer, expected] of [
      [{ error: { message: "TypeError: Failed to fetch" } }, { class: "network" }],
      [{ data: [] }, { class: "malformed" }],
      [{ error: { message: "rateLimited", code: "P0D01" } }, { class: "refused" }],
      [
        { error: { message: "rateLimited:2027-01-02T00:00:00Z", code: "P0D01" } },
        { class: "refused", message: "rateLimited:2027-01-02T00:00:00Z" },
      ],
    ] as const) {
      db.doors["get_posting_schema"] = answer;
      expect(await failureOf(() => readPostingSchema("c")), JSON.stringify(answer)).toMatchObject(
        expected,
      );
    }
    db.doors["get_posting_schema"] = { data: { attributes: [] } };
    expect((await readPostingSchema("c")).attributes).toEqual([]);
    logged.mockRestore();
  });
});
