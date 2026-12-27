import { randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SCRATCH_USER_DOMAIN } from "../e2e/helpers/scratch";
import { capturedKeyAnswers, type AskKey } from "./e2e-migration-preflight";
import {
  BATCH,
  BENCH_WORDS,
  FIND_SHAPE_NAMES,
  benchWordsOf,
  findBarOf,
  nearItsBar,
  GATE_WAIT_MINUTES,
  STAGING_REF,
  HOT,
  LISTINGS,
  STATEMENT_TIMEOUT_MS,
  WARMUP,
  baselineLevel,
  benchTier,
  findVerdict,
  insertHalving,
  isStatementTimeout,
  levelMix,
  main,
  measureFind,
  nearestRank,
  removeBench,
  renderStatus,
  SHAPE_NAMES,
  summarise,
  verdict,
  type ShapeResult,
  type SlowestBatch,
} from "./feed-bench";
import {
  SELLERS,
  benchCountryName,
  benchCurrencyCodes,
  benchKeys,
  benchRowFacts,
  benchSellerEmail,
  createMarket,
  isBenchCountry,
  isBenchSellerEmail,
  seedPlan,
} from "./feed-bench-market";

function six(): ShapeResult[] {
  return SHAPE_NAMES.map((name) => ({
    name,
    runs: 30,
    p50: 5,
    p95: 10,
    max: 12,
    cards: 20,
  }));
}

describe("feed-bench", () => {
  it("FB-1 nearestRank", () => {
    expect(nearestRank([5, 1, 3, 2, 4], 0.95)).toBe(5);
    expect(nearestRank([5, 1, 3, 2, 4], 0.5)).toBe(3);
    expect(
      nearestRank(
        Array.from({ length: 30 }, (_, i) => i + 1),
        0.95,
      ),
    ).toBe(29);
    expect(() => nearestRank([], 0.95)).toThrow();
  });

  it("FB-2 summarise", () => {
    expect(summarise([1, 2, 3, 4])).toEqual({ runs: 4, p50: 2, p95: 4, max: 4 });
  });

  it("FB-3 verdict", () => {
    expect(verdict(six(), 10000, 0).pass).toBe(true);
    const slow = six();
    slow[2] = { ...slow[2]!, p95: 50.01 };
    const v = verdict(slow, 10000, 0);
    expect(v.pass).toBe(false);
    expect(v.lines.some((l) => l.includes(`"${SHAPE_NAMES[2]}"`))).toBe(true);
    const few = six();
    few[0] = { ...few[0]!, cards: 19 };
    expect(verdict(few, 10000, 0).pass).toBe(false);
    expect(verdict(six(), 30721, 0).pass).toBe(false);
    expect(verdict(six(), 10000, 1).pass).toBe(false);
  });

  it("FB-4 renderStatus", () => {
    const text = renderStatus({
      runUrl: "local",
      runSha: "local",
      timestamp: "2026-10-09T00:00:00.000Z",
      outcome: "PASS",
      seeded: 100500,
      seedSeconds: 300,
      sellerSeconds: 120.5,
      insertSeconds: 170.4,
      cleanupSeconds: 1,
      leftovers: 0,
      sellers: 2048,
      market: "QM",
      free: 50,
      shapes: six(),
      bytes: 10000,
    });
    expect(text).toContain("Verdict: PASS");
    expect(text).toContain("seed 300.0 s (sellers 120.5 s, listings 170.4 s) · cleanup 1.0 s");
    expect(text).toContain("leftovers 0 · sellers 2048 · market QM free 50");
    for (const s of six()) expect(text).toContain(`| ${s.name} | 30 |`);
    expect(text).toContain("- Not measured here:");
  });

  it("FB-5 isStatementTimeout and BATCH", () => {
    expect(isStatementTimeout("canceling statement due to statement timeout")).toBe(true);
    expect(isStatementTimeout("duplicate key value")).toBe(false);
    expect(BATCH).toBe(250);
  });

  it("FB-19 a batch that meets the time limit is cut in two and every ad lands once, in order (INC-2002)", async () => {
    const landed: number[] = [];
    const sizes: number[] = [];
    let slowest: SlowestBatch = { ads: 0, ms: 0 };
    const rows = Array.from({ length: BATCH }, (_, n) => n);
    const limit = (most: number) => async (part: readonly number[]) => {
      sizes.push(part.length);
      if (part.length > most) return "canceling statement due to statement timeout";
      landed.push(...part);
      return null;
    };
    const keep = (batch: SlowestBatch) => {
      if (batch.ads >= slowest.ads) slowest = batch;
    };
    expect(await insertHalving(rows, limit(BATCH), keep, 0)).toBe(BATCH);
    expect(slowest.ads).toBe(BATCH);
    landed.length = 0;
    sizes.length = 0;
    expect(await insertHalving(rows, limit(70), keep, 0)).toBe(63);
    expect(landed).toEqual(rows);
    expect(sizes).toEqual([250, 125, 63, 62, 125, 63, 62]);
    // no smaller than the floor, and any other refusal is a failure at once
    await expect(insertHalving(rows, limit(1), keep, 0)).rejects.toThrow("statement timeout");
    sizes.length = 0;
    const refused = async (part: readonly number[]) => {
      sizes.push(part.length);
      return "badValue:country";
    };
    await expect(insertHalving(rows, refused, keep, 0)).rejects.toThrow(
      "insert listings: badValue",
    );
    expect(sizes).toEqual([BATCH]);
  });

  it("FB-6 a skipped or yielded run names its reason (DEC-168)", () => {
    const base = {
      runUrl: "local",
      runSha: "local",
      timestamp: "2026-10-09T00:00:00.000Z",
      seeded: 0,
      seedSeconds: 0,
      sellerSeconds: 0,
      insertSeconds: 0,
      cleanupSeconds: 0,
      leftovers: 0,
      sellers: 0,
      market: "none",
      free: 0,
      shapes: [],
      bytes: null,
    };
    expect(
      renderStatus({
        ...base,
        outcome: "SKIPPED",
        error: "staging busy for 40 min: CI run 1 (in_progress, abcdef01)",
      }),
    ).toContain("Verdict: SKIPPED (staging busy for 40 min: CI run 1 (in_progress, abcdef01))");
    expect(
      renderStatus({ ...base, outcome: "YIELDED", error: "CI run 2 (queued, abcdef01) started" }),
    ).toContain("Verdict: YIELDED (CI run 2 (queued, abcdef01) started)");
    expect(renderStatus({ ...base, outcome: "PASS" })).toContain("Verdict: PASS");
    expect(GATE_WAIT_MINUTES).toBe(40);
  });

  it("FB-10 a yielded run (no shape, no page size) prints no PASS line and names each value it did not measure (INC-1228)", () => {
    const judged = verdict([], null, 0);
    expect(judged.pass).toBe(false);
    expect(judged.lines.some((line) => line.startsWith("PASS"))).toBe(false);
    for (const shape of six()) expect(judged.lines).toContain(`NOT MEASURED: "${shape.name}"`);
    expect(judged.lines).toContain("NOT MEASURED: page size");
    const text = renderStatus({
      runUrl: "local",
      runSha: "local",
      timestamp: "2026-11-21T10:04:39.660Z",
      outcome: "YIELDED",
      error: "CI run 44892432414 (in_progress, 37b62562) started",
      seeded: 0,
      seedSeconds: 154.6,
      sellerSeconds: 124.9,
      insertSeconds: 1.4,
      cleanupSeconds: 13.4,
      leftovers: 0,
      sellers: 2048,
      market: "QM",
      free: 50,
      shapes: [],
      bytes: null,
    });
    expect(text).toContain("Verdict: YIELDED (CI run 44892432414 (in_progress, 37b62562) started)");
    expect(text).not.toContain("everywhere): 0 bytes");
    expect(text).toContain(
      "- Page size (all categories, everywhere): not measured (target ≤ 30720)",
    );
    for (const shape of six()) expect(text).toContain(`- Not measured: "${shape.name}"`);
  });

  it("FB-11 a run that failed after some shapes prints no PASS line; everything measured and met prints PASS", () => {
    const some = verdict(six().slice(0, 3), 10000, 0);
    expect(some.pass).toBe(false);
    expect(some.lines.some((line) => line.startsWith("PASS"))).toBe(false);
    expect(some.lines).toEqual(
      six()
        .slice(3)
        .map((shape) => `NOT MEASURED: "${shape.name}"`),
    );
    const all = verdict(six(), 10000, 0);
    expect(all).toEqual({ pass: true, lines: ["PASS: every target met"] });
  });

  it("FB-7 the level mix comes from the answer's dictionary, never a level by name", () => {
    const row = (key: string, sort: number, is_baseline = false) => ({ key, sort, is_baseline });
    const mix = levelMix([row("lvl-c", 30), row("lvl-base", 0, true), row("lvl-b", 20)]);
    expect([mix(1), mix(25), mix(100)]).toEqual(["lvl-base", "lvl-b", "lvl-c"]);
    const alone = levelMix([row("lvl-base", 0, true), row("lvl-a", 10)]);
    expect([alone(1), alone(25), alone(100)]).toEqual(["lvl-base", "lvl-a", "lvl-a"]);
    const flat = levelMix([row("lvl-base", 0, true)]);
    expect([flat(25), flat(100)]).toEqual(["lvl-base", "lvl-base"]);
    expect(() => levelMix([row("lvl-a", 10)])).toThrow("no baseline level");
    expect(() => levelMix([{ key: "lvl-a" }])).toThrow("malformed");
    expect(() => levelMix(undefined)).toThrow("no levels dictionary");
  });

  it("FB-8 the seed's plan keeps every seller under the scratch market's free number", () => {
    const row = (key: string, sort: number, is_baseline = false) => ({ key, sort, is_baseline });
    const levels = [row("lvl-c", 30), row("lvl-base", 0, true), row("lvl-b", 20)];
    const mix = levelMix(levels);
    const tierOf = (g: number) => benchTier(mix, g);
    const baseline = baselineLevel(levels);
    expect(baseline).toBe("lvl-base");
    expect([tierOf(LISTINGS), tierOf(LISTINGS + 1), tierOf(LISTINGS + HOT)]).toEqual([
      "lvl-c",
      "lvl-base",
      "lvl-base",
    ]);
    const plan = seedPlan(LISTINGS + HOT, SELLERS, tierOf, baseline);
    expect(SELLERS).toBe(2048);
    expect([Math.min(...plan.baselineRows), Math.max(...plan.baselineRows)]).toEqual([47, 49]);
    expect(plan.free).toBe(50);

    // The guard, replayed in insert order: a baseline row is refused when the seller's other
    // live baseline rows already reach the free number.
    const refusals = (free: number) => {
      const live = new Array<number>(SELLERS).fill(0);
      let refused = 0;
      for (let g = 1; g <= LISTINGS + HOT; g++) {
        if (tierOf(g) !== baseline) continue;
        const seller = plan.sellerOf(g);
        const others = live[seller] ?? 0;
        if (others >= free) refused++;
        else live[seller] = others + 1;
      }
      return refused;
    };
    expect(refusals(plan.free)).toBe(0);
    // Planted: the default market's free number of three refuses the fourth row of every seller.
    expect(refusals(3)).toBeGreaterThan(0);
    // Planted: one seller holds every baseline row, so its free number is the whole seed's.
    expect(seedPlan(LISTINGS + HOT, 1, tierOf, baseline).free).toBe(
      plan.baselineRows.reduce((sum, rows) => sum + rows, 0) + 1,
    );
    expect(() => seedPlan(10, 0, tierOf, baseline)).toThrow("no sellers");
  });

  it("FB-9 the pre-clean's predicates match the bench's sellers and countries and no neighbour", () => {
    expect(isBenchSellerEmail(benchSellerEmail("123", 7))).toBe(true);
    expect(isBenchSellerEmail(`e2e-bench-123-abcdef${SCRATCH_USER_DOMAIN}`)).toBe(true);
    for (const neighbour of [
      `e2e+bench-123-s7@example.invalid`,
      `e2e+benchmark${SCRATCH_USER_DOMAIN}`,
      `e2e+abc-123-bench${SCRATCH_USER_DOMAIN}`,
      `e2e-pool-3-1${SCRATCH_USER_DOMAIN}`,
      `bench-123-s7${SCRATCH_USER_DOMAIN}`,
      undefined,
    ])
      expect(isBenchSellerEmail(neighbour), String(neighbour)).toBe(false);

    const name = benchCountryName("e2e-bench-123-abcdef");
    expect(isBenchCountry("QM", name)).toBe(true);
    expect(isBenchCountry("XZ", name)).toBe(true);
    expect(isBenchCountry("ET", name)).toBe(false);
    expect(isBenchCountry("QM", "E2E-Scratch-QM-local-0")).toBe(false);
    expect(isBenchCountry("QN", "e2e-benchmark")).toBe(false);
    expect(isBenchCountry("QL", name)).toBe(false);
  });
});

/**
 * INC-1519 — A PLANTED DATABASE CLIENT that holds the rule C2b's trigger `market_row_check()` holds: a
 * `market_settings` row names a market, and a country with no `markets` row is refused
 * `badValue:country`. It answers the reads `createMarket` makes and records every write in order.
 */
function plantedClient(writes: string[]) {
  const registered = new Set<string>();
  const settle = (table: string, op: string, row: Record<string, unknown> | null) => {
    if (op === "select" && table === "locations") return { data: { id: "anchor-1" }, error: null };
    if (op === "select" && table === "market_settings")
      return { data: { included_reach: "country" }, error: null };
    writes.push(`${table} ${op}${typeof row?.["status"] === "string" ? ` ${row["status"]}` : ""}`);
    const code = typeof row?.["country_code"] === "string" ? row["country_code"] : "";
    if (table === "markets" && op === "insert") registered.add(code);
    if (table === "market_settings" && op === "insert" && !registered.has(code))
      return { data: null, error: { message: "badValue:country" } };
    return { data: null, error: null };
  };
  return {
    from: (table: string) => {
      let op = "select";
      let row: Record<string, unknown> | null = null;
      const chain = {
        insert: (value: Record<string, unknown>) => {
          op = "insert";
          row = value;
          return chain;
        },
        update: () => {
          op = "update";
          return chain;
        },
        select: () => chain,
        eq: () => chain,
        is: () => chain,
        single: () => chain,
        then: (
          resolve: (answer: ReturnType<typeof settle>) => unknown,
          reject: (reason: unknown) => unknown,
        ) => Promise.resolve(settle(table, op, row)).then(resolve, reject),
      };
      return chain;
    },
  };
}

describe("the bench's scratch market (INC-1519)", () => {
  it("FB-12 the scratch market is a registered market before its settings row: the markets row is written first, open, and the country's own key removes it", async () => {
    const writes: string[] = [];
    const anchor = await createMarket(
      plantedClient(writes) as never,
      "QM",
      "e2e-bench-x-market",
      50,
    );
    expect(anchor).toBe("anchor-1");
    expect(writes).toEqual([
      "countries insert",
      "locations update",
      "markets insert open",
      "market_settings insert",
      "market_features update",
    ]);
  });

  it("FB-13 planted: a client that refuses a settings row with no markets row refuses the base's order", async () => {
    // The base's order: the country, its anchor, then the settings row. The planted client refuses it
    // by the trigger's own words, the line the weekly bench wrote on 6 December.
    const writes: string[] = [];
    const db = plantedClient(writes);
    const refused = await db.from("market_settings").insert({
      country_code: "QM",
      free_regular_ads: 50,
      included_reach: "country",
    });
    expect(refused.error?.message).toBe("badValue:country");
  });
});

/** A planted client that records each rpc and answers a page of one card, or a count. */
/** `find_bench` as the database answers it: each run's milliseconds, the last page's cards or the count. */
function answeringClient(calls: Array<[string, Record<string, unknown>]>, count: number | null) {
  return {
    rpc: async (name: string, args: Record<string, unknown>) => {
      calls.push([name, args]);
      const find = args["p_find"] as { f?: Array<{ v?: string }> };
      const runs = args["p_runs"] as number;
      const cards = args["p_count"] ? (count ?? -1) : find.f?.[0]?.v === "z" ? 0 : 1;
      return { data: { ms: Array.from({ length: runs }, () => 5), cards }, error: null };
    },
  };
}

describe("the find engine's shapes (cursor stage 5, contract 10)", () => {
  const facts = { keys: benchKeys("e2e-bench-x"), currencies: benchCurrencyCodes("QM") };
  const seeded = { anchor: "a", tops: ["0", "1", "2", "3", "4"], facts };

  it("FB-15 each find shape is timed inside the database by find_bench against the plan's bar (100 ms a page, 150 ms the count) and written with it; a miss, an unanswered count or a matched no-match is named", async () => {
    const calls: Array<[string, Record<string, unknown>]> = [];
    const found: ShapeResult[] = [];
    await measureFind(
      answeringClient(calls, 7) as never,
      { ...seeded, leaves: [], cities: [], emptyCity: "" },
      FIND_SHAPE_NAMES,
      WARMUP + 1,
      async () => {},
      found,
    );
    expect(found.map((shape) => shape.name)).toEqual([...FIND_SHAPE_NAMES]);
    // one run a call: a call's work never grows with the runs (the service role's statement timeout; S1529)
    expect(calls).toHaveLength(FIND_SHAPE_NAMES.length * (WARMUP + 1));
    expect(calls.every(([name, args]) => name === "find_bench" && args["p_runs"] === 1)).toBe(true);
    expect(calls.filter(([, args]) => args["p_count"] === true)).toHaveLength(WARMUP + 1);
    expect(findVerdict(found)).toEqual([]);
    const text = renderStatus({
      runUrl: "local",
      runSha: "local",
      timestamp: "2026-12-22T00:00:00.000Z",
      outcome: "PASS",
      seeded: 1,
      seedSeconds: 1,
      sellerSeconds: 1,
      insertSeconds: 1,
      cleanupSeconds: 1,
      leftovers: 0,
      sellers: 1,
      market: "QM",
      free: 1,
      shapes: six(),
      bytes: 1,
      find: found,
    });
    expect(text).toContain("| one list filter | 1 | 5.00 | 5.00 | 5.00 | 1 | 100 |");
    expect(text).toContain("| count | 1 | 5.00 | 5.00 | 5.00 | 7 | 150 |");

    const planted = found.map((shape) =>
      shape.name === "no match"
        ? { ...shape, cards: 1 }
        : shape.name === "count"
          ? { ...shape, cards: -1, p95: 150.5 }
          : shape.name === "sort new"
            ? { ...shape, p95: 100.5 }
            : shape.name === "sort best"
              ? { ...shape, p95: 149 }
              : shape,
    );
    expect(findVerdict(planted.slice(1))).toEqual([
      'NOT MEASURED: "one list filter"',
      'MISS: "sort best" p95 149.00 ms > 100 ms',
      'MISS: "sort new" p95 100.50 ms > 100 ms',
      'MISS: "no match" answered 1',
      'MISS: "count" p95 150.50 ms > 150 ms',
      'MISS: "count" answered -1',
    ]);
    // the count is judged by its own bar: 149 ms passes it
    const slowCount: ShapeResult = { name: "count", runs: 1, p50: 5, p95: 149, max: 5, cards: 7 };
    expect(findVerdict([slowCount])).toEqual(
      FIND_SHAPE_NAMES.slice(0, -1).map((name) => `NOT MEASURED: "${name}"`),
    );
  });

  it("FB-17 one title in 500 and one in 25 holds a search word, a search has the plan's bar of its own, and a shape within a tenth of its bar is named", () => {
    const titles = Array.from({ length: 1000 }, (_, i) => benchWordsOf(i + 1));
    const holding = (word: string) => titles.filter((title) => title.includes(word)).length;
    expect([holding(BENCH_WORDS.rare), holding(BENCH_WORDS.some)]).toEqual([2, 40]);
    expect(FIND_SHAPE_NAMES.filter((name) => findBarOf(name) === 150)).toEqual([
      ...FIND_SHAPE_NAMES.filter((name) => name.startsWith("search")),
      "count",
    ]);
    const at = (name: string, p95: number): ShapeResult => ({
      name,
      runs: 1,
      p50: 1,
      p95,
      max: 1,
      cards: 1,
    });
    expect(
      [at("sort new", 90), at("sort new", 90.1), at("sort new", 100.1), at("count", 136)].map(
        nearItsBar,
      ),
    ).toEqual([false, true, false, true]);
  });

  it("FB-18 a shape the database cuts is written as the database's whole limit, a miss, and the shapes after it are still timed; another refusal ends the measure", async () => {
    const calls: Array<[string, Record<string, unknown>]> = [];
    const found: ShapeResult[] = [];
    const client = (message: string) => ({
      rpc: (name: string, args: Record<string, unknown>) => {
        calls.push([name, args]);
        const words = (args["p_find"] as { q?: string }).q;
        return Promise.resolve(
          words === BENCH_WORDS.some
            ? { data: null, error: { message } }
            : { data: { ms: [5], cards: 7 }, error: null },
        );
      },
    });
    const three = ["search, a rare word", "search, a word of thousands", "count"] as const;
    const measure = (message: string, out: ShapeResult[]) =>
      measureFind(
        client(message) as never,
        { ...seeded, leaves: [], cities: [], emptyCity: "" },
        three,
        WARMUP + 1,
        async () => {},
        out,
      );
    await measure("canceling statement due to statement timeout", found);
    expect(found.map((shape) => [shape.name, shape.p95, shape.cards])).toEqual([
      ["search, a rare word", 5, 7],
      ["search, a word of thousands", STATEMENT_TIMEOUT_MS, 0],
      ["count", 5, 7],
    ]);
    // the cut shape is asked once
    expect(calls).toHaveLength(2 * (WARMUP + 1) + 1);
    expect(findVerdict(found).filter((line) => line.includes("a word of thousands"))).toEqual([
      'MISS: "search, a word of thousands" p95 8000.00 ms > 150 ms',
    ]);
    await expect(measure("permission denied", [])).rejects.toThrow("permission denied");
  });

  it("FB-16 every row answers the three properties and is priced a third each in three scratch currencies", () => {
    expect(facts.currencies).toEqual(["QMQ", "QMJ", "QMV"]);
    expect(Object.values(facts.keys)).toEqual([
      "e2e_bench_x_pick",
      "e2e_bench_x_many",
      "e2e_bench_x_size",
    ]);
    const rows = Array.from({ length: 3000 }, (_, i) => benchRowFacts(facts, i + 1));
    for (const code of facts.currencies)
      expect(rows.filter((row) => row.price_currency === code)).toHaveLength(1000);
    expect(benchRowFacts(facts, 1)).toEqual({
      price_mode: "fixed",
      price_amount: 2 * 50,
      price_currency: "QMJ",
      attributes: { e2e_bench_x_pick: "b", e2e_bench_x_many: ["w"], e2e_bench_x_size: 1 },
    });
  });
});

/** The calls the bench's clean-up makes, in order: a write by its table and verb, the one remover by its code. */
const cleanUp = vi.hoisted(() => ({ log: [] as string[] }));
vi.mock("../e2e/helpers/scratch-market-rows", () => ({
  removeScratchMarketRows: async (_db: unknown, code: string) => {
    cleanUp.log.push(`remove ${code}`);
    return 0;
  },
}));

/** A planted client: every read answers no rows but the bench's countries; every write is logged. */
function loggingClient(countries: Array<{ code: string; name_en: string }>) {
  return {
    auth: { admin: { listUsers: async () => ({ data: { users: [] }, error: null }) } },
    from: (table: string) => {
      let verb = "select";
      const chain: Record<string, unknown> = {};
      for (const name of ["select", "eq", "in", "like", "is", "limit", "single", "order"])
        chain[name] = () => chain;
      chain["delete"] = () => {
        verb = "delete";
        return chain;
      };
      chain["then"] = (
        resolve: (answer: { data: unknown; error: null }) => unknown,
        reject: (reason: unknown) => unknown,
      ) => {
        if (verb !== "select") cleanUp.log.push(`${table} ${verb}`);
        const data = table === "countries" && verb === "select" ? countries : [];
        return Promise.resolve({ data, error: null }).then(resolve, reject);
      };
      return chain;
    },
  };
}

describe("the bench's clean-up removes a market by the one remover (INC-1475)", () => {
  it("FB-14 removeBench calls the one remover once for each bench code before the country's delete, and deletes no market_settings row by its own step", async () => {
    cleanUp.log.length = 0;
    const name = benchCountryName("e2e-bench-x");
    const db = loggingClient([
      { code: "QM", name_en: name },
      { code: "QN", name_en: name },
      { code: "ET", name_en: name },
    ]);
    await removeBench(db as never, "e2e-bench-x");
    expect(cleanUp.log).toEqual([
      "locations delete",
      "locations delete",
      "remove QM",
      "remove QN",
      "countries delete",
    ]);
    expect(cleanUp.log.filter((call) => call.startsWith("market_settings"))).toEqual([]);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("feed-bench key proof (INC-1428)", () => {
  it("FBK-1 a refused key ends the bench on the preflight's line, before any row is read or written", async () => {
    const refusal = capturedKeyAnswers()[0]?.ledgerCallRaw;
    expect(refusal, "the captured answers hold a refusal").toBeDefined();
    const dir = mkdtempSync(join(tmpdir(), "feed-bench-"));
    const statusPath = join(dir, "feed-bench-status.md");
    // The key is made at run time (rule 50); the bench holds the service key alone.
    const key = randomBytes(32).toString("base64url");
    vi.stubEnv("E2E_SUPABASE_URL", `https://${STAGING_REF}.supabase.co`);
    vi.stubEnv("E2E_SUPABASE_SERVICE_ROLE_KEY", key);
    vi.stubEnv("E2E_SUPABASE_PUBLISHABLE_KEY", "");
    // Any request the bench makes itself (a read, a write, the pre-clean) goes through the
    // global fetch: this one fails the test, so only the proof's own request can have run.
    const network = vi.fn(async () => {
      throw new Error("the bench reached the network after a refused key");
    });
    vi.stubGlobal("fetch", network);
    const asked: string[] = [];
    const ask: AskKey = async (entry) => {
      asked.push(entry.variable);
      return { kind: "answered", status: refusal?.status ?? 0, body: refusal?.body ?? "" };
    };
    const written: string[] = [];
    vi.spyOn(console, "log").mockImplementation((...parts: unknown[]) => {
      written.push(parts.map((part) => String(part)).join(" "));
    });

    const code = await main(statusPath, ask);

    const line =
      "STAGING KEY REFUSED: E2E_SUPABASE_SERVICE_ROLE_KEY — ethio-staging answered 401 (Invalid API key); replace the copy this run holds with a live key";
    expect(code).toBe(1);
    expect(asked).toEqual(["E2E_SUPABASE_SERVICE_ROLE_KEY"]);
    expect(network).not.toHaveBeenCalled();
    expect(written).toEqual([`::error::feed-bench: ${line}`]);
    expect(existsSync(statusPath)).toBe(true);
    expect(readFileSync(statusPath, "utf8")).toContain(`- Verdict: FAILED (${line})`);
    expect(`${written.join("\n")}${readFileSync(statusPath, "utf8")}`).not.toContain(key);
  });
});
