import { fireEvent, screen, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import { loadFilterPanel } from "@/components/shell/filter-panel-loader";
import type { FilterDraftValues } from "@/components/shell/filter-draft";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { FindCount, FindSort } from "@/features/feed/find-spec";

import { FindParts, type FindSheet } from "./find-parts";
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
      allCurrencies: "All currencies",
      anyCurrency: "XTS",
      anyNote: "Other currencies at the official rate",
      kept: false,
      value: values.price,
      onChange: writes.price,
      clear: () => writes.price({ min: "", max: "", currency: "" }),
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
  price: { min: "", max: "", currency: "" },
  photos: false,
};

function Harness({
  start = START,
  count = { state: "ready", count: 128, over: false },
  onShow = () => {},
  onSort = () => {},
  place,
  onSheet,
}: {
  start?: FindTestValues;
  count?: FindCount;
  onShow?: (values: FilterDraftValues) => void;
  onSort?: (sort: FindSort) => void;
  place?: string | null;
  onSheet?: (sheet: FindSheet) => void;
}) {
  // The bar's two buttons are the first paint's (find-buttons.tsx); here two scratch openers say
  // which sheet is open, as those buttons do.
  const [sheet, setSheet] = useState<FindSheet>(null);
  const [values, setValues] = useState(start);
  const [sort, setSort] = useState<FindSort>("best");
  const parts = findTestFilters(values, {
    fuel: (fuel) => setValues((current) => ({ ...current, fuel })),
    area: (area) => setValues((current) => ({ ...current, area })),
    price: (price) => setValues((current) => ({ ...current, price })),
    photos: (photos) => setValues((current) => ({ ...current, photos })),
  });
  const say = (next: FindSheet) => {
    onSheet?.(next);
    setSheet(next);
  };
  return (
    <>
      <button type="button" data-testid="scratch-filters" onClick={() => say("filters")}>
        scratch filters
      </button>
      <button type="button" data-testid="scratch-sort" onClick={() => say("sort")}>
        scratch sort
      </button>
      <output data-testid="scratch-order">{sort}</output>
      <FindParts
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
        sheet={sheet}
        onSheet={say}
      />
    </>
  );
}
const chips = () =>
  Array.from(
    document.querySelectorAll('[data-testid^="find-chips-chip-"]:not([data-testid$="-remove"])'),
    (chip) => chip.querySelector("span")?.textContent,
  );

describe("FindParts (L5A1; L5A2 ruling 3: the bar's parts beside its two buttons)", () => {
  beforeEach(async () => {
    site.language = "en";
    await loadSelectList();
    await loadFilterPanel();
  });

  it("FBAR-11 the sort sheet's choice is handed over, and a pointer's press closes the sheet", async () => {
    const onSort = vi.fn();
    render(<Harness onSort={onSort} />);
    fireEvent.click(screen.getByTestId("scratch-sort"));
    const sheet = await screen.findByRole("dialog", { name: "Sort" });
    fireEvent.click(within(sheet).getByRole("radio", { name: /^Price: low to high/ }), {
      detail: 1,
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onSort).toHaveBeenCalledExactlyOnceWith("price_asc");
    expect(screen.getByTestId("scratch-order")).toHaveTextContent("price_asc");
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
    fireEvent.click(screen.getByRole("button", { name: "Remove filter — With photos only" }));
    expect(chips()).toEqual(["Diesel", "Price: up to 5,000 ETB"]);
  });

  it("FBAR-4 Clear all empties every filter: no chip is left, and the chips' row takes no room", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(chips()).toEqual([]);
    expect(screen.queryByTestId("find-chips")).toBeNull();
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
    fireEvent.click(screen.getByTestId("scratch-filters"));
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
    const none = render(<Harness count={{ state: "ready", count: 7, over: false }} place={null} />);
    expect(line()).toBe("7 listings");
    none.unmount();
    // INC-2012 — counted past the chosen place: the number is not said of it
    render(
      <Harness
        count={{ state: "ready", count: 7, over: false, wider: true }}
        place="Scratchville"
      />,
    );
    expect(line()).toBe("7 listings");
  });

  it("FBAR-10 the page is told when a sheet closes, by Show, by its close button or by Escape; a draft's change says nothing", async () => {
    const onSheet = vi.fn();
    render(<Harness onSheet={onSheet} />);
    fireEvent.click(screen.getByTestId("scratch-sort"));
    await screen.findByRole("dialog", { name: "Sort" });
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onSheet.mock.calls).toEqual([["sort"], [null]]);
    fireEvent.click(screen.getByTestId("scratch-filters"));
    await screen.findByRole("dialog", { name: "Filters" });
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    expect(onSheet.mock.calls).toEqual([["sort"], [null], ["filters"], [null]]);
    fireEvent.click(screen.getByTestId("scratch-filters"));
    await screen.findByRole("dialog", { name: "Filters" });
    fireEvent.click(screen.getByTestId("find-filter-sheet-close"));
    expect(onSheet.mock.calls).toEqual([
      ["sort"],
      [null],
      ["filters"],
      [null],
      ["filters"],
      [null],
    ]);
  });

  it("FBAR-12 with a place kept for it beside the buttons, the results line is drawn there; with none, before the chips", () => {
    const slot = document.createElement("div");
    document.body.append(slot);
    try {
      function Slotted() {
        const parts = findTestFilters(START, {
          fuel: () => {},
          area: () => {},
          price: () => {},
          photos: () => {},
        });
        return (
          <FindParts
            testid="find"
            rows={parts.rows}
            price={parts.price}
            photos={parts.photos}
            sort="best"
            onSort={() => {}}
            count={{ state: "ready", count: 7, over: false }}
            onRetryCount={() => {}}
            onShow={() => {}}
            sheet={null}
            onSheet={() => {}}
            countSlot={slot}
          />
        );
      }
      const view = render(<Slotted />);
      expect(slot).toHaveTextContent("7 listings");
      expect(view.container).not.toHaveTextContent("7 listings");
      view.unmount();
      expect(slot).toBeEmptyDOMElement();
    } finally {
      slot.remove();
    }
  });
});
