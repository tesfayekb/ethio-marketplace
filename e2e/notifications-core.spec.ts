import { readFileSync } from "node:fs";

import {
  ALLOW_FILE,
  AUDIT_FILE,
  EVENTS_FILE,
  pendingEvents,
  rowsOf,
} from "../scripts/conformance/notice-events";
import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson, type RestCaller } from "./helpers/door-callers";
import { aboutAd, memberPage, scopedStaffer, staffPage, unseenOf } from "./helpers/notice-paths";
import { homeIn, openPipelineMarket, pipelineMove, reviewMove } from "./helpers/screening-moves";
import {
  asked,
  freshMember,
  heldAd,
  listingRow,
  plantPolicyCode,
  reapScreening,
  refusedAd,
  scratchFreshSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
  type ScreeningSeller,
  type Staffer,
} from "./helpers/screening-paths";
import { adminClient } from "./helpers/users";

/**
 * CURSOR STAGE 2 B10 (DEC-490, REQ-038; work pack Part 3) — THE NOTIFICATIONS CORE (NTC-1..NTC-10).
 *
 * What a decision tells a person or staff, and the four doors that read it, on scratch rows. Every
 * notice is raised by the trigger on the fact it tells (the ad's status, an appeal's state): no test
 * writes a notice, an outbox row or a seen mark but through the doors, and none calls the emit.
 * Sellers are fresh accounts, so a member's counts are the test's own (INC-377); a staff reader
 * is a scratch role scoped to the test's own scratch market, so no other worker's notice reaches it
 * (G28); a market's staff notices outlive it and its code can be drawn again, so a staff count is
 * judged as a difference from before the act; a test reads the notices of its own ads by the fact
 * `listing`, never by a position of a list.
 *
 * What is proven elsewhere (LIMITS): the outbox, the job's event and the audit's event are proven by
 * the migration files' own proofs. The channel `email` ships off and no test turns it on; a browser
 * test that fails a real job three times or changes a real setting would move shared state.
 *
 * Staff notices of a scratch market stay until the 180-day prune (the reaper names no notice table;
 * the report's records ask for its line).
 */

const PERMISSION = /permission denied|row-level security/i;
const NOTE = "e2e scratch note";

/** The seven tables of the notice core, closed to every browser role. */
const TABLES = [
  "notice_events",
  "notice_channels",
  "notice_event_channels",
  "notice_audit_actions",
  "notices",
  "notice_outbox",
  "notice_seen",
] as const;

/** The four doors, each with arguments of the shape it takes. */
const DOORS: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
  ["my_notices", {}],
  ["my_notices_unseen", {}],
  ["my_notices_seen", { p_audience: "member" }],
  ["admin_screening_notices", {}],
];

/** What a caller who may read nothing is told by every table: read, write, change and remove. */
async function closedTo(caller: RestCaller, who: string): Promise<void> {
  for (const table of TABLES) {
    const read = await caller.rest(`${table}?select=*&limit=1`);
    expect(read.error, `NTC-8: ${who} read ${table}`).toMatch(PERMISSION);
    const write = await caller.rest(table, {
      method: "POST",
      body: {},
      headers: { Prefer: "return=minimal" },
    });
    expect(write.error, `NTC-8: ${who} wrote ${table}`).toMatch(PERMISSION);
    const change = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
      method: "PATCH",
      body: { created_at: "1900-01-01T00:00:00Z" },
      headers: { Prefer: "return=minimal" },
    });
    expect(change.error, `NTC-8: ${who} changed ${table}`).toMatch(PERMISSION);
    const removal = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" },
    });
    expect(removal.error, `NTC-8: ${who} removed from ${table}`).toMatch(PERMISSION);
  }
}

test.describe("NOTIFICATIONS CORE — the notices a decision tells and the doors that read them (stage 2, b10)", () => {
  const reap = screeningReap();

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  /** An ad of the seller that a person refused through the staff door: the one notice of a person's decision. */
  async function refusedByPerson(seller: ScreeningSeller, reviewer: Staffer): Promise<string> {
    const ad = await seedAd(reap, seller, "screening");
    doorAnswer(await reviewMove(reviewer.staff, ad, "rejected"), "admin_review_listing");
    return ad;
  }

  test("NTC-1 a person refuses a scratch seller's ad through the staff door: the seller holds one listing.person_decision with the decision and the ad's own title, the unseen count counts it, and marking the list read makes it seen and the count 0", async () => {
    const seller = await scratchFreshSeller(reap);
    const reviewer = await scratchStaffer(reap.roles, [["listings", "review"]]);
    const ad = await refusedByPerson(seller, reviewer);
    const stored = await adminClient()
      .from("listings")
      .select("public_id, title")
      .eq("id", ad)
      .single();
    expect(stored.error, "NTC-1: reading the ad").toBeNull();

    const me = await asPerson(seller);
    const before = memberPage(await me.rpc("my_notices"), "NTC-1 my_notices before");
    const own = aboutAd(before.items, ad);
    expect(
      own.map((notice) => [notice.event, notice.facts, notice.seen]),
      "NTC-1: the one notice of the person's decision",
    ).toEqual([["listing.person_decision", { listing: ad, decision: "refuse" }, false]]);
    expect(own[0]?.listing, "NTC-1: the ad, with its own title").toEqual({
      id: ad,
      public_id: stored.data?.public_id,
      title: stored.data?.title,
    });
    expect(before.unseen, "NTC-1: the list's own count").toBe(1);
    const counted = await me.rpc("my_notices_unseen");
    expect(counted.error, "NTC-1: the count's door").toBeNull();
    expect(counted.data, "NTC-1: the seller's one notice is counted, no staff count").toEqual({
      member: 1,
      staff: null,
    });

    const marked = await me.rpc("my_notices_seen", { p_audience: "member" });
    expect(marked.error, "NTC-1: marking the list read").toBeNull();
    expect(marked.data, "NTC-1: the mark answers its time").toEqual({
      seen_at: expect.any(String),
    });
    const after = memberPage(await me.rpc("my_notices"), "NTC-1 my_notices after");
    expect(
      aboutAd(after.items, ad).map((notice) => notice.seen),
      "NTC-1: the notice is seen",
    ).toEqual([true]);
    expect(after.unseen, "NTC-1: the list's own count after the mark").toBe(0);
    expect(
      unseenOf(await me.rpc("my_notices_unseen"), "NTC-1 the count after"),
      "NTC-1: nothing left to see",
    ).toEqual({ member: 0, staff: null });
  });

  test("NTC-2 in a scratch market with the switch on, a refusal for a fixable code alone tells the seller listing.needs_edits and one for a rule code tells listing.refused, and neither names a code", async () => {
    test.setTimeout(120_000);
    const market = await openPipelineMarket();
    reap.markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const rule = await plantPolicyCode(market, "rule");
    const seller = await scratchFreshSeller(reap);
    const toEdit = await refusedAd(reap, seller, market, [{ code: fixable, box: "title" }]);
    const toRefuse = await refusedAd(reap, seller, market, [{ code: rule, box: "title" }]);

    const list = memberPage(await (await asPerson(seller)).rpc("my_notices"), "NTC-2 my_notices");
    expect(
      aboutAd(list.items, toEdit).map((notice) => [notice.event, notice.facts]),
      "NTC-2: a fixable code alone needs edits",
    ).toEqual([["listing.needs_edits", { listing: toEdit }]]);
    expect(
      aboutAd(list.items, toRefuse).map((notice) => [notice.event, notice.facts]),
      "NTC-2: a rule code refuses",
    ).toEqual([["listing.refused", { listing: toRefuse }]]);
    const told = JSON.stringify(list.items);
    for (const code of [fixable, rule])
      expect(told, "NTC-2: no notice names a code").not.toContain(code);
  });

  test("NTC-3 in that market an ad the pipeline holds tells the seller listing.held, a staff holder of screening:decide there reads one staff.severe_hold for it, a holder of screening:view alone reads none, and a member is refused the door", async () => {
    test.setTimeout(120_000);
    const market = await openPipelineMarket();
    reap.markets.push(market);
    const seller = await scratchFreshSeller(reap);
    const ad = await heldAd(reap, seller, market);
    const decider = await scopedStaffer(reap, market, [
      ["screening", "view"],
      ["screening", "decide"],
    ]);
    const viewer = await scopedStaffer(reap, market, [["screening", "view"]]);

    const mine = memberPage(
      await (await asPerson(seller)).rpc("my_notices"),
      "NTC-3 the seller's list",
    );
    expect(
      aboutAd(mine.items, ad).map((notice) => [notice.event, notice.facts]),
      "NTC-3: the seller is told the ad is held, once",
    ).toEqual([["listing.held", { listing: ad }]]);

    const told = staffPage(
      await decider.staff.rpc("admin_screening_notices"),
      "NTC-3 the decider's list",
    );
    expect(
      aboutAd(told.items, ad).map((notice) => [notice.event, notice.country, notice.facts]),
      "NTC-3: the holder of screening:decide reads one severe hold, with the ad and nothing else",
    ).toEqual([["staff.severe_hold", market.code, { listing: ad }]]);

    const quiet = staffPage(
      await viewer.staff.rpc("admin_screening_notices"),
      "NTC-3 the viewer's list",
    );
    expect(aboutAd(quiet.items, ad), "NTC-3: screening:view alone reads none for it").toEqual([]);

    const refused = await (await asPerson(await freshMember())).rpc("admin_screening_notices");
    expect(refused.error, "NTC-3: a member without the permission").toBe("permissionDenied");
    expect(refused.data, "NTC-3: nothing is answered with the refusal").toBeNull();
  });

  test("NTC-4 in that market an ad the pipeline passes tells the seller nothing", async () => {
    test.setTimeout(120_000);
    const market = await openPipelineMarket();
    reap.markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const seller = await scratchFreshSeller(reap);
    const passed = await seedAd(reap, seller, "screening");
    await homeIn(passed, market);
    expect((await pipelineMove(passed, "pass")).applied, "NTC-4: the pass applied").toBe(true);
    expect((await listingRow(passed)).status, "NTC-4: the ad is live").toBe("active");
    // The control: the same seller's refused ad is told, so the list answers what it holds.
    const refused = await refusedAd(reap, seller, market, [{ code: fixable, box: "title" }]);

    const list = memberPage(await (await asPerson(seller)).rpc("my_notices"), "NTC-4 my_notices");
    expect(aboutAd(list.items, passed), "NTC-4: an automatic pass tells nothing").toEqual([]);
    expect(
      aboutAd(list.items, refused).map((notice) => notice.event),
      "NTC-4: the control ad is told",
    ).toEqual(["listing.needs_edits"]);
    expect(list.items, "NTC-4: the seller holds the control's notice and no other").toHaveLength(1);
  });

  test("NTC-5 a person overturning a scratch appeal tells the seller one appeal.result overturned and no listing.person_decision for that act, and a person upholding one tells upheld", async () => {
    test.setTimeout(180_000);
    const market = await openPipelineMarket();
    reap.markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const flagged = [{ code: fixable, box: "title" }];
    const decider = await scratchStaffer(reap.roles, [["screening", "decide"]]);
    const sellerA = await scratchFreshSeller(reap);
    const sellerB = await scratchFreshSeller(reap);
    const turned = await asked(reap, sellerA, market, flagged);
    const kept = await asked(reap, sellerB, market, flagged);

    doorAnswer(
      await decider.staff.rpc("admin_decide_appeal", {
        p_appeal: turned.level2,
        p_outcome: "overturned",
        p_reason: NOTE,
      }),
      "admin_decide_appeal overturned",
    );
    doorAnswer(
      await decider.staff.rpc("admin_decide_appeal", {
        p_appeal: kept.level2,
        p_outcome: "upheld",
        p_reason: NOTE,
      }),
      "admin_decide_appeal upheld",
    );

    // What each seller was told of its ad, newest first: the person's answer, the second AI's, the refusal.
    const told = (page: ReturnType<typeof memberPage>, ad: string) =>
      aboutAd(page.items, ad).map((notice) => [
        notice.event,
        notice.facts["level"] ?? null,
        notice.facts["state"] ?? null,
      ]);
    const overturned = memberPage(await turned.me.rpc("my_notices"), "NTC-5 the overturned seller");
    expect(told(overturned, turned.ad), "NTC-5: an overturned appeal").toEqual([
      ["appeal.result", "2", "overturned"],
      ["appeal.result", "1", "upheld"],
      ["listing.needs_edits", null, null],
    ]);
    const resultOfTurn = aboutAd(overturned.items, turned.ad)[0];
    expect(resultOfTurn?.facts, "NTC-5: the facts of the answer").toEqual({
      listing: turned.ad,
      appeal: turned.level2,
      level: "2",
      state: "overturned",
    });
    expect(resultOfTurn?.listing?.id, "NTC-5: the answer names the seller's own ad").toBe(
      turned.ad,
    );
    expect((await listingRow(turned.ad)).status, "NTC-5: the overturned ad is live").toBe("active");

    const upheld = memberPage(await kept.me.rpc("my_notices"), "NTC-5 the upheld seller");
    expect(told(upheld, kept.ad), "NTC-5: an upheld appeal").toEqual([
      ["appeal.result", "2", "upheld"],
      ["appeal.result", "1", "upheld"],
      ["listing.needs_edits", null, null],
    ]);
    expect((await listingRow(kept.ad)).status, "NTC-5: the upheld ad stays refused").toBe(
      "rejected",
    );
  });

  test("NTC-6 the staff holder of a held ad's market marks the staff list read: the ad's staff.severe_hold then reads seen and that holder's unseen count no longer counts it, and the seller's own seen is unchanged", async () => {
    test.setTimeout(120_000);
    const market = await openPipelineMarket();
    reap.markets.push(market);
    const seller = await scratchFreshSeller(reap);
    const decider = await scopedStaffer(reap, market, [
      ["screening", "view"],
      ["screening", "decide"],
    ]);
    // A scratch market's staff notices outlive it (INC-1589) and its code can be drawn again: the
    // holder's count is read before the hold, and the hold is judged as one more.
    const standing = unseenOf(
      await decider.staff.rpc("my_notices_unseen"),
      "NTC-6 the standing count",
    ).staff;
    if (standing === null) throw new Error("NTC-6: a holder of screening:view has a staff count");
    const ad = await heldAd(reap, seller, market);
    const me = await asPerson(seller);

    const before = staffPage(
      await decider.staff.rpc("admin_screening_notices"),
      "NTC-6 the holder's list before",
    );
    expect(
      aboutAd(before.items, ad).map((notice) => [notice.event, notice.seen]),
      "NTC-6: the severe hold stands, not yet seen",
    ).toEqual([["staff.severe_hold", false]]);
    expect(
      unseenOf(await decider.staff.rpc("my_notices_unseen"), "NTC-6 the count before"),
      "NTC-6: the hold is one more notice for the holder, and none for the holder as a member",
    ).toEqual({ member: 0, staff: standing + 1 });
    const sellerBefore = memberPage(await me.rpc("my_notices"), "NTC-6 the seller before");
    expect(
      aboutAd(sellerBefore.items, ad).map((notice) => [notice.event, notice.seen]),
      "NTC-6: the seller's notice, not yet seen",
    ).toEqual([["listing.held", false]]);
    const sellerUnseen = sellerBefore.unseen;
    expect(
      sellerUnseen,
      "NTC-6: the seller's unseen includes listing.held and standing.strike",
    ).toBe(2);

    const marked = await decider.staff.rpc("my_notices_seen", { p_audience: "staff" });
    expect(marked.error, "NTC-6: marking the staff list read").toBeNull();

    const after = staffPage(
      await decider.staff.rpc("admin_screening_notices"),
      "NTC-6 the holder's list after",
    );
    expect(
      aboutAd(after.items, ad).map((notice) => [notice.event, notice.seen]),
      "NTC-6: the severe hold is seen",
    ).toEqual([["staff.severe_hold", true]]);
    expect(after.unseen, "NTC-6: the staff list's own count after the mark").toBe(0);
    expect(
      unseenOf(await decider.staff.rpc("my_notices_unseen"), "NTC-6 the count after"),
      "NTC-6: the holder's unseen count no longer counts it",
    ).toEqual({ member: 0, staff: 0 });
    const sellerAfter = memberPage(await me.rpc("my_notices"), "NTC-6 the seller after");
    expect(
      aboutAd(sellerAfter.items, ad).map((notice) => [notice.event, notice.seen]),
      "NTC-6: the seller's own seen is unchanged",
    ).toEqual([["listing.held", false]]);
    expect(sellerAfter.unseen, "NTC-6: the seller's own count is unchanged").toBe(sellerUnseen);
  });

  test("NTC-7 paging: three notices page by two with a next, the next page holds the third and no next, a limit of 0 or 51 and another member's notice as the position answer badValue", async () => {
    test.setTimeout(180_000);
    const reviewer = await scratchStaffer(reap.roles, [["listings", "review"]]);
    const seller = await scratchFreshSeller(reap);
    const other = await scratchFreshSeller(reap);
    for (let n = 0; n < 3; n += 1) await refusedByPerson(seller, reviewer);
    await refusedByPerson(other, reviewer);
    const me = await asPerson(seller);

    // What the table holds for the seller, newest first by (created_at, id): the order the door keys on.
    const truth = await adminClient()
      .from("notices")
      .select("id")
      .eq("user_id", seller.id)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });
    expect(truth.error, "NTC-7: reading the seller's notices").toBeNull();
    const ids = (truth.data ?? []).map((row) => row.id);
    expect(ids, "NTC-7: the seller has its three notices").toHaveLength(3);

    const first = memberPage(await me.rpc("my_notices", { p_limit: 2 }), "NTC-7 first page");
    expect(
      first.items.map((notice) => notice.id),
      "NTC-7: the first page holds the two newest",
    ).toEqual(ids.slice(0, 2));
    expect(first.next, "NTC-7: more stand, so the page names the last item").toBe(ids[1]);
    expect(first.unseen, "NTC-7: the three are unseen").toBe(3);

    const second = memberPage(
      await me.rpc("my_notices", { p_limit: 2, p_before: first.next }),
      "NTC-7 second page",
    );
    expect(
      second.items.map((notice) => notice.id),
      "NTC-7: the next page holds the third",
    ).toEqual(ids.slice(2));
    expect(second.next, "NTC-7: no more stand").toBeNull();

    const strangers = await adminClient().from("notices").select("id").eq("user_id", other.id);
    expect(strangers.error, "NTC-7: reading the other member's notice").toBeNull();
    const strangerId = strangers.data?.[0]?.id;
    expect(strangers.data, "NTC-7: the other member has its one notice").toHaveLength(1);
    expect(strangerId, "NTC-7: the other member's notice has an id").toEqual(expect.any(String));
    for (const [what, args] of [
      ["a limit of 0", { p_limit: 0 }],
      ["a limit of 51", { p_limit: 51 }],
      ["another member's notice as the position", { p_before: strangerId }],
    ] as const) {
      const refused = await me.rpc("my_notices", args);
      expect(refused.error, `NTC-7: ${what}`).toBe("badValue");
      expect(refused.data, `NTC-7: ${what} answers nothing`).toBeNull();
    }
  });

  test("NTC-8 deny: a visitor executes none of the four doors, one member's list never holds another's notice, and a visitor and a member read and write none of the seven tables", async () => {
    test.setTimeout(180_000);
    const reviewer = await scratchStaffer(reap.roles, [["listings", "review"]]);
    const holder = await scratchStaffer(reap.roles, [["screening", "view"]]);
    const sellerA = await scratchFreshSeller(reap);
    const sellerB = await scratchFreshSeller(reap);
    const adA = await refusedByPerson(sellerA, reviewer);
    const adB = await refusedByPerson(sellerB, reviewer);
    const a = await asPerson(sellerA);
    const b = await asPerson(sellerB);

    const listA = memberPage(await a.rpc("my_notices"), "NTC-8 member A's list");
    const listB = memberPage(await b.rpc("my_notices"), "NTC-8 member B's list");
    expect(aboutAd(listA.items, adA), "NTC-8: A holds A's notice").toHaveLength(1);
    expect(aboutAd(listB.items, adB), "NTC-8: B holds B's notice").toHaveLength(1);
    expect(aboutAd(listA.items, adB), "NTC-8: A holds none of B's").toEqual([]);
    expect(aboutAd(listB.items, adA), "NTC-8: B holds none of A's").toEqual([]);
    const heldByB = new Set(listB.items.map((notice) => notice.id));
    expect(
      listA.items.filter((notice) => heldByB.has(notice.id)),
      "NTC-8: no notice stands in both lists",
    ).toEqual([]);

    // The controls: each door answers the caller it is for, so the refusals below are the grants'.
    expect((await a.rpc("my_notices_unseen")).error, "NTC-8: the count's control").toBeNull();
    expect(
      (await a.rpc("my_notices_seen", { p_audience: "member" })).error,
      "NTC-8: the mark's control",
    ).toBeNull();
    staffPage(
      await holder.staff.rpc("admin_screening_notices", { p_limit: 1 }),
      "NTC-8 the staff reader's control",
    );
    const visitor = await asAnonymous();
    for (const [name, args] of DOORS) {
      const refused = await visitor.rpc(name, args);
      expect(refused.error ?? "", `NTC-8: a visitor called ${name}`).toMatch(PERMISSION);
    }

    const service = adminClient();
    for (const table of TABLES) {
      const control = await service.from(table).select("*").limit(1);
      expect(control.error, `NTC-8: the service role reads ${table}`).toBeNull();
    }
    await closedTo(visitor, "a visitor");
    await closedTo(a, "a member");
  });

  test("NTC-9 marking an audience of no name answers badValue and writes nothing, and a member's unseen count answers staff null", async () => {
    const member = await freshMember();
    const me = await asPerson(member);

    const refused = await me.rpc("my_notices_seen", { p_audience: "other" });
    expect(refused.error, "NTC-9: an audience of no name").toBe("badValue");
    expect(refused.data, "NTC-9: nothing is answered with the refusal").toBeNull();
    const marks = await adminClient()
      .from("notice_seen")
      .select("audience")
      .eq("user_id", member.id);
    expect(marks.error, "NTC-9: reading the member's marks").toBeNull();
    expect(marks.data, "NTC-9: the refused mark wrote nothing").toEqual([]);

    // The control: the same door takes an audience that has a name and writes the member's one row.
    const taken = await me.rpc("my_notices_seen", { p_audience: "member" });
    expect(taken.error, "NTC-9: the control mark").toBeNull();
    const control = await adminClient()
      .from("notice_seen")
      .select("audience")
      .eq("user_id", member.id);
    expect(control.error, "NTC-9: reading the control's marks").toBeNull();
    expect(control.data, "NTC-9: the control wrote the member's own row").toEqual([
      { audience: "member" },
    ]);

    const unseen = await me.rpc("my_notices_unseen");
    expect(unseen.error, "NTC-9: the count's door").toBeNull();
    expect(unseen.data, "NTC-9: a member holds no staff count").toEqual({
      member: 0,
      staff: null,
    });
  });

  test("NTC-10 the rows of notice_events equal the events file and the rows of notice_audit_actions equal the yes-lines of the audit-actions file", async () => {
    const service = adminClient();
    const events = rowsOf(readFileSync(EVENTS_FILE, "utf8")).map(({ cells }) => cells.join(" | "));
    expect(events.length, "NTC-10: the events file lists events").toBeGreaterThan(0);
    const stored = await service.from("notice_events").select("event, audience, resource, action");
    expect(stored.error, "NTC-10: reading notice_events").toBeNull();
    // INC-1675: an event ahead of its lists has its row and is held by its allowance line alone
    const pending = pendingEvents(readFileSync(ALLOW_FILE, "utf8"));
    for (const event of pending)
      expect(
        (stored.data ?? []).filter((row) => row.event === event),
        `NTC-10: ${event}, ahead of its lists, has its row`,
      ).toHaveLength(1);
    const rows = (stored.data ?? [])
      .filter((row) => !pending.includes(row.event))
      .map(
        (row) =>
          `${row.event} | ${row.audience} | ${row.resource === null ? "-" : `${row.resource}:${row.action}`}`,
      );
    expect(rows.sort(), "NTC-10: the table holds the events file's rows").toEqual(
      [...events].sort(),
    );

    const yes = rowsOf(readFileSync(AUDIT_FILE, "utf8"))
      .filter(({ cells }) => cells[1] === "yes")
      .map(({ cells }) => cells[0] ?? "");
    expect(yes.length, "NTC-10: the audit-actions file has yes-lines").toBeGreaterThan(0);
    const actions = await service.from("notice_audit_actions").select("action");
    expect(actions.error, "NTC-10: reading notice_audit_actions").toBeNull();
    expect(
      (actions.data ?? []).map((row) => row.action).sort(),
      "NTC-10: the table holds the yes-lines",
    ).toEqual([...yes].sort());
  });
});
