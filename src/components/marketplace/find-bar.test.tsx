import { fireEvent, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import { loadFilterPanel } from "@/components/shell/filter-panel-loader";
import type { TableFilter, TableSwitchFilter } from "@/components/shell/table-filters";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";

import { FindBar } from "./find-bar";

/**
 * L5A1 — FBAR-13: the whole find bar over filters a page holds itself (the style page's). Its
 * buttons are find-buttons.tsx's (FBAR-1, FBAR-2) and its parts find-parts.tsx's (FBAR-3…FBAR-12);
 * this file proves their joining. Seam: the layer gate. The words are the real catalogue.
 */
vi.mock("@/i18n", async () => {
  const { en } = await import("@/i18n/locales/en");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return { useI18n: () => ({ ...i18nStandIn(en, "en"), setLanguage: () => {} }) };
});
vi.mock("@/components/shell/strings-layer-gate", () => ({
  StringsLayerGate: ({ layers, children }: { layers: readonly string[]; children: ReactNode }) => (
    <div data-testid="layer-gate" data-layers={layers.join(",")}>
      {children}
    </div>
  ),
}));

const changed = () => {};
const rows: TableFilter[] = [
  {
    kind: "select",
    id: "fuel",
    chipKey: "fuel",
    name: "Fuel",
    choices: { fixed: true },
    options: [{ value: "diesel", label: "Diesel" }],
    multiple: true,
    kept: false,
    value: ["diesel"],
    onChange: () => {},
    clear: () => {},
    changed,
  },
];
const photos = (value: boolean): TableSwitchFilter => ({
  kind: "switch",
  id: "photos",
  chipKey: "photos",
  name: "With photos only",
  kept: false,
  value,
  onChange: () => {},
  clear: () => {},
  changed,
});

beforeAll(async () => {
  await loadSelectList();
  await loadFilterPanel();
});

describe("FindBar, whole (L5A1)", () => {
  it("FBAR-13 the buttons carry the badge counted from the filters; the chips and the results line arrive inside the member layer's gate, the line beside the buttons; each button opens its sheet", async () => {
    const onSort = vi.fn();
    render(
      <FindBar
        testid="scratch-find"
        rows={rows}
        photos={photos(true)}
        sort="new"
        onSort={onSort}
        count={{ state: "ready", count: 7, over: false }}
        onRetryCount={() => {}}
        onShow={() => {}}
      />,
    );
    const bar = screen.getByTestId("scratch-find");
    expect(within(bar).getByTestId("scratch-find-filters-count")).toHaveTextContent("2");
    expect(within(bar).getByTestId("scratch-find-sort")).toHaveTextContent("Sort: Newest");
    const chips = await within(bar).findByTestId("scratch-find-chips");
    const gate = screen.getByTestId("layer-gate");
    expect(gate).toHaveAttribute("data-layers", "member");
    expect(gate).toContainElement(chips);
    // The results line is drawn in the place the buttons' row keeps for it.
    const line = within(bar).getByTestId("scratch-find-count");
    expect(line).toHaveTextContent("7 listings");
    expect(line.parentElement?.parentElement).toBe(
      within(bar).getByTestId("scratch-find-sort").parentElement,
    );
    fireEvent.click(within(bar).getByTestId("scratch-find-sort"));
    const sort = await screen.findByRole("dialog", { name: "Sort" });
    fireEvent.click(within(sort).getByRole("radio", { name: /^Price: low to high/ }), {
      detail: 1,
    });
    expect(onSort).toHaveBeenCalledExactlyOnceWith("price_asc");
    fireEvent.click(within(bar).getByTestId("scratch-find-filters"));
    expect(await screen.findByRole("dialog", { name: "Filters" })).toBeInTheDocument();
  });
});
