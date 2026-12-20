import { describe, expect, it } from "vitest";

import {
  EMPTY_FIND,
  FIND_SORTS,
  findQuery,
  findSearch,
  isPlain,
  parseFind,
  type FindFilter,
  type FindSpec,
} from "./find-spec";

/** A seeded generator (mulberry32): the same finds on every run, no package. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const WORD_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789_-";
const Q_CHARS = ["a", "Z", "7", " ", "-", ".", ":", ";", "&", "=", "%", "ቤ", "ት", "é", "😀"];

function makeFind(next: () => number): FindSpec {
  const int = (below: number) => Math.floor(next() * below);
  const pick = <T>(list: readonly T[]): T => list[int(list.length)] as T;
  const maybe = () => next() < 0.5;
  const word = (max = 12) =>
    Array.from({ length: 1 + int(max) }, () => WORD_CHARS[int(WORD_CHARS.length)]).join("");
  // Whole numbers and numbers with up to three decimals: every one has an address form.
  const amount = () => (maybe() ? int(2_000_000) : int(2_000_000_000) / 1000);
  const pair = (): { min?: number; max?: number } => {
    const a = amount();
    const b = amount();
    const shape = int(3);
    if (shape === 0) return { min: a };
    if (shape === 1) return { max: a };
    return { min: Math.min(a, b), max: Math.max(a, b) };
  };
  const spec: FindSpec = {
    sort: pick(FIND_SORTS),
    here: maybe(),
    photos: maybe(),
    filters: [],
  };
  if (maybe()) {
    // A router hands back a number, true, false or null for a q that reads as one: the wiring
    // lane's concern (the report names it); a generated q here always starts with a letter.
    const q = `q${Array.from({ length: int(100) }, () => pick(Q_CHARS)).join("")}`;
    spec.q = [...q.trim()].slice(0, 80).join("").trim();
  }
  if (maybe()) {
    spec.price = {
      ...pair(),
      currency: pick(["ETB", "USD", "eur", "ERN"]),
      ...(maybe() ? { period: word(8) } : {}),
    };
  }
  const keys = new Set<string>();
  const count = int(9);
  while (keys.size < count) keys.add(word());
  spec.filters = [...keys]
    .sort()
    .map(
      (key): FindFilter =>
        maybe() ? { key, kind: "is", value: word() } : { key, kind: "range", ...pair() },
    );
  return spec;
}

/** What a router hands a page for an address: a number where the text reads as one. */
function asRouterReads(search: Record<string, string>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(search).map(([name, text]) => [
      name,
      /^\d+(\.\d+)?$/.test(text) && String(Number(text)) === text ? Number(text) : text,
    ]),
  );
}

describe("a find and its address (L5A1)", () => {
  it("FSPEC-1 parseFind(findSearch(x)) equals x for 500 generated finds, as text and as a router reads it, with nothing dropped", () => {
    const next = seeded(20261220);
    for (let index = 0; index < 500; index += 1) {
      const spec = makeFind(next);
      const search = findSearch(spec);
      for (const [name, text] of Object.entries(search)) {
        expect(typeof text, name).toBe("string");
        expect(text, name).not.toBe("");
      }
      expect(parseFind(search), JSON.stringify(spec)).toEqual({ spec, dropped: [] });
      expect(parseFind(asRouterReads(search)), JSON.stringify(spec)).toEqual({ spec, dropped: [] });
      expect(parseFind(Object.fromEntries(new URLSearchParams(findQuery(spec))))).toEqual({
        spec,
        dropped: [],
      });
      // Canonical: the address of what was read is the same address.
      expect(findSearch(parseFind(search).spec)).toEqual(search);
    }
  });

  it("FSPEC-2 an unknown sort is dropped by name and the order is the best one; the best one is never written", () => {
    expect(parseFind({ sort: "cheapest" })).toEqual({ spec: EMPTY_FIND, dropped: ["sort"] });
    expect(parseFind({ sort: "best" })).toEqual({ spec: EMPTY_FIND, dropped: [] });
    expect(parseFind({ sort: "price_desc" }).spec.sort).toBe("price_desc");
    expect(findSearch({ ...EMPTY_FIND, sort: "best" })).toEqual({});
    expect(findSearch({ ...EMPTY_FIND, sort: "new" })).toEqual({ sort: "new" });
    expect(findSearch({ ...EMPTY_FIND, sort: "odd" as never })).toEqual({});
  });

  it("FSPEC-3 q is trimmed and cut at 80 characters, counted by character; an empty q is no q", () => {
    expect(parseFind({ q: "  toyota corolla  " }).spec.q).toBe("toyota corolla");
    expect(parseFind({ q: "   " })).toEqual({ spec: EMPTY_FIND, dropped: [] });
    const long = "ቤ".repeat(79) + "😀" + "x".repeat(40);
    const cut = parseFind({ q: long }).spec.q ?? "";
    expect([...cut]).toHaveLength(80);
    expect(cut.endsWith("😀")).toBe(true);
    expect(findSearch({ ...EMPTY_FIND, q: `  ${long}  ` })["q"]).toBe(cut);
    expect(parseFind({ q: 2012 }).spec.q).toBe("2012");
  });

  it("FSPEC-4 a bad price or flag is dropped by name: an amount that is no number, a lowest above the highest, an amount with no currency, a currency or a period with no price, a flag that is not 1", () => {
    expect(parseFind({ pmin: "abc", pmax: "500", cur: "ETB" })).toEqual({
      spec: { ...EMPTY_FIND, price: { max: 500, currency: "ETB" } },
      dropped: ["pmin"],
    });
    expect(parseFind({ pmin: 900, pmax: 100, cur: "ETB" })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["pmin", "pmax", "cur"],
    });
    expect(parseFind({ pmin: "5" })).toEqual({ spec: EMPTY_FIND, dropped: ["pmin"] });
    expect(parseFind({ cur: "USD", per: "month" })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["cur", "per"],
    });
    expect(parseFind({ pmin: "5", cur: "U$D" })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["pmin", "cur"],
    });
    expect(parseFind({ pmin: "-5", cur: "USD" }).dropped).toEqual(["pmin", "cur"]);
    expect(parseFind({ pmax: "5", cur: "USD", per: "Per Month" })).toEqual({
      spec: { ...EMPTY_FIND, price: { max: 5, currency: "USD" } },
      dropped: ["per"],
    });
    expect(parseFind({ here: "yes", photos: 2 })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["here", "photos"],
    });
    expect(parseFind({ here: 1, photos: "1" }).spec).toMatchObject({ here: true, photos: true });
    expect(parseFind({ f: "fuel:diesel;fuel:petrol;Bad" })).toEqual({
      spec: { ...EMPTY_FIND, filters: [{ key: "fuel", kind: "is", value: "diesel" }] },
      dropped: ["f:fuel", "f#3"],
    });
    // What has no address form is left out, never written wrong.
    expect(
      findSearch({ ...EMPTY_FIND, price: { min: 9, max: 1, currency: "ETB", period: "month" } }),
    ).toEqual({});
    expect(findSearch({ ...EMPTY_FIND, price: { currency: "ETB" } })).toEqual({});
    expect(findSearch({ ...EMPTY_FIND, price: { min: 1, currency: "U$D" } })).toEqual({});
  });

  it("FSPEC-5 the address is canonical: its filters are sorted by key and its defaults are left out", () => {
    const spec: FindSpec = {
      ...EMPTY_FIND,
      here: true,
      filters: [
        { key: "year", kind: "range", min: 2010 },
        { key: "fuel", kind: "is", value: "diesel" },
      ],
    };
    expect(findSearch(spec)).toEqual({ here: "1", f: "fuel:diesel;year:2010.." });
    expect(findQuery(spec)).toBe("here=1&f=fuel%3Adiesel%3Byear%3A2010..");
    expect(parseFind({ f: "year:2010..;fuel:diesel" }).spec.filters.map((f) => f.key)).toEqual([
      "fuel",
      "year",
    ]);
    expect(findSearch(EMPTY_FIND)).toEqual({});
    expect(findQuery(EMPTY_FIND)).toBe("");
  });

  it("FSPEC-6 a find is plain with no words, no filter, the best order and not here; photos-only and a price are filters", () => {
    expect(isPlain(EMPTY_FIND)).toBe(true);
    expect(isPlain({ ...EMPTY_FIND, q: "   " })).toBe(true);
    for (const not of [
      { q: "bike" },
      { sort: "new" as const },
      { here: true },
      { photos: true },
      { price: { min: 1, currency: "ETB" } },
      { filters: [{ key: "fuel", kind: "is" as const, value: "diesel" }] },
    ]) {
      expect(isPlain({ ...EMPTY_FIND, ...not }), JSON.stringify(not)).toBe(false);
    }
  });

  it("FSPEC-7 parseFind never throws: values that are no text, an inherited name and a search that is no record", () => {
    const odd = {
      q: { $ne: "" },
      sort: ["new"],
      here: true,
      photos: null,
      pmin: Number.NaN,
      pmax: Number.POSITIVE_INFINITY,
      cur: 3,
      per: () => "month",
      f: { key: "a" },
    };
    expect(parseFind(odd)).toEqual({
      spec: EMPTY_FIND,
      dropped: ["q", "sort", "here", "pmin", "pmax", "per", "cur", "f"],
    });
    const inherited = Object.create({ q: "inherited", sort: "new" }) as Record<string, unknown>;
    expect(parseFind(inherited)).toEqual({ spec: EMPTY_FIND, dropped: [] });
    const none: unknown[] = [null, undefined, "q=1", 7, ["q"]];
    for (const search of none) {
      expect(parseFind(search as Record<string, unknown>)).toEqual({
        spec: EMPTY_FIND,
        dropped: [],
      });
    }
    expect(Object.isFrozen(EMPTY_FIND)).toBe(true);
  });
});
