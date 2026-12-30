import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useFilterDraft } from "./filter-draft";
import { tableFilterState, type TableFilter } from "./table-filters";

function list() {
  const writes = {
    colour: vi.fn(),
    photos: vi.fn(),
    words: vi.fn(),
    made: vi.fn(),
    area: vi.fn(),
    price: vi.fn(),
    cleared: vi.fn(),
    changed: vi.fn(),
  };
  const answered = { clear: writes.cleared, changed: writes.changed };
  const filters: TableFilter[] = [
    {
      kind: "select",
      id: "colour",
      chipKey: "colour",
      name: "Colour",
      choices: { fixed: true },
      options: [
        { value: "red", label: "Red" },
        { value: "blue", label: "Blue" },
      ],
      kept: false,
      value: ["red"],
      onChange: writes.colour,
      ...answered,
    },
    {
      kind: "switch",
      id: "photos",
      chipKey: "photos",
      name: "Photos",
      kept: false,
      value: true,
      onChange: writes.photos,
      ...answered,
    },
    {
      kind: "text",
      id: "words",
      chipKey: "words",
      name: "Words",
      placeholder: "",
      kept: false,
      value: "bike",
      onChange: writes.words,
      ...answered,
    },
    {
      kind: "dates",
      id: "made",
      chipKey: "made",
      fromLabel: "From",
      toLabel: "To",
      maxDate: "2026-12-31",
      kept: false,
      value: { from: "2026-01-01", to: "" },
      onChange: writes.made,
      ...answered,
    },
    {
      kind: "range",
      id: "area",
      chipKey: "area",
      name: "Area",
      unit: "m²",
      kept: false,
      value: { min: "40", max: "" },
      onChange: writes.area,
      ...answered,
    },
    {
      kind: "price",
      id: "price",
      chipKey: "price",
      name: "Price",
      currencies: [{ value: "ETB", label: "ETB" }],
      currencyName: "Currency",
      allCurrencies: "All currencies",
      anyCurrency: "XTS",
      anyNote: "Other currencies at the official rate",
      kept: false,
      value: { min: "1", max: "9", currency: "ETB", period: "month" },
      onChange: writes.price,
      ...answered,
    },
  ];
  return { filters, writes };
}
const byId = (filters: readonly TableFilter[], id: string) => {
  const found = filters.find((filter) => filter.id === id);
  if (found === undefined) throw new Error(`${id} missing`);
  return found;
};

describe("a sheet's draft of a list's filters (L5A1)", () => {
  it("FDRF-1 the draft starts as the list's values and hands over every value, whole, as it then stands", () => {
    const { filters } = list();
    const hook = renderHook(() => useFilterDraft(filters));
    expect(tableFilterState(hook.result.current.filters)).toBe(tableFilterState(filters));
    act(() => {
      const colour = byId(hook.result.current.filters, "colour");
      if (colour.kind === "select") colour.onChange(["blue"]);
      const area = byId(hook.result.current.filters, "area");
      if (area.kind === "range") area.onChange({ min: "40", max: "75" });
      const price = byId(hook.result.current.filters, "price");
      if (price.kind === "price") price.onChange({ min: "", max: "500", currency: "ETB" });
    });
    expect(hook.result.current.values()).toEqual({
      colour: ["blue"],
      photos: true,
      words: "bike",
      made: { from: "2026-01-01", to: "" },
      area: { min: "40", max: "75" },
      price: { min: "", max: "500", currency: "ETB" },
    });
  });

  it("FDRF-2 Reset empties every filter in the draft; a price goes back to every currency", () => {
    const { filters } = list();
    const hook = renderHook(() => useFilterDraft(filters));
    act(() => hook.result.current.reset());
    expect(hook.result.current.values()).toEqual({
      colour: [],
      photos: false,
      words: "",
      made: { from: "", to: "" },
      area: { min: "", max: "" },
      price: { min: "", max: "", currency: "" },
    });
    // A draft filter's own clear empties only itself.
    act(() => {
      const photos = byId(hook.result.current.filters, "photos");
      if (photos.kind === "switch") photos.onChange(true);
    });
    act(() => byId(hook.result.current.filters, "photos").clear());
    expect(hook.result.current.values()["photos"]).toBe(false);
  });

  it("FDRF-3 nothing a draft does reaches the list: no setter, no clear and no 'first page' is called", () => {
    const { filters, writes } = list();
    const hook = renderHook(() => useFilterDraft(filters));
    act(() => {
      for (const filter of hook.result.current.filters) {
        if (filter.kind === "select") filter.onChange([]);
        else if (filter.kind === "switch") filter.onChange(false);
        else if (filter.kind === "text") filter.onChange("car");
        else if (filter.kind === "dates") filter.onChange({ from: "", to: "2026-02-02" });
        else if (filter.kind === "range") filter.onChange({ min: "1", max: "2" });
        else filter.onChange({ min: "3", max: "4", currency: "ETB" });
        filter.changed();
      }
    });
    act(() => hook.result.current.reset());
    hook.result.current.values();
    for (const write of Object.values(writes)) expect(write).not.toHaveBeenCalled();
    expect(tableFilterState(filters)).toContain('["colour",["red"]]');
  });
});
