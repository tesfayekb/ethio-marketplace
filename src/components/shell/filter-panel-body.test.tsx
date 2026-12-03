import { Switch } from "@/components/ui/switch";
import { loadSelectList } from "@/components/select-list-loader";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FilterPanelBody } from "./filter-panel-body";
import type { TableSelectFilter, TableFilterWords } from "./table-filters";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));

const words: TableFilterWords = {
  all: "All",
  search: "Search",
  none: "None",
  max: (n) => `Up to ${n}`,
};
const options = Array.from({ length: 10 }, (_, i) => ({ value: `v${i}`, label: `Choice ${i}` }));
const choices = (id: string, onChange = vi.fn()): TableSelectFilter => ({
  kind: "select",
  choices: { fixed: true },
  id,
  chipKey: id,
  name: id,
  kept: true,
  value: [],
  multiple: true,
  onChange,
  clear: vi.fn(),
  changed: vi.fn(),
  options,
});

describe("a small panel's filter lists", () => {
  it("FP-U28 sibling pointer-down keeps the flow stable until one click opens the other select", () => {
    render(<FilterPanelBody filters={[choices("first"), choices("second")]} words={words} />);
    fireEvent.click(screen.getByTestId("first"));
    const search = screen.getByTestId("first-search");
    const second = screen.getByTestId("second");
    fireEvent.pointerDown(second);
    fireEvent.blur(search, { relatedTarget: second });
    expect(screen.getByTestId("first-list")).toBeInTheDocument();
    fireEvent.click(second);
    expect(screen.queryByTestId("first-list")).toBeNull();
    expect(screen.getByTestId("second-list")).toBeInTheDocument();
    fireEvent.blur(screen.getByTestId("second-search"), { relatedTarget: document.body });
    expect(screen.queryByTestId("second-list")).toBeNull();
  });

  it("FP-U29 Escape and a single choice return focus to their select control", () => {
    render(<FilterPanelBody filters={[{ ...choices("focus"), multiple: false }]} words={words} />);
    const control = screen.getByTestId("focus");
    fireEvent.click(control);
    expect(screen.getByTestId("focus-search")).toHaveFocus();
    fireEvent.keyDown(screen.getByTestId("focus-search"), { key: "Escape" });
    expect(control).toHaveFocus();
    expect(screen.queryByTestId("focus-list")).toBeNull();
    fireEvent.click(control);
    fireEvent.click(screen.getByTestId("focus-v0"));
    expect(control).toHaveFocus();
    expect(screen.queryByTestId("focus-list")).toBeNull();
  });

  it("FP-U30 a row taller than the body scrolls its row to the body's top, not its list", () => {
    const { container } = render(
      <div data-panel-body="">
        <FilterPanelBody filters={[choices("tall")]} words={words} />
      </div>,
    );
    const body = container.querySelector<HTMLElement>("[data-panel-body]");
    const row = screen.getByTestId("tall").closest<HTMLElement>(".relative");
    if (!body || !row) throw new Error("missing row or body");
    Object.defineProperty(body, "clientHeight", { configurable: true, value: 200 });
    body.scrollTop = 40;
    vi.spyOn(body, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 100, 300, 200));
    vi.spyOn(row, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 170, 300, 400));
    fireEvent.click(screen.getByTestId("tall"));
    expect(body.scrollTop).toBe(110);
  });
  it("FP-U22 opening another row closes the first list and preserves search and choice contracts", () => {
    const change = vi.fn();
    render(
      <FilterPanelBody filters={[choices("first", change), choices("second")]} words={words} />,
    );
    fireEvent.click(screen.getByTestId("first"));
    expect(screen.getByTestId("first")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("first-search")).toHaveAttribute("role", "combobox");
    expect(screen.getByTestId("first-list")).toHaveAttribute("role", "listbox");
    expect(screen.getAllByRole("option")).toHaveLength(11);
    fireEvent.click(screen.getByTestId("first-v0"));
    expect(change).toHaveBeenCalledWith(["v0"]);
    fireEvent.click(screen.getByTestId("second"));
    expect(screen.queryByTestId("first-list")).toBeNull();
    expect(screen.getByTestId("first")).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByTestId("second-list")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("second-all"));
    expect(screen.getByTestId("second-list")).toBeInTheDocument();
  });
  it("FP-U23 opening a list requests nearest scrolling for its row and list", () => {
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "scrollIntoView");
    const scroll = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scroll,
    });
    try {
      render(<FilterPanelBody filters={[choices("scroll")]} words={words} />);
      act(() => fireEvent.click(screen.getByTestId("scroll")));
      expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
      expect(scroll.mock.instances[0]).toBe(screen.getByTestId("scroll").closest(".relative"));
    } finally {
      if (original) Object.defineProperty(HTMLElement.prototype, "scrollIntoView", original);
      else Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    }
  });
  it("FP-U27 the missing-picture switch keeps its id, test id and pressed-state behavior", () => {
    function Harness() {
      const [value, onChange] = useState(false);
      return (
        <FilterPanelBody
          words={words}
          filters={[
            {
              kind: "switch",
              id: "category-missing-filter",
              chipKey: "missing",
              name: "Missing picture",
              kept: true,
              value,
              onChange,
              clear: vi.fn(),
              changed: vi.fn(),
            },
          ]}
        />
      );
    }
    render(<Harness />);
    const control = screen.getByTestId("category-missing-filter");
    expect(control).toHaveAttribute("id", "category-missing-filter");
    expect(control).toHaveAttribute("aria-checked", "false");
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");
    fireEvent.click(control);
    expect(control).toHaveAttribute("aria-checked", "false");
  });

  function SwitchHarness() {
    const [value, onChange] = useState(false);
    return (
      <FilterPanelBody
        words={words}
        filters={[
          {
            kind: "switch",
            id: "category-missing-filter",
            chipKey: "missing",
            name: "Missing picture",
            kept: true,
            value,
            onChange,
            clear: vi.fn(),
            changed: vi.fn(),
          },
        ]}
      />
    );
  }

  it("FP-U51 the switch row is a switch named by its row's label, and the label presses it", () => {
    render(<SwitchHarness />);
    const control = screen.getByRole("switch", { name: "Missing picture" });
    expect(control).toBe(screen.getByTestId("category-missing-filter"));
    expect(control).not.toHaveAttribute("aria-label");
    expect(control).not.toHaveAttribute("aria-pressed");
    fireEvent.click(screen.getByText("Missing picture"));
    expect(control).toHaveAttribute("aria-checked", "true");
  });

  it("FP-U52 the Filters row draws the product's switch, class for class as Columns does", () => {
    render(
      <>
        <SwitchHarness />
        <Switch data-testid="product" checked={false} onCheckedChange={() => {}} />
      </>,
    );
    expect(screen.getByTestId("category-missing-filter").className).toBe(
      screen.getByTestId("product").className,
    );
  });
});

it.each(["text", "dates", "switch"] as const)(
  "FP-U36 a landed click on a %s row closes the list without moving it on pointer-down",
  (kind) => {
    const filter =
      kind === "text"
        ? {
            kind,
            id: "other",
            chipKey: "other",
            name: "Seller",
            kept: false as const,
            value: "",
            onChange: vi.fn(),
            clear: vi.fn(),
            changed: vi.fn(),
            placeholder: "Seller",
          }
        : kind === "dates"
          ? {
              kind,
              id: "other",
              chipKey: "other",
              kept: false as const,
              value: { from: "", to: "" },
              onChange: vi.fn(),
              clear: vi.fn(),
              changed: vi.fn(),
              fromLabel: "From",
              toLabel: "To",
              maxDate: "2026-11-22",
            }
          : {
              kind,
              id: "other",
              chipKey: "other",
              name: "Missing",
              kept: true,
              value: false,
              onChange: vi.fn(),
              clear: vi.fn(),
              changed: vi.fn(),
            };
    render(<FilterPanelBody filters={[choices("first"), filter]} words={words} />);
    fireEvent.click(screen.getByTestId("first"));
    const control = screen.getByTestId(kind === "dates" ? "other-from" : "other");
    fireEvent.pointerDown(control);
    fireEvent.blur(screen.getByTestId("first-search"), { relatedTarget: control });
    expect(screen.getByTestId("first-list")).toBeInTheDocument();
    fireEvent.click(control);
    expect(screen.queryByTestId("first-list")).toBeNull();
  },
);
it("FP-U37 a dates declaration has only its two box labels and no third row name", () => {
  render(
    <FilterPanelBody
      words={words}
      filters={[
        {
          kind: "dates",
          id: "made",
          chipKey: "made",
          kept: false,
          value: { from: "", to: "" },
          onChange: vi.fn(),
          clear: vi.fn(),
          changed: vi.fn(),
          fromLabel: "Posted from",
          toLabel: "Posted to",
          maxDate: "2026-11-22",
        },
      ]}
    />,
  );
  expect(screen.getByLabelText("Posted from")).toHaveAttribute("data-testid", "made-from");
  expect(screen.getByLabelText("Posted to")).toHaveAttribute("data-testid", "made-to");
  expect(screen.getByTestId("made").querySelectorAll("label")).toHaveLength(2);
});

// The existing choice assertions run after the intent-fetched module has arrived.
beforeEach(async () => {
  await loadSelectList();
});

describe("one press opens another row's list on every engine (INC-1273)", () => {
  it("SL-U40 a pointer-down that blurs with no relatedTarget (macOS WebKit) keeps the open list until the press lands", () => {
    render(<FilterPanelBody filters={[choices("colour"), choices("size")]} words={words} />);
    fireEvent.click(screen.getByTestId("colour"));
    const search = screen.getByTestId("colour-search");
    const size = screen.getByTestId("size");
    fireEvent.pointerDown(size);
    fireEvent.mouseDown(size);
    fireEvent.blur(search, { relatedTarget: null });
    expect(screen.getByTestId("colour-list")).toBeInTheDocument();
    fireEvent.pointerUp(size);
    fireEvent.mouseUp(size);
    fireEvent.click(size);
    expect(screen.queryByTestId("colour-list")).toBeNull();
    expect(screen.getByTestId("size-list")).toBeInTheDocument();
  });

  it("FP-U56 focus moving to an element outside the rows still closes the open list", () => {
    render(
      <div>
        <FilterPanelBody filters={[choices("colour")]} words={words} />
        <button type="button" data-testid="outside">
          Outside
        </button>
      </div>,
    );
    fireEvent.click(screen.getByTestId("colour"));
    fireEvent.blur(screen.getByTestId("colour-search"), {
      relatedTarget: screen.getByTestId("outside"),
    });
    expect(screen.queryByTestId("colour-list")).toBeNull();
  });
});
