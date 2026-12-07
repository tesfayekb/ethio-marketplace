import { test, expect } from "./fixtures";
import { asPerson } from "./helpers/door-callers";
import { postRoute } from "./helpers/posting";
import { passwordGrant } from "./helpers/session";
import { adminClient } from "./helpers/users";
import { doorAnswer } from "./helpers/door-answer";
import { cleanAnswer, flagAnswer, runWorkerOn } from "./helpers/screening-judge";
import {
  appealsOf,
  jobsOf,
  listingRow,
  plantPolicyCode,
  reapScreening,
  scratchMarket,
  scratchSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
  verdictsOf,
} from "./helpers/screening-paths";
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
  const reap = screeningReap();
  const { markets } = reap;

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  const SENTENCE = "e2e scratch sentence";

  /** A refused ad of the market with the seller's first appeal open and its job queued at stage `appeal`. */
  async function appealedAd(
    market: PipelineMarket,
    code: string,
  ): Promise<{ ad: string; appeal: string; seller: Awaited<ReturnType<typeof scratchSeller>> }> {
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    expect((await pipelineMove(ad, "refuse", [{ code, box: "title" }])).applied).toBe(true);
    doorAnswer(
      await (await asPerson(seller)).rpc("appeal_listing", { p_listing: ad, p_sentence: SENTENCE }),
      "appeal_listing",
    );
    const [row] = await appealsOf(ad);
    expect(row?.state).toBe("open");
    return { ad, appeal: String(row?.id), seller };
  }

  async function appealRow(ad: string) {
    const [row] = await appealsOf(ad);
    return row;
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
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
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
    const seller = await scratchSeller(reap);
    const flagged = await seedAd(reap, seller, "screening");
    const grave = await seedAd(reap, seller, "screening");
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
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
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
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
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

  test("SJA-9 a first appeal read clean by the second AI overturns the refusal: the ad is active, the appeal overturned and the answer's verdict named", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const rule = await plantPolicyCode(market, "fixable");
    const { ad, appeal } = await appealedAd(market, rule);
    const [job] = (await jobsOf(ad)).slice(-1);
    expect([job?.state, job?.stage], "SJA-9: the appeal made a job at stage appeal").toEqual([
      "queued",
      "appeal",
    ]);

    const run = await runWorkerOn(ad, () => cleanAnswer({ risk: 0.1 }));
    expect(
      run.calls.map((call) => call.judge),
      "SJA-9: the appeal's own judge read",
    ).toEqual(["appeal"]);
    expect(run.calls[0]?.material["appeal"], "SJA-9: the seller's words are the material").toBe(
      SENTENCE,
    );
    expect((await listingRow(ad)).status).toBe("active");
    const row = await appealRow(ad);
    expect([row?.id, row?.state]).toEqual([appeal, "overturned"]);
    const last = (await verdictsOf(ad)).at(-1);
    expect(last?.pass).toBe("appeal");
    expect(row?.answer_verdict_id, "SJA-9: the answer's verdict is named").toBe(last?.id);
    expect((await jobsOf(ad)).at(-1)).toMatchObject({ state: "done", outcome: "applied" });
  });

  test("SJA-10 an appeal read with a code is upheld and the ad stays rejected; with a severe code it is upheld and the ad is held", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const rule = await plantPolicyCode(market, "fixable");
    const severe = await plantPolicyCode(market, "severe", true, SCRATCH_RULE);
    const coded = await appealedAd(market, rule);
    const grave = await appealedAd(market, rule);

    await runWorkerOn(coded.ad, () => flagAnswer(rule));
    expect((await listingRow(coded.ad)).status).toBe("rejected");
    const upheld = await appealRow(coded.ad);
    expect(upheld?.state).toBe("upheld");
    const answer = (await verdictsOf(coded.ad)).at(-1);
    expect(upheld?.answer_verdict_id, "SJA-10: the answer's verdict is named").toBe(answer?.id);
    expect(codesOf(answer)).toEqual([rule]);

    await runWorkerOn(grave.ad, () => flagAnswer(severe));
    expect((await listingRow(grave.ad)).status).toBe("held");
    const heldRow = await appealRow(grave.ad);
    expect(heldRow?.state).toBe("upheld");
    expect(codesOf((await verdictsOf(grave.ad)).at(-1))).toEqual([severe]);
    expect(heldRow?.answer_verdict_id).toBe((await verdictsOf(grave.ad)).at(-1)?.id);
  });

  test("SJA-11 an ad edited after its appeal is sent closes the appeal upheld with no verdict from a judge and no judge call", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const rule = await plantPolicyCode(market, "fixable");
    const { ad } = await appealedAd(market, rule);
    const verdictsBefore = (await verdictsOf(ad)).length;
    const edit = await adminClient()
      .from("listings")
      .update({ title: "e2e scratch edited title" })
      .eq("id", ad);
    expect(edit.error, "SJA-11: the edit").toBeNull();

    const run = await runWorkerOn(ad, () => cleanAnswer());
    expect(run.calls, "SJA-11: no judge was called").toEqual([]);
    const row = await appealRow(ad);
    expect([row?.state, row?.answer_verdict_id]).toEqual(["upheld", null]);
    expect((await verdictsOf(ad)).filter((v) => v.pass === "appeal")).toEqual([]);
    expect(verdictsBefore).toBeGreaterThan(0);
    expect((await jobsOf(ad)).at(-1), "SJA-11: the job closed stale").toMatchObject({
      state: "done",
      outcome: "stale",
    });
  });

  test("SJA-12 an appeal the second AI fails on three tries lists for a person, who upholds it", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const rule = await plantPolicyCode(market, "fixable");
    const { ad, appeal } = await appealedAd(market, rule);
    const decider = await scratchStaffer(reap.roles, [
      ["screening", "decide"],
      ["screening", "view"],
    ]);
    const listed = async () => {
      const answer = await decider.staff.rpc("admin_screening_exceptions", {
        p_kind: "appeal",
        p_limit: 50,
      });
      expect(answer.error).toBeNull();
      const rows = (answer.data as { total: number; rows: Record<string, unknown>[] }).rows;
      return rows.some((row) => row["appeal_id"] === appeal);
    };
    expect(await listed(), "SJA-12: an open appeal the AI will judge is not on the list").toBe(
      false,
    );

    for (let turn = 0; turn < 12; turn += 1) {
      const [job] = (await jobsOf(ad)).slice(-1);
      if (job?.state === "failed") break;
      await runWorkerOn(ad, () => ({ kind: "failed", reason: "timeout", gate: false }));
    }
    expect((await jobsOf(ad)).at(-1), "SJA-12: the job failed").toMatchObject({
      state: "failed",
      outcome: "failed",
    });
    expect((await appealRow(ad))?.state).toBe("open");
    expect(await listed(), "SJA-12: the failed appeal is on the person's list").toBe(true);

    doorAnswer(
      await decider.staff.rpc("admin_decide_appeal", {
        p_appeal: appeal,
        p_outcome: "upheld",
        p_reason: "e2e scratch",
      }),
      "admin_decide_appeal",
    );
    expect((await appealRow(ad))?.state).toBe("upheld");
    expect(await listed()).toBe(false);
    expect((await listingRow(ad)).status).toBe("rejected");
  });

  test("SST-5 the screen route answers at once and the ad's job is then claimed by the start, never by the minute job", async ({
    page,
  }) => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    const [before] = await jobsOf(ad);
    expect(before?.state, "SST-5: the ad's job waits").toBe("queued");
    const claimedBy = async (): Promise<string | null | undefined> => {
      const { data, error } = await adminClient()
        .from("screening_jobs")
        .select("claim_source")
        .eq("id", String(before?.id))
        .single();
      expect(error).toBeNull();
      return data?.claim_source;
    };
    expect(await claimedBy(), "SST-5: nothing has claimed it").toBeNull();

    const session = await passwordGrant(seller.email, seller.password);
    const answer = await postRoute(
      page,
      "/api/listings/screen",
      { listingId: ad },
      { token: session.access_token },
    );
    expect([answer.status, answer.payload["ok"]], JSON.stringify(answer.payload)).toEqual([
      200,
      true,
    ]);
    // The start runs after the answer: the job is claimed with its source named.
    await expect
      .poll(claimedBy, { message: "SST-5: the start claimed the ad's job", timeout: 30_000 })
      .toBe("start");

    const bad = await postRoute(
      page,
      "/api/listings/screen",
      { listingId: "no" },
      {
        token: session.access_token,
      },
    );
    expect(bad.status, "SST-5: a malformed id is refused").toBe(400);
    const anonymous = await postRoute(page, "/api/listings/screen", { listingId: ad });
    expect(anonymous.status, "SST-5: no bearer").toBe(401);
  });

  test("SPM-1 two moves side by side take their own ad's job, never each other's (INC-1518)", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const one = await seedAd(reap, seller, "screening");
    const two = await seedAd(reap, seller, "screening");
    const three = await seedAd(reap, seller, "screening");
    const four = await seedAd(reap, seller, "screening");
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
