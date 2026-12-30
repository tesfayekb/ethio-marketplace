import type { Json } from "@/integrations/supabase/types";

import type { FilterParamItem } from "@/lib/filter-param";

import { FIND_SORTS, findSearch, parseFind, type FindSpec } from "./find-spec";

/**
 * STAGE 5, LANE L5C — A FIND AS THE DATABASE KEEPS IT (`save_search`, `my_saved_searches`): the
 * same find an address says, in the engine's own members. `findDoor` writes it as the search
 * route's `findOf` does (src/routes/api/-find-query.ts); `findOfDoor` reads a kept one back
 * through the address's own parser, so a kept find is trusted no more than an address.
 */
export function findDoor(find: FindSpec): Record<string, Json> {
  const { q, sort, here, photos, price, filters } = find;
  return {
    ...(q === undefined ? {} : { q }),
    ...(sort === "best" ? {} : { sort }),
    ...(here ? { here: true } : {}),
    ...(photos ? { photos: true } : {}),
    ...(price === undefined
      ? {}
      : {
          price: {
            cur: price.currency,
            ...(price.min === undefined ? {} : { min: price.min }),
            ...(price.max === undefined ? {} : { max: price.max }),
            ...(price.any === true ? { any: true } : {}),
            ...(price.period === undefined ? {} : { per: price.period }),
          },
        }),
    ...(filters.length === 0
      ? {}
      : {
          f: filters.map((filter) =>
            filter.kind === "is"
              ? { k: filter.key, v: filter.value }
              : {
                  k: filter.key,
                  ...(filter.min === undefined ? {} : { min: filter.min }),
                  ...(filter.max === undefined ? {} : { max: filter.max }),
                },
          ),
        }),
  };
}

const objectOf = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const boundsOf = (min: unknown, max: unknown): { min?: number; max?: number } => ({
  ...(typeof min === "number" ? { min } : {}),
  ...(typeof max === "number" ? { max } : {}),
});

export function findOfDoor(kept: unknown): FindSpec {
  const { q, sort, here, photos, price, f } = objectOf(kept);
  const { min, max, cur, any, per } = objectOf(price);
  const items: FilterParamItem[] = (Array.isArray(f) ? (f as unknown[]) : []).flatMap(
    (entry): FilterParamItem[] => {
      const { k, v, min: low, max: high } = objectOf(entry);
      if (typeof k !== "string") return [];
      if (typeof v === "string") return [{ key: k, kind: "is", value: v }];
      return [{ key: k, kind: "range", ...boundsOf(low, high) }];
    },
  );
  const asked: FindSpec = {
    ...(typeof q === "string" ? { q } : {}),
    sort: FIND_SORTS.find((known) => known === sort) ?? "best",
    here: here === true,
    photos: photos === true,
    ...(typeof cur === "string"
      ? {
          price: {
            currency: cur,
            ...boundsOf(min, max),
            ...(any === true ? { any } : {}),
            ...(typeof per === "string" ? { period: per } : {}),
          },
        }
      : {}),
    filters: items,
  };
  return parseFind(findSearch(asked)).spec;
}
