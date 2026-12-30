import { describe, expect, it } from "vitest";

import { PRICE_PERIODS } from "@/features/posting/types";
import { FIND_PARAMS } from "@/routes/api/-find-query";

import {
  EMPTY_FIND,
  FIND_F_MAX,
  FIND_NAMES,
  FIND_PERIODS,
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
  // Whole numbers and numbers with up to two decimals: every one has an address form the route reads.
  const amount = () => (maybe() ? int(2_000_000) : int(2_000_000_000) / 100);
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
    // A currency alone is a price of its own (DEC-944); every currency asks by an amount (INC-2030).
    const amounts = maybe() ? pair() : {};
    spec.price = {
      ...amounts,
      ...(Object.keys(amounts).length > 0 && maybe() ? { any: true as const } : {}),
      currency: pick(["ETB", "USD", "EUR", "ERN"]),
      ...(maybe() ? { period: pick(FIND_PERIODS) } : {}),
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

  it("FSPEC-4 a bad price or flag is dropped by name: an amount that is no number, a lowest above the highest, an amount or a period with no currency, a flag that is not 1", () => {
    expect(parseFind({ pmin: "abc", pmax: "500", cur: "ETB" })).toEqual({
      spec: { ...EMPTY_FIND, price: { max: 500, currency: "ETB" } },
      dropped: ["pmin"],
    });
    expect(parseFind({ pmin: 900, pmax: 100, cur: "ETB" })).toEqual({
      spec: { ...EMPTY_FIND, price: { currency: "ETB" } },
      dropped: ["pmin", "pmax"],
    });
    expect(parseFind({ pmin: "5" })).toEqual({ spec: EMPTY_FIND, dropped: ["pmin"] });
    expect(parseFind({ pmax: "5", per: "month" })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["pmax", "per"],
    });
    expect(parseFind({ pmin: "5", cur: "U$D" })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["pmin", "cur"],
    });
    expect(parseFind({ pmin: "-5", cur: "USD" })).toEqual({
      spec: { ...EMPTY_FIND, price: { currency: "USD" } },
      dropped: ["pmin"],
    });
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
    ).toEqual({ cur: "ETB", per: "month" });
    expect(findSearch({ ...EMPTY_FIND, price: { min: 1, currency: "U$D" } })).toEqual({});
  });

  it("FSPEC-11 a currency alone asks for the ads priced in it, with a period or without; it is written, read back and no longer plain (DEC-944)", () => {
    const alone: FindSpec = { ...EMPTY_FIND, price: { currency: "XTS" } };
    expect(findSearch(alone)).toEqual({ cur: "XTS" });
    expect(parseFind({ cur: "xts" })).toEqual({ spec: alone, dropped: [] });
    expect(isPlain(alone)).toBe(false);
    const monthly: FindSpec = { ...EMPTY_FIND, price: { currency: "XTS", period: "month" } };
    expect(findSearch(monthly)).toEqual({ cur: "XTS", per: "month" });
    expect(parseFind(findSearch(monthly))).toEqual({ spec: monthly, dropped: [] });
  });

  it("FSPEC-12 an amount asked of every currency is written with its reading currency and read back; without an amount or a currency it says nothing and is dropped by name (L5N, INC-2030)", () => {
    const asked = { pmax: "9", cur: "XTS", pany: "1", per: "month" };
    const spec = {
      ...EMPTY_FIND,
      price: { max: 9, currency: "XTS", any: true as const, period: "month" },
    };
    expect(parseFind(asked)).toEqual({ spec, dropped: [] });
    expect(findSearch(spec)).toEqual(asked);
    expect(FIND_PARAMS.pany.safeParse(asked.pany).success).toBe(true);
    expect(parseFind({ cur: "XTS", pany: "1" })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["cur", "pany"],
    });
    expect(parseFind({ pmax: "9", pany: "1" })).toEqual({
      spec: EMPTY_FIND,
      dropped: ["pmax", "pany"],
    });
    expect(parseFind({ pmax: "9", cur: "XTS", pany: "yes" })).toEqual({
      spec: { ...EMPTY_FIND, price: { max: 9, currency: "XTS" } },
      dropped: ["pany"],
    });
    expect(findSearch({ ...EMPTY_FIND, price: { currency: "XTS", any: true } })).toEqual({});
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

  it("FSPEC-8 what parses is what the route takes: a currency is upper-cased to the one currency shape, a period is one of the six an ad may hold, an amount keeps the route's digits, a longer f is dropped whole; each limit agrees with the route's own shape", () => {
    // The currency: upper-cased, then three capitals or dropped by name.
    expect(parseFind({ pmin: "5", cur: "usd" })).toEqual({
      spec: { ...EMPTY_FIND, price: { min: 5, currency: "USD" } },
      dropped: [],
    });
    expect(findSearch({ ...EMPTY_FIND, price: { min: 5, currency: "usd" } })).toEqual({
      pmin: "5",
      cur: "USD",
    });
    for (const cur of ["US", "USDT", "U1D", "us-d"]) {
      expect(parseFind({ pmin: "5", cur }), cur).toEqual({
        spec: EMPTY_FIND,
        dropped: ["pmin", "cur"],
      });
      expect(FIND_PARAMS.cur.safeParse(cur.toUpperCase()).success, cur).toBe(false);
    }
    expect(FIND_PARAMS.cur.safeParse("USD").success).toBe(true);

    // The period: the six an ad may be priced by (INC-1945), and nothing else.
    expect(FIND_PERIODS).toEqual(PRICE_PERIODS);
    for (const per of [...FIND_PERIODS, "fortnight", "Month"]) {
      const taken = FIND_PARAMS.per.safeParse(per).success;
      expect(FIND_PERIODS.includes(per), per).toBe(taken);
      expect(parseFind({ pmax: "9", cur: "USD", per }), per).toEqual({
        spec: {
          ...EMPTY_FIND,
          price: { max: 9, currency: "USD", ...(taken ? { period: per } : {}) },
        },
        dropped: taken ? [] : ["per"],
      });
    }
    expect(
      findSearch({ ...EMPTY_FIND, price: { max: 9, currency: "USD", period: "fortnight" } }),
    ).toEqual({ pmax: "9", cur: "USD" });

    // An amount: at most twelve digits and two decimals, as the route's shape reads it.
    for (const text of [
      "0",
      "7",
      "7.5",
      "7.25",
      "123456789012",
      "1234567890123",
      "7.255",
      "1e3",
      ".5",
      "5.",
    ]) {
      const taken = FIND_PARAMS.pmin.safeParse(text).success;
      expect(parseFind({ pmin: text, cur: "USD" }).dropped.includes("pmin"), text).toBe(!taken);
    }
    expect(findSearch({ ...EMPTY_FIND, price: { min: 7.255, currency: "USD" } })).toEqual({
      cur: "USD",
    });
    expect(findSearch({ ...EMPTY_FIND, price: { min: 7.25, max: 1e12, currency: "USD" } })).toEqual(
      {
        pmin: "7.25",
        cur: "USD",
      },
    );

    // The filters' text: the route's own length, and not a character more.
    const item = (n: number) => `k${String(n).padStart(3, "0")}:${"v".repeat(40)}`;
    const fits = [0, 1, 2, 3, 4, 5, 6, 7].map(item).join(";");
    expect(fits.length).toBeLessThanOrEqual(FIND_F_MAX);
    expect(parseFind({ f: fits }).spec.filters).toHaveLength(8);
    const long = `${"a".repeat(40)}:${"b".repeat(40)};`.repeat(8).slice(0, -1);
    expect(long.length).toBeGreaterThan(FIND_F_MAX);
    expect(FIND_PARAMS.f.safeParse(long).success).toBe(false);
    expect(parseFind({ f: long })).toEqual({ spec: EMPTY_FIND, dropped: ["f"] });
    // The edge itself: eight well-formed items of exactly the limit pass both; one character more, neither.
    const edge = (length: number) => {
      const seven = [0, 1, 2, 3, 4, 5, 6].map((n) => `${"a".repeat(39)}${n}:${"b".repeat(40)}`);
      const rest = length - seven.join(";").length - 1;
      return [...seven, `z:${"c".repeat(rest - 2)}`].join(";");
    };
    expect(edge(FIND_F_MAX)).toHaveLength(FIND_F_MAX);
    expect(FIND_PARAMS.f.safeParse(edge(FIND_F_MAX)).success).toBe(true);
    expect(parseFind({ f: edge(FIND_F_MAX) }).dropped).toEqual([]);
    expect(FIND_PARAMS.f.safeParse(edge(FIND_F_MAX + 1)).success).toBe(false);
    expect(parseFind({ f: edge(FIND_F_MAX + 1) })).toEqual({ spec: EMPTY_FIND, dropped: ["f"] });
    expect(findSearch(parseFind({ f: fits }).spec)["f"]).toBe(fits);
    const wide = parseFind({ f: fits }).spec.filters.map((filter, n) => ({
      ...filter,
      key: `${"k".repeat(37)}${String(n).padStart(3, "0")}`,
    }));
    expect(findSearch({ ...EMPTY_FIND, filters: wide })).toEqual({});
  });

  it("FSPEC-9 what a list's readers send is the find's own address, its words among it (L5B); a plain find sends nothing", () => {
    expect(findQuery(EMPTY_FIND)).toBe("");
    expect(findQuery({ ...EMPTY_FIND, q: "corolla" })).toBe("q=corolla");
    expect(findQuery({ ...EMPTY_FIND, q: "corolla", sort: "new", here: true })).toBe(
      "q=corolla&sort=new&here=1",
    );
    expect(
      findQuery({
        ...EMPTY_FIND,
        photos: true,
        price: { max: 500, currency: "USD", period: "month" },
        filters: [{ key: "fuel", kind: "is", value: "diesel" }],
      }),
    ).toBe("photos=1&pmax=500&cur=USD&per=month&f=fuel%3Adiesel");
  });

  it("FSPEC-10 FIND_NAMES is every name a find's address writes, in the order it writes them, and nothing else", () => {
    const written = Object.keys(
      findSearch({
        q: "corolla",
        sort: "new",
        here: true,
        photos: true,
        price: { min: 1, max: 2, currency: "XTS", any: true, period: "month" },
        filters: [{ key: "fuel", kind: "is", value: "diesel" }],
      }),
    );
    expect(written).toEqual([...FIND_NAMES]);
    // Every name is read back by parseFind: a name the list held and the parser did not know
    // would be kept in the address by nobody.
    for (const name of FIND_NAMES) {
      const { dropped } = parseFind({ [name]: { not: "text" } });
      expect(dropped).toContain(name);
    }
  });
});
