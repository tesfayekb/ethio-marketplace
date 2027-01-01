import { findDoor, findOfDoor } from "@/features/feed/find-door";
import type { FindSpec } from "@/features/feed/find-spec";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";
import { readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/**
 * STAGE 5, LANE L5C — THE SAVED SEARCHES' DOORS (docs/features/saved.md): one reader and four
 * writers of the caller's own rows. A refused write throws its failure; the screen words it by its
 * family (searches-refusals.ts).
 */

export interface SavedSearch {
  id: string;
  name: string;
  categoryId: string | null;
  locationId: string | null;
  /** The country of its place, for the area the list opens in. */
  locationCountry: string | null;
  locationNameEn: string | null;
  locationNameAm: string | null;
  find: FindSpec;
  alerts: boolean;
  /** Since when it rests, not opened for a season; null: it does not. */
  pausedAt: string | null;
  /** A filter, category or place of it is gone. */
  gone: boolean;
  newCount: number;
}
export interface SavedSearches {
  searches: SavedSearch[];
  restDays: number;
}

const objectOf = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
const textOrNull = (value: unknown): value is string | null =>
  value === null || typeof value === "string";

function searchOf(value: unknown): SavedSearch | null {
  const row = objectOf(value);
  if (row === null) return null;
  const { id, name, categoryId, locationId, locationCountry } = row;
  const { locationNameEn, locationNameAm } = row;
  const { find, alerts, pausedAt, readsCode, newCount } = row;
  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    typeof alerts !== "boolean" ||
    typeof newCount !== "number" ||
    !textOrNull(categoryId) ||
    !textOrNull(locationId) ||
    !textOrNull(locationCountry) ||
    !textOrNull(locationNameEn) ||
    !textOrNull(locationNameAm) ||
    !textOrNull(pausedAt) ||
    !textOrNull(readsCode)
  )
    return null;
  return {
    id,
    name,
    categoryId,
    locationId,
    locationCountry,
    locationNameEn,
    locationNameAm,
    find: findOfDoor(find),
    alerts,
    pausedAt,
    gone: readsCode !== null,
    newCount,
  };
}

export function savedSearchesOf(data: unknown): SavedSearches {
  const answer = objectOf(data);
  const limits = objectOf(answer?.["limits"]);
  const rows = answer?.["searches"];
  const restDays = limits?.["restDays"];
  if (!Array.isArray(rows) || typeof restDays !== "number")
    throw new Error("my_saved_searches: malformed answer");
  const searches = rows.map(searchOf);
  if (searches.some((search) => search === null))
    throw new Error("my_saved_searches: malformed search");
  return { searches: searches as SavedSearch[], restDays };
}

/** The one place these rows are held: the page and the find bar's button read the same. */
export const SAVED_SEARCHES_KEY = [AUTH_DERIVED_ROOT, "my-saved-searches"] as const;

export async function mySavedSearches(): Promise<SavedSearches> {
  const { data, error } = await rpc("my_saved_searches", undefined);
  if (error) throw readFailed(error);
  return savedSearchesOf(data);
}

const accepted = (door: string, data: unknown): Record<string, unknown> => {
  const answer = objectOf(data);
  if (answer?.["ok"] !== true) throw new Error(`${door}: malformed answer`);
  return answer;
};

export interface SearchToSave {
  name: string;
  categoryId: string | null;
  placeId: string | null;
  find: FindSpec;
  tell: boolean;
}

/** `already`: the same search was kept before. `tells`: whether it tells of new ads. */
export async function saveSearch(
  asked: SearchToSave,
): Promise<{ already: boolean; tells: boolean }> {
  const { data, error } = await rpc("save_search", {
    p_name: asked.name,
    p_category_id: asked.categoryId,
    p_location_id: asked.placeId,
    p_find: findDoor(asked.find),
    p_alerts: asked.tell,
  });
  if (error) throw readFailed(error);
  const answer = accepted("save_search", data);
  return { already: answer["already"] === true, tells: answer["alerts"] === true };
}

/** A new name, or telling on or off; what is not named stays. */
export async function changeSearch(
  id: string,
  change: { name?: string; tell?: boolean },
): Promise<void> {
  const { data, error } = await rpc("saved_search_set", {
    p_id: id,
    p_name: change.name ?? null,
    p_alerts: change.tell ?? null,
  });
  if (error) throw readFailed(error);
  accepted("saved_search_set", data);
}

/** The search was opened: what is new counts from now, and one that rested wakes. */
export async function openedSearch(id: string): Promise<void> {
  const { data, error } = await rpc("saved_search_opened", { p_id: id });
  if (error) throw readFailed(error);
  accepted("saved_search_opened", data);
}

export async function deleteSearch(id: string): Promise<void> {
  const { data, error } = await rpc("saved_search_delete", { p_id: id });
  if (error) throw readFailed(error);
  accepted("saved_search_delete", data);
}
