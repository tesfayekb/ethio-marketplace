import { fireEvent, screen, within } from "@testing-library/react";
import { useState } from "react";
import type React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import { loadFilterPanel } from "@/components/shell/filter-panel-loader";
import type { FilterDraftValues } from "@/components/shell/filter-draft";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { FindCount, FindSort } from "@/features/feed/find-spec";

import { FindBar } from "./find-bar";
import type { TableFilter, TableSwitchFilter } from "@/components/shell/table-filters";

const site = vi.hoisted(() => ({ language: "en" }));
vi.mock("@/i18n", async () => {
  const { en } = await import("@/i18n/locales/en");
  const { am } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    useI18n: () => ({
      ...i18nStandIn(site.language === "am" ? am : en, site.language),
      setLanguage: () => {},
    }),
  };
});

// L5A2 — the layer gate is a seam: it draws what it holds and says which layers it asked for.
vi.mock("@/components/shell/strings-layer-gate", () => ({
  StringsLayerGate: ({
    layers,
    children,
  }: {
    layers: readonly string[];
    children: React.ReactNode;
  }) => (
    <div data-testid="layer-gate" data-layers={layers.join(",")}>
      {children}
    </div>
  ),
}));

/** The filters a find's component tests draw: a select, a range, the price and photos-only. */
type Price = Extract<TableFilter, { kind: "price" }>;
type FindTestWrites = {
  fuel: (value: string[]) => void;
  area: (value: { min: string; max: string }) => void;
  price: (value: Price["value"]) => void;
  photos: (value: boolean) => void;
};
type FindTestValues = {
  fuel: readonly string[];
  area: { min: string; max: string };
  price: Price["value"];
  photos: boolean;
};

function findTestFilters(
  values: FindTestValues,
  writes: FindTestWrites,
): { rows: TableFilter[]; price: Price; photos: TableSwitchFilter } {
  const changed = () => {};
  return {
    rows: [
      {
        kind: "select",
        id: "fuel",
        chipKey: "fuel",
        name: "Fuel",
        choices: { fixed: true },
        options: [
          { value: "diesel", label: "Diesel" },
          { value: "petrol", label: "Petrol" },
        ],
        multiple: true,
        kept: false,
        value: values.fuel,
        onChange: writes.fuel,
        clear: () => writes.fuel([]),
        changed,
      },
      {
        kind: "range",
        id: "area",
        chipKey: "area",
        name: "Area",
        unit: "m²",
        kept: false,
        value: values.area,
        onChange: writes.area,
        clear: () => writes.area({ min: "", max: "" }),
        changed,
      },
    ],
    price: {
      kind: "price",
      id: "price",
      chipKey: "price",
      name: "Price",
      currencies: [
        { value: "ETB", label: "ETB" },
        { value: "USD", label: "USD" },
      ],
      currencyName: "Currency",
      kept: false,
      value: values.price,
      onChange: writes.price,
      clear: () => writes.price({ min: "", max: "", currency: values.price.currency }),
      changed,
    },
    photos: {
      kind: "switch",
      id: "photos",
      chipKey: "photos",
      name: "With photos only",
      kept: false,
      value: values.photos,
      onChange: writes.photos,
      clear: () => writes.photos(false),
      changed,
    },
  };
}

const START: FindTestValues = {
  fuel: ["diesel"],
  area: { min: "40", max: "90" },
  price: { min: "", max: "5000", currency: "ETB" },
  photos: true,
};
const EMPTY: FindTestValues = {
  fuel: [],
  area: { min: "", max: "" },
  price: { min: "", max: "", currency: "ETB" },
  photos: false,
};

function Harness({
  start = START,
  count = { state: "ready", count: 128, over: false },
  onShow = () => {},
  onSort = () => {},
  place,
  onFiltersOpen,
}: {
  start?: FindTestValues;
  count?: FindCount;
  onShow?: (values: FilterDraftValues) => void;
  onSort?: (sort: FindSort) => void;
  place?: string | null;
  onFiltersOpen?: (open: boolean) => void;
}) {
  const [values, setValues] = useState(start);
  const [sort, setSort] = useState<FindSort>("best");
  const parts = findTestFilters(values, {
    fuel: (fuel) => setValues((current) => ({ ...current, fuel })),
    area: (area) => setValues((current) => ({ ...current, area })),
    price: (price) => setValues((current) => ({ ...current, price })),
    photos: (photos) => setValues((current) => ({ ...current, photos })),
  });
  return (
    <FindBar
      testid="find"
      rows={parts.rows}
      price={parts.price}
      photos={parts.photos}
      sort={sort}
      onSort={(next) => {
        onSort(next);
        setSort(next);
      }}
      count={count}
      onRetryCount={() => {}}
      onShow={onShow}
      {...(place === undefined ? {} : { place })}
      {...(onFiltersOpen === undefined ? {} : { onFiltersOpen })}
    />
  );
}
const chips = () =>
  Array.from(
    document.querySelectorAll('[data-testid^="find-chips-chip-"]:not([data-testid$="-remove"])'),
    (chip) => chip.querySelector("span")?.textContent,
  );

describe("FindBar (L5A1)", () => {
  beforeEach(async () => {
    site.language = "en";
    await loadSelectList();
    await loadFilterPanel();
  });

  it("FBAR-1 the Filters button carries the badge: one for each active filter, none with no filter", () => {
    const { unmount } = render(<Harness />);
    const button = screen.getByRole("button", { name: /^Filters/ });
    expect(button).toHaveAttribute("data-testid", "find-filters");
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("4");
    unmount();
    render(<Harness start={EMPTY} />);
    expect(screen.queryByTestId("find-filters-count")).toBeNull();
    expect(screen.queryByTestId("find-chips")).toBeNull();
  });

  it("FBAR-2 the Sort button names the current order, in both languages", async () => {
    const view = render(<Harness />);
    expect(screen.getByTestId("find-sort")).toHaveTextContent("Sort: Recommended");
    fireEvent.click(screen.getByTestId("find-sort"));
    const sheet = await screen.findByRole("dialog", { name: "Sort" });
    fireEvent.click(within(sheet).getByRole("radio", { name: /^Price: low to high/ }), {
      detail: 1,
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("find-sort")).toHaveTextContent("Sort: Price: low to high");
    view.unmount();
    site.language = "am";
    render(<Harness />);
    expect(screen.getByTestId("find-sort")).toHaveTextContent("አደራደር፦ የሚመከር");
  });

  it("FBAR-3 the chips name each active filter; removing one removes that filter alone", () => {
    render(<Harness />);
    expect(chips()).toEqual([
      "Diesel",
      "Area: 40–90 m²",
      "Price: up to 5,000 ETB",
      "With photos only",
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Remove filter — Area: 40–90 m²" }));
    expect(chips()).toEqual(["Diesel", "Price: up to 5,000 ETB", "With photos only"]);
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("3");
    fireEvent.click(screen.getByRole("button", { name: "Remove filter — With photos only" }));
    expect(chips()).toEqual(["Diesel", "Price: up to 5,000 ETB"]);
  });

  it("FBAR-4 Clear all empties every filter: no chip and no badge are left", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(chips()).toEqual([]);
    expect(screen.queryByTestId("find-filters-count")).toBeNull();
    expect(screen.queryByRole("button", { name: "Clear all" })).toBeNull();
  });

  it("FBAR-5 the count line: one, many, over the ceiling; none while it loads or after it failed", () => {
    const line = () => screen.queryByTestId("find-count");
    const cases: [FindCount, string | null][] = [
      [{ state: "ready", count: 1, over: false }, "1 listing"],
      [{ state: "ready", count: 0, over: false }, "0 listings"],
      [{ state: "ready", count: 2345, over: false }, "2,345 listings"],
      [{ state: "ready", count: 1000, over: true }, "1,000+ listings"],
      [{ state: "loading" }, null],
      [{ state: "failed", error: new Error("no") }, null],
    ];
    for (const [count, text] of cases) {
      const view = render(<Harness count={count} />);
      if (text === null) expect(line()).toBeNull();
      else expect(line()?.textContent).toBe(text);
      view.unmount();
    }
  });

  it("FBAR-6 the openers: Filters opens the filter sheet with the list's values and its Show hands the draft over; no sheet is drawn before its first opening", async () => {
    const onShow = vi.fn();
    render(<Harness onShow={onShow} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.querySelector("[data-filter-rows]")).toBeNull();
    fireEvent.click(screen.getByTestId("find-filters"));
    const sheet = await screen.findByRole("dialog", { name: "Filters" });
    expect(within(sheet).getByRole("textbox", { name: "Area: lowest" })).toHaveValue("40");
    expect(screen.getByTestId("find-filter-sheet-show")).toHaveTextContent("Show 128 listings");
    fireEvent.change(within(sheet).getByRole("textbox", { name: "Area: lowest" }), {
      target: { value: "55" },
    });
    // The bar's chips are the list's, not the draft's.
    expect(chips()).toContain("Area: 40–90 m²");
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    expect(onShow).toHaveBeenCalledWith(
      expect.objectContaining({ area: { min: "55", max: "90" }, photos: true }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("FBAR-8 no layer is asked for before a sheet's first opening; each sheet then draws inside the member layer's gate", async () => {
    render(<Harness />);
    expect(screen.queryByTestId("layer-gate")).toBeNull();
    fireEvent.click(screen.getByTestId("find-sort"));
    await screen.findByRole("dialog", { name: "Sort" });
    expect(screen.getByTestId("layer-gate")).toHaveAttribute("data-layers", "member");
  });

  it("FBAR-9 with a place the count line names it: one, many, over the ceiling, in both languages; with none it is the bare count", () => {
    const line = () => screen.getByTestId("find-count").textContent;
    const cases: [FindCount, string, string][] = [
      [
        { state: "ready", count: 1, over: false },
        "1 listing in Scratchville",
        "1 ማስታወቂያ በScratchville",
      ],
      [
        { state: "ready", count: 2345, over: false },
        "2,345 listings in Scratchville",
        "2,345 ማስታወቂያዎች በScratchville",
      ],
      [
        { state: "ready", count: 1000, over: true },
        "1,000+ listings in Scratchville",
        "1,000+ ማስታወቂያዎች በScratchville",
      ],
    ];
    for (const [count, english, amharic] of cases) {
      site.language = "en";
      const view = render(<Harness count={count} place="Scratchville" />);
      expect(line()).toBe(english);
      view.unmount();
      site.language = "am";
      const other = render(<Harness count={count} place="Scratchville" />);
      expect(line()).toBe(amharic);
      other.unmount();
    }
    site.language = "en";
    render(<Harness count={{ state: "ready", count: 7, over: false }} place={null} />);
    expect(line()).toBe("7 listings");
  });

  it("FBAR-10 the page is told when the filter sheet opens and when it closes, by Show or by its close button; the sort sheet says nothing", async () => {
    const onFiltersOpen = vi.fn();
    render(<Harness onFiltersOpen={onFiltersOpen} />);
    fireEvent.click(screen.getByTestId("find-sort"));
    await screen.findByRole("dialog", { name: "Sort" });
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onFiltersOpen).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("find-filters"));
    await screen.findByRole("dialog", { name: "Filters" });
    expect(onFiltersOpen.mock.calls).toEqual([[true]]);
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    expect(onFiltersOpen.mock.calls).toEqual([[true], [false]]);
    fireEvent.click(screen.getByTestId("find-filters"));
    await screen.findByRole("dialog", { name: "Filters" });
    fireEvent.click(screen.getByTestId("find-filter-sheet-close"));
    expect(onFiltersOpen.mock.calls).toEqual([[true], [false], [true], [false]]);
  });
});
