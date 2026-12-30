// @vitest-environment jsdom
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { createElement, useState } from "react";
import { beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import { renderPanel } from "@/components/ui/dialog-parts-test-render";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { FiltersButton } from "./filter-chips";
import { draftFilter, emptyFilterValue, type FilterDraftValue } from "./filter-draft";
import { FilterPanelBody } from "./filter-panel-body";
import { FilterPanelBody as FilterPanelFacade } from "./filter-panel-facade";
import {
  FILTER_KINDS,
  clearTableFilters,
  tableFilterChips,
  useTableFilters,
  type FilterChipWords,
  type TableFilter,
  type TableFilterDeclaration,
  type TableFilterWords,
} from "./table-filters";

vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
// The rows never arrive here: the facade keeps each filter's placeholder, which is what it is read for.
vi.mock("./filter-panel-loader", () => ({
  readyFilterPanel: () => null,
  loadFilterPanel: () => new Promise(() => {}),
  preloadFilterPanel: () => {},
}));

/**
 * L5A1 — THE FILTER KINDS' GUARD. Every kind a TableFilter can be is handled by every part of the
 * shell's filter mechanism: the hook that answers its value and its clear, the panel body's row,
 * the box the facade holds while the rows download, the chips, the badge, Clear all and the
 * sheet's draft. `DECLARE` is a record over the type's own kinds, so a new kind does not compile
 * until it has a declaration here, and FKND-1 fails until every part handles it; FKND-2 plants a
 * kind no part knows and watches each part fail by name.
 */
type Kind = TableFilter["kind"];
type Held = { value: FilterDraftValue; set: (value: FilterDraftValue) => void };
const words: TableFilterWords = { all: "All", search: "Search", none: "None", max: (n) => `${n}` };
const chipWords: FilterChipWords = {
  range: (name, min, max, unit) => [name, min, max, unit].join("|"),
  price: (name, min, max, currency) => [name, min, max, currency].join("|"),
};
const base = (kind: string) => ({ id: `k-${kind}`, chipKey: `k-${kind}`, name: `The ${kind}` });

/** Each kind's declaration over a held value, the value it starts with and a chosen value. */
const DECLARE: {
  [K in Kind]: {
    empty: Extract<TableFilter, { kind: K }>["value"];
    chosen: Extract<TableFilter, { kind: K }>["value"];
    declare: (held: Held) => TableFilterDeclaration;
  };
} = {
  select: {
    empty: [],
    chosen: ["a"],
    declare: () => ({
      ...base("select"),
      kind: "select",
      choices: { fixed: true },
      options: [{ value: "a", label: "A" }],
      kept: false,
    }),
  },
  switch: {
    empty: false,
    chosen: true,
    declare: () => ({ ...base("switch"), kind: "switch", kept: false }),
  },
  text: {
    empty: "",
    chosen: "words",
    declare: (held) => ({
      ...base("text"),
      kind: "text",
      placeholder: "",
      kept: false,
      value: held.value as string,
      onChange: held.set,
    }),
  },
  dates: {
    empty: { from: "", to: "" },
    chosen: { from: "2026-01-02", to: "" },
    declare: (held) => ({
      id: "k-dates",
      chipKey: "k-dates",
      kind: "dates",
      fromLabel: "From",
      toLabel: "To",
      maxDate: "2026-12-31",
      kept: false,
      value: held.value as { from: string; to: string },
      onChange: held.set,
    }),
  },
  range: {
    empty: { min: "", max: "" },
    chosen: { min: "1", max: "9" },
    declare: (held) => ({
      ...base("range"),
      kind: "range",
      unit: "km",
      kept: false,
      value: held.value as { min: string; max: string },
      onChange: held.set,
    }),
  },
  price: {
    empty: { min: "", max: "", currency: "" },
    chosen: { min: "", max: "500", currency: "ETB" },
    declare: (held) => ({
      ...base("price"),
      kind: "price",
      currencies: [{ value: "ETB", label: "ETB" }],
      currencyName: "Currency",
      allCurrencies: "All currencies",
      anyCurrency: "XTS",
      anyNote: "Other currencies at the official rate",
      kept: false,
      value: held.value as { min: string; max: string; currency: string },
      onChange: held.set,
    }),
  },
};

type Plan = (typeof DECLARE)[Kind];

/** The names of the parts that do not handle this kind; none when every part does. */
function unhandled(plan: Plan, standIn?: TableFilter): string[] {
  const out: string[] = [];
  let filter: TableFilter | undefined = standIn;
  // The hook: it answers the kind's value, takes a choice, and Clear all empties it.
  try {
    const hook = renderHook(() => {
      const [value, setValue] = useState<FilterDraftValue>(plan.empty);
      return useTableFilters("kinds", [plan.declare({ value, set: (next) => setValue(next) })]);
    });
    const read = () => hook.result.current.filters[0] as TableFilter;
    const choose = read().onChange as (value: FilterDraftValue) => void;
    act(() => choose(plan.chosen));
    if (JSON.stringify(read().value) !== JSON.stringify(plan.chosen)) out.push("hook");
    filter ??= read();
    act(() => clearTableFilters(hook.result.current.filters));
    if (tableFilterChips(hook.result.current.filters, chipWords).length !== 0)
      out.push("Clear all");
    if (JSON.stringify(read().value) !== JSON.stringify(plan.empty)) out.push("Clear all");
    hook.unmount();
  } catch {
    out.push("hook", "Clear all");
  }
  if (filter === undefined) return [...new Set(out)];
  // The panel body draws one row holding a control.
  const body = render(createElement(FilterPanelBody, { filters: [filter], words }));
  const rows = body.container.querySelector("[data-filter-rows]");
  if (rows?.childElementCount !== 1 || rows.querySelector("button, input") === null)
    out.push("panel body");
  body.unmount();
  // The facade holds a box for it while the rows download.
  const waiting = render(createElement(FilterPanelFacade, { filters: [filter], words }));
  const held = waiting.container.querySelector("[data-filter-placeholder]");
  if (held === null || !/\bh-\d/.test(held.getAttribute("class") ?? "")) out.push("placeholder");
  waiting.unmount();
  // The chips name it, and the badge counts it.
  if (tableFilterChips([filter], chipWords).length === 0) out.push("chips");
  const button = renderPanel(createElement(FiltersButton, { testid: "kinds", filters: [filter] }));
  if (button.queryByTestId("kinds-count") === null) out.push("badge");
  button.unmount();
  // The sheet's draft holds it, writes only the draft, and knows its empty value.
  const written: FilterDraftValue[] = [];
  const draft = draftFilter(filter, {}, (_id, value) => written.push(value));
  const empty = emptyFilterValue(filter);
  draft?.clear();
  if (draft === null || empty === null || JSON.stringify(written) !== JSON.stringify([empty]))
    out.push("draft");
  cleanup();
  return [...new Set(out)];
}

describe("the filter kinds (L5A1)", () => {
  beforeEach(async () => {
    await loadSelectList();
  });

  it("FKND-1 every kind of TableFilter is handled by the hook, the panel body, the placeholder, the chips, the badge, Clear all and the draft", () => {
    expectTypeOf<(typeof FILTER_KINDS)[number]>().toEqualTypeOf<Kind>();
    expect(Object.keys(DECLARE).sort()).toEqual([...FILTER_KINDS].sort());
    for (const kind of FILTER_KINDS) {
      expect(unhandled(DECLARE[kind]), `the ${kind} filter`).toEqual([]);
    }
  });

  it("FKND-2 a planted kind no part knows fails each part by name", () => {
    const plan = DECLARE.switch;
    const loose: object = {
      ...base("planted"),
      kind: "planted",
      kept: false,
      value: true,
      onChange: () => {},
      clear: () => {},
      changed: () => {},
    };
    const planted = loose as TableFilter;
    const plantedPlan: Plan = {
      ...plan,
      declare: () => ({ ...base("planted"), kind: "planted", kept: false }) as never,
    };
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(unhandled(plantedPlan, planted)).toEqual([
      "hook",
      "Clear all",
      "panel body",
      "placeholder",
      "chips",
      "badge",
      "draft",
    ]);
    errors.mockRestore();
  });
});
