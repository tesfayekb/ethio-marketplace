import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import { loadFilterPanel } from "@/components/shell/filter-panel-loader";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { EMPTY_FIND, type FindSpec } from "@/features/feed/find-spec";
import type { FindFiltersAnswer } from "@/lib/schemas/find-reads";

/**
 * L5A2 (ruling 3) — THE FIND BAR'S FIRST PAINT ON A LIST PAGE: FBAR-8 and FWIR-27…FWIR-29. The
 * bar is the real one and so is its on-demand part (feed-find.tsx), watched as it is asked for.
 * Seams: the member layer (its state is this file's), its gate, the shell's context and the three
 * readers (find-reads.ts). The words are the real catalogues; the currency is ISO 4217's test
 * code and the place a scratch name.
 *
 * The on-demand part is a module: once asked for it stays in, so the tests that prove it was NOT
 * asked for (FWIR-27) stands before the first test that asks for it.
 */
const site = vi.hoisted(() => ({ language: "en" }));
const layer = vi.hoisted(() => ({ state: "ready", asked: [] as string[] }));
const part = vi.hoisted(() => ({ asked: 0 }));
const reads = vi.hoisted(() => ({
  filters: vi.fn(),
  counted: [] as boolean[],
}));

vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useStringsLayers: (layers: readonly string[]) => {
      if (layers.length > 0) layer.asked.push(layers.join(","));
      return { state: layers.length === 0 ? "ready" : layer.state };
    },
    useI18n: () => ({
      ...i18nStandIn(site.language === "am" ? AM : EN, site.language),
      setLanguage: () => {},
    }),
  };
});
vi.mock("@/components/shell-context", () => ({ useShell: () => ({ marketCurrency: "XTS" }) }));
// Save this search has its own tests (save-search.test.tsx); here only where it stands.
const begun = vi.hoisted(() => ({ times: 0 }));
vi.mock("@/features/saved/save-search-button", async () => {
  const { useEffect } = await import("react");
  return {
    SaveSearchButton: () => {
      useEffect(() => {
        begun.times += 1;
      }, []);
      return <button type="button" data-testid="save-search" />;
    },
  };
});
vi.mock("@/components/shell/strings-layer-gate", () => ({
  StringsLayerGate: ({ layers, children }: { layers: readonly string[]; children: ReactNode }) => (
    <div data-testid="layer-gate" data-layers={layers.join(",")}>
      {children}
    </div>
  ),
}));
vi.mock("@/features/feed/find-reads", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-reads")>()),
  readFindFilters: reads.filters,
  useFindCount: (input: { asked: boolean }) => {
    reads.counted.push(input.asked);
    return { count: { state: "loading" }, retry: () => {} };
  },
}));
// The on-demand part itself, counted each time its module is asked for the first time.
vi.mock("./feed-find", async (original) => {
  part.asked += 1;
  return await original<typeof import("./feed-find")>();
});

const { FeedFindBar } = await import("./feed-find-bar");

const PANEL: FindFiltersAnswer = {
  filters: [
    {
      key: "fuel",
      type: "single_select",
      name_en: "Fuel",
      unit: null,
      other: null,
      options: [{ value: "diesel", label_en: "Diesel" }],
    },
  ],
  price: { enabled: true, period: "once", periodLocked: true },
  version: "v1",
};
const PLACE = "Scratchville";
const NARROWED: FindSpec = {
  ...EMPTY_FIND,
  photos: true,
  filters: [{ key: "fuel", kind: "is", value: "diesel" }],
};

function Bar({
  find = EMPTY_FIND,
  dropped = [],
  place = PLACE as string | null,
}: {
  find?: FindSpec;
  dropped?: readonly string[];
  place?: string | null;
}) {
  return (
    <FeedFindBar
      address={{ find, dropped, show: () => {}, rewrite: () => {} }}
      categoryId={null}
      placeId={null}
      place={place}
      failure={null}
      isLoading={false}
      noneHere={false}
      searched={null}
      foundIn={[]}
    />
  );
}
/** Lets a part that was asked for arrive and its readers answer. */
const settle = async () => {
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
  await act(async () => {});
};
const chipKeys = () =>
  Array.from(
    document.querySelectorAll('[data-testid^="find-chips-chip-"]:not([data-testid$="-remove"])'),
    (chip) => chip.getAttribute("data-testid")?.replace("find-chips-chip-", ""),
  );

beforeAll(async () => {
  await loadSelectList();
  await loadFilterPanel();
});
beforeEach(() => {
  site.language = "en";
  layer.state = "ready";
  layer.asked.length = 0;
  reads.filters.mockReset().mockResolvedValue(PANEL);
  reads.counted.length = 0;
});

describe("the find bar's first paint (L5A2, ruling 3)", () => {
  it("FWIR-27 a plain address draws the two buttons and nothing else: the on-demand part, the member layer and the three reads are not asked for uf:S1.39", async () => {
    render(<Bar />);
    await settle();
    const bar = screen.getByTestId("feed-find");
    expect(
      Array.from(bar.querySelectorAll("button"), (b) => b.getAttribute("data-testid")),
    ).toEqual(["find-filters", "find-sort"]);
    expect(bar).toHaveTextContent(/^FiltersSort: Recommended$/);
    expect(part.asked).toBe(0);
    expect(layer.asked).toEqual([]);
    expect(screen.queryByTestId("layer-gate")).toBeNull();
    expect(screen.queryByTestId("find-area")).toBeNull();
    expect(screen.queryByTestId("find-rest-area")).toBeNull();
    expect(reads.filters).not.toHaveBeenCalled();
    expect(reads.counted).toEqual([]);
  });

  it("FWIR-29 the first pointer on a button asks for the member layer and the part, once, and the same buttons stay uf:S1.40", async () => {
    layer.state = "loading";
    const view = render(<Bar />);
    const filters = screen.getByTestId("find-filters");
    const sort = screen.getByTestId("find-sort");
    expect(part.asked).toBe(0);
    fireEvent.pointerEnter(filters);
    // The layer is asked for; a plain address's part has no row to hold.
    expect(layer.asked[0]).toBe("member");
    expect(screen.queryByTestId("find-rest-area")).toBeNull();
    expect(screen.queryByTestId("find-rest-chips")).toBeNull();
    expect(screen.queryByTestId("layer-gate")).toBeNull();
    expect(part.asked).toBe(0);
    layer.state = "ready";
    view.rerender(<Bar />);
    await waitFor(() => expect(part.asked).toBe(1));
    expect(screen.getByTestId("layer-gate")).toHaveAttribute("data-layers", "member");
    await waitFor(() => expect(reads.filters).toHaveBeenCalledTimes(1));
    // An approach reads the filters, once; a plain list is not counted.
    await settle();
    fireEvent.pointerEnter(sort);
    fireEvent.focus(sort);
    await settle();
    expect(reads.filters).toHaveBeenCalledTimes(1);
    expect(reads.counted.every((asked) => !asked)).toBe(true);
    expect(part.asked).toBe(1);
    // The buttons are the ones a person reached for: none was drawn again.
    expect(screen.getByTestId("find-filters")).toBe(filters);
    expect(screen.getByTestId("find-sort")).toBe(sort);
  });

  it("FWIR-29b focus on a button asks for the part too, and with no place and no filter its place holds no row uf:S1.40", async () => {
    layer.state = "loading";
    render(<Bar place={null} />);
    fireEvent.focus(screen.getByTestId("find-sort"));
    expect(layer.asked[0]).toBe("member");
    expect(screen.queryByTestId("find-rest-area")).toBeNull();
    expect(screen.queryByTestId("find-rest-chips")).toBeNull();
  });

  it("FWIR-33 a plain address with a place chosen draws no area line and holds no row for one, before and after the first approach to a button: nothing moves uf:S1.34", async () => {
    layer.state = "loading";
    const view = render(<Bar />);
    expect(screen.queryByTestId("find-area")).toBeNull();
    fireEvent.pointerEnter(screen.getByTestId("find-filters"));
    // While the layer loads the part's place is empty: no row of the area line's, none of the chips'.
    expect(layer.asked[0]).toBe("member");
    expect(screen.queryByTestId("find-rest-area")).toBeNull();
    expect(screen.queryByTestId("find-rest-chips")).toBeNull();
    layer.state = "ready";
    view.rerender(<Bar />);
    await waitFor(() => expect(reads.filters).toHaveBeenCalledTimes(1));
    await settle();
    expect(screen.queryByTestId("find-area")).toBeNull();
    expect(screen.queryByTestId("find-rest-area")).toBeNull();
    view.unmount();
    // A find in the address draws it: held while the part is on its way, then the sentence.
    layer.state = "loading";
    const held = render(<Bar find={{ ...EMPTY_FIND, here: true }} />);
    expect(screen.getByTestId("find-rest-area")).toBeEmptyDOMElement();
    expect(screen.getByTestId("find-rest-chips")).toBeEmptyDOMElement();
    layer.state = "ready";
    held.rerender(<Bar find={{ ...EMPTY_FIND, here: true }} />);
    await waitFor(() => expect(screen.getByTestId("find-area")).toBeInTheDocument());
    expect(screen.queryByTestId("find-rest-area")).toBeNull();
  });

  it("FWIR-28 a find name in the address loads the part at once and draws the chips; the badge counts the address's filters before anything has loaded uf:S1.40", async () => {
    layer.state = "loading";
    const view = render(<Bar find={NARROWED} />);
    // From the address alone, while the layer is still loading: the badge, and the rows held.
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("2");
    expect(screen.getByTestId("find-rest-chips")).toBeEmptyDOMElement();
    expect(screen.getByTestId("find-rest-area")).toBeEmptyDOMElement();
    expect(layer.asked[0]).toBe("member");
    layer.state = "ready";
    view.rerender(<Bar find={NARROWED} />);
    await waitFor(() => expect(chipKeys()).toEqual(["fuel", "photos"]));
    expect(screen.getByTestId("find-chips").closest('[data-testid="layer-gate"]')).not.toBeNull();
    expect(screen.queryByTestId("find-rest-chips")).toBeNull();
    expect(reads.filters).toHaveBeenCalledTimes(1);
    expect(reads.counted.at(-1)).toBe(true);
    view.unmount();
    // An order alone, or a parameter the find dropped, is a find name too.
    for (const bar of [
      <Bar key="sort" find={{ ...EMPTY_FIND, sort: "new" }} />,
      <Bar key="dropped" dropped={["sort"]} />,
    ]) {
      const other = render(bar);
      await waitFor(() => expect(screen.getByTestId("layer-gate")).toBeInTheDocument());
      other.unmount();
    }
  });

  it("FWIR-56 the part's own tools stand in the buttons' one row, before the results line uf:S1.59", async () => {
    render(<Bar find={NARROWED} />);
    const row = screen.getByTestId("find-filters").parentElement;
    expect(row).toContainElement(await screen.findByTestId("save-search"));
    expect(row?.lastElementChild).not.toContainElement(screen.getByTestId("save-search"));
  });

  it("FWIR-57 with every part already in, a tool is drawn in its place at once and once: what it holds (the dialog open on return from sign-in) is not lost to a move uf:S1.59", async () => {
    await settle();
    begun.times = 0;
    render(<Bar find={NARROWED} />);
    expect(screen.getByTestId("find-filters").parentElement).toContainElement(
      screen.getByTestId("save-search"),
    );
    await settle();
    expect(begun.times).toBe(1);
  });

  it("FWIR-35 Only here in the address with no place chosen is no filter: the badge counts nothing for it, no chip is drawn and no row is held; with a place it counts one uf:S1.41", async () => {
    const here: FindSpec = { ...EMPTY_FIND, here: true };
    layer.state = "loading";
    const none = render(<Bar find={here} place={null} />);
    expect(screen.queryByTestId("find-filters-count")).toBeNull();
    expect(screen.queryByTestId("find-rest-chips")).toBeNull();
    layer.state = "ready";
    none.rerender(<Bar find={here} place={null} />);
    await waitFor(() => expect(screen.getByTestId("layer-gate")).toBeInTheDocument());
    await settle();
    expect(screen.queryByTestId("find-filters-count")).toBeNull();
    expect(chipKeys()).toEqual([]);
    none.unmount();
    // The other filters still count, and Only here adds nothing to them.
    const others = render(<Bar find={{ ...NARROWED, here: true }} place={null} />);
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("2");
    others.unmount();
    render(<Bar find={{ ...NARROWED, here: true }} />);
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("3");
    await waitFor(() => expect(chipKeys()).toEqual(["here", "fuel", "photos"]));
  });

  it("FBAR-8 a press before the part is in is kept: the sheet opens inside the member layer's gate as the part arrives uf:S1.40", async () => {
    layer.state = "loading";
    const view = render(<Bar />);
    fireEvent.click(screen.getByTestId("find-sort"));
    expect(screen.queryByRole("dialog")).toBeNull();
    layer.state = "ready";
    view.rerender(<Bar />);
    const sheet = await screen.findByRole("dialog", { name: "Sort" });
    expect(sheet).toBeInTheDocument();
    expect(screen.getByTestId("layer-gate")).toHaveAttribute("data-layers", "member");
  });
});
