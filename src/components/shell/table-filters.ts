import { useState } from "react";

import { useTableView } from "./table-view-store";
import type { TableDatePair } from "./table-view-store";
import { parseDay } from "./date-day";

export interface TableFilterOption {
  value: string;
  label: string;
}
interface FilterBase {
  id: string;
  name: string;
  chipKey: string;
}
/**
 * INC-1346 — where a select's choices come from: a fixed list, or a read whose
 * failure is said once (FilterChips, keyed by `testid`) with a Retry, never an
 * empty list. A failed read counts as ready: the table still reads.
 */
export type TableChoices =
  | { fixed: true }
  | {
      fixed?: false;
      /** The read's failure notice test id; two filters on one read share it. */
      testid: string;
      /** False while the choices are still loading. */
      ready: boolean;
      /** The failed read's own error; null when it has not failed. */
      failure: unknown;
      retry: () => void;
    };
/** INC-1251: a select's value is the hook's alone; the declaration carries none of its own. */
export interface TableSelectDeclaration extends FilterBase {
  kind: "select";
  options: readonly TableFilterOption[];
  multiple?: boolean;
  choices: TableChoices;
  /** INC-073: a named address choice overrides the held value without writing it. */
  addressValue?: readonly string[];
  /** INC-073: a choice writes the address too (the held value is written as well). */
  onAddress?: (next: string[]) => void;
  allLabel?: string;
  max?: number;
  kept: boolean;
}
export interface TableSwitchDeclaration extends FilterBase {
  kind: "switch";
  kept: boolean;
}
export interface TableTextFilter extends FilterBase {
  kind: "text";
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  kept: false;
}
interface DatesBase extends Omit<FilterBase, "name"> {
  kind: "dates";
  fromLabel: string;
  toLabel: string;
  maxDate: string;
}
export type TableDatesDeclaration = DatesBase &
  (
    | { kept: true }
    | { kept: false; value: TableDatePair; onChange: (value: TableDatePair) => void }
  );
export interface TableDatesFilter extends DatesBase {
  kept: boolean;
  value: TableDatePair;
  onChange: (value: TableDatePair) => void;
}
export type TableFilterDeclaration =
  | TableSelectDeclaration
  | TableSwitchDeclaration
  | TableTextFilter
  | TableDatesDeclaration;

/** What the hook answers: every filter with its one value, its setter and a silent clear. */
interface Answered {
  /** Empties this filter without saying "the first page" (Clear all says it once). */
  clear: () => void;
  /** The table's one "a filter changed" (the first page); a no-op when the page names none. */
  changed: () => void;
}
export interface TableSelectFilter extends TableSelectDeclaration, Answered {
  value: readonly string[];
  onChange: (value: string[]) => void;
}
export interface TableSwitchFilter extends TableSwitchDeclaration, Answered {
  value: boolean;
  onChange: (value: boolean) => void;
}
export type TableFilter =
  | TableSelectFilter
  | TableSwitchFilter
  | (TableTextFilter & Answered)
  | (TableDatesFilter & Answered);
export interface TableFilterWords {
  all: string;
  search: string;
  none: string;
  /** L11b — the limit's words, filled by the caller's `tv`. */
  max: (n: number) => string;
}
export interface TableFiltersOptions {
  /** Said once a table: a filter change (or Clear all) shows the first page. */
  onAnyChange?: () => void;
}

const has = (record: Readonly<Record<string, readonly string[]>>, id: string) =>
  Object.prototype.hasOwnProperty.call(record, id);

/**
 * DEC-419/420, INC-1251: one declaration drives rows, chips, count, state, clearing and today's
 * offer. ONE PLACE A FILTER: a kept filter's value lives only in the kept view (signed out, in the
 * view's own memory); a select or switch that is not kept lives only in this hook's map. Nothing is
 * copied from one to the other. Text stays the page's own; kept dates live only in the view (DEC-428).
 */
export function useTableFilters(
  tableId: string,
  declarations: readonly TableFilterDeclaration[],
  options: TableFiltersOptions = {},
) {
  const offer = Object.fromEntries(
    declarations.flatMap((filter) => {
      if (!filter.kept || filter.kind === "dates") return [];
      return [[filter.id, filter.kind === "select" ? filter.options.map((o) => o.value) : ["on"]]];
    }),
  );
  const view = useTableView(tableId, offer);
  const [local, setLocal] = useState<Readonly<Record<string, readonly string[]>>>({});
  const changed = () => options.onAnyChange?.();
  const held = (filter: TableSelectDeclaration | TableSwitchDeclaration): readonly string[] => {
    const source = filter.kept ? view.filters : local;
    return (has(source, filter.id) ? source[filter.id] : undefined) ?? [];
  };
  const hold = (filter: TableSelectDeclaration | TableSwitchDeclaration, next: string[]) => {
    if (filter.kept) view.setFilter(filter.id, next);
    else setLocal((current) => ({ ...current, [filter.id]: next }));
  };
  const filters: TableFilter[] = declarations.map((filter): TableFilter => {
    if (filter.kind === "switch") {
      const set = (next: boolean) => hold(filter, next ? ["on"] : []);
      return {
        ...filter,
        value: held(filter).includes("on"),
        onChange: (next: boolean) => {
          set(next);
          changed();
        },
        clear: () => set(false),
        changed,
      };
    }
    if (filter.kind === "select") {
      const allowed = filter.options.map((o) => o.value);
      const cap = filter.multiple ? (filter.max ?? 20) : 1;
      const check = (values: readonly string[]) =>
        values.filter((v) => allowed.includes(v)).slice(0, cap);
      const set = (next: readonly string[]) => {
        const checked = check(next);
        hold(filter, checked);
        filter.onAddress?.(checked);
      };
      return {
        ...filter,
        value: check(filter.addressValue?.length ? filter.addressValue : held(filter)),
        onChange: (next: string[]) => {
          set(next);
          changed();
        },
        clear: () => set([]),
        changed,
      };
    }
    if (filter.kind === "text")
      return {
        ...filter,
        onChange: (next: string) => {
          filter.onChange(next);
          changed();
        },
        clear: () => filter.onChange(""),
        changed,
      };
    // DEC-428: check both stored sides before either the panel or a reader receives them.
    const check = (pair: TableDatePair): TableDatePair => {
      const side = (value: string) =>
        parseDay(value) !== null && value <= filter.maxDate ? value : "";
      const from = side(pair.from);
      const to = side(pair.to);
      return from !== "" && to !== "" && from > to ? { from: "", to: "" } : { from, to };
    };
    const source = filter.kept
      ? ((view.dates && Object.prototype.hasOwnProperty.call(view.dates, filter.id)
          ? view.dates[filter.id]
          : undefined) ?? { from: "", to: "" })
      : filter.value;
    const set = (next: TableDatePair) => {
      if (filter.kept) view.setDates(filter.id, check(next));
      else filter.onChange(next);
    };
    return {
      ...filter,
      value: filter.kept ? check(source) : source,
      onChange: (next: TableDatePair) => {
        set(next);
        changed();
      },
      clear: () => set({ from: "", to: "" }),
      changed,
    };
  });
  return {
    ready:
      view.ready &&
      declarations.every(
        (filter) =>
          filter.kind !== "select" || filter.choices.fixed === true || filter.choices.ready,
      ),
    filters,
  };
}

/** INC-1346 — one entry per failed choices read, however many filters it feeds. */
export function choiceFailures(
  filters: readonly TableFilter[],
): { testid: string; failure: unknown; retry: () => void }[] {
  const seen = new Map<string, { testid: string; failure: unknown; retry: () => void }>();
  for (const filter of filters) {
    if (filter.kind !== "select") continue;
    const choices = filter.choices;
    if (choices.fixed === true || choices.failure === null || choices.failure === undefined)
      continue;
    if (!seen.has(choices.testid)) {
      seen.set(choices.testid, {
        testid: choices.testid,
        failure: choices.failure,
        retry: choices.retry,
      });
    }
  }
  return [...seen.values()];
}

/** Reader inputs come from the same checked declarations the panel draws. */
export function filterValues(filters: readonly TableFilter[], id: string): readonly string[] {
  const filter = filters.find((f) => f.id === id);
  return filter?.kind === "select" ? filter.value : [];
}
export function filterOn(filters: readonly TableFilter[], id: string): boolean {
  const filter = filters.find((f) => f.id === id);
  return filter?.kind === "switch" && filter.value;
}
export function filterDates(filters: readonly TableFilter[], id: string): TableDatePair {
  const filter = filters.find((f) => f.id === id);
  return filter?.kind === "dates" ? filter.value : { from: "", to: "" };
}

/** Clear all empties every filter, then says "the first page" ONCE (ruling 1, decision 4). */
export function clearTableFilters(filters: readonly TableFilter[]): void {
  for (const filter of filters) filter.clear();
  filters[0]?.changed();
}

export function tableFilterState(filters: readonly TableFilter[]): string {
  return JSON.stringify(filters.map((filter) => [filter.id, filter.value]));
}
export function tableFilterChips(filters: readonly TableFilter[]) {
  return filters.flatMap((filter): Array<{ key: string; label: string; onRemove: () => void }> => {
    if (filter.kind === "select")
      return filter.value.flatMap((value, index) => {
        const option = filter.options.find((o) => o.value === value);
        return option === undefined
          ? []
          : [
              {
                key:
                  filter.chipKey === ""
                    ? value
                    : index === 0
                      ? filter.chipKey
                      : `${filter.chipKey}-${value}`,
                label: option.label,
                onRemove: () => filter.onChange(filter.value.filter((v) => v !== value)),
              },
            ];
      });
    if (filter.kind === "switch")
      return filter.value
        ? [{ key: filter.chipKey, label: filter.name, onRemove: () => filter.onChange(false) }]
        : [];
    if (filter.kind === "text")
      return filter.value.trim() === ""
        ? []
        : [
            {
              key: filter.chipKey,
              label: `${filter.name}: ${filter.value.trim()}`,
              onRemove: () => filter.onChange(""),
            },
          ];
    return (["from", "to"] as const).flatMap((side) =>
      filter.value[side] === ""
        ? []
        : [
            {
              key: side,
              label: `${side === "from" ? filter.fromLabel : filter.toLabel} ${filter.value[side]}`,
              onRemove: () => filter.onChange({ ...filter.value, [side]: "" }),
            },
          ],
    );
  });
}
