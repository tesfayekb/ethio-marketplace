import type { QueryClient } from "@tanstack/react-query";

import {
  listAttributeCategories,
  listAttributes,
} from "@/features/admin-attributes/attributes-service";
import { listCategories } from "@/features/admin-categories/categories-service";
import { listLocations } from "@/features/admin-locations/locations-service";
import type { PermissionedDoor } from "@/features/permissions/use-may-call";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

import { entityItemOf, nameCatalogueOf } from "./name-context";
import type { AiEntityItem, EntityTranslationRow, EntityType } from "./translations-service";

/**
 * Lane LRT, item 1 — THE READER OF THE NAMES' CONTEXT.
 *
 * It reads, through each feature's own service and as they stand (ruling 1, A1: no new database
 * call, no new argument), the lists the kinds in hand need — a place needs the places alone — and
 * hands back the maker of a name item. Each list is read once and kept in the query cache, so a
 * run of a thousand names and the next row's press read nothing again while the list is fresh.
 *
 * A list the caller's role may not read is REFUSED, said before anything is asked: the press does
 * not start on bare words. A list that cannot be read throws its own failure; the caller draws it.
 *
 * This module, the builder and the three features' services arrive on demand (bulk-collect.ts,
 * `loadOnce`): no page's first paint carries them.
 */

export type NameList = "attributes" | "links" | "categories" | "places";

/** The door each list is read through: the control follows it (`useMayCall`). */
export const NAME_LIST_DOORS = {
  attributes: "admin_list_attributes",
  links: "admin_list_attribute_categories",
  categories: "admin_list_categories",
  places: "admin_list_locations",
} as const satisfies Record<NameList, PermissionedDoor>;

/** The lists a kind's note is built from. */
const NEEDS: Record<EntityType, readonly NameList[]> = {
  attribute: ["attributes", "links"],
  category: ["categories", "links", "attributes"],
  location: ["places"],
};

/** How long a read list is taken as it is: a run and the presses after it read once. */
export const NAME_LISTS_FRESH_MS = 5 * 60_000;

export function nameListKey(list: NameList) {
  return [AUTH_DERIVED_ROOT, "admin", "name-context", list] as const;
}

/** The lists the kinds need, each once. */
export function listsFor(kinds: readonly EntityType[]): NameList[] {
  const lists = new Set<NameList>();
  for (const kind of kinds) for (const list of NEEDS[kind]) lists.add(list);
  return [...lists];
}

export type NameItemMaker = (
  row: Pick<EntityTranslationRow, "entityType" | "entityId" | "field" | "sourceValue">,
) => AiEntityItem;

export type NameItems = { kind: "ready"; make: NameItemMaker } | { kind: "refused" };

export interface NameReadDeps {
  mayCall: (target: { door: PermissionedDoor }) => boolean;
  client: Pick<QueryClient, "fetchQuery">;
  /** The route's limit on a note, handed in by the press's path. */
  noteMax: number;
}

export async function readNameItems(
  kinds: readonly EntityType[],
  deps: NameReadDeps,
): Promise<NameItems> {
  const lists = listsFor(kinds);
  if (lists.some((list) => !deps.mayCall({ door: NAME_LIST_DOORS[list] })))
    return { kind: "refused" };
  const read = <Rows>(list: NameList, reader: () => Promise<Rows>): Promise<Rows | undefined> =>
    lists.includes(list)
      ? deps.client.fetchQuery({
          queryKey: nameListKey(list),
          queryFn: reader,
          staleTime: NAME_LISTS_FRESH_MS,
        })
      : Promise.resolve(undefined);
  const [attributes, links, categories, places] = await Promise.all([
    read("attributes", () => listAttributes()),
    read("links", () => listAttributeCategories()),
    read("categories", () => listCategories()),
    // "" is the readers' every-market scope: a place may lie in any of them.
    read("places", () => listLocations("")),
  ]);
  const catalogue = nameCatalogueOf({ attributes, links, categories, places });
  return { kind: "ready", make: (row) => entityItemOf(row, catalogue, deps.noteMax) };
}
