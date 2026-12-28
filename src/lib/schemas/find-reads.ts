import { z } from "zod";

/**
 * L5A2 — THE ANSWERS OF THE FIND ENGINE'S THREE READERS, as the browser reads them
 * (src/features/feed/find-reads.ts, which alone writes their paths): the filters' route, the
 * count's and the rates'. An answer is parsed here before anything of it is drawn; one that does
 * not parse is a failed read, never a default (F4).
 *
 * These are ANSWER shapes, not request shapes: a key they do not name is kept on a filter and on
 * an option (a further language's `name_<code>` or `label_<code>` arrives as such a key, read by
 * `findWord`, src/features/feed/find-rows.ts) and dropped elsewhere, so a field the server adds
 * later never fails a page that does not read it yet.
 *
 * The module builds zod shapes, so no screen imports it by value (SCI-1): the readers fetch it on
 * demand, with their first read.
 */

const word = z.string().nullable().optional();

/** One choice of a select filter: its stored value, its labels by language and its parent answer. */
export const findFilterOption = z.looseObject({ value: z.string(), parent: word });

/** The other system's unit of a number filter, and what one stored unit is in it. */
const otherUnit = z.object({ unit: z.string().min(1), factor: z.number().positive() });

/**
 * One filter of a category's panel, in the answer's own order. `depends_on` names the filter its
 * options hang under and `when` is the posting form's condition for the question, as stored; both
 * are read by src/features/feed/find-dependence.ts alone (INC-1938).
 */
export const findFilterAnswer = z.looseObject({
  key: z.string().min(1),
  type: z.string().min(1),
  unit: word,
  other: otherUnit.nullable().optional(),
  options: z.array(findFilterOption).nullable().optional(),
  depends_on: word,
  when: z.unknown().optional(),
});

/**
 * The filters' route: the filters, the category's price rule and the answer's version. The price's
 * `currencies` are the codes a buyer may choose, in the curated order (DEC-944).
 */
export const findFiltersAnswer = z.object({
  filters: z.array(findFilterAnswer),
  price: z.object({
    enabled: z.boolean(),
    period: word,
    periodLocked: z.boolean().optional(),
    currencies: z.array(z.string().min(1)).optional(),
  }),
  version: z.string().min(1),
});
export type FindFiltersAnswer = z.infer<typeof findFiltersAnswer>;
export type FindFilterAnswer = z.infer<typeof findFilterAnswer>;

/**
 * The count's route: a count with no number is `null`; `capped` says the list holds more. `place` is
 * the place it was counted in, null for every place: a wider one than was asked when the asked place
 * held few (INC-2012).
 */
export const findCountAnswer = z.object({
  count: z.number().int().nonnegative().nullable(),
  capped: z.boolean(),
  place: z.string().nullable().default(null),
});
export type FindCountAnswer = z.infer<typeof findCountAnswer>;

/** The rates' route: the rates' day and each currency's units for one reference unit. */
export const ratesAnswer = z.object({
  day: z.string().nullable(),
  rates: z.record(z.string(), z.number().positive()),
});
export type RatesAnswer = z.infer<typeof ratesAnswer>;
