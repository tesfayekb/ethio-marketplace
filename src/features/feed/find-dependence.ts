import { optionBelongsToParent } from "@/features/posting/reset-scope";
import { shapeCondition, type ConditionPair } from "@/features/posting/visible-when";
import type { FindFilterAnswer, FindFiltersAnswer } from "@/lib/schemas/find-reads";

import type { FindSpec } from "./find-spec";

/**
 * L5G (INC-1938, DEC-940) — THE PANEL FOLLOWS THE POSTING FORM'S OWN DEPENDENCIES. The filters'
 * answer carries what the catalogue holds: the filter a list hangs under (`depends_on`) with each
 * option's parent answer, and the condition under which the form asks a question (`when`). Three
 * rules, the same for every category, so nothing here names one:
 *  1. a list that hangs under another filter waits for that filter's answer and then offers the
 *     answers that belong to it (the form's own reader, `optionBelongsToParent`);
 *  2. a conditional filter leaves when a chosen answer rules it out. While the question it follows
 *     is open it stands from the start when the form asks it for at least half of that question's
 *     offered answers, and otherwise waits for a matching answer;
 *  3. a dependency on a question that is no filter of the panel holds nothing back.
 * A find's filter that no longer fits is dropped from the next find a person makes (`settleFind`);
 * an address is never rewritten for it.
 */

type Panel = Pick<FindFiltersAnswer, "filters">;

/** The one answer a find holds for a filter of the panel, or undefined. */
function chosenOf(find: FindSpec, key: string): string | undefined {
  const held = find.filters.find((filter) => filter.key === key);
  return held?.kind === "is" ? held.value : undefined;
}

const named = (panel: Panel, key: string | null | undefined): FindFilterAnswer | undefined =>
  key === null || key === undefined ? undefined : panel.filters.find((f) => f.key === key);

function pairOpen(panel: Panel, find: FindSpec, pair: ConditionPair): boolean {
  const asked = named(panel, pair.key);
  if (asked === undefined) return true;
  const chosen = chosenOf(find, pair.key);
  if (chosen !== undefined) return pair.in.includes(chosen);
  const offered = asked.options ?? [];
  const matching = offered.filter((option) => pair.in.includes(option.value)).length;
  return matching * 2 >= offered.length;
}

/** Whether the panel draws this filter for this find. */
export function filterOpen(panel: Panel, find: FindSpec, filter: FindFilterAnswer): boolean {
  const parent = named(panel, filter.depends_on);
  if (parent !== undefined && chosenOf(find, parent.key) === undefined) return false;
  const condition = shapeCondition(filter.when);
  if (condition === null) return true;
  return (
    pairOpen(panel, find, condition) &&
    (condition.and === undefined || pairOpen(panel, find, condition.and))
  );
}

/** The options a filter offers for this find: a dependent list's, narrowed to the chosen parent. */
export function filterOptions(panel: Panel, find: FindSpec, filter: FindFilterAnswer) {
  const options = filter.options ?? [];
  const parent = named(panel, filter.depends_on);
  const chosen = parent === undefined ? undefined : chosenOf(find, parent.key);
  return chosen === undefined
    ? options
    : options.filter((option) =>
        optionBelongsToParent({ value: option.value, parent: option.parent ?? null }, chosen),
      );
}

/** The find without the filters its own answers rule out; what the panel does not name is kept. */
export function settleFind(panel: Panel, find: FindSpec): FindSpec {
  const filters = find.filters.filter((held) => {
    const filter = named(panel, held.key);
    if (filter === undefined) return true;
    if (!filterOpen(panel, find, filter)) return false;
    return (
      held.kind !== "is" ||
      !Array.isArray(filter.options) ||
      filter.options.length === 0 ||
      filterOptions(panel, find, filter).some((option) => option.value === held.value)
    );
  });
  // Each pass can only drop, and what one drop closes the next pass drops (Make → Series → Model).
  return filters.length === find.filters.length ? find : settleFind(panel, { ...find, filters });
}
