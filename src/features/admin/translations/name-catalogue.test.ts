import { QueryClient } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  listAttributeCategories,
  listAttributes,
} from "@/features/admin-attributes/attributes-service";
import { listCategories } from "@/features/admin-categories/categories-service";
import { listLocations } from "@/features/admin-locations/locations-service";
import { doorPermission, type PermissionedDoor } from "@/features/permissions/use-may-call";

import { NAME_LIST_DOORS, listsFor, readNameItems } from "./name-catalogue";

/**
 * Lane LRT, item 1 — the reader of the names' context: only the lists the kinds in hand need, each
 * once; a failed list is the read's own failure; a role that may not read one is refused before
 * anything is asked.
 */
vi.mock("@/features/admin-attributes/attributes-service", () => ({
  listAttributes: vi.fn(),
  listAttributeCategories: vi.fn(),
}));
vi.mock("@/features/admin-categories/categories-service", () => ({ listCategories: vi.fn() }));
vi.mock("@/features/admin-locations/locations-service", () => ({ listLocations: vi.fn() }));

const readers = {
  attributes: vi.mocked(listAttributes),
  links: vi.mocked(listAttributeCategories),
  categories: vi.mocked(listCategories),
  places: vi.mocked(listLocations),
};
const calls = () => ({
  attributes: readers.attributes.mock.calls.length,
  links: readers.links.mock.calls.length,
  categories: readers.categories.mock.calls.length,
  places: readers.places.mock.calls.length,
});

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });
const everyDoor = () => true;
const NOTE_MAX = 500;

beforeEach(() => {
  for (const reader of Object.values(readers)) reader.mockReset();
  readers.attributes.mockResolvedValue([]);
  readers.links.mockResolvedValue([]);
  readers.categories.mockResolvedValue([]);
  readers.places.mockResolvedValue([]);
});

describe("the reader of the names' context (lane LRT)", () => {
  it("NCL-1 it reads the lists the kinds in hand need and no other, each once, and reads nothing again while they are fresh", async () => {
    const kept = client();
    const deps = { mayCall: everyDoor, client: kept, noteMax: NOTE_MAX };

    expect(listsFor(["location"])).toEqual(["places"]);
    const place = await readNameItems(["location"], deps);
    expect(place.kind).toBe("ready");
    expect(calls()).toEqual({ attributes: 0, links: 0, categories: 0, places: 1 });
    // "" is the readers' every-market scope: no country is named here.
    expect(readers.places).toHaveBeenCalledWith("");

    await readNameItems(["attribute"], deps);
    expect(calls()).toEqual({ attributes: 1, links: 1, categories: 0, places: 1 });

    await readNameItems(["category", "attribute", "location", "category"], deps);
    expect(calls()).toEqual({ attributes: 1, links: 1, categories: 1, places: 1 });
    // The readers take no argument of the cache's: each is called bare.
    expect(readers.attributes.mock.calls[0]).toEqual([]);
    expect(readers.links.mock.calls[0]).toEqual([]);
    expect(readers.categories.mock.calls[0]).toEqual([]);
  });

  it("NCL-2 the maker it hands back writes each name's note from the lists it read", async () => {
    readers.places.mockResolvedValue([
      { id: "p-ke", parentId: null, level: "country", nameEn: "Kenya" },
      { id: "p-nbo", parentId: "p-ke", level: "region", nameEn: "Nairobi County" },
    ] as Awaited<ReturnType<typeof listLocations>>);
    const answer = await readNameItems(["location"], {
      mayCall: everyDoor,
      client: client(),
      noteMax: NOTE_MAX,
    });
    if (answer.kind !== "ready") throw new Error("the names' context was not read");
    expect(
      answer.make({
        entityType: "location",
        entityId: "p-nbo",
        field: "name",
        sourceValue: "Nairobi County",
      }),
    ).toEqual({
      key: "location:p-nbo:name",
      source: "Nairobi County",
      type: "location",
      id: "p-nbo",
      field: "name",
      context: "kind: region; in: Kenya",
    });
  });

  it("NCL-3 a list that cannot be read is the read's own failure, and the next ask reads it again", async () => {
    const kept = client();
    const deps = { mayCall: everyDoor, client: kept, noteMax: NOTE_MAX };
    const failure = new Error("the categories did not answer");
    readers.categories.mockRejectedValueOnce(failure);
    await expect(readNameItems(["category"], deps)).rejects.toBe(failure);
    const again = await readNameItems(["category"], deps);
    expect(again.kind).toBe("ready");
    expect(readers.categories).toHaveBeenCalledTimes(2);
  });

  it("NCL-4 a role that may not read a needed list is refused before anything is asked; a list it does not need does not refuse it", async () => {
    const asked: PermissionedDoor[] = [];
    const held = [doorPermission(NAME_LIST_DOORS.places)];
    const mayCall = (target: { door: PermissionedDoor }) => {
      asked.push(target.door);
      return held.includes(doorPermission(target.door));
    };
    const deps = { mayCall, client: client(), noteMax: NOTE_MAX };

    expect(await readNameItems(["category"], deps)).toEqual({ kind: "refused" });
    expect(await readNameItems(["attribute", "location"], deps)).toEqual({ kind: "refused" });
    expect(calls()).toEqual({ attributes: 0, links: 0, categories: 0, places: 0 });

    // A place needs the places alone: the role that reads them is not asked about the rest.
    asked.length = 0;
    expect((await readNameItems(["location"], deps)).kind).toBe("ready");
    expect(asked).toEqual([NAME_LIST_DOORS.places]);
    expect(calls()).toEqual({ attributes: 0, links: 0, categories: 0, places: 1 });
  });
});
