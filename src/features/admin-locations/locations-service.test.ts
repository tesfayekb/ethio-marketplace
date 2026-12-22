// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { ReaderError } from "@/lib/reader-failure";
import { useLocationRefusal } from "./location-refusals";

vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn() }) }));

const door = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({ rpc: door.rpc }));
// The keyset read of `listLocations` goes through the client's query builder, not the door seam.
const client = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: client.rpc } }));

import {
  deleteBlockedKey,
  deleteLocation,
  LISTED_LEVELS,
  listLocations,
  LOCATION_LEVELS,
  moveLocation,
  reorderLocations,
  setLocationActive,
  upsertLocation,
} from "./locations-service";

/** Bundle 11 B1 — the one delete rule the verb bar and the row's Delete read. */
describe("deleteBlockedKey", () => {
  it("PL-1 names the first reason a place cannot be deleted, in the door's order, and nothing for a free leaf", () => {
    const free = { childCount: 0, listingCount: 0, coverageCount: 0, profileDefaultCount: 0 };
    expect(deleteBlockedKey(free)).toBeNull();
    expect(deleteBlockedKey({ ...free, childCount: 2, listingCount: 1 })).toBe(
      "admin.locations.error.detail.hasChildren",
    );
    expect(deleteBlockedKey({ ...free, listingCount: 1, coverageCount: 1 })).toBe(
      "admin.locations.error.detail.hasListings",
    );
    expect(deleteBlockedKey({ ...free, coverageCount: 3, profileDefaultCount: 1 })).toBe(
      "admin.locations.error.detail.hasCoverage",
    );
    expect(deleteBlockedKey({ ...free, profileDefaultCount: 1 })).toBe(
      "admin.locations.error.detail.hasProfileDefaults",
    );
  });
});

/** Bundle 11 V2b (the operator's walk) — the Level filter offers only what Places lists. */
describe("LISTED_LEVELS", () => {
  it("PL-2 leaves out the country (its anchor is Admin › Countries'), keeps every other level in order", () => {
    expect(LISTED_LEVELS).not.toContain("country");
    expect(LISTED_LEVELS).toEqual(LOCATION_LEVELS.filter((level) => level !== "country"));
  });
});

describe("useLocationRefusal", () => {
  it("PL-3 reads a database refusal object by its own message; an unknown one draws the generic line, no raw text", () => {
    const { result } = renderHook(() => useLocationRefusal());
    act(() =>
      result.current.fail({ message: "badLevel", code: "P0001", details: null, hint: null }),
    );
    expect(result.current.message).toBe("admin.locations.error.badLevel");
    act(() =>
      result.current.fail({ message: "something new", code: "P0001", details: null, hint: null }),
    );
    expect(result.current.message).toBe("admin.locations.error.unknown");
    act(() => result.current.fail(undefined));
    expect(result.current.message).toBe("admin.locations.error.unknown");
  });
});

describe("the places doors' calls (F1-4b)", () => {
  beforeEach(() => door.rpc.mockReset());

  it("PL-4 the editor sends its NULLs as given and reads the new id from the answer; a write without one throws", async () => {
    door.rpc.mockResolvedValue({ data: { ok: true, id: "p-1" }, error: null });
    const id = await upsertLocation({
      id: null,
      parentId: "parent-1",
      level: null,
      nameEn: "Adama",
      slug: null,
      iso: null,
      aliases: [],
      displayOrder: 0,
      centerLat: null,
      centerLng: null,
    });
    expect(id).toBe("p-1");
    expect(door.rpc).toHaveBeenCalledWith("admin_upsert_location", {
      p_id: null,
      p_parent_id: "parent-1",
      p_level: null,
      p_name_en: "Adama",
      p_slug: null,
      p_iso_3166_2: null,
      p_aliases: [],
      p_display_order: 0,
      p_center_lat: null,
      p_center_lng: null,
    });
    for (const data of [
      null,
      { ok: true },
      { ok: true, id: "" },
      { ok: false, id: "p-1" },
      "p-1",
    ]) {
      door.rpc.mockResolvedValue({ data, error: null });
      await expect(
        upsertLocation({
          id: "p-1",
          parentId: null,
          level: null,
          nameEn: "A",
          slug: null,
          iso: null,
          aliases: [],
          displayOrder: 0,
          centerLat: null,
          centerLng: null,
        }),
      ).rejects.toThrow("admin_upsert_location answered without an id");
    }
  });

  it("PL-5 each other door is called with its own arguments, and a refusal is the door's own error, typed (INC-1256)", async () => {
    door.rpc.mockResolvedValue({ data: { ok: true }, error: null });
    await setLocationActive({ id: "p-1", active: true });
    await moveLocation({ id: "p-1", newParentId: "p-2" });
    await reorderLocations({ parentId: "p-2", ids: ["p-1", "p-3"] });
    await deleteLocation({ id: "p-1", slug: "adama" });
    expect(door.rpc.mock.calls).toEqual([
      ["admin_set_location_active", { p_id: "p-1", p_active: true }],
      ["admin_move_location", { p_id: "p-1", p_new_parent_id: "p-2" }],
      ["admin_reorder_locations", { p_parent_id: "p-2", p_ids: ["p-1", "p-3"] }],
      ["admin_delete_location", { p_id: "p-1", p_slug: "adama" }],
    ]);
    const refusal = { message: "retireInstead:hasChildren", code: "P0D01", details: "", hint: "" };
    door.rpc.mockResolvedValue({ data: null, error: refusal });
    await expectTypedRefusal(deleteLocation({ id: "p-1", slug: "adama" }), refusal);
    await expectTypedRefusal(moveLocation({ id: "p-1", newParentId: "p-2" }), refusal);
  });
});

describe("the places list's country argument (DEC-420)", () => {
  /** A query builder that answers an empty page whatever it is asked. */
  function emptyPage() {
    const builder = {
      order: () => builder,
      limit: () => builder,
      gt: () => builder,
      then: (resolve: (answer: { data: never[]; error: null }) => unknown) =>
        resolve({ data: [], error: null }),
    };
    return builder;
  }

  beforeEach(() => client.rpc.mockReset());

  it("PL-6 one market is a list of one, and the all-countries scope sends no country argument", async () => {
    client.rpc.mockImplementation(() => emptyPage());
    await listLocations("ET");
    await listLocations("");
    expect(client.rpc.mock.calls).toEqual([
      ["admin_list_locations", { p_country_code: ["ET"] }],
      ["admin_list_locations", {}],
    ]);
  });
});

/** INC-1256 — a refusal rejects as the typed failure, carrying the door's message and code. */
async function expectTypedRefusal(
  pending: Promise<unknown>,
  refusal: { message: string; code: string },
): Promise<void> {
  const thrown: unknown = await pending.then(
    () => null,
    (error: unknown) => error,
  );
  expect(thrown).toBeInstanceOf(ReaderError);
  expect(thrown).toMatchObject({
    message: refusal.message,
    code: refusal.code,
    failure: { code: refusal.code },
  });
}

describe("a failed door call is the typed failure (INC-1256)", () => {
  it("RFT-U4 a failed activate rejects as a ReaderError with the database's code and message", async () => {
    const raw = { message: "duplicate key", code: "23505", details: "d", hint: "h" };
    door.rpc.mockResolvedValueOnce({ data: null, error: raw });
    await expectTypedRefusal(setLocationActive({ id: "p-1", active: false }), raw);
  });
});
