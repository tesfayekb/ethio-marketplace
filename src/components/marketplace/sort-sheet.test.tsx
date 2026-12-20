import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { FindSort } from "@/features/feed/find-spec";

import { SortSheet } from "./sort-sheet";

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

function Harness({
  start = "best",
  onSort = () => {},
}: {
  start?: FindSort;
  onSort?: (sort: FindSort) => void;
}) {
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState<FindSort>(start);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open sort
      </button>
      <output data-testid="sort">{sort}</output>
      <SortSheet
        testid="sort-sheet"
        open={open}
        onOpenChange={setOpen}
        sort={sort}
        onSort={(next) => {
          onSort(next);
          setSort(next);
        }}
      />
    </>
  );
}
const openSheet = () => {
  fireEvent.click(screen.getByRole("button", { name: "Open sort" }));
  return screen.getByRole("dialog", { name: "Sort" });
};

describe("SortSheet (L5A1)", () => {
  beforeEach(() => {
    site.language = "en";
  });

  it("FSRT-1 four choices in their order, each with its one explaining line; the current order is the checked one", () => {
    render(<Harness />);
    const sheet = openSheet();
    expect(sheet).toHaveAccessibleDescription("Choose the order of the listings.");
    const group = within(sheet).getByRole("radiogroup", { name: "Sort" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.map((radio) => radio.getAttribute("value"))).toEqual([
      "best",
      "new",
      "price_asc",
      "price_desc",
    ]);
    expect(within(group).getByRole("radio", { name: /^Recommended/ })).toBeChecked();
    for (const [name, hint] of [
      ["Recommended", "Premium and Featured ads first."],
      ["Newest", "The most recently posted first."],
      ["Price: low to high", "The lowest price first."],
      ["Price: high to low", "The highest price first."],
    ] as const) {
      const radio = within(group).getByRole("radio", { name: new RegExp(`^${name}`) });
      expect(radio).toHaveAccessibleName(expect.stringContaining(hint));
    }
  });

  it("FSRT-2 a choice is handed over at once and closes the sheet; the row itself can be pressed", () => {
    const onSort = vi.fn();
    render(<Harness onSort={onSort} />);
    let sheet = openSheet();
    fireEvent.click(within(sheet).getByRole("radio", { name: /^Newest/ }), { detail: 1 });
    expect(onSort).toHaveBeenCalledTimes(1);
    expect(onSort).toHaveBeenCalledWith("new");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByTestId("sort")).toHaveTextContent("new");
    sheet = openSheet();
    expect(within(sheet).getByRole("radio", { name: /^Newest/ })).toBeChecked();
    fireEvent.click(screen.getByTestId("sort-sheet-choice-price_desc"), { detail: 1 });
    expect(onSort).toHaveBeenLastCalledWith("price_desc");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("FSRT-3 under any order but Recommended one line says it does not put Premium and Featured ads first, in both languages", () => {
    const best = render(<Harness />);
    openSheet();
    expect(screen.queryByTestId("sort-sheet-no-tiers")).toBeNull();
    best.unmount();
    for (const sort of ["new", "price_asc", "price_desc"] as const) {
      const view = render(<Harness start={sort} />);
      openSheet();
      expect(screen.getByTestId("sort-sheet-no-tiers")).toHaveTextContent(
        "This order does not put Premium and Featured ads first.",
      );
      view.unmount();
    }
    site.language = "am";
    render(<Harness start="new" />);
    fireEvent.click(screen.getByRole("button", { name: "Open sort" }));
    expect(screen.getByRole("dialog", { name: "አደራደር" })).toBeInTheDocument();
    expect(screen.getByTestId("sort-sheet-no-tiers")).toHaveTextContent(
      "ይህ አደራደር ፕሪሚየም እና የተለዩ ማስታወቂያዎችን በመጀመሪያ አያስቀምጥም።",
    );
    expect(screen.getByRole("radio", { name: /^አዲሶቹ/ })).toBeChecked();
  });

  it("FSRT-4 the keyboard: the sheet takes the focus, Escape closes it with the order unchanged and the focus returns to what opened it; the arrow keys move the choice with the sheet open, and Enter closes it", async () => {
    const onSort = vi.fn();
    render(<Harness onSort={onSort} />);
    const opener = screen.getByRole("button", { name: "Open sort" });
    opener.focus();
    const sheet = openSheet();
    await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(document.activeElement ?? sheet, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(onSort).not.toHaveBeenCalled();
    await waitFor(() => expect(opener).toHaveFocus());
    // The arrow keys move the choice, hand it over and leave the sheet open.
    const again = openSheet();
    const best = within(again).getByRole("radio", { name: /^Recommended/ });
    best.focus();
    fireEvent.keyDown(best, { key: "ArrowDown" });
    await waitFor(() => expect(onSort).toHaveBeenCalledTimes(1));
    expect(onSort).toHaveBeenCalledWith("new");
    expect(screen.getByRole("dialog", { name: "Sort" })).toBeInTheDocument();
    expect(within(again).getByRole("radio", { name: /^Newest/ })).toBeChecked();
    fireEvent.keyDown(within(again).getByRole("radio", { name: /^Newest/ }), { key: "Enter" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
