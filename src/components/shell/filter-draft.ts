import { useState } from "react";

import { ownValue } from "@/lib/own-key";

import {
  emptyPrice,
  type TableFilter,
  type TablePriceValue,
  type TableRangeValue,
} from "./table-filters";
import type { TableDatePair } from "./table-view-store";

/** The value a filter of each kind holds. */
export type FilterDraftValue = TableFilter["value"];
/** A draft's values by filter id: what a sheet hands over on Show, whole and at once. */
export type FilterDraftValues = Readonly<Record<string, FilterDraftValue>>;

const isList = (value: FilterDraftValue | undefined): value is readonly string[] =>
  Array.isArray(value);
const isDates = (value: FilterDraftValue | undefined): value is TableDatePair =>
  typeof value === "object" && !Array.isArray(value) && "from" in value;
const isPrice = (value: FilterDraftValue | undefined): value is TablePriceValue =>
  typeof value === "object" && !Array.isArray(value) && "currency" in value;
const isRange = (value: FilterDraftValue | undefined): value is TableRangeValue =>
  typeof value === "object" && !Array.isArray(value) && "min" in value && !("currency" in value);

/** The value of a filter with nothing chosen; a price keeps its currency (ruling 1, decision 5). */
export function emptyFilterValue(filter: TableFilter): FilterDraftValue | null {
  if (filter.kind === "select") return [];
  if (filter.kind === "switch") return false;
  if (filter.kind === "text") return "";
  if (filter.kind === "dates") return { from: "", to: "" };
  if (filter.kind === "range") return { min: "", max: "" };
  if (filter.kind === "price") return emptyPrice(filter.value);
  // A kind no branch names has no empty value; filter-kinds.test.ts fails on it by name.
  filter satisfies never;
  return null;
}

/**
 * The same filter, holding the draft's value and writing only the draft. Its `changed` is silent:
 * nothing is said to a list until the draft is handed over.
 */
export function draftFilter(
  filter: TableFilter,
  values: FilterDraftValues,
  write: (id: string, value: FilterDraftValue) => void,
): TableFilter | null {
  const held = ownValue(values, filter.id);
  const changed = () => {};
  if (filter.kind === "select") {
    const set = (next: readonly string[]) => write(filter.id, next);
    return {
      ...filter,
      value: isList(held) ? held : filter.value,
      onChange: set,
      clear: () => set([]),
      changed,
    };
  }
  if (filter.kind === "switch") {
    const set = (next: boolean) => write(filter.id, next);
    return {
      ...filter,
      value: typeof held === "boolean" ? held : filter.value,
      onChange: set,
      clear: () => set(false),
      changed,
    };
  }
  if (filter.kind === "text") {
    const set = (next: string) => write(filter.id, next);
    return {
      ...filter,
      value: typeof held === "string" ? held : filter.value,
      onChange: set,
      clear: () => set(""),
      changed,
    };
  }
  if (filter.kind === "dates") {
    const set = (next: TableDatePair) => write(filter.id, next);
    return {
      ...filter,
      value: isDates(held) ? held : filter.value,
      onChange: set,
      clear: () => set({ from: "", to: "" }),
      changed,
    };
  }
  if (filter.kind === "range") {
    const set = (next: TableRangeValue) => write(filter.id, next);
    return {
      ...filter,
      value: isRange(held) ? held : filter.value,
      onChange: set,
      clear: () => set({ min: "", max: "" }),
      changed,
    };
  }
  if (filter.kind === "price") {
    const value = isPrice(held) ? held : filter.value;
    const set = (next: TablePriceValue) => write(filter.id, next);
    return { ...filter, value, onChange: set, clear: () => set(emptyPrice(value)), changed };
  }
  // A kind no branch names has no draft; filter-kinds.test.ts fails on it by name.
  filter satisfies never;
  return null;
}

/**
 * L5A1 (ruling 1, decision 4) — A SHEET'S DRAFT of a list's filters. `filters` are the same
 * declarations holding the draft's values and writing only the draft; `values()` is every filter's
 * value as the draft holds it, to hand over whole on Show; `reset()` empties every filter in the
 * draft. The list's own filters are never written: closing without Show changes nothing.
 */
export function useFilterDraft(filters: readonly TableFilter[]) {
  const [held, setHeld] = useState<FilterDraftValues>({});
  const write = (id: string, value: FilterDraftValue) =>
    setHeld((current) => ({ ...current, [id]: value }));
  const drafts = filters.flatMap((filter) => {
    const draft = draftFilter(filter, held, write);
    return draft === null ? [] : [draft];
  });
  return {
    filters: drafts,
    values: (): FilterDraftValues =>
      Object.fromEntries(drafts.map((filter) => [filter.id, filter.value])),
    reset: () =>
      setHeld(
        Object.fromEntries(
          drafts.flatMap((filter) => {
            const empty = emptyFilterValue(filter);
            return empty === null ? [] : [[filter.id, empty]];
          }),
        ),
      ),
  };
}
