import { z } from "zod";

import { parseFilterParam, type FilterParamItem } from "@/lib/filter-param";
import { CURRENCY_CODE } from "@/lib/locale";
import { ownValue } from "@/lib/own-key";
import { clientError } from "@/server/answer";

/**
 * Cursor stage 5 (C5A, contract 11) — WHAT A BUYER ASKS FOR, AS THE ADDRESS WRITES IT, shared by the
 * feed and the count routes (the `-` prefix keeps the router from reading this file as a route).
 * The routes build the raw description and never interpret a filter: `find_normalise` alone judges it.
 */

const ON = z.literal("1").optional();
const AMOUNT = z
  .string()
  .regex(/^\d{1,12}(\.\d{1,2})?$/)
  .transform(Number)
  .optional();

/** A search's words as typed: 1 to 80 characters once the spaces around them are gone. */
export const WORDS = z.string().trim().min(1).max(80);

/** The parameter `f`; a part the address grammar drops is a bad shape, never silently left out. */
const FILTERS = z
  .string()
  .max(600)
  .transform((text, ctx) => {
    const { items, dropped } = parseFilterParam(text);
    if (dropped.length > 0) ctx.addIssue({ code: "custom", message: "badFilterText" });
    return items;
  })
  .optional();

export const FIND_PARAMS = {
  sort: z.enum(["new", "price_asc", "price_desc"]).optional(),
  here: ON,
  photos: ON,
  pmin: AMOUNT,
  pmax: AMOUNT,
  cur: z.string().regex(CURRENCY_CODE).optional(),
  /** INC-2030: the amounts, read in `cur`, are asked of every ad, whatever it is priced in. */
  pany: ON,
  /** The periods an ad may be priced by (PRICE_PERIODS, INC-1945; FSPEC-8). */
  per: z.enum(["once", "hour", "day", "week", "month", "year"]).optional(),
  f: FILTERS,
};

type FindQuery = {
  [K in keyof typeof FIND_PARAMS]?: z.infer<(typeof FIND_PARAMS)[K]>;
};

const filterOf = (item: FilterParamItem) =>
  item.kind === "is"
    ? { k: item.key, v: item.value }
    : {
        k: item.key,
        ...(item.min === undefined ? {} : { min: item.min }),
        ...(item.max === undefined ? {} : { max: item.max }),
      };

/** The raw description the database reads, or null when the request asks for nothing. */
export function findOf(query: FindQuery) {
  const { sort, here, photos, pmin, pmax, cur, pany, per, f } = query;
  const price = {
    ...(pmin === undefined ? {} : { min: pmin }),
    ...(pmax === undefined ? {} : { max: pmax }),
    ...(cur === undefined ? {} : { cur }),
    ...(pany === undefined ? {} : { any: true }),
    ...(per === undefined ? {} : { per }),
  };
  const find = {
    ...(sort === undefined ? {} : { sort }),
    ...(here === undefined ? {} : { here: true }),
    ...(photos === undefined ? {} : { photos: true }),
    ...(Object.keys(price).length === 0 ? {} : { price }),
    ...(f === undefined ? {} : { f: f.map(filterOf) }),
  };
  return Object.keys(find).length === 0 ? null : find;
}

/** The code of a parameter whose shape is refused. */
export function badFindShape(
  path: string,
): "badCategory" | "badPlace" | "unknownCurrency" | "badQuery" | "badFind" {
  if (path === "category") return "badCategory";
  if (path === "place") return "badPlace";
  if (path === "q") return "badQuery";
  return path === "cur" ? "unknownCurrency" : "badFind";
}

/** The readers' refusals (`code[:detail]`, read by their code) and the status each answers. */
const REFUSALS = {
  unknownCategory: 404,
  unknownPlace: 404,
  badCursor: 400,
  badSize: 400,
  badQuery: 400,
  badFind: 400,
  unknownFilter: 400,
  badFilterValue: 400,
  tooManyFilters: 400,
  unknownCurrency: 400,
  noRate: 409,
} as const;

const isRefusal = (code: string): code is keyof typeof REFUSALS =>
  ownValue<number>(REFUSALS, code) !== undefined;

/** The route's answer for a refusal, or null when the failure is none of the closed set. */
export function findRefusal(refused: string | null): Response | null {
  if (refused === null || !isRefusal(refused)) return null;
  return clientError(refused, REFUSALS[refused]);
}
