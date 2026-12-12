import { describe, expect, it } from "vitest";

import {
  countrySlotCodes,
  planSlotDraw,
  userAssignedCodes,
  type SlotRow,
} from "../../e2e/helpers/country-slot";
import { SCRATCH_PREFIXES } from "../../e2e/helpers/scratch";

describe("INC-817 — scratch market worker slots", () => {
  it("partitions all 40 codes into eight disjoint slots of five and wraps index 8 to slot 0", () => {
    const slots = Array.from({ length: 8 }, (_, index) => countrySlotCodes(index));
    for (const [index, codes] of slots.entries()) {
      expect(codes).toHaveLength(5);
      expect(codes).toEqual(userAssignedCodes().filter((_, position) => position % 8 === index));
      for (const other of slots.slice(index + 1)) {
        expect(codes.filter((code) => other.includes(code))).toEqual([]);
      }
    }
    const union = slots.flat();
    expect(union).toHaveLength(40);
    expect(new Set(union).size).toBe(40);
    expect([...union].sort()).toEqual(userAssignedCodes().sort());
    expect(countrySlotCodes(8)).toEqual(countrySlotCodes(0));
  });
});

const STARTED = new Date("2026-12-11T12:00:00Z");
const BEFORE = "2026-12-11T10:00:00Z";
const AFTER = "2026-12-11T12:30:00Z";
const POOL = countrySlotCodes(0);
const NONE: ReadonlySet<string> = new Set();

/** A scratch market row of `code` as `seedCountry` writes it, made at `created`. */
const scratch = (code: string, created: string): SlotRow => ({
  code,
  name_en: `${SCRATCH_PREFIXES.countryName}${code}-local-0`,
  created_at: created,
});

describe("INC-1586 — planSlotDraw: the maker reaps before it refuses", () => {
  it("CSR-1 draws while any code of the pool is free, and reaps nothing, stale rows or not", () => {
    const rows = POOL.slice(0, 4).map((code) => scratch(code, BEFORE));
    expect(planSlotDraw(POOL, rows, STARTED, NONE)).toEqual({ act: "draw", free: [POOL[4]] });
    expect(planSlotDraw(POOL, [], STARTED, NONE)).toEqual({ act: "draw", free: POOL });
  });

  it("CSR-2 reaps every row of a full pool that is a scratch market made before the test began", () => {
    const rows = POOL.map((code) => scratch(code, BEFORE));
    expect(planSlotDraw(POOL, rows, STARTED, NONE)).toEqual({ act: "reap", codes: POOL });
  });

  it("CSR-3 refuses a full pool when nothing in it may be reaped", () => {
    const [made, handed, real, unread, other] = POOL;
    const rows: SlotRow[] = [
      // Made after the test began: the running test's own market.
      scratch(made as string, AFTER),
      // Made before it, but this process still holds it (a hook's market in use).
      scratch(handed as string, BEFORE),
      // A real name under a user-assigned code, whatever its age.
      { code: real as string, name_en: "Testland", created_at: BEFORE },
      // A date that cannot be read.
      scratch(unread as string, "not a date"),
      // Made exactly at the start: not before it.
      scratch(other as string, STARTED.toISOString()),
    ];
    expect(planSlotDraw(POOL, rows, STARTED, new Set([handed as string]))).toEqual({
      act: "refuse",
    });
    // A start that cannot be read reaps nothing.
    expect(planSlotDraw(POOL, rows, new Date("nope"), NONE)).toEqual({ act: "refuse" });
  });

  it("CSR-4 reaps only the stale rows of a mixed pool, and never a row outside the pool", () => {
    const [stale, fresh, handed, real, second] = POOL;
    const outside = countrySlotCodes(1)[0] as string;
    const rows: SlotRow[] = [
      scratch(stale as string, BEFORE),
      scratch(fresh as string, AFTER),
      scratch(handed as string, BEFORE),
      { code: real as string, name_en: "Testland", created_at: BEFORE },
      scratch(second as string, BEFORE),
      // Another worker's stale market: not in this pool, so never in this plan.
      scratch(outside, BEFORE),
    ];
    expect(planSlotDraw(POOL, rows, STARTED, new Set([handed as string]))).toEqual({
      act: "reap",
      codes: [stale, second],
    });
  });

  it("CSR-5 the sequence the maker follows: reap, read again, then draw; a full pool of fresh rows refuses", () => {
    const rows = POOL.map((code) => scratch(code, BEFORE));
    const first = planSlotDraw(POOL, rows, STARTED, NONE);
    expect(first.act).toBe("reap");
    const left = rows.filter((row) => first.act === "reap" && !first.codes.includes(row.code));
    expect(planSlotDraw(POOL, left, STARTED, NONE)).toEqual({ act: "draw", free: POOL });
    const fresh = POOL.map((code) => scratch(code, AFTER));
    expect(planSlotDraw(POOL, fresh, STARTED, NONE)).toEqual({ act: "refuse" });
  });
});
