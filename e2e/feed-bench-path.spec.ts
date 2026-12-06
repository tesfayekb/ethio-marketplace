import { expect, test } from "./fixtures";
import { scratchCountryCode } from "./helpers/countries";
import { RUN, rand } from "./helpers/posting";
import { adminClient } from "./helpers/users";
import {
  WARMUP,
  countLeftovers,
  countSellersAndMarkets,
  measureBench,
  newProgress,
  removeBench,
  seedBench,
  type Measured,
  type Scale,
} from "../scripts/feed-bench";
import { BENCH_PREFIX } from "../scripts/feed-bench-market";

/**
 * INC-1519 (DEC-589) — FBP-1: THE WEEKLY FEED BENCH'S DATABASE PATH, PROVEN ON EVERY PUSH.
 *
 * The weekly bench (scripts/feed-bench.ts) writes to ethio-staging once a week, so a rule that lands
 * after its last run breaks it unseen: C2b's trigger `market_row_check()` refused its scratch market
 * from 22 November until 6 December and nothing on a push ran the bench's path. This test runs that
 * path, at a handful of rows, on whichever backend the browser tests run on (CI's temporary backend on
 * every push, ethio-staging for a local run): `createMarket` through the seed, the bench's own seed
 * functions for a few ads, one page shape read through `feed_bench`, the bench's own cleanup, and the
 * leftovers counted — 0. It asserts no timing: the number is the weekly run's business, the path is
 * this test's.
 *
 * The bench's rows are its own (the `e2e-bench-` prefix, the `e2e+bench-` sellers); the market's
 * country comes from this worker's own slot of the scratch pool, so the two projects of a run never
 * pick the same one.
 */

/** A handful of ads: enough to fill the hot leaf's page, few enough to seed in seconds. */
const SCALE: Scale = { listings: 30, hot: 5, sellers: 2 };

test.describe("FEED BENCH PATH — the bench's database path, on every push (INC-1519)", () => {
  test("FBP-1 the bench's scratch market, a handful of ads, one page shape through feed_bench and the bench's own cleanup leave no scratch row behind", async () => {
    test.setTimeout(300_000);
    const db = adminClient();
    const worker = process.env["TEST_WORKER_INDEX"] ?? "0";
    const run = `fbp-${RUN}-${worker}-${rand()}`;
    const prefix = `${BENCH_PREFIX}${run}`;
    const progress = newProgress();
    const measured: Measured = { shapes: [], bytes: null };
    const noGate = async () => {};
    try {
      const seeded = await seedBench(db, run, prefix, SCALE, progress, noGate, () =>
        scratchCountryCode(),
      );
      expect(progress.seeded, "FBP-1: every ad of the plan was inserted").toBe(
        SCALE.listings + SCALE.hot,
      );
      expect(progress.sellerIds, "FBP-1: the sellers were made").toHaveLength(SCALE.sellers);

      // The scratch market is a registered market: its settings row could not be written otherwise.
      const registered = await db
        .from("markets")
        .select("country_code, status")
        .eq("country_code", progress.market);
      expect(registered.error, "FBP-1: reading the market row").toBeNull();
      expect(registered.data, "FBP-1: the scratch market's registry row").toEqual([
        { country_code: progress.market, status: "open" },
      ]);

      // One page shape through feed_bench, no timing asserted: the hot leaf in the hot city has cards.
      await measureBench(db, seeded, ["leaf, city"], WARMUP + 1, noGate, measured);
      expect(measured.shapes.map((shape) => shape.name)).toEqual(["leaf, city"]);
      expect(measured.shapes[0]?.cards, "FBP-1: the page has cards").toBeGreaterThan(0);
    } finally {
      // The bench's own cleanup, whatever happened above: a failure to clean is this test's failure.
      await removeBench(db, prefix, run);
    }
    const leftovers =
      (await countLeftovers(db, prefix)) + (await countSellersAndMarkets(db, prefix, run));
    expect(leftovers, "FBP-1: scratch rows left after the bench's cleanup").toBe(0);
    const market = await db
      .from("markets")
      .select("country_code")
      .eq("country_code", progress.market);
    expect(market.data, "FBP-1: the market row went with its country").toEqual([]);
  });
});
