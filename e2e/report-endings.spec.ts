import { expect, test } from "./fixtures";
import { accountNoticesOf, publicIdOf, reportsOf, switchMarket } from "./helpers/account-stops";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson } from "./helpers/door-callers";
import { laneSeeded, SEEDED_CEILING } from "./helpers/lane-seed";
import { scopedStaffer } from "./helpers/notice-paths";
import { cleanAnswer, flagAnswer, runWorkerOn } from "./helpers/screening-judge";
import {
  homeIn,
  openPipelineMarket,
  plantPolicyCode,
  type PipelineMarket,
} from "./helpers/screening-moves";
import {
  freshSeller,
  jobsOf,
  listingRow,
  plantMarketDial,
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  screeningReap,
  seedAd,
} from "./helpers/screening-paths";
import { adminClient } from "./helpers/users";

/**
 * Cursor s2f1, contracts 1 to 8 — a report of an ad always ends (S2F1-R1 to S2F1-R5). Scratch rows
 * only: scratch markets with their own switch and pass mark, scratch sellers, reporters and staff; the
 * judges are the test's own answers over the real doors, and no report but the test's own is settled.
 */

test.describe("A REPORT OF AN AD HAS AN ENDING", () => {
  const reap = screeningReap();
  const { markets } = reap;

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  /** A scratch market that decides by itself. */
  async function decidingMarket(): Promise<PipelineMarket> {
    const market = await openPipelineMarket();
    markets.push(market);
    return market;
  }

  async function reportedAd(market: PipelineMarket) {
    const seller = await scratchFreshSeller(reap);
    const ad = await seedAd(reap, seller, "active");
    await homeIn(ad, market);
    return { seller, ad, publicId: await publicIdOf(ad) };
  }

  async function report(reporter: Awaited<ReturnType<typeof freshSeller>>, publicId: string) {
    const answer = await (
      await asPerson(reporter)
    ).rpc("report_listing", { p_public_id: publicId, p_reason: "scam" });
    expect(doorAnswer(answer, "report_listing")).toEqual({ ok: true });
  }

  /** The settling the minute run makes of one report whose reading was applied. */
  async function settle(reportId: string): Promise<unknown> {
    const answer = await adminClient().rpc("listing_report_settle", {
      p_report: reportId,
      p_staff: false,
    });
    expect(answer.error, "the settling").toBeNull();
    return answer.data;
  }

  const closedNotices = async (person: string) =>
    (await accountNoticesOf(person)).filter((notice) => notice.event === "ads.report_closed");

  /** The ad's status and the end of its time. */
  async function clockOf(ad: string) {
    const read = await adminClient()
      .from("listings")
      .select("status, expires_at")
      .eq("id", ad)
      .single();
    expect(read.error, "the ad's read").toBeNull();
    return { status: read.data?.status, until: read.data?.expires_at };
  }

  test("S2F1-R1 a report makes the second judge read the live ad and refuse it; the reporter is told it was confirmed, and nothing the seller is told speaks of a report", async () => {
    const market = await decidingMarket();
    const code = await plantPolicyCode(market, "fixable");
    const { seller, ad, publicId } = await reportedAd(market);
    const reporter = await freshSeller();

    await report(reporter, publicId);
    expect((await reportsOf(ad)).map((row) => row.status)).toEqual(["review"]);
    expect((await jobsOf(ad)).filter((job) => job.state === "queued")).toHaveLength(1);

    await runWorkerOn(ad, () => flagAnswer(code));
    expect((await listingRow(ad)).status).toBe("rejected");
    expect((await reportsOf(ad)).map((row) => [row.status, row.outcome])).toEqual([
      ["closed", "confirmed"],
    ]);
    expect((await closedNotices(reporter.id)).map((notice) => notice.facts)).toEqual([
      { listing: publicId, state: "confirmed" },
    ]);
    const told = await accountNoticesOf(seller.id);
    expect(told.map((notice) => notice.event).filter((event) => event.includes("report"))).toEqual(
      [],
    );
    expect(JSON.stringify(told)).not.toContain(reporter.id);
    expect(JSON.stringify(told)).not.toContain("report");
  });

  test("S2F1-R2 a report of a sound ad is read and cleared: the ad stays live on its clock and the reporter is told", async () => {
    test.skip(
      !(await laneSeeded()),
      "S2F1-R2 needs the lane seed (DEC-627): it runs on CI's temporary backends, never on ethio-staging",
    );
    const market = await decidingMarket();
    // The market's own second pass mark inside the seeded band: a clean answer (risk 0) lies under it.
    await plantMarketDial(market, "second.pass_mark", {
      value: 0.5,
      floor: 0,
      ceiling: SEEDED_CEILING,
    });
    const { seller, ad, publicId } = await reportedAd(market);
    const reporter = await freshSeller();
    const before = await clockOf(ad);
    expect(before.status).toBe("active");

    await report(reporter, publicId);
    await runWorkerOn(ad, () => cleanAnswer());
    expect(await clockOf(ad)).toEqual(before);
    const [row] = await reportsOf(ad);
    expect(await settle(String(row?.id))).toBe("cleared");
    expect((await reportsOf(ad)).map((entry) => [entry.status, entry.outcome])).toEqual([
      ["closed", "cleared"],
    ]);
    expect((await closedNotices(reporter.id)).map((notice) => notice.facts)).toEqual([
      { listing: publicId, state: "cleared" },
    ]);
    expect(await closedNotices(seller.id)).toEqual([]);
  });

  test("S2F1-R3 where the market does not decide by itself a report waits for staff; staff of another market are refused it, and staff of its own end it", async () => {
    const market = await scratchMarket();
    markets.push(market);
    await switchMarket(market, 0);
    const other = await scratchMarket();
    markets.push(other);
    const { ad, publicId } = await reportedAd(market);
    const reporter = await freshSeller();

    await report(reporter, publicId);
    const [waiting] = await reportsOf(ad);
    expect([waiting?.status, (await jobsOf(ad)).length]).toEqual(["open", 0]);

    const reviewing = [
      ["listings", "view"],
      ["listings", "review"],
    ] as const;
    const outsider = await scopedStaffer(reap, other, reviewing);
    const holder = await scopedStaffer(reap, market, reviewing);
    const listOf = async (staff: typeof holder.staff) => {
      const answer = doorAnswer(
        await staff.rpc("admin_listing_reports_waiting", { p_limit: 50 }),
        "admin_listing_reports_waiting",
      );
      return JSON.stringify(answer["ads"]);
    };
    expect(await listOf(outsider.staff)).not.toContain(publicId);
    expect(await listOf(holder.staff)).toContain(publicId);

    const close = (staff: typeof holder.staff) =>
      staff.rpc("admin_listing_report_close", {
        p_report: waiting?.id,
        p_outcome: "cleared",
        p_reason: "e2e scratch reason",
      });
    expect((await close(outsider.staff)).error).toContain("permissionDenied");
    expect((await reportsOf(ad))[0]?.status).toBe("open");
    expect(doorAnswer(await close(holder.staff), "admin_listing_report_close")).toEqual({
      ok: true,
    });
    expect((await reportsOf(ad)).map((row) => [row.status, row.outcome])).toEqual([
      ["closed", "cleared"],
    ]);
    expect((await listingRow(ad)).status).toBe("active");
    expect((await closedNotices(reporter.id)).map((notice) => notice.facts)).toEqual([
      { listing: publicId, state: "cleared" },
    ]);
  });

  test("S2F1-R4 already sold asks the seller: still available clears the report, mark sold confirms it", async () => {
    const market = await decidingMarket();
    const seller = await scratchFreshSeller(reap);
    const kept = await seedAd(reap, seller, "active");
    const sold = await seedAd(reap, seller, "active");
    const reporter = await freshSeller();
    const me = await asPerson(reporter);
    for (const ad of [kept, sold]) {
      await homeIn(ad, market);
      const answer = await me.rpc("report_listing", {
        p_public_id: await publicIdOf(ad),
        p_reason: "alreadySold",
      });
      expect(doorAnswer(answer, "report_listing")).toEqual({ ok: true });
      expect((await reportsOf(ad)).map((row) => row.status)).toEqual(["review"]);
      expect((await jobsOf(ad)).length, "the question queues no job").toBe(0);
    }
    const asked = (await accountNoticesOf(seller.id)).filter(
      (notice) => notice.event === "listing.sold_question",
    );
    expect(asked.map((notice) => notice.facts)).toEqual([{ listing: kept }, { listing: sold }]);

    const owner = await asPerson(seller);
    expect(
      doorAnswer(
        await owner.rpc("listing_still_available", { p_listing: kept }),
        "listing_still_available",
      ),
    ).toEqual({ ok: true, closed: 1 });
    doorAnswer(await owner.rpc("mark_sold", { p_listing_id: sold }), "mark_sold");
    expect((await reportsOf(kept)).map((row) => row.outcome)).toEqual(["cleared"]);
    expect((await reportsOf(sold)).map((row) => row.outcome)).toEqual(["confirmed"]);
    expect((await closedNotices(reporter.id)).map((notice) => notice.facts).length).toBe(2);
  });

  test("S2F1-R5 an ad judged in the shadow is decided after its market is switched on", async () => {
    const market = await scratchMarket();
    markets.push(market);
    await switchMarket(market, 0);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchFreshSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    const queued = await adminClient().rpc("screening_enqueue", {
      p_kind: "listing",
      p_item: ad,
    });
    expect(queued.error).toBeNull();

    await runWorkerOn(ad, () => flagAnswer(code));
    expect((await jobsOf(ad)).map((job) => [job.state, job.outcome])).toEqual([["done", "shadow"]]);
    expect((await listingRow(ad)).status).toBe("screening");

    await switchMarket(market, 1);
    const found = await adminClient().rpc("screening_unread_enqueue", { p_country: market.code });
    expect(found.error, "the queueing of an ad with no job").toBeNull();
    expect((await jobsOf(ad)).map((job) => job.state)).toContain("queued");
    await runWorkerOn(ad, () => flagAnswer(code));
    expect((await listingRow(ad)).status).toBe("rejected");
  });
});
