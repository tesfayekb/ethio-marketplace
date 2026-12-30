import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { loadSelectList } from "@/components/select-list-loader";
import { FailureNotice } from "@/components/shell/failure-notice";
import { loadFailureReader } from "@/components/shell/failure-reason";
import { loadFilterPanel } from "@/components/shell/filter-panel-loader";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { SearchReading } from "@/features/feed/feed-page";
import { withoutFilters, withoutLastFilter } from "@/features/feed/find-address";
import { EMPTY_FIND, type FindCount, type FindSpec } from "@/features/feed/find-spec";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { routeFailure, type RouteAnswer } from "@/lib/route-client";
import type { FindFiltersAnswer } from "@/lib/schemas/find-reads";
import { failureReasonOf } from "@/test/failure-reason";

/**
 * L5A2 — FWIR-10…FWIR-18, FWIR-22…FWIR-24 and FWIR-26: the find bar's wiring on a list page and every
 * state of a find's list. The bar is the real one (feed-find-bar.tsx): its two buttons, and its
 * on-demand part (feed-find.tsx) arriving as it does on a page. Seams: the shell's context (the
 * viewing market's currency), the two readers (find-reads.ts), the member layer (in) and its
 * gate; the address is a held find whose `show` is watched.
 * The words are the real catalogues. The currencies are ISO 4217's test codes and the place is a
 * scratch name: no market, currency or place is the rule here.
 */
const site = vi.hoisted(() => ({ language: "en" }));
const shell = vi.hoisted(() => ({ value: { marketCurrency: "XTS" as string | null } }));
const reads = vi.hoisted(() => ({
  filters: vi.fn(),
  count: { state: "loading" } as unknown,
  asked: [] as Array<{
    asked: boolean;
    categoryId: string | null;
    placeId: string | null;
    find: unknown;
  }>,
  retry: vi.fn(),
}));

vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useStringsLayers: () => ({ state: "ready" }),
    useI18n: () => ({
      ...i18nStandIn(site.language === "am" ? AM : EN, site.language),
      setLanguage: () => {},
    }),
  };
});
// The lines above a search's ads are search-lines.test.tsx's.
vi.mock("./search-lines", () => ({
  SearchLines: ({ words }: { words: string }) => <p data-testid="scratch-lines">{words}</p>,
}));
vi.mock("@/components/shell-context", () => ({ useShell: () => shell.value }));
// Save this search has its own tests (save-search.test.tsx); here only where it stands.
vi.mock("@/features/saved/save-search-button", () => ({
  SaveSearchButton: () => <button type="button" data-testid="save-search" />,
}));
vi.mock("@/components/shell/strings-layer-gate", () => ({
  StringsLayerGate: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock("@/features/feed/find-reads", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-reads")>()),
  readFindFilters: reads.filters,
  useFindCount: (input: (typeof reads.asked)[number]) => {
    reads.asked.push(input);
    return { count: reads.count, retry: reads.retry };
  },
}));

const { FindStates } = await import("./feed-find");
const { FeedFindBar } = await import("./feed-find-bar");

const PANEL: FindFiltersAnswer = {
  filters: [
    {
      key: "fuel",
      type: "single_select",
      name_en: "Fuel",
      unit: null,
      other: null,
      options: [
        { value: "diesel", label_en: "Diesel" },
        { value: "petrol", label_en: "Petrol" },
      ],
    },
    { key: "furnished", type: "boolean", name_en: "Furnished", unit: null, options: null },
  ],
  price: { enabled: true, period: "once", periodLocked: true, currencies: ["XXA", "XTS"] },
  version: "v1",
};
const PLACE = "Scratchville";
const PLACE_ID = "11111111-1111-4111-8111-111111111111";
const NARROWED: FindSpec = {
  ...EMPTY_FIND,
  photos: true,
  price: { max: 5000, currency: "XXA" },
  filters: [
    { key: "fuel", kind: "is", value: "diesel" },
    { key: "furnished", kind: "is", value: "yes" },
  ],
};

const shows = vi.fn<(next: FindSpec) => void>();
const rewrite = vi.fn();

function Page({
  start = EMPTY_FIND,
  dropped = [],
  place = PLACE,
  searched = null,
}: {
  start?: FindSpec;
  dropped?: readonly string[];
  place?: string | null;
  searched?: SearchReading | null;
}) {
  const [find, setFind] = useState(start);
  return (
    <FeedFindBar
      address={{
        find,
        dropped,
        show: (next) => {
          shows(next);
          setFind(next);
        },
        rewrite,
      }}
      categoryId={null}
      placeId={place === null ? null : PLACE_ID}
      place={place}
      failure={null}
      isLoading={false}
      noneHere={false}
      searched={searched}
      foundIn={["c-scratch"]}
    />
  );
}

function Results({
  find = NARROWED,
  place = PLACE as string | null,
  failure = null as unknown,
  isLoading = false,
  noneHere = false,
  wider = false,
}: {
  find?: FindSpec;
  place?: string | null;
  failure?: unknown;
  isLoading?: boolean;
  noneHere?: boolean;
  wider?: boolean;
}) {
  return (
    <FindStates
      address={{ find, dropped: [], show: shows, rewrite }}
      place={place}
      failure={failure}
      isLoading={isLoading}
      noneHere={noneHere}
      wider={wider}
    />
  );
}

function answered(status: number, error: string): RouteAnswer {
  return {
    kind: "answered",
    status,
    ok: false,
    payload: null,
    error,
    detail: null,
    headers: new Headers(),
    bytes: null,
  };
}
const chipKeys = () =>
  Array.from(
    document.querySelectorAll('[data-testid^="find-chips-chip-"]:not([data-testid$="-remove"])'),
    (chip) => chip.getAttribute("data-testid")?.replace("find-chips-chip-", ""),
  );
/** Lets the bar's on-demand part arrive, its readers answer and its one write land. */
const settle = async () => {
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
  await act(async () => {});
};

beforeAll(async () => {
  await loadSelectList();
  await loadFilterPanel();
  await loadFailureReader();
});
beforeEach(() => {
  site.language = "en";
  shell.value.marketCurrency = "XTS";
  shows.mockReset();
  rewrite.mockReset();
  reads.retry.mockReset();
  reads.filters.mockReset().mockResolvedValue(PANEL);
  reads.count = { state: "loading" } satisfies FindCount;
  reads.asked.length = 0;
});

describe("the find bar on a list page (L5A2)", () => {
  it("FWIR-22 a plain list reads nothing and counts nothing; the first approach to the bar reads the filters once uf:S1.23", async () => {
    render(<Page />);
    await settle();
    expect(screen.getByRole("button", { name: /^Filters/ })).toBeInTheDocument();
    expect(screen.getByTestId("find-sort")).toHaveTextContent("Sort: Recommended");
    expect(reads.filters).not.toHaveBeenCalled();
    expect(reads.asked.every((input) => !input.asked)).toBe(true);
    fireEvent.pointerEnter(screen.getByTestId("find-filters"));
    await settle();
    fireEvent.focus(screen.getByTestId("find-sort"));
    await settle();
    expect(reads.filters).toHaveBeenCalledTimes(1);
    expect(reads.filters).toHaveBeenCalledWith(null);
  });

  it("FWIR-10 Show writes the panel's draft to the address, once; the panel's rows are the answer's, its price from every currency uf:S1.24", async () => {
    render(<Page />);
    fireEvent.click(screen.getByTestId("find-filters"));
    const sheet = await screen.findByRole("dialog", { name: "Filters" });
    await settle();
    // The count is asked for the draft while the sheet is open.
    expect(reads.asked.at(-1)).toMatchObject({ asked: true, placeId: PLACE_ID });
    const currency = within(sheet).getByRole("combobox", { name: "Currency" });
    expect(currency).toHaveTextContent("All currencies");
    fireEvent.click(within(sheet).getByRole("switch", { name: "Furnished" }));
    fireEvent.click(within(sheet).getByRole("switch", { name: "With photos only" }));
    await settle();
    expect(reads.asked.at(-1)?.find).toMatchObject({ photos: true });
    expect(shows).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(shows).toHaveBeenCalledWith({
      ...EMPTY_FIND,
      photos: true,
      filters: [{ key: "furnished", kind: "is", value: "yes" }],
    });
    await settle();
    expect(chipKeys()).toEqual(["furnished", "photos"]);
  });

  it("FWIR-50 the open sheet follows its draft: a make chosen brings that make's models and another make takes them back; Show asks only what still fits uf:S1.24", async () => {
    const list = (key: string, parent: string | null, options: [string, string | null][]) => ({
      key,
      type: "single_select",
      name_en: key,
      depends_on: parent,
      options: options.map(([value, under]) => ({ value, label_en: value, parent: under })),
    });
    reads.filters.mockResolvedValue({
      ...PANEL,
      filters: [
        list("make", null, [
          ["m1", null],
          ["m2", null],
        ]),
        list("model", "make", [
          ["x1", "m1"],
          ["x2", "m2"],
        ]),
      ],
    });
    const choose = async (name: string, value: string) => {
      fireEvent.click(within(sheet).getByRole("combobox", { name }));
      fireEvent.click(await screen.findByRole("option", { name: value }));
      await settle();
    };
    render(<Page />);
    fireEvent.click(screen.getByTestId("find-filters"));
    const sheet = await screen.findByRole("dialog", { name: "Filters" });
    await settle();
    expect(within(sheet).queryByRole("combobox", { name: "model" })).toBeNull();
    await choose("make", "m1");
    fireEvent.click(within(sheet).getByRole("combobox", { name: "model" }));
    expect(await screen.findByRole("option", { name: "x1" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "x2" })).toBeNull();
    fireEvent.click(screen.getByRole("option", { name: "x1" }));
    await settle();
    expect(reads.asked.at(-1)?.find).toMatchObject({
      filters: [
        { key: "make", kind: "is", value: "m1" },
        { key: "model", kind: "is", value: "x1" },
      ],
    });
    await choose("make", "m2");
    expect(within(sheet).getByRole("combobox", { name: "model" })).not.toHaveTextContent("x1");
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(shows).toHaveBeenCalledWith({
      ...EMPTY_FIND,
      filters: [{ key: "make", kind: "is", value: "m2" }],
    });
  });

  it("FWIR-24 the sort, a chip and Clear all each write the address once; Clear all takes every chip, Only here among them, and leaves the order alone uf:S1.25", async () => {
    render(<Page start={{ ...NARROWED, sort: "new", here: true }} />);
    await settle();
    expect(chipKeys()).toEqual(["here", "fuel", "furnished", "price", "photos"]);
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("5");
    fireEvent.click(screen.getByRole("button", { name: "Remove filter — Diesel" }));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(shows.mock.calls[0]?.[0].filters).toEqual([
      { key: "furnished", kind: "is", value: "yes" },
    ]);
    await settle();
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(2));
    expect(shows.mock.calls[1]?.[0]).toEqual({ ...EMPTY_FIND, sort: "new" });
    await settle();
    expect(chipKeys()).toEqual([]);
    expect(screen.queryByTestId("find-filters-count")).toBeNull();
    fireEvent.click(screen.getByTestId("find-sort"));
    const sort = await screen.findByRole("dialog", { name: "Sort" });
    fireEvent.click(within(sort).getByRole("radio", { name: /^Price: low to high/ }), {
      detail: 1,
    });
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(3));
    expect(shows.mock.calls[2]?.[0]).toEqual({ ...EMPTY_FIND, sort: "price_asc" });
  });

  it("FARE-3 with a place the panel's first row is the Only-here switch, named with the place in both languages; pointer, keyboard and its label turn it, and Show writes it; with no place the panel has no such row uf:S1.35", async () => {
    const view = render(<Page />);
    fireEvent.click(screen.getByTestId("find-filters"));
    const sheet = await screen.findByRole("dialog", { name: "Filters" });
    await settle();
    const name = `Only in ${PLACE}`;
    const control = within(sheet).getByRole("switch", { name });
    expect(control).toHaveAttribute("data-testid", "find-area-here");
    expect(within(sheet).getAllByRole("switch")[0]).toBe(control);
    expect(control).not.toBeChecked();
    fireEvent.click(control);
    expect(control).toBeChecked();
    fireEvent.click(within(sheet).getByText(name));
    expect(control).not.toBeChecked();
    control.focus();
    expect(document.activeElement).toBe(control);
    fireEvent.click(control);
    // The draft is counted with it, and nothing is written before Show.
    await settle();
    expect(reads.asked.at(-1)?.find).toMatchObject({ here: true });
    expect(shows).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(shows).toHaveBeenCalledWith({ ...EMPTY_FIND, here: true });
    view.unmount();

    site.language = "am";
    const amharic = render(<Page start={{ ...EMPTY_FIND, here: true }} />);
    fireEvent.click(screen.getByTestId("find-filters"));
    const panel = await screen.findByRole("dialog", { name: am["prim.table.filters"] });
    await settle();
    expect(
      within(panel).getByRole("switch", {
        name: am["find.area.onlyHereRow"].replace("{place}", PLACE),
      }),
    ).toBeChecked();
    amharic.unmount();

    site.language = "en";
    render(<Page place={null} start={{ ...EMPTY_FIND, here: true }} />);
    fireEvent.click(screen.getByTestId("find-filters"));
    const bare = await screen.findByRole("dialog", { name: "Filters" });
    await settle();
    expect(within(bare).queryByTestId("find-area-here")).toBeNull();
    expect(chipKeys()).toEqual([]);
  });

  it("FWIR-34 Only here on is a chip named with the place, the first one, and counts in the badge; its remove writes the find without it uf:S1.41", async () => {
    render(<Page start={{ ...EMPTY_FIND, here: true, photos: true }} />);
    await settle();
    expect(chipKeys()).toEqual(["here", "photos"]);
    expect(screen.getByTestId("find-chips-chip-here")).toHaveTextContent(`Only in ${PLACE}`);
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("2");
    // The area line says the same, as a sentence.
    expect(screen.getByTestId("find-area-line")).toHaveTextContent(
      `Showing listings in ${PLACE} only.`,
    );
    fireEvent.click(screen.getByRole("button", { name: `Remove filter — Only in ${PLACE}` }));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(shows).toHaveBeenCalledWith({ ...EMPTY_FIND, photos: true });
    await settle();
    expect(chipKeys()).toEqual(["photos"]);
    expect(screen.getByTestId("find-filters-count")).toHaveTextContent("1");
    expect(screen.getByTestId("find-area-line")).toHaveTextContent(
      `Showing listings in ${PLACE} and nearby areas.`,
    );
  });

  it("FWIR-11 a dropped parameter is replaced in the address once and said once, in both languages; a person's next change takes the line away uf:S1.26", async () => {
    const view = render(<Page dropped={["sort", "f"]} start={{ ...EMPTY_FIND, photos: true }} />);
    await settle();
    expect(rewrite).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText(en["find.dropped"])).toHaveLength(1);
    expect(screen.getByTestId("find-dropped")).toHaveAttribute("role", "status");
    // The address is rewritten: nothing is dropped any more, and nothing is said or written again.
    view.rerender(<Page dropped={[]} start={{ ...EMPTY_FIND, photos: true }} />);
    await settle();
    expect(rewrite).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText(en["find.dropped"])).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Remove filter — With photos only" }));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("find-dropped")).toBeNull();
    view.unmount();
    site.language = "am";
    render(<Page dropped={["cur"]} />);
    await settle();
    expect(screen.getByTestId("find-dropped")).toHaveTextContent(am["find.dropped"]);
    // A plain address drops nothing and says nothing.
    render(<Page />);
    await settle();
    expect(screen.getAllByTestId("find-dropped")).toHaveLength(1);
  });

  it("FWIR-13 the results line: the count in the place, 1,000+, the bare count with no place, and no line for a count with no number uf:S1.27", async () => {
    const line = () => screen.queryByTestId("find-count")?.textContent ?? null;
    const cases: [FindCount, string | null, string | null][] = [
      [{ state: "ready", count: 12, over: false }, PLACE, `12 listings in ${PLACE}`],
      [{ state: "ready", count: 1, over: false }, PLACE, `1 listing in ${PLACE}`],
      [{ state: "ready", count: 1000, over: true }, PLACE, `1,000+ listings in ${PLACE}`],
      [{ state: "ready", count: 12, over: false }, null, "12 listings"],
      [{ state: "none" }, PLACE, null],
      [{ state: "loading" }, PLACE, null],
    ];
    for (const [count, place, text] of cases) {
      reads.count = count;
      reads.asked.length = 0;
      const view = render(<Page start={NARROWED} place={place} />);
      await settle();
      expect(line()).toBe(text);
      // An address that narrows the list is counted, for the place the list covers.
      expect(reads.asked.at(-1)).toMatchObject({
        asked: true,
        placeId: place === null ? null : PLACE_ID,
        find: NARROWED,
      });
      view.unmount();
    }
  });

  it("FWIR-55 a search is counted with its words, and one answered with fewer words with those; its lines stand in the bar uf:S1.27", async () => {
    const find: FindSpec = { ...EMPTY_FIND, q: "scratch words" };
    reads.count = { state: "ready", count: 2, over: false } satisfies FindCount;
    const view = render(<Page start={find} />);
    await settle();
    expect(screen.getByTestId("scratch-lines")).toHaveTextContent("scratch words");
    expect(screen.getByTestId("find-count")).toHaveTextContent(`2 listings in ${PLACE}`);
    expect(reads.asked.at(-1)).toMatchObject({ asked: true, find });
    view.unmount();
    render(<Page start={find} searched={{ corrected: null, usedQuery: "words", relaxed: true }} />);
    await settle();
    expect(reads.asked.at(-1)).toMatchObject({ asked: true, find: { ...find, q: "words" } });
  });

  it("FWIR-26 a count with no number: the sheet's button reads Show listings and Show still writes the address uf:S1.38", async () => {
    reads.count = { state: "none" } satisfies FindCount;
    render(<Page start={{ ...EMPTY_FIND, photos: true }} />);
    fireEvent.click(screen.getByTestId("find-filters"));
    await screen.findByRole("dialog", { name: "Filters" });
    await settle();
    const show = screen.getByTestId("find-filter-sheet-show");
    expect(show.textContent).toBe(en["find.show.plain"]);
    expect(show).toBeEnabled();
    fireEvent.click(show);
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("find-count")).toBeNull();
  });

  it("FWIR-17 the price starts from every currency and asks nothing; the viewing market's own is the first to choose, then the answer's; the amounts stand under it with the rate's note, in both languages uf:S1.31", async () => {
    const open = async () => {
      fireEvent.click(screen.getByTestId("find-filters"));
      const opened = await screen.findByTestId("find-filter-sheet-panel");
      await settle();
      return opened;
    };
    const view = render(<Page />);
    const sheet = await open();
    expect(within(sheet).getByTestId("find-price-any")).toHaveTextContent(en["find.price.anyNote"]);
    expect(within(sheet).getByTestId("find-price-unit")).toHaveTextContent("XTS");
    expect(within(sheet).getByRole("textbox", { name: "Price: lowest" })).toHaveValue("");
    fireEvent.click(within(sheet).getByRole("combobox", { name: "Currency" }));
    await screen.findAllByRole("option");
    const names = screen.getAllByRole("option").map((option) => option.textContent ?? "");
    expect(names[0]).toBe(en["find.currency.all"]);
    expect(names.slice(1).map((name) => name.slice(0, 3))).toEqual(["XTS", "XXA"]);
    view.unmount();
    site.language = "am";
    render(<Page />);
    const amharic = await open();
    expect(within(amharic).getByTestId("find-price-any")).toHaveTextContent(
      am["find.price.anyNote"],
    );
    expect(within(amharic).getByTestId("find-price-currency")).toHaveTextContent(
      am["find.currency.all"],
    );
  });

  it("FWIR-18 a currency chosen writes the find by itself and is a chip; an amount goes with it; its chip's remove goes back to every currency uf:S1.32", async () => {
    render(<Page />);
    const choose = async (code: string) => {
      fireEvent.click(screen.getByTestId("find-filters"));
      const sheet = await screen.findByRole("dialog", { name: "Filters" });
      await settle();
      fireEvent.click(within(sheet).getByRole("combobox", { name: "Currency" }));
      fireEvent.click(await screen.findByTestId(`find-price-currency-${code}`));
      await settle();
      return sheet;
    };
    await choose("XTS");
    expect(reads.asked.at(-1)?.find).toMatchObject({ price: { currency: "XTS" } });
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(1));
    expect(shows).toHaveBeenLastCalledWith({ ...EMPTY_FIND, price: { currency: "XTS" } });
    await settle();
    expect(chipKeys()).toEqual(["price"]);
    expect(screen.getByTestId("find-chips-chip-price")).toHaveTextContent("XTS");
    const sheet = await choose("XXA");
    fireEvent.change(within(sheet).getByRole("textbox", { name: "Price: highest" }), {
      target: { value: "5000" },
    });
    await settle();
    fireEvent.click(screen.getByTestId("find-filter-sheet-show"));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(2));
    expect(shows).toHaveBeenLastCalledWith({
      ...EMPTY_FIND,
      price: { max: 5000, currency: "XXA" },
    });
    await settle();
    fireEvent.click(screen.getByTestId("find-chips-chip-price-remove"));
    await waitFor(() => expect(shows).toHaveBeenCalledTimes(3));
    expect(shows).toHaveBeenLastCalledWith(EMPTY_FIND);
  });

  it("FWIR-23 a filters read that fails is said in the one failure notice with Retry, which reads again; the bar still works uf:S1.33", async () => {
    reads.filters.mockRejectedValueOnce(await routeFailure(answered(500, "internal")));
    render(<Page start={NARROWED} />);
    await settle();
    const notice = screen.getByTestId("find-read-failed");
    expect(notice).toHaveAttribute("role", "alert");
    expect(screen.getByTestId("find-sort")).toBeEnabled();
    fireEvent.click(within(notice).getByRole("button", { name: en["common.retry"] }));
    await settle();
    expect(reads.filters).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("find-read-failed")).toBeNull();
    expect(chipKeys()).toEqual(["fuel", "furnished", "price", "photos"]);
  });
});

describe("what a find's list says when it is not its cards (L5A2)", () => {
  it("FWIR-14 nothing matches: the sentence with and without a place in both languages, and three actions that work; nothing while the list loads or for a list no filter narrows uf:S1.28", () => {
    const picker = document.createElement("div");
    picker.setAttribute("aria-labelledby", "location-row-label location-row-label-short");
    picker.innerHTML = '<button type="button">scratch picker</button>';
    document.body.append(picker);
    try {
      const view = render(<Results noneHere />);
      const none = screen.getByTestId("find-none");
      expect(within(none).getByRole("status")).toHaveTextContent(
        `No listings match these filters in ${PLACE}.`,
      );
      fireEvent.click(within(none).getByRole("button", { name: "Remove last filter" }));
      expect(shows).toHaveBeenLastCalledWith(withoutLastFilter(NARROWED));
      fireEvent.click(within(none).getByRole("button", { name: "Clear all" }));
      expect(shows).toHaveBeenLastCalledWith(withoutFilters(NARROWED));
      fireEvent.click(within(none).getByRole("button", { name: "Change area" }));
      expect(document.activeElement).toBe(picker.querySelector("button"));
      view.unmount();

      // No place: nothing to change, and the sentence names none.
      const everywhere = render(<Results noneHere place={null} />);
      expect(screen.getByRole("status")).toHaveTextContent("No listings match these filters.");
      expect(screen.queryByRole("button", { name: "Change area" })).toBeNull();
      everywhere.unmount();

      site.language = "am";
      const amharic = render(<Results noneHere />);
      expect(screen.getByRole("status").textContent).toBe(
        am["find.none"].replace("{place}", PLACE),
      );
      expect(screen.getByRole("button", { name: am["find.none.fewer"] })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: am["find.none.changeArea"] })).toBeInTheDocument();
      amharic.unmount();
      site.language = "en";

      // While the list loads, when the place holds cards, and for a list no filter narrows: nothing.
      const loading = render(<Results noneHere isLoading />);
      expect(loading.container).toBeEmptyDOMElement();
      loading.unmount();
      const some = render(<Results />);
      expect(some.container).toBeEmptyDOMElement();
      some.unmount();
      const plain = render(<Results noneHere find={{ ...EMPTY_FIND, sort: "new", here: true }} />);
      expect(plain.container).toBeEmptyDOMElement();
    } finally {
      picker.remove();
    }
  });

  it("FWIR-54 a search that finds nothing names its words, with and without a place in both languages, and says what else to try, or that the closest follow; with no filter there is none to remove uf:S1.56", () => {
    const words: FindSpec = { ...EMPTY_FIND, q: "scratchword" };
    const here = render(<Results noneHere find={words} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      `Nothing found for “scratchword” in ${PLACE}.`,
    );
    expect(screen.getByTestId("search-none-hint")).toHaveTextContent(en["search.none.hint"]);
    expect(screen.queryByTestId("find-remove-last")).toBeNull();
    expect(screen.queryByTestId("find-clear-all")).toBeNull();
    expect(screen.getByRole("button", { name: "Change area" })).toBeInTheDocument();
    here.unmount();
    // L5B4 — wider places hold some: the sentence says so, and there is nothing to respell
    const closest = render(<Results noneHere wider find={words} />);
    expect(screen.getByRole("status")).toHaveTextContent(`Nothing in ${PLACE}. Closest results:`);
    expect(screen.queryByTestId("search-none-hint")).toBeNull();
    expect(screen.getByRole("button", { name: "Change area" })).toBeInTheDocument();
    closest.unmount();
    const everywhere = render(<Results noneHere find={words} place={null} />);
    expect(screen.getByRole("status")).toHaveTextContent("Nothing found for “scratchword”.");
    expect(screen.queryByRole("button")).toBeNull();
    everywhere.unmount();
    // With a filter beside the words both ways out are there, and Clear all keeps the words.
    const both: FindSpec = { ...NARROWED, q: "scratchword" };
    const filtered = render(<Results noneHere find={both} />);
    fireEvent.click(screen.getByTestId("find-clear-all"));
    expect(shows).toHaveBeenLastCalledWith({ ...EMPTY_FIND, q: "scratchword" });
    filtered.unmount();
    site.language = "am";
    render(<Results noneHere find={words} />);
    expect(screen.getByRole("status").textContent).toBe(
      am["search.none"].replace("{words}", "scratchword").replace("{place}", PLACE),
    );
  });

  it("FWIR-15 the list fails: Clear filters writes the find without its filters, and nothing says that nothing matches uf:S1.29", async () => {
    const failure = await routeFailure(answered(500, "internal"));
    render(<Results failure={failure} noneHere />);
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(shows).toHaveBeenCalledWith(withoutFilters(NARROWED));
    expect(screen.queryByTestId("find-none")).toBeNull();
  });

  it("FWIR-16 too many requests: Clear filters stands by, and the words are the feed's one failure notice's, never this part's uf:S1.30", async () => {
    const failure = await routeFailure(answered(429, "rateLimited"));
    const view = render(<Results failure={failure} />);
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    view.unmount();
    // The one failure notice says it in its own words for this failure.
    render(<FailureNotice error={failure} testid="scratch-error" onRetry={() => {}} />);
    const notice = screen.getByTestId("scratch-error");
    expect(await failureReasonOf(notice)).toBe("rateLimited");
    expect(notice).toHaveTextContent(en["failure.rateLimitedSoon"]);
  });
});
