import { act, renderHook } from "@testing-library/react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { useState } from "react";
import {
  clearTableFilters,
  filterDates,
  tableFilterChips as chipsWith,
  tableFilterState,
  tableFiltersValid,
  useTableFilters,
  type FilterChipWords,
  type TableFilter,
  type TablePriceValue,
  type TableRangeValue,
  type TableFilterDeclaration,
  type TableSelectDeclaration,
  type TableSelectFilter,
  type TableDatesDeclaration,
} from "./table-filters";
import { tableViewTestShell } from "./table-view-test-shell";
import { forgetTableViewsForTests } from "./table-view-store";

const part = (value: number | undefined) => (value === undefined ? "" : String(value));
const words: FilterChipWords = {
  range: (name, min, max, unit) => `${name}|${part(min)}|${part(max)}|${unit}`,
  price: (name, min, max, currency) => `${name}|${part(min)}|${part(max)}|${currency}`,
};
const tableFilterChips = (filters: readonly TableFilter[]) => chipsWith(filters, words);
const options = Array.from({ length: 21 }, (_, index) => ({
  value: `v${index}`,
  label: `Choice ${index} · ${index}`,
}));
function declaration(extra: Partial<TableSelectDeclaration> = {}): TableSelectDeclaration {
  return {
    kind: "select",
    choices: { fixed: true },
    id: "f",
    chipKey: "f",
    name: "Choices",
    kept: true,
    multiple: true,
    options,
    ...extra,
  };
}
function selectOf(filters: readonly TableFilter[], index = 0): TableSelectFilter {
  const filter = filters[index];
  if (filter?.kind !== "select") throw new Error("select missing");
  return filter;
}
describe("one table filter declaration", () => {
  it("FP-U18 one declaration drives checked values, per-value chips, state and the 20-choice cap", () => {
    const hook = renderHook(() => useTableFilters("filter-cap", [declaration()]));
    act(() =>
      selectOf(hook.result.current.filters).onChange([
        ...options.map((option) => option.value),
        "outside",
      ]),
    );
    const checked = hook.result.current.filters;
    expect(checked[0]?.value).toEqual(options.slice(0, 20).map((option) => option.value));
    expect(tableFilterChips(checked)).toHaveLength(20);
    expect(tableFilterState(checked)).toBe(
      JSON.stringify([["f", options.slice(0, 20).map((option) => option.value)]]),
    );
    expectTypeOf<TableSelectFilter["value"]>().toEqualTypeOf<readonly string[]>();
  });
  it("FP-U19 clearing and removing use the declaration's setters; counted labels are retained", () => {
    const hook = renderHook(() => useTableFilters("filter-remove", [declaration()]));
    act(() => selectOf(hook.result.current.filters).onChange(["v0", "v1"]));
    const chips = tableFilterChips(hook.result.current.filters);
    expect(chips.map((chip) => chip.label)).toEqual(["Choice 0 · 0", "Choice 1 · 1"]);
    act(() => chips[0]?.onRemove());
    expect(hook.result.current.filters[0]?.value).toEqual(["v1"]);
    act(() => clearTableFilters(hook.result.current.filters));
    expect(hook.result.current.filters[0]?.value).toEqual([]);
  });
  it("FP-U20 typed text and unkept dates never enter the account-backed kept offer", () => {
    forgetTableViewsForTests();
    const filters: TableFilterDeclaration[] = [
      declaration(),
      {
        kind: "text",
        id: "q",
        chipKey: "q",
        name: "Search",
        value: "private",
        placeholder: "Search",
        onChange: vi.fn(),
        kept: false,
      },
      {
        kind: "dates",
        id: "d",
        chipKey: "d",
        value: { from: "2026-11-01", to: "2026-11-22" },
        onChange: vi.fn(),
        fromLabel: "From",
        toLabel: "To",
        maxDate: "2026-11-22",
        kept: false,
      },
    ];
    const hook = renderHook(() => useTableFilters("private-input", filters), {
      wrapper: tableViewTestShell("filter-account"),
    });
    act(() => selectOf(hook.result.current.filters).onChange(["v1"]));
    expect(
      JSON.parse(localStorage.getItem("ethio:view:filter-account:private-input") ?? "null"),
    ).toEqual({ v: 1, hidden: [], filters: { f: ["v1"] } });
    localStorage.clear();
  });
  it("FP-U21 a request-dependent choice is not ready until today's options are known", () => {
    const hook = renderHook(
      ({ ready }) =>
        useTableFilters("choice-wait", [
          declaration({
            choices: { testid: "choice-wait-error", ready, failure: null, retry: () => {} },
          }),
        ]),
      { initialProps: { ready: false } },
    );
    expect(hook.result.current.ready).toBe(false);
    act(() => selectOf(hook.result.current.filters).onChange(["v0"]));
    hook.rerender({ ready: true });
    expect(hook.result.current.ready).toBe(true);
    expect(hook.result.current.filters[0]?.value).toEqual(["v0"]);
  });
});

function addressHook(table: string, initial: readonly string[] = []) {
  return renderHook(
    ({ address }) => useTableFilters(table, [declaration({ addressValue: address })]),
    { initialProps: { address: initial }, wrapper: tableViewTestShell(`account-${table}`) },
  );
}
function choose(hook: ReturnType<typeof addressHook>, value: string[]) {
  act(() => selectOf(hook.result.current.filters).onChange(value));
}
it("FP-U32 a named address choice beats the kept value without changing kept state on arrival", () => {
  forgetTableViewsForTests();
  const hook = addressHook("address-wins");
  choose(hook, ["v1"]);
  const before = localStorage.getItem("ethio:view:account-address-wins:address-wins");
  hook.rerender({ address: ["v2"] });
  expect(hook.result.current.filters[0]?.value).toEqual(["v2"]);
  expect(localStorage.getItem("ethio:view:account-address-wins:address-wins")).toBe(before);
});
it("FP-U33 no named address choice applies the kept value", () => {
  forgetTableViewsForTests();
  const hook = addressHook("address-none");
  choose(hook, ["v1"]);
  hook.rerender({ address: ["v2"] });
  hook.rerender({ address: [] });
  expect(hook.result.current.filters[0]?.value).toEqual(["v1"]);
});
it("FP-U34 a choice calls the address writer and keeps the same value", () => {
  forgetTableViewsForTests();
  const writer = vi.fn();
  const hook = renderHook(
    () => useTableFilters("address-choice", [declaration({ addressValue: [], onAddress: writer })]),
    { wrapper: tableViewTestShell("address-writer") },
  );
  act(() => selectOf(hook.result.current.filters).onChange(["v3"]));
  expect(writer).toHaveBeenCalledExactlyOnceWith(["v3"]);
  expect(
    JSON.parse(localStorage.getItem("ethio:view:address-writer:address-choice") ?? "null").filters,
  ).toEqual({ f: ["v3"] });
});
it("FP-U35 Clear all leaves the address writer and kept value empty without a copy effect", () => {
  forgetTableViewsForTests();
  let address: string[] = ["v2"];
  const hook = renderHook(
    () =>
      useTableFilters("address-clear", [
        declaration({
          addressValue: address,
          onAddress: (next) => {
            address = next;
          },
        }),
      ]),
    { wrapper: tableViewTestShell("address-clear-account") },
  );
  act(() => clearTableFilters(hook.result.current.filters));
  hook.rerender();
  expect(address).toEqual([]);
  expect(hook.result.current.filters[0]?.value).toEqual([]);
  expect(
    JSON.parse(localStorage.getItem("ethio:view:address-clear-account:address-clear") ?? "null")
      .filters,
  ).toEqual({});
});

describe("one value per filter (INC-1251)", () => {
  it("FP-U42 a select that is not kept lives only in the hook: never in storage, kept across draws", () => {
    forgetTableViewsForTests();
    localStorage.clear();
    const hook = renderHook(() => useTableFilters("loose", [declaration({ kept: false })]), {
      wrapper: tableViewTestShell("loose-account"),
    });
    act(() => selectOf(hook.result.current.filters).onChange(["v4"]));
    hook.rerender();
    expect(hook.result.current.filters[0]?.value).toEqual(["v4"]);
    expect(localStorage.getItem("ethio:view:loose-account:loose")).toBeNull();
  });
  it("FP-U43 a kept filter is held only by the kept view: another reader of the table sees the same value", () => {
    forgetTableViewsForTests();
    const shell = tableViewTestShell("shared-account");
    const one = renderHook(() => useTableFilters("shared", [declaration()]), { wrapper: shell });
    const two = renderHook(() => useTableFilters("shared", [declaration()]), { wrapper: shell });
    act(() => selectOf(one.result.current.filters).onChange(["v5"]));
    expect(two.result.current.filters[0]?.value).toEqual(["v5"]);
    localStorage.clear();
  });
  it("FP-U44 the first page is said once a change, and once for Clear all", () => {
    const first = vi.fn();
    const text = vi.fn();
    const hook = renderHook(() =>
      useTableFilters(
        "first-page",
        [
          declaration({ kept: false }),
          { kind: "switch", id: "s", chipKey: "s", name: "Switch", kept: false },
          {
            kind: "text",
            id: "q",
            chipKey: "q",
            name: "Seller",
            kept: false,
            value: "x",
            placeholder: "",
            onChange: text,
          },
        ],
        { onAnyChange: first },
      ),
    );
    act(() => selectOf(hook.result.current.filters).onChange(["v1"]));
    expect(first).toHaveBeenCalledTimes(1);
    const toggle = hook.result.current.filters[1];
    if (toggle?.kind !== "switch") throw new Error("switch missing");
    act(() => toggle.onChange(true));
    expect(first).toHaveBeenCalledTimes(2);
    expect(hook.result.current.filters[1]?.value).toBe(true);
    first.mockClear();
    act(() => clearTableFilters(hook.result.current.filters));
    expect(first).toHaveBeenCalledTimes(1);
    expect(text).toHaveBeenLastCalledWith("");
    expect(hook.result.current.filters[0]?.value).toEqual([]);
    expect(hook.result.current.filters[1]?.value).toBe(false);
  });
  it("FP-U45 a held value today's choices no longer offer is dropped before use", () => {
    forgetTableViewsForTests();
    const hook = renderHook(
      ({ offered }) => useTableFilters("gone", [declaration({ kept: false, options: offered })]),
      { initialProps: { offered: options } },
    );
    act(() => selectOf(hook.result.current.filters).onChange(["v1", "v2"]));
    hook.rerender({ offered: options.filter((option) => option.value !== "v1") });
    expect(hook.result.current.filters[0]?.value).toEqual(["v2"]);
  });
});

const datesDeclaration: TableDatesDeclaration = {
  kind: "dates",
  id: "made",
  chipKey: "dates",
  kept: true,
  fromLabel: "From",
  toLabel: "To",
  maxDate: "2026-11-22",
};
function keptDates(table: string, pair: { from: string; to: string }) {
  forgetTableViewsForTests();
  localStorage.setItem(
    `ethio:view:date-account:${table}`,
    JSON.stringify({ v: 1, dates: { made: pair } }),
  );
  return renderHook(() => useTableFilters(table, [datesDeclaration]), {
    wrapper: tableViewTestShell("date-account"),
  });
}
it("FP-U46 a stored date after maxDate is dropped before the hook answers", () => {
  const hook = keptDates("date-max", { from: "2026-11-01", to: "2026-11-23" });
  expect(filterDates(hook.result.current.filters, "made")).toEqual({ from: "2026-11-01", to: "" });
});
it("FP-U47 a stored from after to is dropped whole", () => {
  const hook = keptDates("date-order", { from: "2026-11-22", to: "2026-11-01" });
  expect(filterDates(hook.result.current.filters, "made")).toEqual({ from: "", to: "" });
});
it("FP-U48 a kept pair lives only in the view, shared by both readers, with chips and one clear notification", () => {
  forgetTableViewsForTests();
  const shell = tableViewTestShell("date-shared");
  const firstPage = vi.fn();
  const one = renderHook(
    () => useTableFilters("date-shared", [datesDeclaration], { onAnyChange: firstPage }),
    { wrapper: shell },
  );
  const two = renderHook(() => useTableFilters("date-shared", [datesDeclaration]), {
    wrapper: shell,
  });
  const date = one.result.current.filters[0];
  if (date?.kind !== "dates") throw new Error("dates missing");
  act(() => date.onChange({ from: "2026-11-01", to: "2026-11-22" }));
  expect(filterDates(two.result.current.filters, "made")).toEqual({
    from: "2026-11-01",
    to: "2026-11-22",
  });
  expect(JSON.parse(localStorage.getItem("ethio:view:date-shared:date-shared") ?? "null")).toEqual({
    v: 1,
    hidden: [],
    filters: {},
    dates: { made: { from: "2026-11-01", to: "2026-11-22" } },
  });
  expect(tableFilterChips(one.result.current.filters)).toHaveLength(2);
  act(() => tableFilterChips(one.result.current.filters)[0]?.onRemove());
  expect(filterDates(two.result.current.filters, "made")).toEqual({ from: "", to: "2026-11-22" });
  firstPage.mockClear();
  act(() => clearTableFilters(one.result.current.filters));
  expect(firstPage).toHaveBeenCalledTimes(1);
  expect(filterDates(two.result.current.filters, "made")).toEqual({ from: "", to: "" });
  expectTypeOf<Extract<TableDatesDeclaration, { kept: true }>>().not.toHaveProperty("value");
  expectTypeOf<Extract<TableDatesDeclaration, { kept: true }>>().not.toHaveProperty("onChange");
});
it("FP-U49 the first read waits for the account's kept dates and never sends empty dates first", () => {
  forgetTableViewsForTests();
  localStorage.setItem(
    "ethio:view:date-ready:date-ready",
    JSON.stringify({ v: 1, dates: { made: { from: "2026-11-01", to: "2026-11-22" } } }),
  );
  const account: { id: string | undefined } = { id: undefined };
  const reads = vi.fn();
  const hook = renderHook(
    () => {
      const result = useTableFilters("date-ready", [datesDeclaration]);
      if (result.ready) reads(filterDates(result.filters, "made"));
      return result;
    },
    { wrapper: (props) => tableViewTestShell(account.id)(props) },
  );
  expect(hook.result.current.ready).toBe(false);
  expect(reads).not.toHaveBeenCalled();
  account.id = "date-ready";
  hook.rerender();
  expect(hook.result.current.ready).toBe(true);
  expect(reads).toHaveBeenCalled();
  expect(
    reads.mock.calls.every(([pair]) => pair.from === "2026-11-01" && pair.to === "2026-11-22"),
  ).toBe(true);
});

describe("the page's own number filters (L5A1)", () => {
  function useNumbers(firstPage: () => void) {
    const [range, setRange] = useState<TableRangeValue>({ min: "", max: "" });
    const [price, setPrice] = useState<TablePriceValue>({ min: "", max: "", currency: "" });
    return useTableFilters(
      "numbers",
      [
        {
          kind: "range",
          id: "area",
          chipKey: "area",
          name: "Area",
          unit: "m²",
          kept: false,
          value: range,
          onChange: setRange,
        },
        {
          kind: "price",
          id: "price",
          chipKey: "price",
          name: "Price",
          currencies: [
            { value: "ETB", label: "ETB" },
            { value: "USD", label: "USD" },
          ],
          currencyName: "Currency",
          allCurrencies: "All currencies",
          anyCurrency: "XTS",
          anyNote: "Other currencies at the official rate",
          kept: false,
          value: price,
          onChange: setPrice,
        },
      ],
      { onAnyChange: firstPage },
    );
  }
  const range = (filters: readonly TableFilter[]) => {
    const filter = filters[0];
    if (filter?.kind !== "range") throw new Error("range missing");
    return filter;
  };
  const price = (filters: readonly TableFilter[]) => {
    const filter = filters[1];
    if (filter?.kind !== "price") throw new Error("price missing");
    return filter;
  };

  it("FRNG-8 a range passes through the hook: one chip for either box or both, none for a bad one, removed by its chip, and each change says the first page", () => {
    const firstPage = vi.fn();
    const hook = renderHook(() => useNumbers(firstPage));
    expect(tableFilterChips(hook.result.current.filters)).toEqual([]);
    act(() => range(hook.result.current.filters).onChange({ min: "40", max: "" }));
    expect(firstPage).toHaveBeenCalledTimes(1);
    expect(tableFilterChips(hook.result.current.filters).map((chip) => chip.label)).toEqual([
      "Area|40||m²",
    ]);
    act(() => range(hook.result.current.filters).onChange({ min: "40", max: "90.5" }));
    expect(tableFilterChips(hook.result.current.filters).map((chip) => chip.label)).toEqual([
      "Area|40|90.5|m²",
    ]);
    expect(tableFilterState(hook.result.current.filters)).toContain(
      '["area",{"min":"40","max":"90.5"}]',
    );
    expect(tableFiltersValid(hook.result.current.filters)).toBe(true);
    for (const bad of [
      { min: "90", max: "40" },
      { min: "abc", max: "" },
      { min: "-3", max: "" },
    ]) {
      act(() => range(hook.result.current.filters).onChange(bad));
      expect(tableFiltersValid(hook.result.current.filters)).toBe(false);
      expect(tableFilterChips(hook.result.current.filters)).toEqual([]);
    }
    act(() => range(hook.result.current.filters).onChange({ min: "", max: "70" }));
    act(() => tableFilterChips(hook.result.current.filters)[0]?.onRemove());
    expect(range(hook.result.current.filters).value).toEqual({ min: "", max: "" });
  });

  it("FPRC-6 Clear all empties a price, its currency with it, and says the first page once", () => {
    const firstPage = vi.fn();
    const hook = renderHook(() => useNumbers(firstPage));
    act(() => range(hook.result.current.filters).onChange({ min: "1", max: "2" }));
    act(() =>
      price(hook.result.current.filters).onChange({
        min: "100",
        max: "900",
        currency: "USD",
        period: "month",
      }),
    );
    expect(tableFilterChips(hook.result.current.filters).map((chip) => chip.label)).toEqual([
      "Area|1|2|m²",
      "Price|100|900|USD",
    ]);
    firstPage.mockClear();
    act(() => clearTableFilters(hook.result.current.filters));
    expect(firstPage).toHaveBeenCalledTimes(1);
    expect(range(hook.result.current.filters).value).toEqual({ min: "", max: "" });
    expect(price(hook.result.current.filters).value).toEqual({ min: "", max: "", currency: "" });
    expect(tableFilterChips(hook.result.current.filters)).toEqual([]);
  });

  it("FPRC-7 a currency alone is a chip named as the list names it; every currency alone is no chip, and an amount under it is one, in the unit it is read in", () => {
    const hook = renderHook(() => useNumbers(() => {}));
    const labels = () => tableFilterChips(hook.result.current.filters).map((chip) => chip.label);
    act(() => price(hook.result.current.filters).onChange({ min: "", max: "", currency: "USD" }));
    expect(labels()).toEqual(["USD"]);
    act(() => tableFilterChips(hook.result.current.filters)[0]?.onRemove());
    expect(price(hook.result.current.filters).value).toEqual({ min: "", max: "", currency: "" });
    expect(labels()).toEqual([]);
    act(() => price(hook.result.current.filters).onChange({ min: "5", max: "", currency: "" }));
    expect(labels()).toEqual(["Price|5||XTS"]);
  });
});
