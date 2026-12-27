import { describe, expect, it, vi } from "vitest";

import type { FindFiltersAnswer } from "@/lib/schemas/find-reads";

import { filterOpen, filterOptions, settleFind } from "./find-dependence";
import { findOfDraft, findRows, type FindRowsInput } from "./find-rows";
import { EMPTY_FIND, type FindSpec } from "./find-spec";

/**
 * L5G — FDEP-1…FDEP-5 (INC-1938, DEC-940): the panel follows the posting form's dependencies. The
 * panel is built key for key as `find_filters` builds it; its words are letters, so no category,
 * market or language is the rule here.
 */
const option = (value: string, parent?: string) => ({
  value,
  label_en: value.toUpperCase(),
  ...(parent === undefined ? {} : { parent }),
});
const PANEL: FindFiltersAnswer = {
  filters: [
    {
      key: "kind",
      type: "single_select",
      options: [option("a"), option("b"), option("c"), option("d")],
    },
    { key: "make", type: "single_select", options: [option("m1"), option("m2")] },
    {
      key: "series",
      type: "single_select",
      depends_on: "make",
      options: [option("s1", "m1"), option("s2", "m2"), option("other")],
    },
    {
      key: "model",
      type: "single_select",
      depends_on: "series",
      options: [option("x1", "s1"), option("x2", "s2"), option("other")],
    },
    // asked for two of the four kinds: half
    { key: "half", type: "boolean", when: { key: "kind", in: ["a", "b"] } },
    // asked for one of the four kinds: fewer than half
    { key: "few", type: "number", when: { key: "kind", in: ["c"] } },
    // two conditions, both of them
    {
      key: "both",
      type: "boolean",
      when: { key: "kind", in: ["a", "b", "c"], and: { key: "make", in: ["m1"] } },
    },
    // the questions these follow are no filters of this panel
    { key: "loose", type: "boolean", when: { key: "not_here", in: ["z"] } },
    { key: "free", type: "single_select", depends_on: "not_here", options: [option("f", "z")] },
  ],
  price: { enabled: false },
  version: "v1",
};
const is = (key: string, value: string) => ({ key, kind: "is" as const, value });
const holding = (...filters: FindSpec["filters"]): FindSpec => ({ ...EMPTY_FIND, filters });
const openKeys = (find: FindSpec) =>
  PANEL.filters.filter((filter) => filterOpen(PANEL, find, filter)).map((filter) => filter.key);
const offered = (key: string, find: FindSpec) => {
  const filter = PANEL.filters.find((entry) => entry.key === key);
  if (filter === undefined) throw new Error(`no filter ${key}`);
  return filterOptions(PANEL, find, filter).map((entry) => entry.value);
};
const input = (over: Partial<FindRowsInput> = {}): FindRowsInput => ({
  panel: PANEL,
  find: EMPTY_FIND,
  language: "en",
  marketCurrency: null,
  labels: {
    price: "",
    currency: "",
    allCurrencies: "",
    chooseCurrency: "",
    currencyText: (code) => code,
    period: "",
    photos: "Photos",
    here: null,
    periodName: (period) => period,
  },
  onFind: () => {},
  ...over,
});

describe("the panel follows the form's dependencies (L5G)", () => {
  it("FDEP-1 a list that hangs under another waits for its answer, then offers what belongs to it and the shared Other", () => {
    expect(openKeys(EMPTY_FIND)).not.toContain("series");
    const one = holding(is("make", "m1"));
    expect(openKeys(one)).toContain("series");
    expect(openKeys(one)).not.toContain("model");
    expect(offered("series", one)).toEqual(["s1", "other"]);
    const two = holding(is("make", "m2"), is("series", "s2"));
    expect(offered("model", two)).toEqual(["x2", "other"]);
  });

  it("FDEP-2 a conditional filter asked for at least half of the answers stands from the start and leaves when an answer rules it out; one asked for fewer waits for a matching answer", () => {
    expect(openKeys(EMPTY_FIND)).toContain("half");
    expect(openKeys(EMPTY_FIND)).not.toContain("few");
    expect(openKeys(holding(is("kind", "c")))).not.toContain("half");
    expect(openKeys(holding(is("kind", "c")))).toContain("few");
    expect(openKeys(holding(is("kind", "a")))).toContain("half");
    // both of two conditions
    expect(openKeys(EMPTY_FIND)).toContain("both");
    expect(openKeys(holding(is("make", "m2")))).not.toContain("both");
    expect(openKeys(holding(is("make", "m1"), is("kind", "d")))).not.toContain("both");
  });

  it("FDEP-3 a dependency on a question that is no filter of the panel, or a condition that does not read, holds nothing back", () => {
    expect(openKeys(EMPTY_FIND)).toEqual(expect.arrayContaining(["loose", "free"]));
    expect(offered("free", EMPTY_FIND)).toEqual(["f"]);
    const odd = { key: "odd", type: "boolean", when: { key: "kind" } };
    expect(filterOpen({ filters: [...PANEL.filters, odd] }, EMPTY_FIND, odd)).toBe(true);
  });

  it("FDEP-4 a changed answer drops what hung under it, all the way down; what still fits and what the panel does not name are kept", () => {
    const find = holding(
      is("make", "m2"),
      is("series", "s1"),
      is("model", "x1"),
      is("kind", "a"),
      is("half", "yes"),
      is("unknown", "u"),
    );
    expect(settleFind(PANEL, find).filters).toEqual([
      is("make", "m2"),
      is("kind", "a"),
      is("half", "yes"),
      is("unknown", "u"),
    ]);
    const fits = holding(is("make", "m1"), is("series", "s1"), is("model", "x1"));
    expect(settleFind(PANEL, fits)).toBe(fits);
  });

  it("FDEP-5 the rows follow an open sheet's draft, a held filter keeps its row, and a chip's removal takes its dependents", () => {
    const keysOf = (over: Partial<FindRowsInput>) =>
      findRows(input(over)).rows.map((row) => row.chipKey);
    expect(keysOf({})).toEqual(["kind", "make", "half", "both", "loose", "free"]);
    expect(keysOf({ draft: holding(is("make", "m1")) })).toContain("series");
    // an address that holds a model alone still shows it, so its chip can be taken away
    expect(keysOf({ find: holding(is("model", "x1")) })).toContain("model");

    const onFind = vi.fn<(next: FindSpec) => void>();
    const held = holding(is("make", "m1"), is("series", "s1"), is("model", "x1"));
    const parts = findRows(input({ find: held, onFind }));
    parts.rows.find((row) => row.chipKey === "make")?.clear();
    expect(onFind).toHaveBeenLastCalledWith(EMPTY_FIND);

    // the draft that changes the make asks nothing of the old one
    expect(findOfDraft({ "find-f-make": ["m2"], "find-f-model": ["x1"] }, parts, held)).toEqual(
      holding(is("make", "m2")),
    );
  });
});
