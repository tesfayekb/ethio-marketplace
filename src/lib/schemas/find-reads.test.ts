import { describe, expect, it } from "vitest";

import { findCountAnswer, findFiltersAnswer, ratesAnswer } from "./find-reads";

/**
 * L5A2 — FRS: the shapes the find engine's three answers are parsed against. The answers below
 * are built key for key as the database functions build them (`find_filters`, `find_count`,
 * `fx_table`; supabase/migrations 20261222150000 and 20261222205000) — the sandbox reads no
 * database, so none is a captured answer.
 */
const NUMBER_FILTER = {
  key: "mileage",
  type: "number",
  name_en: "Mileage",
  name_am: null,
  unit: "km",
  unit_am: null,
  other: { unit: "mi", factor: 0.621371 },
  options: null,
  rank: 1,
};
const SELECT_FILTER = {
  key: "fuel",
  type: "single_select",
  name_en: "Fuel",
  name_am: "ነዳጅ",
  unit: null,
  unit_am: null,
  other: null,
  options: [
    { value: "diesel", label_en: "Diesel", label_am: null },
    { value: "petrol", label_en: "Petrol", label_am: null },
  ],
  rank: 2,
};
const PANEL = {
  filters: [NUMBER_FILTER, SELECT_FILTER],
  price: { enabled: true, period: "once", periodLocked: true },
  version: "0f343b0931126a20f133d67c2b018a3b",
};

describe("the find readers' answer shapes (L5A2)", () => {
  it("FRS-1 a panel parses whole; a filter's and an option's further keys are kept, so a later language's name arrives", () => {
    const parsed = findFiltersAnswer.parse(PANEL);
    expect(parsed).toEqual(PANEL);
    const later = findFiltersAnswer.parse({
      ...PANEL,
      added: "by a later server",
      filters: [
        {
          ...SELECT_FILTER,
          name_om: "Boba'aa",
          options: [{ value: "diesel", label_en: "Diesel", label_om: "Naaftaa" }],
        },
      ],
    });
    expect(later.filters[0]).toMatchObject({ name_om: "Boba'aa" });
    expect(later.filters[0]?.options?.[0]).toMatchObject({ label_om: "Naaftaa" });
    expect(later).not.toHaveProperty("added");
    // No curated filter: the panel is the price alone.
    expect(findFiltersAnswer.parse({ ...PANEL, filters: [] }).filters).toEqual([]);
  });

  it("FRS-2 a panel with a part missing or of the wrong kind is refused whole", () => {
    const bad: unknown[] = [
      null,
      [],
      { ...PANEL, version: "" },
      { ...PANEL, version: 7 },
      { filters: PANEL.filters, version: "v" },
      { ...PANEL, filters: "none" },
      { ...PANEL, filters: [{ ...NUMBER_FILTER, key: "" }] },
      { ...PANEL, filters: [{ ...NUMBER_FILTER, type: 3 }] },
      { ...PANEL, filters: [{ ...NUMBER_FILTER, other: { unit: "mi", factor: 0 } }] },
      { ...PANEL, filters: [{ ...NUMBER_FILTER, other: { unit: "", factor: 2 } }] },
      { ...PANEL, filters: [{ ...SELECT_FILTER, options: [{ label_en: "No value" }] }] },
      { ...PANEL, price: { enabled: "yes" } },
      { ...PANEL, price: { enabled: true, periodLocked: "no" } },
    ];
    for (const answer of bad) {
      expect(findFiltersAnswer.safeParse(answer).success, JSON.stringify(answer)).toBe(false);
    }
  });

  it("FRS-3 a count is a whole number or null with its ceiling mark; the rates are a day or null and positive numbers", () => {
    expect(findCountAnswer.parse({ count: 3, capped: false, place: "scratch" })).toEqual({
      count: 3,
      capped: false,
      place: "scratch",
    });
    expect(findCountAnswer.parse({ count: null, capped: false })).toEqual({
      count: null,
      capped: false,
      place: null,
    });
    for (const answer of [
      { count: 3 },
      { count: -1, capped: false },
      { count: 1.5, capped: false },
      { count: "3", capped: true },
      { capped: true },
    ]) {
      expect(findCountAnswer.safeParse(answer).success, JSON.stringify(answer)).toBe(false);
    }
    expect(ratesAnswer.parse({ day: null, rates: {} })).toEqual({ day: null, rates: {} });
    expect(ratesAnswer.parse({ day: "2026-12-22", rates: { XTS: 160, XXA: 0.5 } })).toEqual({
      day: "2026-12-22",
      rates: { XTS: 160, XXA: 0.5 },
    });
    for (const answer of [
      { rates: {} },
      { day: null },
      { day: 20261222, rates: {} },
      { day: null, rates: { XTS: 0 } },
      { day: null, rates: { XTS: "160" } },
      { day: null, rates: [] },
    ]) {
      expect(ratesAnswer.safeParse(answer).success, JSON.stringify(answer)).toBe(false);
    }
  });
});
