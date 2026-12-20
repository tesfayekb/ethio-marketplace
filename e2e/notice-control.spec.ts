import { readFileSync } from "node:fs";
import { ALLOW_FILE, pendingEvents } from "../scripts/conformance/notice-events";
import { expect, test } from "./fixtures";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import { aboutAd, scopedStaffer } from "./helpers/notice-paths";
import {
  controlAuditCount,
  controlOf,
  EVENT_CONTROL,
  fileEvents,
  GROUP_WORDS,
  matrixOf,
  noticeIdsOf,
  panelCounts,
  panelPage,
  PANEL_WORDS,
  prefsColumnOf,
  prefsOf,
  PRIORITY_WORDS,
  reviewerRefusedAd,
  seenMarksOf,
} from "./helpers/notice-panel-paths";
import { openPipelineMarket } from "./helpers/screening-moves";
import {
  freshMember,
  heldAd,
  reapScreening,
  scratchFreshSeller,
  scratchStaffer,
  screeningReap,
} from "./helpers/screening-paths";
import { adminClient } from "./helpers/users";

/**
 * CURSOR STAGE 3 A1 (DEC-659, DEC-664, DEC-686) — THE NOTICE CONTROL DATA AND ITS DOORS (NCT-1..NCT-7).
 *
 * What each panel reads and marks of its own notices, what a person reads and sets of their own
 * notice settings, and what the control page reads and refuses, on scratch rows. Every notice is
 * raised by the trigger on the fact it tells: no test writes a notice, an outbox row or a seen mark
 * but through the doors, and none calls the emit. Sellers are fresh accounts, so a member's counts
 * are the test's own (INC-377); a staff reader of a market is a scratch role scoped to the test's own
 * scratch market (G28); a market's staff notices outlive it and its code can be drawn again, so a
 * staff count is judged as a difference from before the act; a test reads the notices of its own ads
 * by the fact `listing`, never by a position of a list.
 *
 * What is proven elsewhere (LIMITS): the three setters' effects, the emit's obedience to the switches
 * and a mutable setting are proven by the migration files' own proofs on scratch rows. The events
 * and the channel `email` are real reference rows (G27): no test switches one, so this file asserts
 * the setters' refusals alone, and calls them with a value as it stands whenever a refusal is
 * reached past the gate, so a call that were answered would still write nothing. The outbox stays
 * unproven in a browser lane until the sender's own task.
 */

/** What a caller with no grant is told by the data API. */
const PERMISSION = /permission denied/i;

/** The five doors a person calls on their own notices, each with arguments of the shape it takes. */
const PERSON_DOORS: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
  ["my_unseen", {}],
  ["my_panel_notices", { p_panel: "selling" }],
  ["my_panel_seen", { p_panel: "selling" }],
  ["my_notice_prefs", {}],
  ["my_notice_pref_set", { p_event: "listing.refused", p_channel: "email", p_on: false }],
];

/**
 * The four doors of the control page, each with arguments that change nothing when the gate is
 * passed: the locked event stays on at its priority, and the channel is switched to its own value.
 */
const CONTROL_DOORS: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
  ["admin_notice_matrix", {}],
  [
    "admin_notice_event_set",
    { p_event: "listing.refused", p_enabled: true, p_priority: "important" },
  ],
  [
    "admin_notice_event_channel_set",
    { p_event: "listing.refused", p_channel: "email", p_enabled: true },
  ],
  ["admin_notice_channel_set", { p_channel: "email", p_enabled: false }],
];

const NONE = "e2e-nct-none";

test.describe("NOTICE CONTROL — the panels' notices, a person's settings and the control page's doors (stage 3, a1)", () => {
  const reap = screeningReap();

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  test("NCT-1 a person refuses a scratch seller's ad through the staff door: the seller's my_unseen counts one more under selling and no more under account, its admin is null, and marking selling read makes it 0 and leaves the member mark as it was", async () => {
    const seller = await scratchFreshSeller(reap);
    const reviewer = await scratchStaffer(reap.roles, [["listings", "review"]]);
    const me = await asPerson(seller);

    // A member mark older than the notice: a panel's mark must leave it exactly as it stands.
    const member = await me.rpc("my_notices_seen", { p_audience: "member" });
    expect(member.error, "NCT-1: the member mark").toBeNull();
    const memberMarks = await seenMarksOf(seller.id);
    expect(
      memberMarks.map(([audience]) => audience),
      "NCT-1: the one mark so far is the member's",
    ).toEqual(["member"]);

    const before = panelCounts(await me.rpc("my_unseen"), "NCT-1 my_unseen before");
    expect(before.admin, "NCT-1: a seller reads no staff notice").toBeNull();

    await reviewerRefusedAd(reap, seller, reviewer);
    const counted = panelCounts(await me.rpc("my_unseen"), "NCT-1 my_unseen after the refusal");
    expect(counted, "NCT-1: one more under selling, none more under account, admin null").toEqual({
      account: before.account,
      selling: before.selling + 1,
      admin: null,
    });

    const marked = await me.rpc("my_panel_seen", { p_panel: "selling" });
    expect(marked.error, "NCT-1: marking selling read").toBeNull();
    expect(marked.data, "NCT-1: the mark answers its time").toEqual({
      seen_at: expect.any(String),
    });
    expect(
      panelCounts(await me.rpc("my_unseen"), "NCT-1 my_unseen after the mark"),
      "NCT-1: selling is 0 and account is as it was",
    ).toEqual({ account: before.account, selling: 0, admin: null });

    const marks = await seenMarksOf(seller.id);
    expect(
      marks.filter(([audience]) => audience === "member"),
      "NCT-1: the member row is as it was",
    ).toEqual(memberMarks);
    expect(
      marks.map(([audience]) => audience),
      "NCT-1: the panel's own row joined the member's, and no other panel's",
    ).toEqual(["member", "selling"]);
  });

  test("NCT-2 that notice through my_panel_notices('selling') holds group ads, priority important, the ad's own title and no country; the account panel does not hold it; a group of ads keeps it and one of account drops it; a bad panel, a bad group, a limit of 0 or 51 and another member's notice as the position each answer badValue", async () => {
    const reviewer = await scratchStaffer(reap.roles, [["listings", "review"]]);
    const seller = await scratchFreshSeller(reap);
    const other = await scratchFreshSeller(reap);
    const ad = await reviewerRefusedAd(reap, seller, reviewer);
    await reviewerRefusedAd(reap, other, reviewer);
    const stored = await adminClient()
      .from("listings")
      .select("public_id, title")
      .eq("id", ad)
      .single();
    expect(stored.error, "NCT-2: reading the ad").toBeNull();
    const me = await asPerson(seller);

    const selling = panelPage(
      await me.rpc("my_panel_notices", { p_panel: "selling" }),
      "NCT-2 selling",
    );
    const own = aboutAd(selling.items, ad);
    expect(
      own.map((notice) => [notice.event, notice.group, notice.priority, notice.country]),
      "NCT-2: the one notice of the person's decision, with its group and priority",
    ).toEqual([["listing.person_decision", "ads", "important", null]]);
    expect(own[0]?.listing, "NCT-2: the ad, with its own title").toEqual({
      id: ad,
      public_id: stored.data?.public_id,
      title: stored.data?.title,
    });

    const account = panelPage(
      await me.rpc("my_panel_notices", { p_panel: "account" }),
      "NCT-2 account",
    );
    expect(aboutAd(account.items, ad), "NCT-2: the account panel does not hold it").toEqual([]);
    const kept = panelPage(
      await me.rpc("my_panel_notices", { p_panel: "selling", p_group: "ads" }),
      "NCT-2 group ads",
    );
    expect(aboutAd(kept.items, ad), "NCT-2: the group ads keeps it").toHaveLength(1);
    const dropped = panelPage(
      await me.rpc("my_panel_notices", { p_panel: "selling", p_group: "account" }),
      "NCT-2 group account",
    );
    expect(aboutAd(dropped.items, ad), "NCT-2: the group account drops it").toEqual([]);

    const strangers = await noticeIdsOf(other.id);
    expect(strangers, "NCT-2: the other member has its one notice").toHaveLength(1);
    for (const [what, args] of [
      ["a panel of no name", { p_panel: "other" }],
      ["a group of no name", { p_panel: "selling", p_group: "other" }],
      ["a limit of 0", { p_panel: "selling", p_limit: 0 }],
      ["a limit of 51", { p_panel: "selling", p_limit: 51 }],
      ["another member's notice as the position", { p_panel: "selling", p_before: strangers[0] }],
    ] as const) {
      const refused = await me.rpc("my_panel_notices", args);
      expect(refused.error, `NCT-2: ${what}`).toBe("badValue");
      expect(refused.data, `NCT-2: ${what} answers nothing`).toBeNull();
    }
  });

  test("NCT-3 in a scratch market with the switch on, an ad the pipeline holds: a staff holder of screening:decide there reads its staff.severe_hold through my_panel_notices('admin') with the market's country, my_unseen counts it under admin, my_panel_seen('admin') reads it seen, and a member's admin list is empty", async () => {
    const market = await openPipelineMarket();
    reap.markets.push(market);
    const seller = await scratchFreshSeller(reap);
    const decider = await scopedStaffer(reap, market, [
      ["screening", "view"],
      ["screening", "decide"],
    ]);
    // A scratch market's staff notices outlive it (INC-1589) and its code can be drawn again: the
    // holder's count is read before the hold, and the hold is judged as one more.
    const standing = panelCounts(await decider.staff.rpc("my_unseen"), "NCT-3 the standing count");
    if (standing.admin === null)
      throw new Error("NCT-3: a holder of screening:view has an admin count");
    const ad = await heldAd(reap, seller, market);

    const told = panelPage(
      await decider.staff.rpc("my_panel_notices", { p_panel: "admin" }),
      "NCT-3 the decider's admin list",
    );
    expect(
      aboutAd(told.items, ad).map((notice) => [
        notice.event,
        notice.group,
        notice.priority,
        notice.country,
        notice.listing,
        notice.seen,
      ]),
      "NCT-3: the holder reads one severe hold for the ad, in its market, not yet seen",
    ).toEqual([["staff.severe_hold", "staff", "urgent", market.code, null, false]]);
    expect(
      panelCounts(await decider.staff.rpc("my_unseen"), "NCT-3 the count before"),
      "NCT-3: the hold is one more under admin and none under the member panels",
    ).toEqual({ account: 0, selling: 0, admin: standing.admin + 1 });

    const marked = await decider.staff.rpc("my_panel_seen", { p_panel: "admin" });
    expect(marked.error, "NCT-3: marking the admin panel read").toBeNull();
    const after = panelPage(
      await decider.staff.rpc("my_panel_notices", { p_panel: "admin" }),
      "NCT-3 the decider's admin list after the mark",
    );
    expect(
      aboutAd(after.items, ad).map((notice) => [notice.event, notice.seen]),
      "NCT-3: the severe hold is seen",
    ).toEqual([["staff.severe_hold", true]]);
    expect(after.unseen, "NCT-3: the admin list's own count after the mark").toBe(0);
    expect(
      panelCounts(await decider.staff.rpc("my_unseen"), "NCT-3 the count after"),
      "NCT-3: the holder's admin count no longer counts it",
    ).toEqual({ account: 0, selling: 0, admin: 0 });

    // The control: the seller was told its ad is held, so a list that answers nothing is the scope's.
    const me = await asPerson(seller);
    const mine = panelPage(
      await me.rpc("my_panel_notices", { p_panel: "selling" }),
      "NCT-3 the seller's selling list",
    );
    expect(
      aboutAd(mine.items, ad).map((notice) => notice.event),
      "NCT-3: the seller is told the ad is held",
    ).toEqual(["listing.held"]);
    expect(
      panelPage(
        await me.rpc("my_panel_notices", { p_panel: "admin" }),
        "NCT-3 the member's admin list",
      ),
      "NCT-3: a member's admin list is empty",
    ).toEqual({ items: [], next: null, unseen: 0 });
  });

  test("NCT-4 my_notice_prefs for a member lists the five member events with their group, priority and panel and no channel while email is off, and no staff switch; a fixed row answers notEditable, an unknown event, an unknown channel and the staff word each badValue, and the column is unchanged; a staff holder's staff switch is stored off and removed on", async () => {
    const member = await freshMember();
    const me = await asPerson(member);

    const memberEvents = fileEvents().filter(({ audience }) => audience === "member");
    expect(memberEvents.length, "NCT-4: the events file lists member events").toBeGreaterThan(0);
    const prefs = prefsOf(await me.rpc("my_notice_prefs"), "NCT-4 the member's settings");
    // INC-1675: an event ahead of its lists is listed by the door and read here by its allowance line alone
    const pending = pendingEvents(readFileSync(ALLOW_FILE, "utf8"));
    expect(
      prefs.events
        .filter(({ event }) => !pending.includes(event))
        .map(({ event, group, priority, panel, channels }) => [
          event,
          group,
          priority,
          panel,
          channels,
        ]),
      "NCT-4: each member event with its control data and no channel while email is off",
    ).toEqual(
      memberEvents.map(({ event }) => {
        const control = controlOf(event);
        return [event, control.group, control.priority, control.panel, []];
      }),
    );
    expect(prefs.staff, "NCT-4: a member has no staff switch").toBeNull();
    expect(await prefsColumnOf(member.id), "NCT-4: a new account holds no setting").toEqual({});

    for (const [what, args, code] of [
      [
        "a fixed row",
        { p_event: "listing.refused", p_channel: "email", p_on: false },
        "notEditable",
      ],
      ["an unknown event", { p_event: NONE, p_channel: "email", p_on: false }, "badValue"],
      [
        "an unknown channel",
        { p_event: "listing.refused", p_channel: NONE, p_on: false },
        "badValue",
      ],
      [
        "the staff word from a member",
        { p_event: "staff", p_channel: "email", p_on: false },
        "badValue",
      ],
    ] as const) {
      const refused = await me.rpc("my_notice_pref_set", args);
      expect(refused.error, `NCT-4: ${what}`).toBe(code);
      expect(refused.data, `NCT-4: ${what} answers nothing`).toBeNull();
      expect(await prefsColumnOf(member.id), `NCT-4: ${what} left the column as it was`).toEqual(
        {},
      );
    }

    const holder = await scratchStaffer(reap.roles, [["screening", "view"]]);
    const held = prefsOf(
      await holder.staff.rpc("my_notice_prefs"),
      "NCT-4 the staff holder's settings",
    );
    expect(
      held.staff,
      "NCT-4: a staff holder has the one staff switch, with no channel while email is off",
    ).toEqual({ channels: [] });
    const off = await holder.staff.rpc("my_notice_pref_set", {
      p_event: "staff",
      p_channel: "email",
      p_on: false,
    });
    expect(off.error, "NCT-4: the staff switch off").toBeNull();
    expect(off.data, "NCT-4: the switch answers its three names").toEqual({
      event: "staff",
      channel: "email",
      on: false,
    });
    expect(await prefsColumnOf(holder.id), "NCT-4: the key is stored").toEqual({
      staff: { email: false },
    });
    const on = await holder.staff.rpc("my_notice_pref_set", {
      p_event: "staff",
      p_channel: "email",
      p_on: true,
    });
    expect(on.error, "NCT-4: the staff switch on").toBeNull();
    expect(await prefsColumnOf(holder.id), "NCT-4: the key is removed").toEqual({});
  });

  test("NCT-5 a staff user holding services:view reads admin_notice_matrix with the eight events' control data and the channel email off; a member and a staff user without the permission are refused; a holder of services:manage after the step-up is refused a locked event's switch-off, an unknown name and a value as it stands, and the matrix reads as before; a holder of services:view alone is refused each setter", async () => {
    const viewer = await scratchStaffer(reap.roles, [["services", "view"]]);
    const manager = await scratchStaffer(reap.roles, [
      ["services", "manage"],
      ["services", "view"],
    ]);
    const plain = await scratchStaffer(reap.roles, [["screening", "view"]]);
    const member = await asPerson(await freshMember());
    const audits = await controlAuditCount();

    const matrix = matrixOf(await viewer.staff.rpc("admin_notice_matrix"), "NCT-5 the matrix");
    const channel = matrix.channels.filter((entry) => entry.channel === "email");
    expect(channel, "NCT-5: the channel email is listed once").toHaveLength(1);
    expect(channel[0]?.enabled, "NCT-5: the channel email ships off").toBe(false);
    const events = fileEvents();
    expect(
      matrix.events.map(({ event }) => event).filter((event) => EVENT_CONTROL.has(event)),
      "NCT-5: the events come sorted by their key",
    ).toEqual(events.map(({ event }) => event));
    for (const { event, audience, permission } of events) {
      const rows = matrix.events.filter((entry) => entry.event === event);
      expect(rows, `NCT-5: ${event} is listed once`).toHaveLength(1);
      const control = controlOf(event);
      expect(rows[0], `NCT-5: ${event}'s control data`).toMatchObject({
        audience,
        group: control.group,
        priority: control.priority,
        panel: control.panel,
        enabled: true,
        locked: control.locked,
        permission,
      });
      expect(rows[0]?.channels, `NCT-5: ${event}'s channel row`).toContainEqual({
        channel: "email",
        enabled: true,
        may_mute: control.may_mute,
      });
    }

    for (const [who, caller] of [
      ["a member", member],
      ["a staff user without the permission", plain.staff],
    ] as const) {
      const refused = await caller.rpc("admin_notice_matrix");
      expect(refused.error, `NCT-5: ${who} reads the matrix`).toBe("permissionDenied");
      expect(refused.data, `NCT-5: ${who} is answered nothing`).toBeNull();
    }

    const locked = matrix.events.filter((entry) => entry.event === "listing.refused");
    const standing = locked[0];
    if (standing === undefined) throw new Error("NCT-5: listing.refused is a real event");
    expect(standing.locked, "NCT-5: the event the refusals reach is locked").toBe(true);
    for (const [what, door, args, code] of [
      [
        "a locked event's switch-off",
        "admin_notice_event_set",
        { p_event: "listing.refused", p_enabled: false, p_priority: "important" },
        "notEditable",
      ],
      [
        "an unknown event",
        "admin_notice_event_set",
        { p_event: NONE, p_enabled: true, p_priority: "important" },
        "badValue",
      ],
      [
        "a priority of no name",
        "admin_notice_event_set",
        { p_event: "listing.refused", p_enabled: true, p_priority: NONE },
        "badValue",
      ],
      [
        "an unknown channel of an event",
        "admin_notice_event_channel_set",
        { p_event: "listing.refused", p_channel: NONE, p_enabled: true },
        "badValue",
      ],
      [
        "an unknown channel",
        "admin_notice_channel_set",
        { p_channel: NONE, p_enabled: true },
        "badValue",
      ],
      [
        "an event's values as they stand",
        "admin_notice_event_set",
        { p_event: "listing.refused", p_enabled: standing.enabled, p_priority: standing.priority },
        "nothingChanged",
      ],
      [
        "an event's channel as it stands",
        "admin_notice_event_channel_set",
        { p_event: "listing.refused", p_channel: "email", p_enabled: true },
        "nothingChanged",
      ],
      [
        "a channel as it stands",
        "admin_notice_channel_set",
        { p_channel: "email", p_enabled: false },
        "nothingChanged",
      ],
    ] as const) {
      const answered = await manager.staff.rpc(door, args);
      expect(answered.error, `NCT-5: ${what}`).toBe(code);
      expect(answered.data, `NCT-5: ${what} answers nothing`).toBeNull();
    }
    expect(
      matrixOf(await manager.staff.rpc("admin_notice_matrix"), "NCT-5 the matrix after").events,
      "NCT-5: every event reads as before",
    ).toEqual(matrix.events);

    for (const [door, args] of CONTROL_DOORS.slice(1)) {
      const answered = await viewer.staff.rpc(door, args);
      expect(answered.error, `NCT-5: a holder of services:view alone called ${door}`).toBe(
        "permissionDenied",
      );
      expect(answered.data, `NCT-5: ${door} answers nothing`).toBeNull();
    }
    expect(await controlAuditCount(), "NCT-5: no refusal wrote an audit row").toBe(audits);
  });

  test("NCT-6 deny: a visitor executes none of the nine doors, a member's control doors answer permissionDenied, and one member's panel list never holds another member's notice", async () => {
    const reviewer = await scratchStaffer(reap.roles, [["listings", "review"]]);
    const sellerA = await scratchFreshSeller(reap);
    const sellerB = await scratchFreshSeller(reap);
    const adA = await reviewerRefusedAd(reap, sellerA, reviewer);
    const adB = await reviewerRefusedAd(reap, sellerB, reviewer);
    const a = await asPerson(sellerA);
    const b = await asPerson(sellerB);

    const listA = panelPage(
      await a.rpc("my_panel_notices", { p_panel: "selling" }),
      "NCT-6 member A's selling list",
    );
    const listB = panelPage(
      await b.rpc("my_panel_notices", { p_panel: "selling" }),
      "NCT-6 member B's selling list",
    );
    expect(aboutAd(listA.items, adA), "NCT-6: A holds A's notice").toHaveLength(1);
    expect(aboutAd(listB.items, adB), "NCT-6: B holds B's notice").toHaveLength(1);
    expect(aboutAd(listA.items, adB), "NCT-6: A holds none of B's").toEqual([]);
    expect(aboutAd(listB.items, adA), "NCT-6: B holds none of A's").toEqual([]);
    const heldByB = new Set(listB.items.map((notice) => notice.id));
    expect(
      listA.items.filter((notice) => heldByB.has(notice.id)),
      "NCT-6: no notice stands in both lists",
    ).toEqual([]);
    for (const panel of ["account", "admin"] as const) {
      const other = panelPage(
        await a.rpc("my_panel_notices", { p_panel: panel }),
        `NCT-6 member A's ${panel} list`,
      );
      expect(aboutAd(other.items, adB), `NCT-6: A's ${panel} list holds none of B's`).toEqual([]);
    }

    // The controls: each door answers the caller it is for, so the refusals below are the grants'.
    expect((await a.rpc("my_unseen")).error, "NCT-6: the count's control").toBeNull();
    expect(
      (await a.rpc("my_panel_seen", { p_panel: "selling" })).error,
      "NCT-6: the mark's control",
    ).toBeNull();
    expect((await a.rpc("my_notice_prefs")).error, "NCT-6: the settings' control").toBeNull();
    expect(
      (
        await a.rpc("my_notice_pref_set", {
          p_event: "listing.refused",
          p_channel: "email",
          p_on: false,
        })
      ).error,
      "NCT-6: the setter's control reaches its own refusal",
    ).toBe("notEditable");
    for (const [door, args] of CONTROL_DOORS) {
      const reached = await a.rpc(door, args);
      expect(reached.error, `NCT-6: a member reached ${door}`).toBe("permissionDenied");
    }

    const visitor = await asAnonymous();
    for (const [door, args] of [...PERSON_DOORS, ...CONTROL_DOORS]) {
      const refused = await visitor.rpc(door, args);
      expect(refused.error ?? "", `NCT-6: a visitor called ${door}`).toMatch(PERMISSION);
      expect(refused.data, `NCT-6: ${door} answers a visitor nothing`).toBeNull();
    }
  });

  test("NCT-7 the rows of notice_events hold, for every event of the events file, a group, a priority and a panel of contract 1's words, and every row of notice_event_channels is enabled", async () => {
    const service = adminClient();
    const events = fileEvents();
    expect(events.length, "NCT-7: the events file lists events").toBeGreaterThan(0);
    const stored = await service
      .from("notice_events")
      .select("event, audience, grp, priority, panel, locked");
    expect(stored.error, "NCT-7: reading notice_events").toBeNull();
    const panelsOf = new Map([
      ["staff", ["admin"]],
      ["member", ["account", "selling"]],
    ]);
    for (const { event, audience } of events) {
      const rows = (stored.data ?? []).filter((row) => row.event === event);
      expect(rows, `NCT-7: ${event} is one row`).toHaveLength(1);
      const [row] = rows;
      expect(GROUP_WORDS, `NCT-7: ${event}'s group`).toContain(row?.grp);
      expect(PRIORITY_WORDS, `NCT-7: ${event}'s priority`).toContain(row?.priority);
      expect(PANEL_WORDS, `NCT-7: ${event}'s panel`).toContain(row?.panel);
      expect(panelsOf.get(audience), `NCT-7: ${event}'s panel fits its audience`).toContain(
        row?.panel,
      );
      const control = controlOf(event);
      expect(
        { group: row?.grp, priority: row?.priority, panel: row?.panel, locked: row?.locked },
        `NCT-7: ${event} holds contract 1's values`,
      ).toEqual({
        group: control.group,
        priority: control.priority,
        panel: control.panel,
        locked: control.locked,
      });
    }

    const channels = await service.from("notice_event_channels").select("event, channel, enabled");
    expect(channels.error, "NCT-7: reading notice_event_channels").toBeNull();
    expect(channels.data?.length, "NCT-7: the table holds channel rows").toBeGreaterThan(0);
    // INC-1675: an event ahead of its lists keeps its e-mail row disabled until its lane lands
    const pending = pendingEvents(readFileSync(ALLOW_FILE, "utf8"));
    expect(
      (channels.data ?? []).filter((row) => !row.enabled && !pending.includes(row.event)),
      "NCT-7: every event-channel row of a listed event is enabled",
    ).toEqual([]);
    for (const event of pending)
      expect(
        (channels.data ?? [])
          .filter((row) => row.event === event)
          .map(({ channel, enabled }) => [channel, enabled]),
        `NCT-7: ${event}, ahead of its lists, has its e-mail row disabled`,
      ).toEqual([["email", false]]);
  });
});
