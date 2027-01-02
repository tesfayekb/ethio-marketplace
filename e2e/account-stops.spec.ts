import { randomUUID } from "node:crypto";
import { expect, test } from "./fixtures";
import {
  accountStatusOf,
  actionsOf,
  clearStops,
  accountNoticesOf,
  openCasesOf,
  publicIdOf,
  switchMarket,
} from "./helpers/account-stops";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson } from "./helpers/door-callers";
import { homeIn } from "./helpers/screening-moves";
import {
  freshSeller,
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  scratchStaffer,
  screeningReap,
  seedAd,
  type Staffer,
} from "./helpers/screening-paths";
import { adminClient } from "./helpers/users";

/**
 * Cursor s2f1, contracts 10 to 15 — staff stop an account and the ads follow it (S2F1-A1 to S2F1-A4).
 * Scratch rows only: every person stopped is the test's own, its ads are homed in a scratch market
 * whose switch is off, and no run of the scheduled job is made beyond the test's own action.
 */

const REASON = "e2e scratch reason of a stop";
const STAFF_STOPS = [
  ["profiles", "update"],
  ["profiles", "view"],
] as const;

test.describe("A STOPPED ACCOUNT", () => {
  const reap = screeningReap();
  const stopped: string[] = [];

  test.afterEach(async () => {
    await clearStops(stopped.splice(0));
    await reapScreening(reap);
  });

  /** A seller with one live ad in a scratch market that decides nothing by itself. */
  async function sellerWithAd() {
    const market = await scratchMarket();
    reap.markets.push(market);
    await switchMarket(market, 0);
    const seller = await scratchFreshSeller(reap);
    stopped.push(seller.id);
    const ad = await seedAd(reap, seller, "active");
    await homeIn(ad, market);
    return { seller, ad, market };
  }

  async function adOf(ad: string) {
    const read = await adminClient()
      .from("listings")
      .select("status, expires_at, stopped_by")
      .eq("id", ad)
      .single();
    expect(read.error, "the ad's read").toBeNull();
    return {
      status: read.data?.status,
      until: read.data?.expires_at,
      marked: read.data?.stopped_by !== null,
    };
  }

  async function act(staffer: Staffer, person: string, action: "suspend" | "lift", days?: number) {
    return doorAnswer(
      await staffer.staff.rpc("admin_account_action", {
        p_person: person,
        p_action: action,
        p_reason: REASON,
        ...(days === undefined ? {} : { p_days: days }),
      }),
      "admin_account_action",
    );
  }

  const eventsOf = async (person: string) =>
    (await accountNoticesOf(person)).map((notice) => notice.event);

  /** What the person's own door says of their account. */
  async function myState(me: Awaited<ReturnType<typeof asPerson>>) {
    const read = await me.rpc("my_account_state");
    expect(read.error, "my_account_state").toBeNull();
    return read.data;
  }

  test("S2F1-A1 a suspension hides the ads and its end, by time, brings them back with the time they had left", async () => {
    const { seller, ad } = await sellerWithAd();
    const staffer = await scratchStaffer(reap.roles, STAFF_STOPS);
    const before = await adOf(ad);

    expect((await act(staffer, seller.id, "suspend", 3))["ads"]).toBe(1);
    expect(await adOf(ad)).toEqual({ status: "paused", until: before.until, marked: true });
    expect(await accountStatusOf(seller.id)).toBe("deactivated");
    expect(await eventsOf(seller.id)).toContain("account.suspended");

    const [action] = await actionsOf(seller.id);
    const past = await adminClient()
      .from("account_actions")
      .update({ ends_at: "2000-01-01T00:00:00Z" })
      .eq("id", String(action?.id));
    expect(past.error, "the suspension's time is past").toBeNull();
    const ended = await adminClient().rpc("account_action_expire_core", {
      p_only: [String(action?.id)],
    });
    expect(ended.error, "the scheduled end").toBeNull();

    const [done] = await actionsOf(seller.id);
    expect(done?.ended_at).not.toBeNull();
    const after = await adOf(ad);
    expect([after.status, after.marked]).toEqual(["active", false]);
    // the time the ad had left is what it has again: its end moved by as long as it was stopped
    const stoppedFor = Date.parse(String(done?.ended_at)) - Date.parse(String(done?.created_at));
    const moved = Date.parse(String(after.until)) - Date.parse(String(before.until));
    expect(Math.abs(moved - stoppedFor)).toBeLessThanOrEqual(2);
    expect(await accountStatusOf(seller.id)).toBe("active");
    expect(await eventsOf(seller.id)).toContain("account.restored");
  });

  test("S2F1-A2 a suspended person reads why and appeals once, every other door refuses them, and staff lift on the appeal", async () => {
    const { seller, ad } = await sellerWithAd();
    const staffer = await scratchStaffer(reap.roles, [...STAFF_STOPS, ["standing", "decide"]]);
    await act(staffer, seller.id, "suspend", 3);
    const me = await asPerson(seller);

    expect(await myState(me)).toMatchObject({
      state: "stopped",
      kind: "suspend",
      reason: REASON,
      appealed: false,
      appealOpen: false,
    });
    for (const [door, args] of [
      ["mark_sold", { p_listing_id: ad }],
      ["listing_still_available", { p_listing: ad }],
      ["report_listing", { p_public_id: await publicIdOf(ad), p_reason: "spam" }],
    ] as const) {
      expect((await me.rpc(door, args)).error, door).toContain("accountDeactivated");
    }

    const appeal = () => me.rpc("my_account_appeal", { p_sentence: "Please look again." });
    expect(doorAnswer(await appeal(), "my_account_appeal")).toEqual({ ok: true });
    expect((await appeal()).error).toContain("alreadyAppealed");
    expect(await myState(me)).toMatchObject({
      appealed: true,
      appealOpen: true,
    });

    const [open] = await openCasesOf(seller.id, "account");
    doorAnswer(
      await staffer.staff.rpc("admin_standing_decide", {
        p_case: open?.id,
        p_decision: "lift",
        p_reason: REASON,
      }),
      "admin_standing_decide",
    );
    expect(await openCasesOf(seller.id, "account")).toEqual([]);
    expect(await myState(me)).toEqual({ state: "active" });
    expect((await adOf(ad)).status).toBe("active");
  });

  test("S2F1-A3 a lift of an account the under-18 rule closed ends the suspension alone; a second lift gives the account back", async () => {
    const { seller, ad, market } = await sellerWithAd();
    const staffer = await scratchStaffer(reap.roles, STAFF_STOPS);
    await act(staffer, seller.id, "suspend", 7);
    await closeAsUnderAge(seller.id, ad, market.code);
    const me = await asPerson(seller);

    expect((await act(staffer, seller.id, "lift"))["ads"]).toBe(0);
    expect((await actionsOf(seller.id))[0]?.ended_at).not.toBeNull();
    expect(await accountStatusOf(seller.id)).toBe("deactivated");
    expect(await adOf(ad)).toMatchObject({ status: "paused", marked: true });
    expect(await eventsOf(seller.id)).not.toContain("account.restored");
    const audit = await adminClient()
      .from("audit_log")
      .select("action")
      .eq("action", "account.lift")
      .eq("entity_id", seller.id);
    expect([audit.error, audit.data?.length]).toEqual([null, 1]);
    expect(await myState(me)).toEqual({ state: "closed" });

    expect((await act(staffer, seller.id, "lift"))["ads"]).toBe(1);
    expect(await accountStatusOf(seller.id)).toBe("active");
    expect(await adOf(ad)).toMatchObject({ status: "active", marked: false });
    expect(await eventsOf(seller.id)).toContain("account.restored");
  });

  /**
   * The under-18 close as `minor_close_core` leaves its account: the pause closed and the person in
   * the erasure queue for it. The close itself also removes paused ads, so the rows are written here
   * and the account's ad stays for the lift to be read against.
   */
  async function closeAsUnderAge(person: string, ad: string, country: string) {
    const db = adminClient();
    const check = await db
      .from("age_checks")
      .insert({
        source: "words",
        person_id: person,
        item_kind: "listing",
        item_id: ad,
        text_hash: `${randomUUID()}${randomUUID()}`.replaceAll("-", ""),
        home_country_code: country,
      })
      .select("id")
      .single();
    expect(check.error, "the age check").toBeNull();
    const pause = await db.from("minor_pauses").insert({
      person_id: person,
      check_id: check.data?.id,
      quote: "e2e scratch words",
      by_ai: true,
      home_country_code: country,
    });
    expect(pause.error, "the pause").toBeNull();
    const closed = await db
      .from("minor_pauses")
      .update({ closed_at: new Date().toISOString() })
      .eq("person_id", person);
    expect(closed.error, "the close").toBeNull();
    const queued = await db.rpc("erasure_queue_add", { p_person: person, p_reason: "minor" });
    expect(queued.error, "the erasure queue").toBeNull();
  }

  test("S2F1-A4 a member, and staff without the permission, are refused each staff door of the reports and the stops", async () => {
    const member = await asPerson(await freshSeller());
    const other = await scratchStaffer(reap.roles, [["listings", "view"]]);
    const nothing = randomUUID();
    const doors = [
      ["admin_listing_reports_waiting", {}],
      ["admin_listing_report_close", { p_report: nothing, p_outcome: "cleared", p_reason: REASON }],
      ["admin_account_action", { p_person: nothing, p_action: "ban", p_reason: REASON }],
      ["admin_account_action_preview", { p_person: nothing }],
      ["admin_ban_hits", {}],
      ["admin_standing_decide", { p_case: nothing, p_decision: "clear", p_reason: REASON }],
    ] as const;
    for (const [door, args] of doors) {
      for (const [who, caller] of [
        ["a member", member],
        ["staff without it", other.staff],
      ] as const) {
        expect((await caller.rpc(door, args)).error, `${door}, ${who}`).toContain(
          "permissionDenied",
        );
      }
    }
  });
});
