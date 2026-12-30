import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import { loadFilterPanel } from "@/components/shell/filter-panel-loader";
import type { FilterDraftValues } from "@/components/shell/filter-draft";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { FindCount } from "@/features/feed/find-spec";
import { readFailed } from "@/lib/reader-failure";

import { FilterSheet } from "./filter-sheet";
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
  fuel: ["diesel", "petrol"],
  area: { min: "40", max: "" },
  price: { min: "", max: "", currency: "USD" },
  photos: false,
};
const ready = (count: number, over = false): FindCount => ({ state: "ready", count, over });

function Harness({
  count = ready(12),
  onShow = () => {},
  onDraft,
  onRetryCount = () => {},
  writes = vi.fn(),
}: {
  count?: FindCount;
  onShow?: (values: FilterDraftValues) => void;
  onDraft?: (values: FilterDraftValues) => void;
  onRetryCount?: () => void;
  writes?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const parts = findTestFilters(START, {
    fuel: writes,
    area: writes,
    price: writes,
    photos: writes,
  });
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open filters
      </button>
      <FilterSheet
        testid="sheet"
        open={open}
        onOpenChange={setOpen}
        rows={parts.rows}
        price={parts.price}
        photos={parts.photos}
        count={count}
        onRetryCount={onRetryCount}
        {...(onDraft === undefined ? {} : { onDraft })}
        onShow={onShow}
      />
    </>
  );
}
const openSheet = () => {
  fireEvent.click(screen.getByRole("button", { name: "Open filters" }));
  return screen.getByRole("dialog", { name: "Filters" });
};
const show = () => screen.getByTestId("sheet-show");
const type = (box: HTMLElement, text: string) => fireEvent.change(box, { target: { value: text } });

describe("FilterSheet (L5A1)", () => {
  beforeEach(async () => {
    site.language = "en";
    await loadSelectList();
    await loadFilterPanel();
  });

  it("FSHT-1 it opens as a named, described dialog with the rows in the order given, then the price, then With photos only", () => {
    render(<Harness />);
    expect(screen.queryByRole("dialog")).toBeNull();
    const sheet = openSheet();
    expect(sheet).toHaveAccessibleDescription("Choose what the list shows.");
    const order = Array.from(sheet.querySelectorAll("label"), (label) => label.textContent);
    expect(order).toEqual(["Fuel", "Area", "Currency", "Price", "With photos only"]);
    expect(within(sheet).getByRole("switch", { name: "With photos only" })).not.toBeChecked();
    expect(within(sheet).getByRole("textbox", { name: "Area: lowest" })).toHaveValue("40");
    expect(show()).toHaveTextContent("Show 12 listings");
    expect(within(sheet).getByRole("button", { name: "Reset filters" })).toBeEnabled();
  });

  it("FSHT-2 closing without Show changes nothing: the close button and Escape hand nothing over, and the next opening starts from the list again", () => {
    const onShow = vi.fn();
    const writes = vi.fn();
    render(<Harness onShow={onShow} writes={writes} />);
    let sheet = openSheet();
    type(within(sheet).getByRole("textbox", { name: "Area: lowest" }), "999");
    fireEvent.click(within(sheet).getByRole("switch", { name: "With photos only" }));
    fireEvent.click(screen.getByTestId("sheet-close"));
    expect(screen.queryByRole("dialog")).toBeNull();
    sheet = openSheet();
    expect(within(sheet).getByRole("textbox", { name: "Area: lowest" })).toHaveValue("40");
    expect(within(sheet).getByRole("switch", { name: "With photos only" })).not.toBeChecked();
    type(within(sheet).getByRole("textbox", { name: "Area: highest" }), "70");
    fireEvent.keyDown(sheet, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onShow).not.toHaveBeenCalled();
    expect(writes).not.toHaveBeenCalled();
  });

  it("FSHT-3 Reset filters empties the draft, the price's currency with it, and leaves the sheet open", () => {
    const onShow = vi.fn();
    render(<Harness onShow={onShow} />);
    const sheet = openSheet();
    type(within(sheet).getByRole("textbox", { name: "Price: highest" }), "500");
    fireEvent.click(within(sheet).getByRole("button", { name: "Reset filters" }));
    expect(within(sheet).getByRole("textbox", { name: "Area: lowest" })).toHaveValue("");
    expect(within(sheet).getByRole("textbox", { name: "Price: highest" })).toHaveValue("");
    expect(within(sheet).getByTestId("price-currency")).toHaveTextContent("All currencies");
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    fireEvent.click(show());
    expect(onShow).toHaveBeenCalledWith({
      fuel: [],
      area: { min: "", max: "" },
      price: { min: "", max: "", currency: "" },
      photos: false,
    });
  });

  it("FSHT-4 Show hands the draft over whole, once, and closes; the list's own setters are never called", () => {
    const onShow = vi.fn();
    const onDraft = vi.fn();
    const writes = vi.fn();
    render(<Harness onShow={onShow} onDraft={onDraft} writes={writes} />);
    const sheet = openSheet();
    expect(onDraft).not.toHaveBeenCalled();
    type(within(sheet).getByRole("textbox", { name: "Area: highest" }), "90");
    fireEvent.click(within(sheet).getByRole("switch", { name: "With photos only" }));
    // Each change of the draft is said, so the page can count for it.
    expect(onDraft).toHaveBeenCalledTimes(2);
    expect(onDraft).toHaveBeenLastCalledWith(
      expect.objectContaining({ area: { min: "40", max: "90" }, photos: true }),
    );
    fireEvent.click(show());
    expect(onShow).toHaveBeenCalledTimes(1);
    expect(onShow).toHaveBeenCalledWith({
      fuel: ["diesel"],
      area: { min: "40", max: "90" },
      price: { min: "", max: "", currency: "USD" },
      photos: true,
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(writes).not.toHaveBeenCalled();
  });

  it("FSHT-5 while the count loads the button reads Show listings, is marked busy and works", () => {
    const onShow = vi.fn();
    render(<Harness count={{ state: "loading" }} onShow={onShow} />);
    openSheet();
    expect(show()).toHaveTextContent(/^Show listings$/);
    expect(show()).toHaveAttribute("aria-busy", "true");
    fireEvent.click(show());
    expect(onShow).toHaveBeenCalledTimes(1);
  });

  it("FSHT-6 a count that failed is said in the body's last row with Retry; the footer holds its two actions only, and Show still works", () => {
    const onShow = vi.fn();
    const onRetryCount = vi.fn();
    render(
      <Harness
        count={{ state: "failed", error: readFailed("network") }}
        onShow={onShow}
        onRetryCount={onRetryCount}
      />,
    );
    const sheet = openSheet();
    const notice = screen.getByTestId("sheet-count-failed");
    expect(notice).toHaveTextContent("We couldn't count the listings.");
    expect(notice.closest("[data-panel-footer]")).toBeNull();
    expect(show()).toHaveTextContent(/^Show listings$/);
    expect(show().parentElement?.querySelectorAll("button")).toHaveLength(2);
    fireEvent.click(within(notice).getByRole("button", { name: "Retry" }));
    expect(onRetryCount).toHaveBeenCalledTimes(1);
    expect(sheet).toBeInTheDocument();
    fireEvent.click(show());
    expect(onShow).toHaveBeenCalledTimes(1);
  });

  it("FSHT-7 a count of zero and of one are said in their own form, in both languages", () => {
    const { unmount } = render(<Harness count={ready(0)} />);
    openSheet();
    expect(show()).toHaveTextContent("Show 0 listings");
    unmount();
    const one = render(<Harness count={ready(1)} />);
    openSheet();
    expect(show()).toHaveTextContent(/^Show 1 listing$/);
    one.unmount();
    site.language = "am";
    render(<Harness count={ready(3456)} />);
    fireEvent.click(screen.getByRole("button", { name: "Open filters" }));
    expect(show()).toHaveTextContent("3,456 ማስታወቂያዎችን አሳይ");
    expect(screen.getByTestId("sheet-reset")).toHaveTextContent("ማጣሪያዎቹን አጽዳ");
  });

  it("FSHT-8 a count over the ceiling reads Show 1,000+ listings", () => {
    render(<Harness count={ready(1000, true)} />);
    openSheet();
    expect(show()).toHaveTextContent("Show 1,000+ listings");
  });

  it("FSHT-9 Show waits while a range is not valid, and works again once it is", () => {
    const onShow = vi.fn();
    render(<Harness onShow={onShow} />);
    const sheet = openSheet();
    type(within(sheet).getByRole("textbox", { name: "Area: highest" }), "10");
    expect(screen.getByTestId("area-fault")).toHaveTextContent("The lowest is above the highest.");
    expect(show()).toBeDisabled();
    type(within(sheet).getByRole("textbox", { name: "Price: lowest" }), "abc");
    type(within(sheet).getByRole("textbox", { name: "Area: highest" }), "50");
    expect(show()).toBeDisabled();
    type(within(sheet).getByRole("textbox", { name: "Price: lowest" }), "");
    expect(show()).toBeEnabled();
    fireEvent.click(show());
    expect(onShow).toHaveBeenCalledTimes(1);
  });

  it("FSHT-10 the keyboard: the sheet takes the focus on opening, Escape closes it and the focus returns to what opened it", async () => {
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Open filters" });
    opener.focus();
    const sheet = openSheet();
    await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(document.activeElement ?? sheet, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("FSHT-11 a select takes one value in the sheet: the list's several become its first, and a choice replaces it", () => {
    const onShow = vi.fn();
    render(<Harness onShow={onShow} />);
    openSheet();
    expect(screen.getByTestId("fuel")).toHaveTextContent("Diesel");
    expect(screen.getByTestId("fuel")).not.toHaveTextContent("Petrol");
    fireEvent.click(screen.getByTestId("fuel"));
    fireEvent.click(screen.getByTestId("fuel-petrol"));
    expect(screen.queryByTestId("fuel-list")).toBeNull();
    fireEvent.click(show());
    expect(onShow).toHaveBeenCalledWith(expect.objectContaining({ fuel: ["petrol"] }));
  });

  it("FSHT-12 every row's name in the list's panel is shown whole: a select's, a range's, the price's with its currency, and a switch's wrap and none is cut uf:S1.42", () => {
    render(<Harness />);
    const sheet = openSheet();
    const names = Array.from(sheet.querySelectorAll("[data-filter-row] > label"));
    expect(names.map((label) => label.textContent)).toEqual([
      "Fuel",
      "Area",
      "Currency",
      "Price",
      "With photos only",
    ]);
    for (const label of names) {
      const classes = label.className.split(/\s+/);
      expect(classes, label.textContent ?? "").not.toContain("truncate");
      expect(classes, label.textContent ?? "").toContain("break-words");
      expect(label).not.toHaveAttribute("title");
    }
  });
});
