import { test, expect } from "./fixtures";
import { leaseSeller } from "./helpers/posting";
import {
  jobsOf,
  listingRow,
  newBed,
  placeSeller,
  reapAds,
  reapPlaces,
  seedAd,
  verdictsOf,
} from "./helpers/screening-ads";
import { cleanAnswer, flagAnswer, runWorkerOn } from "./helpers/screening-judge";
import { plantPolicyCode, scratchMarket } from "./helpers/screening-paths";
import {
  claimOne,
  homeIn,
  jobFirst,
  openPipelineMarket,
  pipelineMove,
  type PipelineMarket,
} from "./helpers/screening-moves";

/**
 * CURSOR STAGE 2, PULL REQUEST B, PART 2 (Part F) — THE JUDGE IN THE SHADOW, ON THE REAL DOORS
 * (SJB-1 to SJB-4) and the harness's own lockstep test (SPM-1, INC-1518).
 *
 * The worker is the real orchestrator (src/server/screening/worker.ts) over the registry's three real
 * doors, aimed at one scratch job; the judge is the test's (e2e/helpers/screening-judge.ts). The rules
 * check, the cleaning, the judge's material and the doors' own routing are the real ones. Scratch rows
 * only: the ads, then the scratch market with its switch and its policy codes, then the places.
 */

const SCRATCH_RULE = "e2e scratch rule: an ad that says so";

test.describe("SCREENING JUDGE — the worker on the real doors (stage 2, pull request B)", () => {
  const bed = newBed();
  const markets: PipelineMarket[] = [];

  test.afterEach(async () => {
    await reapAds(bed);
    for (const market of markets.splice(0)) await market.remove();
    await reapPlaces(bed);
  });

  /** A scratch seller with a public name, its own category branch and its own place. */
  async function scratchSeller() {
    return placeSeller(bed, await leaseSeller({ alias: true, named: true }));
  }

  function codesOf(verdict: { codes: unknown } | undefined): string[] {
    const codes = verdict?.codes;
    if (!Array.isArray(codes)) return [];
    return codes.flatMap((entry) =>
      typeof entry === "object" &&
      entry !== null &&
      "code" in entry &&
      typeof entry.code === "string"
        ? [entry.code]
        : [],
    );
  }

  test("SJB-1 in a market whose switch is off, the judges are given the market's rulebook and the ad ends with its three verdicts and the job `shadow`, the ad still in review", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const rule = await plantPolicyCode(market, "rule", true, SCRATCH_RULE);
    const seller = await scratchSeller();
    const ad = await seedAd(seller, "screening");
    await homeIn(ad, market);

    const { result, calls } = await runWorkerOn(ad, () => cleanAnswer({ risk: 1 }));
    expect(result, "SJB-1: the run's figures").toMatchObject({
      outcome: "ok",
      asked: 1,
      clean: 1,
      unavailable: 0,
    });
    expect(
      calls.map((call) => call.judge),
      "SJB-1: both judges read",
    ).toEqual(["first", "second"]);
    const rules = calls[0]?.material["rules"];
    expect(
      Array.isArray(rules) && rules.some((line) => line.startsWith(`${rule}:`)),
      "SJB-1: the rulebook holds the market's own code",
    ).toBe(true);
    expect((await verdictsOf(ad)).map((verdict) => verdict.pass)).toEqual([
      "rules",
      "first",
      "second",
    ]);
    expect((await jobsOf(ad)).map((job) => [job.state, job.outcome])).toEqual([["done", "shadow"]]);
    expect((await listingRow(ad)).status).toBe("screening");
  });

  test("SJB-2 in a market whose switch is on, a flagged ad ends `rejected` with its code and a severe one `held`", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const rule = await plantPolicyCode(market, "rule", true, SCRATCH_RULE);
    const severe = await plantPolicyCode(market, "severe", true, SCRATCH_RULE);
    const seller = await scratchSeller();
    const flagged = await seedAd(seller, "screening");
    const grave = await seedAd(seller, "screening");
    await homeIn(flagged, market);
    await homeIn(grave, market);

    const first = await runWorkerOn(flagged, () => flagAnswer(rule));
    expect(first.result.clean, "SJB-2: the flagged ad's job closed").toBe(1);
    expect((await listingRow(flagged)).status).toBe("rejected");
    const verdicts = await verdictsOf(flagged);
    expect(verdicts.at(-1)?.decision).toBe("refuse");
    expect(codesOf(verdicts.at(-1))).toEqual([rule]);

    const second = await runWorkerOn(grave, (judge) =>
      judge === "first" ? flagAnswer(severe) : cleanAnswer(),
    );
    expect(
      second.calls.map((call) => call.judge),
      "SJB-2: a severe code holds at once",
    ).toEqual(["first"]);
    expect((await listingRow(grave)).status).toBe("held");
    expect(codesOf((await verdictsOf(grave)).at(-1))).toEqual([severe]);
  });

  test("SJB-3 a judge the provider blocked holds the ad: the verdict is a block, the decision a hold", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller();
    const ad = await seedAd(seller, "screening");
    await homeIn(ad, market);

    const { result } = await runWorkerOn(ad, () => ({ kind: "blocked" }));
    expect(result.clean).toBe(1);
    expect((await listingRow(ad)).status).toBe("held");
    const last = (await verdictsOf(ad)).at(-1);
    expect(last?.decision).toBe("hold");
    expect(codesOf(last)).toEqual(["provider_block"]);
  });

  test("SJB-4 a judge that fails on every try ends the job `failed`, off the queue, with the ad still in review and no verdict from a judge", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller();
    const ad = await seedAd(seller, "screening");
    await homeIn(ad, market);

    let failedTries = 0;
    for (let turn = 0; turn < 12; turn += 1) {
      const [job] = await jobsOf(ad);
      if (job?.state === "failed") break;
      const run = await runWorkerOn(ad, () => ({ kind: "failed", reason: "timeout", gate: false }));
      failedTries += run.result.unavailable;
    }
    const [job] = await jobsOf(ad);
    expect([job?.state, job?.outcome], "SJB-4: the job is on the staff list").toEqual([
      "failed",
      "failed",
    ]);
    expect(failedTries, "SJB-4: each try was a failed try").toBeGreaterThan(0);
    expect((await listingRow(ad)).status).toBe("screening");
    expect((await verdictsOf(ad)).map((verdict) => verdict.pass)).toEqual(["rules"]);
  });

  test("SPM-1 two moves side by side take their own ad's job, never each other's (INC-1518)", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller();
    const one = await seedAd(seller, "screening");
    const two = await seedAd(seller, "screening");
    const three = await seedAd(seller, "screening");
    const four = await seedAd(seller, "screening");
    for (const id of [one, two, three, four]) await homeIn(id, market);

    // The claims interleaved: both jobs are due, the second's claim comes first, and each takes its own.
    const jobOne = await jobFirst(one);
    const jobTwo = await jobFirst(two);
    expect((await claimOne(jobTwo)).stage, "SPM-1: the second ad's claim").toBe("rules");
    expect((await claimOne(jobOne)).stage, "SPM-1: the first ad's claim").toBe("rules");

    // The whole moves at once, as two projects of one run make them.
    const [refused, held] = await Promise.all([
      pipelineMove(three, "refuse"),
      pipelineMove(four, "hold"),
    ]);
    expect(refused.error).toBeNull();
    expect(held.error).toBeNull();
    expect((await listingRow(three)).status).toBe("rejected");
    expect((await listingRow(four)).status).toBe("held");
  });
});
