import { describe, expect, it, vi } from "vitest";

import type { FindFiltersAnswer } from "@/lib/schemas/find-reads";

import { EMPTY_FIND, findSearch, parseFind, type FindSpec } from "./find-spec";
import {
  findDraft,
  findOfDraft,
  findRowList,
  findRows,
  type FindRowsInput,
  findWord,
} from "./find-rows";

/**
 * L5A2 — FWIR-6…FWIR-9: the panel's rows from the filters' answer, and the draft as a find. The
 * panel below is built key for key as `find_filters` builds it (the sandbox reads no database).
 * The currency codes are ISO 4217's test codes and the second language is a made-up code: no
 * market, language or currency is the rule here.
 */
const PANEL: FindFiltersAnswer = {
  filters: [
    {
      key: "mileage",
      type: "number",
      name_en: "Mileage",
      name_qq: "Mileage in qq",
      unit: "km",
      unit_qq: "km-qq",
      other: { unit: "mi", factor: 0.621371 },
      options: null,
    },
    {
      key: "fuel",
      type: "single_select",
      name_en: "Fuel",
      name_qq: null,
      unit: null,
      other: null,
      options: [
        { value: "diesel", label_en: "Diesel", label_qq: "Diesel in qq" },
        { value: "petrol", label_en: "Petrol", label_qq: "" },
      ],
    },
    { key: "furnished", type: "boolean", name_en: "Furnished", unit: null, options: null },
  ],
  price: { enabled: true, period: "once", periodLocked: true, currencies: ["XTS", "XXA"] },
  version: "v1",
};
const WORDS: FindRowsInput["labels"] = {
  price: "Price",
  currency: "Currency",
  allCurrencies: "All currencies",
  anyNote: "Other currencies at the official rate",
  currencyText: (code) => `${code} named`,
  period: "Price period",
  photos: "With photos only",
  here: null,
  periodName: (period) => `per ${period}`,
};

function rowsOf(over: Partial<FindRowsInput> = {}) {
  const onFind = vi.fn<(next: FindSpec) => void>();
  const input: FindRowsInput = {
    panel: PANEL,
    find: EMPTY_FIND,
    language: "en",
    marketCurrency: null,
    labels: WORDS,
    onFind,
    ...over,
  };
  return { parts: findRows(input), onFind, input };
}

describe("the panel's rows and its draft (L5A2)", () => {
  it("FWIR-6 the rows are the answer's filters in the answer's order, each of its kind, named and labelled through the one naming function, holding the find's values and writing a whole find", () => {
    const find: FindSpec = {
      ...EMPTY_FIND,
      q: "corolla",
      here: true,
      filters: [
        { key: "fuel", kind: "is", value: "diesel" },
        { key: "mileage", kind: "range", max: 90000 },
      ],
    };
    const { parts, onFind } = rowsOf({ find });
    expect(parts.rows.map((row) => [row.kind, row.chipKey, row.name])).toEqual([
      ["range", "mileage", "Mileage"],
      ["select", "fuel", "Fuel"],
      ["switch", "furnished", "Furnished"],
    ]);
    const [mileage, fuel, furnished] = parts.rows;
    expect(mileage).toMatchObject({ unit: "km", value: { min: "", max: "90000" }, kept: false });
    expect(fuel).toMatchObject({
      value: ["diesel"],
      multiple: false,
      options: [
        { value: "diesel", label: "Diesel" },
        { value: "petrol", label: "Petrol" },
      ],
    });
    expect(furnished).toMatchObject({ value: false });
    expect(parts.photos).toMatchObject({ kind: "switch", name: "With photos only", value: false });
    expect(new Set(findDraftIds(parts)).size).toBe(5);

    // A row writes the whole find: its words, order and "only here" are kept.
    if (fuel?.kind !== "select" || furnished?.kind !== "switch") throw new Error("FWIR-6 kinds");
    fuel.onChange(["petrol"]);
    expect(onFind).toHaveBeenLastCalledWith({
      ...find,
      filters: [
        { key: "mileage", kind: "range", max: 90000 },
        { key: "fuel", kind: "is", value: "petrol" },
      ],
    });
    furnished.onChange(true);
    expect(onFind.mock.lastCall?.[0].filters).toContainEqual({
      key: "furnished",
      kind: "is",
      value: "yes",
    });
    mileage?.clear();
    expect(onFind).toHaveBeenLastCalledWith({
      ...find,
      filters: [{ key: "fuel", kind: "is", value: "diesel" }],
    });
    parts.photos.onChange(true);
    expect(onFind).toHaveBeenLastCalledWith({ ...find, photos: true });

    // The reader's language first, then the fallback language; an empty word is no word.
    const other = rowsOf({ language: "qq" }).parts.rows;
    expect(other.map((row) => row.name)).toEqual(["Mileage in qq", "Fuel", "Furnished"]);
    expect(other[0]).toMatchObject({ unit: "km-qq" });
    expect(other[1]).toMatchObject({
      options: [
        { value: "diesel", label: "Diesel in qq" },
        { value: "petrol", label: "Petrol" },
      ],
    });
    expect(findWord({ name_en: " " }, "name", "qq", "fuel")).toBe("fuel");
    expect(findWord({ unit: "m" }, "unit", "qq", "")).toBe("m");
    expect(
      findWord(
        Object.create({ name_en: "Inherited" }) as object as Record<string, unknown>,
        "name",
        "en",
        "k",
      ),
    ).toBe("k");

    // What the address cannot write, or the panel cannot draw, is no row.
    const odd = rowsOf({
      panel: {
        ...PANEL,
        filters: [
          { key: "Has Capital", type: "number", name_en: "A" },
          { key: "note", type: "text", name_en: "B" },
          { key: "empty", type: "multi_select", name_en: "C", options: [] },
          {
            key: "one",
            type: "multi_select",
            name_en: "D",
            options: [{ value: "Bad Value" }, { value: "ok" }],
          },
        ],
      },
    }).parts.rows;
    expect(odd.map((row) => row.chipKey)).toEqual(["one"]);
    expect(odd[0]).toMatchObject({ options: [{ value: "ok", label: "ok" }] });
  });

  it("FWIR-7 a draft becomes a find and the find becomes the same draft; a box that does not read asks nothing; the find's words, order and 'only here' are kept", () => {
    const base: FindSpec = { ...EMPTY_FIND, q: "corolla", sort: "price_asc", here: true };
    const { parts } = rowsOf({ find: base });
    const [mileage, fuel, furnished] = parts.rows;
    if (!mileage || !fuel || !furnished || !parts.price) throw new Error("FWIR-7 rows");
    const shown = findOfDraft(
      {
        [mileage.id]: { min: "10000", max: "90000.5" },
        [fuel.id]: ["diesel"],
        [furnished.id]: true,
        [parts.price.id]: { min: "", max: "5000", currency: "XXA", period: "month" },
        [parts.photos.id]: true,
      },
      parts,
      base,
    );
    expect(shown).toEqual({
      q: "corolla",
      sort: "price_asc",
      here: true,
      photos: true,
      // The period is locked by the answer: the draft's period is not the find's.
      price: { max: 5000, currency: "XXA" },
      filters: [
        { key: "mileage", kind: "range", min: 10000, max: 90000.5 },
        { key: "fuel", kind: "is", value: "diesel" },
        { key: "furnished", kind: "is", value: "yes" },
      ],
    });
    // And back: the rows of that find hold the draft's values, and its address reads as itself.
    const again = rowsOf({ find: shown }).parts;
    expect(findDraft(again)).toEqual({
      [mileage.id]: { min: "10000", max: "90000.5" },
      [fuel.id]: ["diesel"],
      [furnished.id]: true,
      [parts.price.id]: { min: "", max: "5000", currency: "XXA" },
      [parts.photos.id]: true,
    });
    expect(findOfDraft(findDraft(again), again, shown)).toEqual(shown);
    expect(parseFind(findSearch(shown))).toEqual({
      spec: { ...shown, filters: [...shown.filters].sort((a, b) => (a.key < b.key ? -1 : 1)) },
      dropped: [],
    });

    // Reset's draft (every row empty) is the find without a filter; the rest is kept.
    const reset = findOfDraft(
      {
        [mileage.id]: { min: "", max: "" },
        [fuel.id]: [],
        [furnished.id]: false,
        [parts.price.id]: { min: "", max: "", currency: "" },
        [parts.photos.id]: false,
      },
      again,
      shown,
    );
    expect(reset).toEqual(base);
    // A box that does not read, a lowest above the highest, a row the draft does not hold.
    expect(
      findOfDraft(
        {
          [mileage.id]: { min: "abc", max: "5" },
          [parts.price.id]: { min: "9", max: "1", currency: "XTS" },
        },
        again,
        shown,
      ),
    ).toEqual({
      ...base,
      photos: true,
      // The currency stands without its amounts (DEC-944).
      price: { currency: "XTS" },
      filters: [
        { key: "fuel", kind: "is", value: "diesel" },
        { key: "furnished", kind: "is", value: "yes" },
      ],
    });
    expect(findOfDraft({}, again, shown)).toEqual(shown);
    expect(findOfDraft({ [fuel.id]: "diesel", [parts.photos.id]: "yes" }, again, shown)).toEqual(
      shown,
    );
  });

  it("FARE-5 with a place chosen the first row is the Only-here switch, named by the page with the place; it holds the find's value, writes a whole find and is the draft's; with no place there is no such row", () => {
    const named = { ...WORDS, here: "Only in Scratchville" };
    const off = rowsOf({ labels: named });
    const row = off.parts.here;
    if (row === undefined) throw new Error("FARE-5 row");
    expect(findRowList(off.parts)[0]).toBe(row);
    expect(row).toMatchObject({
      id: "find-area-here",
      chipKey: "here",
      kind: "switch",
      name: "Only in Scratchville",
      value: false,
    });
    row.onChange(true);
    expect(off.onFind).toHaveBeenLastCalledWith({ ...EMPTY_FIND, here: true });
    const on = rowsOf({ labels: named, find: { ...EMPTY_FIND, here: true, photos: true } });
    expect(on.parts.here?.value).toBe(true);
    on.parts.here?.clear();
    expect(on.onFind).toHaveBeenLastCalledWith({ ...EMPTY_FIND, here: false, photos: true });
    // The draft holds the row, and Show's draft writes it; a draft without it keeps the find's.
    expect(findDraft(on.parts)[row.id]).toBe(true);
    expect(findOfDraft({ [row.id]: false }, on.parts, { ...EMPTY_FIND, here: true }).here).toBe(
      false,
    );
    expect(findOfDraft({ [row.id]: true }, off.parts, EMPTY_FIND).here).toBe(true);
    expect(findOfDraft({}, on.parts, { ...EMPTY_FIND, here: true }).here).toBe(true);
    // No place: no row, in the parts or in the list, and the draft never touches the find's.
    const none = rowsOf({ find: { ...EMPTY_FIND, here: true } }).parts;
    expect(none.here).toBeUndefined();
    expect(findRowList(none).map((entry) => entry.id)).not.toContain(row.id);
    expect(findOfDraft({ [row.id]: false }, none, { ...EMPTY_FIND, here: true }).here).toBe(true);
  });

  it("FWIR-8 a category with no curated filter draws the price and photos alone; every currency is the start; no price when the answer has none or no currency is offered", () => {
    const bare = rowsOf({ panel: { ...PANEL, filters: [] } }).parts;
    expect(bare.rows).toEqual([]);
    expect(bare.price).toMatchObject({
      kind: "price",
      name: "Price",
      currencyName: "Currency",
      currencies: [
        { value: "XTS", label: "XTS named" },
        { value: "XXA", label: "XXA named" },
      ],
      allCurrencies: "All currencies",
      anyCurrency: "XTS",
      anyNote: "Other currencies at the official rate",
      // None chosen is every currency (DEC-944).
      value: { min: "", max: "", currency: "" },
    });
    expect(bare.photos.kind).toBe("switch");
    const off = rowsOf({ panel: { ...PANEL, price: { enabled: false } } }).parts;
    expect(off.price).toBeUndefined();
    expect(off.rows).toHaveLength(3);
    const unread = { ...PANEL, price: { enabled: true } };
    expect(rowsOf({ panel: unread }).parts.price).toBeUndefined();
  });

  it("FWIR-51 the currencies offered are the viewing market's own first, then the answer's in its order, each once, then the address's own; with no market the answer's alone (DEC-944)", () => {
    const codes = (over: Partial<FindRowsInput>, currencies?: string[]) =>
      rowsOf({
        panel: { ...PANEL, price: { enabled: true, ...(currencies && { currencies }) } },
        ...over,
      }).parts.price?.currencies.map((option) => option.value);
    expect(codes({ marketCurrency: "XXA" }, ["XTS", "XXA", "XBA"])).toEqual(["XXA", "XTS", "XBA"]);
    expect(codes({ marketCurrency: null }, ["XTS", "XXA"])).toEqual(["XTS", "XXA"]);
    // The market's own is offered before the answer is in, and where the answer counts none of it.
    expect(codes({ marketCurrency: "XBA" }, ["XTS"])).toEqual(["XBA", "XTS"]);
    expect(codes({ marketCurrency: "XBA" })).toEqual(["XBA"]);
    // A shared find's own currency stays offered, last, and is the one chosen.
    const find: FindSpec = { ...EMPTY_FIND, price: { min: 5, currency: "XBB" } };
    expect(codes({ marketCurrency: "XBA", find }, ["XTS"])).toEqual(["XBA", "XTS", "XBB"]);
    const shared = rowsOf({ find });
    expect(shared.parts.price?.value).toEqual({ min: "5", max: "", currency: "XBB" });
    shared.parts.price?.clear();
    expect(shared.onFind).toHaveBeenLastCalledWith(EMPTY_FIND);
  });

  it("FWIR-52 a currency chosen alone is a find of its own, amounts that do not read leave it standing, and every currency alone asks nothing (DEC-944)", () => {
    const { parts, onFind } = rowsOf();
    parts.price?.onChange({ min: "", max: "", currency: "XTS" });
    expect(onFind).toHaveBeenLastCalledWith({ ...EMPTY_FIND, price: { currency: "XTS" } });
    parts.price?.onChange({ min: "9", max: "1", currency: "XTS" });
    expect(onFind).toHaveBeenLastCalledWith({ ...EMPTY_FIND, price: { currency: "XTS" } });
    parts.price?.onChange({ min: "", max: "", currency: "" });
    expect(onFind).toHaveBeenLastCalledWith(EMPTY_FIND);
    parts.price?.onChange({ min: "9", max: "1", currency: "" });
    expect(onFind).toHaveBeenLastCalledWith(EMPTY_FIND);
  });

  it("FWIR-58 an amount under every currency is read in the viewing market's own and asked of every ad; the address's reading currency holds, and its row stands on every currency (L5N, INC-2030)", () => {
    const { parts, onFind } = rowsOf({ marketCurrency: "XBA" });
    parts.price?.onChange({ min: "", max: "9", currency: "" });
    const find: FindSpec = { ...EMPTY_FIND, price: { max: 9, currency: "XBA", any: true } };
    expect(onFind).toHaveBeenLastCalledWith(find);
    // The same address opened from another market.
    const shared = rowsOf({ marketCurrency: "XXA", find });
    expect(shared.parts.price?.value).toEqual({ min: "", max: "9", currency: "" });
    expect(shared.parts.price?.anyCurrency).toBe("XBA");
    const draft = findDraft(shared.parts);
    expect(findOfDraft(draft, shared.parts, find)).toEqual(find);
    shared.parts.price?.onChange({ min: "", max: "9", currency: "XXA" });
    expect(shared.onFind).toHaveBeenLastCalledWith({
      ...EMPTY_FIND,
      price: { max: 9, currency: "XXA" },
    });
  });

  it("FWIR-9 the period select is offered only when the answer leaves the period open, and only then is a period the find's", () => {
    for (const price of [
      { enabled: true, currencies: ["XTS"], period: "month", periodLocked: true },
      { enabled: true, currencies: ["XTS"], period: "month" },
      { enabled: true, currencies: ["XTS"] },
    ]) {
      const locked = rowsOf({ panel: { ...PANEL, price } }).parts.price;
      expect(locked?.kind).toBe("price");
      expect(locked?.periods, JSON.stringify(price)).toBeUndefined();
      expect(locked?.periodName).toBeUndefined();
    }
    const open = rowsOf({
      panel: { ...PANEL, price: { enabled: true, period: "month", periodLocked: false } },
      find: { ...EMPTY_FIND, price: { max: 900, currency: "XTS", period: "day" } },
    });
    expect(open.parts.price?.periodName).toBe("Price period");
    expect(open.parts.price?.periods).toEqual([
      { value: "once", label: "per once" },
      { value: "hour", label: "per hour" },
      { value: "day", label: "per day" },
      { value: "week", label: "per week" },
      { value: "month", label: "per month" },
      { value: "year", label: "per year" },
    ]);
    expect(open.parts.price?.value).toEqual({
      min: "",
      max: "900",
      currency: "XTS",
      period: "day",
    });
    open.parts.price?.onChange({ min: "100", max: "900", currency: "XTS", period: "month" });
    expect(open.onFind).toHaveBeenLastCalledWith({
      ...EMPTY_FIND,
      price: { min: 100, max: 900, currency: "XTS", period: "month" },
    });
    if (!open.parts.price) throw new Error("FWIR-9 price");
    expect(
      findOfDraft(
        { [open.parts.price.id]: { min: "", max: "50", currency: "XXA", period: "hour" } },
        open.parts,
        EMPTY_FIND,
      ).price,
    ).toEqual({ max: 50, currency: "XXA", period: "hour" });
  });
});

function findDraftIds(parts: ReturnType<typeof findRows>): string[] {
  return Object.keys(findDraft(parts));
}
