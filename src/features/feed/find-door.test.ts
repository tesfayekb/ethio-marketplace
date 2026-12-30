import { describe, expect, it } from "vitest";
import { z } from "zod";

import { FIND_PARAMS, findOf } from "@/routes/api/-find-query";

import { findDoor, findOfDoor } from "./find-door";
import { EMPTY_FIND, findSearch, parseFind } from "./find-spec";

/** Stage 5 (L5C) — FDO-1 to FDO-3: a find as the database keeps it is the find the address says. */

const ADDRESSES: Record<string, string>[] = [
  {},
  { q: "red toyota" },
  { sort: "price_asc", here: "1", photos: "1" },
  { cur: "ETB" },
  { pmax: "900", cur: "USD", pany: "1" },
  { pmin: "100", pmax: "2500.5", cur: "USD", per: "month" },
  { f: "make:toyota;year:2010..2020" },
  { q: "house", f: "beds:3..", sort: "new", cur: "KES", pmax: "90000" },
];

describe("a find for the database (lane L5C)", () => {
  it("FDO-1 what is kept is what the search route asks the engine for, member for member", () => {
    const route = z.object(FIND_PARAMS);
    for (const address of ADDRESSES) {
      const { q, ...params } = address;
      const asked = { ...findOf(route.parse(params)), ...(q === undefined ? {} : { q }) };
      expect(findDoor(parseFind(address).spec), JSON.stringify(address)).toEqual(asked);
    }
  });

  it("FDO-2 a kept find comes back as the same address", () => {
    for (const address of ADDRESSES) {
      expect(findSearch(findOfDoor(findDoor(parseFind(address).spec)))).toEqual(address);
    }
  });

  it("FDO-3 what a kept row should not hold is dropped, never thrown", () => {
    for (const odd of [null, 7, "x", [], { q: 4, sort: "loud", here: "yes", price: 3, f: "x" }]) {
      expect(findOfDoor(odd)).toEqual(EMPTY_FIND);
    }
    expect(
      findOfDoor({ price: { cur: "etb", min: -4 }, f: [{ k: "a b", v: "c" }, null, { v: "x" }] }),
    ).toEqual({ ...EMPTY_FIND, price: { currency: "ETB" } });
  });
});
