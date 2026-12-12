import { expect, test } from "./fixtures";
import { destroyCountry, readCountry } from "./helpers/countries";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson, type RestCaller } from "./helpers/door-callers";
import { destroyListingsOf, RUN, rand } from "./helpers/posting";
import { projectLayoutOf } from "./helpers/layout";
import { inOneWindow } from "./helpers/rate-window";
import { screeningTables } from "./helpers/screening-tables";
import {
  appealsOf,
  freshMember,
  jobsOf,
  listingRow,
  plantMarketDial,
  plantPolicyCode,
  plantRefusals,
  plantUpheldAnswer,
  plantVerdict,
  reapScreening,
  scratchFreshSeller,
  scratchMarket,
  scratchSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
  verdictsOf,
  type ScreeningSeller,
} from "./helpers/screening-paths";
import { SCRATCH_PREFIXES } from "./helpers/scratch";
import {
  cleanAnswer,
  flagAnswer,
  JUDGE_RULES_VERSION,
  runTestWorkerUntil,
  type JudgeCall,
  type JudgeMaterial,
  type JudgeScript,
} from "./helpers/screening-judge";
import {
  harmlessItem,
  sealedMarket,
  SET_LANGUAGE,
  setTag,
  testPhoto,
  testPhotoBytes,
  testRowsOf,
} from "./helpers/screening-test-sets";
import {
  claimOne,
  homeIn,
  jobFirst,
  openPipelineMarket,
  pipelineMove,
  reviewMove,
  scratchReviewer,
  type PipelineMarket,
  type PlantedRead,
} from "./helpers/screening-moves";
import { photosOf, photosShownOf, plantPhoto } from "./helpers/screening-photos";
import { removeScratchMarketRows } from "./helpers/scratch-market-rows";
import { asStaff } from "./helpers/staff-factor";
import { pooledSuperAdmin } from "./helpers/ui";
import { adminClient, leaseUser } from "./helpers/users";

/**
 * CURSOR STAGE 2 A1 (DEC-550, DEC-551, DEC-553, DEC-554) — THE BASE OF AUTOMATIC SCREENING (SCP-1..SCP-7).
 *
 * Through the harness's three clients — the service role, the anonymous visitor and a signed-in member:
 * the new tables are closed to both browser roles (SCP-1); the worker's doors and helpers refuse both
 * (SCP-2); a member's publish makes one job in the same save and a text edit of the live ad makes the
 * next (SCP-3); the worker's three doors in shadow leave the ad in review with its verdicts and its job
 * `shadow` (SCP-4); in a scratch market with its own `auto_decide.listing` row on, a recorded refuse and
 * a recorded hold move an ad, and the service role's own move with no verdict is refused and changes
 * nothing (SCP-5); a verdict is final (SCP-6); the pin door of a live ad moves the pin, refuses a changed
 * place line and takes a cleared one (SCP-7, INC-1468 and DEC-554). The photos the upload check
 * doubted (Stage 2 B6, DEC-611, SDP-9..SDP-12): the claim names each one and its card; the record door
 * takes a `photos` code only at the second judge's pass and only for a doubted photo; a live second-judge
 * pass whose fit holds the photos word shows the doubted photos it did not name; the shadow branch shows none.
 *
 * Scratch rows only, removed in `afterEach` (J3). A site dial row is never written: the switch is a
 * scratch market's own row (e2e/helpers/screening-moves.ts, which holds both ways of moving an ad).
 */

const NIL = "00000000-0000-0000-0000-000000000000";
const PERMISSION = /permission denied|row-level security/i;

/**
 * Every table the pipeline made, closed to every browser role: read from the migrations (INC-1575),
 * so a table a later part adds joins SCP-1 without a line here.
 */
const NEW_TABLES = screeningTables();

/** The worker's doors and the helpers beneath them, each with arguments of its own shape. */
const WORKER_FUNCTIONS: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
  ["screening_claim", { p_limit: 1, p_rules_version: "x" }],
  [
    "screening_record",
    { p_job: NIL, p_claim: NIL, p_fingerprint: "0".repeat(64), p_pass: "rules", p_answer: {} },
  ],
  ["screening_apply", { p_job: NIL, p_claim: NIL }],
  ["screening_gate", { p_kind: "listing", p_item: NIL, p_new_status: "active" }],
  [
    "screening_person_verdict",
    { p_kind: "listing", p_item: NIL, p_decision: "pass", p_reviewer: NIL },
  ],
  ["screening_enqueue", { p_kind: "listing", p_item: NIL }],
  ["screening_material", { p_kind: "listing", p_item: NIL }],
  ["screening_fingerprint", { p_kind: "listing", p_item: NIL }],
  ["screening_fingerprint_of", { p_material: {} }],
  ["screening_item_country", { p_kind: "listing", p_item: NIL }],
  [
    "screening_route_core",
    { p_pass: "rules", p_codes: [], p_earlier: [], p_risk: null, p_forced: false, p_country: "XX" },
  ],
  ["screening_rulebook", { p_country: "XX" }],
  ["screening_wordlist", { p_country: "XX" }],
  ["screening_answer_read", { p_pass: "rules", p_answer: {}, p_country: "XX", p_photos: [] }],
  ["screening_dial", { p_dial: "auto_decide.listing" }],
  ["screening_language_proven", { p_language: "en", p_country: "XX", p_rules_version: "x" }],
  ["screening_decision_status", { p_decision: "pass" }],
  ["screening_status_decision", { p_status: "active" }],
  ["screening_codes_ok", { p_codes: [] }],
  ["screening_test_args", { p_lang: "en", p_country: "XX", p_kind: "test", p_reason: "x" }],
  ["screening_test_photo_decode", { p_mime: "image/png", p_data: "" }],
  ["screening_test_marks_sealed", { p_country: "XX" }],
  ["screening_test_material_ok", { p_material: {} }],
  ["screening_test_abandon", { p_run: NIL }],
  ["screening_test_close", { p_run: NIL }],
  ["screening_test_claim", { p_limit: 1, p_rules_version: "x" }],
  [
    "screening_test_record",
    { p_job: NIL, p_fingerprint: "0".repeat(64), p_pass: "rules", p_answer: {}, p_claim: NIL },
  ],
  ["screening_test_apply", { p_job: NIL, p_claim: NIL }],
  ["screening_test_photos", { p_job: NIL, p_claim: NIL }],
];

test.describe("SCREENING PIPELINE — the base (stage 2, part 1)", () => {
  // One collector for the file's scratch rows (the shared screening helpers' own): the sellers whose
  // ads go, the markets with their switches, the roles, the places and the category branches.
  const reap = screeningReap();
  const { roles, markets } = reap;

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  type Seller = ScreeningSeller;

  async function refusedOn(caller: RestCaller, who: string) {
    for (const table of NEW_TABLES) {
      const read = await caller.rest(`${table}?select=*&limit=1`);
      expect(read.error, `SCP-1: ${who} read ${table}`).toMatch(PERMISSION);
      const write = await caller.rest(table, {
        method: "POST",
        body: {},
        headers: { Prefer: "return=minimal" },
      });
      expect(write.error, `SCP-1: ${who} wrote ${table}`).toMatch(PERMISSION);
      const change = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
        method: "PATCH",
        body: { created_at: "1900-01-01T00:00:00Z" },
        headers: { Prefer: "return=minimal" },
      });
      expect(change.error, `SCP-1: ${who} changed ${table}`).toMatch(PERMISSION);
      const removal = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      });
      expect(removal.error, `SCP-1: ${who} removed from ${table}`).toMatch(PERMISSION);
    }
    // The verdicts table is older than this part: it may answer a read with no rows, and never a write.
    const verdicts = await caller.rest("screening_verdicts?select=id&limit=1");
    expect(
      verdicts.error !== null || (Array.isArray(verdicts.data) && verdicts.data.length === 0),
      `SCP-1: ${who} read a verdict`,
    ).toBe(true);
    const planted = await caller.rest("screening_verdicts", {
      method: "POST",
      body: {},
      headers: { Prefer: "return=minimal" },
    });
    expect(planted.error, `SCP-1: ${who} wrote a verdict`).not.toBeNull();
  }

  test("SCP-1 every new table refuses an anonymous visitor and a member, read and write", async () => {
    const service = adminClient();
    for (const table of NEW_TABLES) {
      const control = await service.from(table).select("*").limit(1);
      expect(control.error, `SCP-1: the service role reads ${table}`).toBeNull();
    }
    await refusedOn(await asAnonymous(), "a visitor");
    await refusedOn(await asPerson(await leaseUser()), "a member");
  });

  test("SCP-2 the worker's doors and helpers refuse an anonymous visitor and a member", async () => {
    const service = adminClient();
    // The service role's control: the doors without a side effect answer it, so the names and the
    // argument shapes above are right and the two refusals below are the grants'.
    const controls = {
      screening_fingerprint_of: await service.rpc("screening_fingerprint_of", { p_material: {} }),
      screening_decision_status: await service.rpc("screening_decision_status", {
        p_decision: "pass",
      }),
      screening_status_decision: await service.rpc("screening_status_decision", {
        p_status: "active",
      }),
      screening_codes_ok: await service.rpc("screening_codes_ok", { p_codes: [] }),
      screening_dial: await service.rpc("screening_dial", { p_dial: "auto_decide.listing" }),
    };
    for (const [name, control] of Object.entries(controls))
      expect(control.error, `SCP-2: the service role calls ${name}`).toBeNull();
    const member = await asPerson(await leaseUser());
    for (const caller of [
      { who: "a visitor", door: await asAnonymous() },
      { who: "a member", door: member },
    ]) {
      for (const [name, args] of WORKER_FUNCTIONS) {
        const answer = await caller.door.rpc(name, args);
        expect(answer.error, `SCP-2: ${caller.who} called ${name}`).toMatch(PERMISSION);
      }
    }
  });

  test("SCP-3 a member's publish makes one job in the same save, and an edit of typed text on the live ad makes the next", async () => {
    const seller = await scratchSeller(reap);
    const me = await asPerson(seller);
    const ad = await seedAd(reap, seller, "draft");
    expect(await jobsOf(ad), "SCP-3: a draft has no job").toEqual([]);

    const published = doorAnswer(await me.rpc("publish_listing", { p_listing_id: ad }), "publish");
    expect(published["status"]).toBe("screening");
    const first = await jobsOf(ad);
    expect(
      first.map((job) => job.state),
      "SCP-3: one job, waiting",
    ).toEqual(["queued"]);

    // A person's decision ends the first job (it is superseded) and puts the ad live.
    const reviewer = await scratchReviewer(roles);
    doorAnswer(await reviewMove(reviewer, ad, "active"), "review");
    expect((await listingRow(ad)).status).toBe("active");
    expect((await jobsOf(ad)).filter((job) => job.state === "queued")).toEqual([]);

    const edited = doorAnswer(
      await me.rpc("edit_my_listing", {
        p_listing_id: ad,
        p_changes: { title: `E2E edited ${rand().replace(/[0-9]/g, "q")}` },
      }),
      "edit",
    );
    expect(edited["status"], "SCP-3: the words go back to review").toBe("screening");
    const next = await jobsOf(ad);
    expect(next, "SCP-3: the edit made the next job, the first stays on record").toHaveLength(2);
    expect(next.filter((job) => job.state === "queued")).toHaveLength(1);
  });

  test("SCP-4 claim, record and apply in shadow leave the ad in review with its verdicts and its job shadow", async () => {
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    // Its home market is a real one, whose switch is off: the worker judges and decides nothing.
    const moved = await pipelineMove(ad, "refuse");
    expect(moved.error).toBeNull();
    expect(moved.applied).toBe(false);
    expect(moved.reason).toBe("shadow");
    expect((await listingRow(ad)).status).toBe("screening");
    const jobs = await jobsOf(ad);
    expect(jobs.map((job) => [job.state, job.outcome])).toEqual([["done", "shadow"]]);
    const verdicts = await verdictsOf(ad);
    expect(verdicts.map((verdict) => verdict.pass)).toEqual(["rules", "first", "second"]);
    expect(verdicts.at(-1)?.decision).toBe("refuse");
  });

  test("SCP-5 in a market whose switch is on, a recorded refuse and a recorded hold move the ad; the service role's move with no verdict is refused and changes nothing", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const refused = await seedAd(reap, seller, "screening");
    const held = await seedAd(reap, seller, "screening");
    const bare = await seedAd(reap, seller, "screening");
    for (const id of [refused, held, bare]) await homeIn(id, market);

    expect((await pipelineMove(refused, "refuse")).applied, "SCP-5: the refuse applied").toBe(true);
    expect((await listingRow(refused)).status).toBe("rejected");
    expect((await pipelineMove(held, "hold")).applied, "SCP-5: the hold applied").toBe(true);
    expect((await listingRow(held)).status).toBe("held");

    const before = await listingRow(bare);
    const verdictsBefore = await verdictsOf(bare);
    const moved = await adminClient().rpc("admin_review_listing", {
      p_listing_id: bare,
      p_new_status: "active",
    });
    // A raised refusal is the transport's error (the door shell answers 400 with the code).
    expect(moved.error?.message, "SCP-5: the service role's move with no verdict").toBe(
      "noVerdict:active",
    );
    expect(await listingRow(bare), "SCP-5: the refused move changed the ad").toEqual(before);
    expect(await verdictsOf(bare)).toEqual(verdictsBefore);
  });

  test("SCP-6 a verdict is final: an update or a delete of one is refused", async () => {
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await pipelineMove(ad, "refuse");
    const [verdict] = await verdictsOf(ad);
    expect(verdict, "SCP-6: the move left a verdict").toBeDefined();
    const id = String(verdict?.id);
    const service = adminClient();
    const changed = await service
      .from("screening_verdicts")
      .update({ decision: "pass" })
      .eq("id", id);
    expect(changed.error, "SCP-6: the update").not.toBeNull();
    const removed = await service.from("screening_verdicts").delete().eq("id", id);
    expect(removed.error, "SCP-6: the delete").not.toBeNull();
    expect((await verdictsOf(ad)).find((row) => row.id === id)?.decision).toBe(verdict?.decision);
  });

  test("SCP-7 the pin door of a live ad moves the pin, refuses a changed place line and takes a cleared one (INC-1468, DEC-554)", async () => {
    const seller = await scratchSeller(reap);
    const me = await asPerson(seller);
    const ad = await seedAd(reap, seller, "active", {
      street_address: "e2e scratch street",
      directions: "e2e scratch gate",
    });
    const pin = { p_lat: 9.012345, p_lng: 38.765432, p_precision: "exact", p_zoom: 15 };

    // Unchanged place lines with a moved pin: the pin moves.
    doorAnswer(
      await me.rpc("set_listing_pin", {
        p_listing_id: ad,
        ...pin,
        p_street: "e2e scratch street",
        p_directions: "e2e scratch gate",
      }),
      "set_listing_pin (same lines)",
    );
    const moved = await listingRow(ad);
    expect(Number(moved.pin_lat)).toBe(9.012345);
    expect(moved.street_address).toBe("e2e scratch street");

    // A changed line: refused with the edit door's own code, nothing written.
    for (const [line, key] of [
      ["p_street", "street_address"],
      ["p_directions", "directions"],
    ] as const) {
      const before = await listingRow(ad);
      const refused = await me.rpc("set_listing_pin", {
        p_listing_id: ad,
        ...pin,
        p_street: "e2e scratch street",
        p_directions: "e2e scratch gate",
        [line]: "e2e a different line",
      });
      // A raised refusal is the transport's error (the door shell answers 400 with the code).
      expect(refused.error, `SCP-7: the changed ${key}`).toBe(`notEditable:${key}`);
      expect(await listingRow(ad), `SCP-7: the refused ${key} change wrote`).toEqual(before);
    }

    // A cleared line is not typed text: both lines sent empty clear them and the pin is taken off.
    doorAnswer(
      await me.rpc("set_listing_pin", {
        p_listing_id: ad,
        p_lat: null,
        p_lng: null,
        p_street: null,
        p_directions: null,
      }),
      "set_listing_pin (cleared)",
    );
    const cleared = await listingRow(ad);
    expect(cleared.street_address).toBeNull();
    expect(cleared.directions).toBeNull();
    expect(cleared.pin_lat).toBeNull();
  });

  // ------------------------------------------------------------------------------------------------
  // STAGE 2 A4, PART E — the doors of the screens (SCD-1 onward). Every account is a scratch one; every
  // dial row and policy code is a scratch market's own; the site's dial rows are never written or read.

  /** The audit rows the screening doors wrote for these accounts: a refused attempt leaves none. */
  async function screeningAudit(actors: string[]): Promise<number> {
    const { count, error } = await adminClient()
      .from("audit_log")
      .select("id", { count: "exact", head: true })
      .in("actor_id", actors)
      .like("action", "screening.%");
    if (error) throw new Error(`[e2e:scd] reading the audit rows failed: ${error.message}`);
    return count ?? 0;
  }

  /** A scratch market's own dial rows, by dial, with their values. */
  async function dialRowsOf(code: string) {
    const { data, error } = await adminClient()
      .from("screening_dials")
      .select("dial, value, floor, ceiling, sealed")
      .eq("country_code", code)
      .order("dial", { ascending: true });
    if (error) throw new Error(`[e2e:scd] reading the dial rows failed: ${error.message}`);
    return data ?? [];
  }

  /** A market's own policy codes, by code. */
  async function policyOf(code: string) {
    const { data, error } = await adminClient()
      .from("screening_policy")
      .select("code, kind, country_code, active")
      .eq("country_code", code)
      .order("code", { ascending: true });
    if (error) throw new Error(`[e2e:scd] reading the policy codes failed: ${error.message}`);
    return data ?? [];
  }

  /** The newest audit row of an action by an account: its meta. */
  async function latestAudit(actor: string, action: string): Promise<unknown> {
    const { data, error } = await adminClient()
      .from("audit_log")
      .select("meta")
      .eq("actor_id", actor)
      .eq("action", action)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(`[e2e:scd] reading the audit row failed: ${error.message}`);
    return data?.[0]?.meta;
  }

  const keysOf = (value: unknown): string[] =>
    typeof value === "object" && value !== null && !Array.isArray(value)
      ? Object.keys(value).sort()
      : [];

  const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

  const OVERVIEW_KEYS = [
    "appeals_for_person",
    "automatic_7d",
    "automatic_share_7d",
    "blocked_1d",
    "decided_1d",
    "decided_7d",
    "held",
    "jobs_failed",
    "jobs_waiting",
    "pass_marks_set",
    "person_7d",
    "switches",
  ];

  test("SCD-1 each staff reader is refused to a member and to staff without screening:view, and answers a holder", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const held = await seedAd(reap, seller, "screening");
    await homeIn(held, market);
    expect((await pipelineMove(held, "hold")).applied, "SCD-1: the hold applied").toBe(true);

    const member = await asPerson(await leaseUser());
    const outsider = await scratchStaffer(roles, [["screening", "decide"]]);
    const holder = await scratchStaffer(roles, [["screening", "view"]]);
    const readers: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
      ["admin_screening_overview", {}],
      ["admin_screening_dials", {}],
      ["admin_screening_policy", {}],
      ["admin_screening_exceptions", { p_kind: "held", p_limit: 50 }],
      ["admin_screening_log", { p_listing: held }],
    ];
    for (const [door, args] of readers) {
      expect((await member.rpc(door, args)).error, `SCD-1: a member read ${door}`).toBe(
        "permissionDenied",
      );
      expect(
        (await outsider.staff.rpc(door, args)).error,
        `SCD-1: staff without screening:view read ${door}`,
      ).toBe("permissionDenied");
    }

    const overview = await holder.staff.rpc("admin_screening_overview");
    expect(overview.error).toBeNull();
    expect(keysOf(overview.data), "SCD-1: the overview's keys").toEqual(OVERVIEW_KEYS);
    const overviewBody = overview.data as {
      switches: { markets: { country: string; on: boolean }[] };
    };
    expect(
      overviewBody.switches.markets.filter((row) => row.country === market.code),
      "SCD-1: the scratch market's switch reads on",
    ).toEqual([{ country: market.code, on: true }]);

    const dials = await holder.staff.rpc("admin_screening_dials");
    expect(dials.error).toBeNull();
    const own = asList(dials.data).filter(
      (row) =>
        typeof row === "object" && row !== null && "country" in row && row.country === market.code,
    );
    expect(own.map(keysOf), "SCD-1: the market's switch row").toEqual([
      ["ceiling", "country", "dial", "floor", "is_switch", "private", "sealed", "value"],
    ]);

    const policy = await holder.staff.rpc("admin_screening_policy");
    expect(policy.error).toBeNull();
    expect(
      asList(policy.data).filter((row) => JSON.stringify(row).includes(code)),
      "SCD-1: the scratch code is on the list, with its market",
    ).toEqual([
      {
        code,
        kind: "fixable",
        country: market.code,
        active: true,
        // Stage 2 B3, Part D: the reader answers the meaning and the pin beside each code.
        refuses: "",
        allows: "",
        pinned: false,
      },
    ]);

    const exceptions = await holder.staff.rpc("admin_screening_exceptions", {
      p_kind: "held",
      p_limit: 50,
    });
    expect(exceptions.error).toBeNull();
    expect(keysOf(exceptions.data)).toEqual(["rows", "total"]);
    const heldRows = asList((exceptions.data as { rows: unknown[] }).rows).filter(
      (row) =>
        typeof row === "object" && row !== null && "listing_id" in row && row.listing_id === held,
    );
    expect(heldRows.map(keysOf), "SCD-1: the held ad's row").toEqual([
      ["codes", "country", "held_at", "listing_id", "severe", "title"],
    ]);

    const log = await holder.staff.rpc("admin_screening_log", { p_listing: held });
    expect(log.error).toBeNull();
    expect(keysOf(log.data)).toEqual(["more", "rows"]);
    expect(asList((log.data as { rows: unknown[] }).rows)).toHaveLength(1);

    // The log's own refusals are typed.
    expect((await holder.staff.rpc("admin_screening_log", { p_limit: 51 })).error).toBe(
      "badValue:limit",
    );
    expect((await holder.staff.rpc("admin_screening_exceptions", { p_kind: "x" })).error).toBe(
      "badValue:kind",
    );
  });

  test("SCD-2 each staff writer is refused without its permission and without a fresh second factor, and writes nothing; a holder's dial and policy writes each leave one audit row", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const held = await seedAd(reap, seller, "screening");
    await homeIn(held, market);
    expect((await pipelineMove(held, "hold")).applied).toBe(true);

    // One holder per permission the five writers ask, and each writer's permission.
    const asked = [
      ["screening", "stop"],
      ["screening", "switch"],
      ["screening", "dials"],
      ["screening", "policy"],
      ["screening", "decide"],
    ] as const;
    const holders = new Map<string, Awaited<ReturnType<typeof scratchStaffer>>>();
    for (const permission of asked) {
      holders.set(permission[1], await scratchStaffer(roles, [permission]));
    }
    const holderOf = (action: string) => {
      const holder = holders.get(action);
      if (holder === undefined) throw new Error(`[e2e:scd] no holder of screening:${action}`);
      return holder;
    };
    const member = await asPerson(await leaseUser());
    const note = "e2e scratch";
    const writers: ReadonlyArray<readonly [string, string, Record<string, unknown>]> = [
      ["admin_stop_screening", "stop", { p_reason: note }],
      ["admin_open_screening_market", "switch", { p_country: market.code, p_reason: note }],
      [
        "admin_set_screening_dial",
        "dials",
        { p_dial: "tries.max", p_country: market.code, p_value: 4, p_reason: note },
      ],
      [
        "admin_seal_screening_dial",
        "dials",
        { p_dial: "tries.max", p_value: 3, p_floor: 1, p_ceiling: 5, p_reason: note },
      ],
      [
        "admin_set_screening_policy",
        "policy",
        {
          p_code: "e2e_none",
          p_kind: "rule",
          p_country: market.code,
          p_active: true,
          p_reason: note,
        },
      ],
      [
        "admin_decide_exception",
        "decide",
        { p_listing: held, p_decision: "release", p_reason: note },
      ],
      ["admin_decide_appeal", "decide", { p_appeal: NIL, p_outcome: "upheld", p_reason: note }],
    ];

    const actors = [member.userId, ...[...holders.values()].map((holder) => holder.id)];
    const auditBefore = await screeningAudit(actors);
    const dialsBefore = await dialRowsOf(market.code);
    const adBefore = await listingRow(held);
    const policyBefore = await policyOf(market.code);
    for (const [door, action, args] of writers) {
      expect((await member.rpc(door, args)).error, `SCD-2: a member called ${door}`).toBe(
        "permissionDenied",
      );
      for (const [other, holder] of holders) {
        if (other === action) continue;
        expect(
          (await holder.staff.rpc(door, args)).error,
          `SCD-2: a holder of screening:${other} called ${door}`,
        ).toBe("permissionDenied");
      }
      expect(
        (await holderOf(action).signedIn.rpc(door, args)).error,
        `SCD-2: the holder of screening:${action} without a fresh second factor called ${door}`,
      ).toMatch(/^step-up required/);
    }
    expect(await screeningAudit(actors), "SCD-2: a refused attempt left an audit row").toBe(
      auditBefore,
    );
    expect(await dialRowsOf(market.code), "SCD-2: a refused attempt wrote a dial row").toEqual(
      dialsBefore,
    );
    expect(await listingRow(held), "SCD-2: a refused attempt moved the held ad").toEqual(adBefore);
    expect(await policyOf(market.code)).toEqual(policyBefore);

    const dialAuditBefore = await screeningAudit([holderOf("dials").id]);
    const policyAuditBefore = await screeningAudit([holderOf("policy").id]);
    // The dial door, as its holder at a fresh second factor: a market's own row of a plain dial.
    const dials = holderOf("dials").staff;
    const setDial = (value: number, reason = note, dial = "tries.max", country = market.code) =>
      dials.rpc("admin_set_screening_dial", {
        p_dial: dial,
        p_country: country,
        p_value: value,
        p_reason: reason,
      });
    expect((await setDial(4, " ")).error).toBe("noteRequired");
    expect((await setDial(4, "x".repeat(501))).error).toBe("noteTooLong");
    expect((await setDial(4, note, "e2e_no_such_dial")).error).toBe("unknownDial");
    expect((await setDial(4, note, "tries.max", "ZZ")).error).toBe("unknownMarket");
    expect((await setDial(1, note, "auto_decide.listing")).error).toBe("switchByItsDoors");
    expect((await setDial(99)).error).toBe("badValue:value");
    expect(await dialRowsOf(market.code), "SCD-2: a refusal wrote a dial row").toEqual(dialsBefore);
    expect(doorAnswer(await setDial(4), "admin_set_screening_dial")).toEqual({
      ok: true,
      dial: "tries.max",
      country: market.code,
    });
    expect(doorAnswer(await setDial(2), "admin_set_screening_dial")["ok"]).toBe(true);
    const tries = (await dialRowsOf(market.code)).filter((row) => row.dial === "tries.max");
    expect(
      tries.map((row) => [row.value, row.sealed]),
      "SCD-2: one row, changed in place",
    ).toEqual([[2, true]]);
    // The seal door refuses a dial that is already sealed and a dial that is not there.
    const seal = (dial: string, reason = note) =>
      dials.rpc("admin_seal_screening_dial", {
        p_dial: dial,
        p_value: 3,
        p_floor: 1,
        p_ceiling: 5,
        p_reason: reason,
      });
    expect((await seal("tries.max", " ")).error).toBe("noteRequired");
    expect((await seal("e2e_no_such_dial")).error).toBe("unknownDial");
    expect((await seal("tries.max")).error).toBe("alreadySealed");

    // The policy door: a market's own scratch code, set and then set off.
    const policy = holderOf("policy").staff;
    const code = `e2e_rule_${rand()}`;
    const setCode = (active: boolean, kind = "rule", country: string | null = market.code) =>
      policy.rpc("admin_set_screening_policy", {
        p_code: code,
        p_kind: kind,
        p_country: country,
        p_active: active,
        p_reason: note,
      });
    expect((await setCode(true, "other")).error).toBe("badValue:kind");
    expect((await setCode(true, "rule", "ZZ")).error).toBe("unknownMarket");
    expect(doorAnswer(await setCode(true), "admin_set_screening_policy")["ok"]).toBe(true);
    expect(doorAnswer(await setCode(false), "admin_set_screening_policy")["ok"]).toBe(true);
    expect(await policyOf(market.code)).toEqual([
      { code, kind: "rule", country_code: market.code, active: false },
    ]);

    // One audit row for each write that landed, with the numbers of a plain dial.
    expect(
      (await screeningAudit([holderOf("dials").id])) - dialAuditBefore,
      "SCD-2: the two dial writes",
    ).toBe(2);
    expect(await latestAudit(holderOf("dials").id, "screening.dial_set")).toEqual({
      dial: "tries.max",
      country: market.code,
      reason: note,
      from: 4,
      to: 2,
    });
    expect(
      (await screeningAudit([holderOf("policy").id])) - policyAuditBefore,
      "SCD-2: the two policy writes",
    ).toBe(2);
  });

  test("SCD-3 the private-number law: a private dial's number and a verdict's risk reach a holder of screening:dials and no one else, in the dials reader and in the log", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    // The market's own row of a private dial; the site's limits for a pass mark are zero to zero, so the number is 0.
    await plantMarketDial(market, "first.pass_mark.new", { value: 0, floor: 0, ceiling: 0 });
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    expect((await pipelineMove(ad, "refuse")).applied, "SCD-3: the refusal applied").toBe(true);

    const viewer = await scratchStaffer(roles, [["screening", "view"]]);
    const keeper = await scratchStaffer(roles, [
      ["screening", "view"],
      ["screening", "dials"],
    ]);
    type DialRow = Record<string, unknown>;
    const rowsOf = async (who: typeof viewer): Promise<DialRow[]> => {
      const answer = await who.staff.rpc("admin_screening_dials");
      expect(answer.error, "SCD-3: the dials reader").toBeNull();
      return asList(answer.data).filter(
        (row): row is DialRow => typeof row === "object" && row !== null,
      );
    };
    const mine = (rows: DialRow[], dial: string) =>
      rows.filter((row) => row["dial"] === dial && row["country"] === market.code);

    const seen = await rowsOf(viewer);
    const private_ = mine(seen, "first.pass_mark.new");
    expect(
      private_.map(keysOf),
      "SCD-3: a viewer reads a private row as set, nothing more",
    ).toEqual([["country", "dial", "is_switch", "private", "sealed", "set"]]);
    expect(private_[0]?.["set"]).toBe(true);
    for (const row of seen.filter((r) => r["private"] === true)) {
      for (const key of ["value", "floor", "ceiling"]) {
        expect(row, `SCD-3: a viewer read ${key} of a private dial`).not.toHaveProperty(key);
      }
    }
    const plain = mine(seen, "auto_decide.listing");
    expect(
      plain.map((row) => [row["private"], row["value"]]),
      "SCD-3: a plain row shows its value",
    ).toEqual([[false, 1]]);

    const kept = await rowsOf(keeper);
    expect(
      mine(kept, "first.pass_mark.new").map(keysOf),
      "SCD-3: a holder reads the numbers",
    ).toEqual([["ceiling", "country", "dial", "floor", "is_switch", "private", "sealed", "value"]]);
    expect(mine(kept, "first.pass_mark.new")[0]?.["value"]).toBe(0);

    // The log: the risk beside a decision is a pass mark's shadow, read by the same holder alone.
    const logOf = async (who: typeof viewer) => {
      const answer = await who.staff.rpc("admin_screening_log", { p_listing: ad });
      expect(answer.error, "SCD-3: the log reader").toBeNull();
      const body = answer.data as { rows: DialRow[] };
      return body.rows;
    };
    const viewed = await logOf(viewer);
    expect(
      viewed.map((row) => row["pass"]),
      "SCD-3: the passes, in the order they ran",
    ).toEqual(["rules", "first", "second"]);
    for (const row of viewed) {
      expect(row, "SCD-3: a viewer read a risk").not.toHaveProperty("risk");
      expect(keysOf(row)).toEqual([
        "at",
        "blocked",
        "codes",
        "decision",
        "id",
        "job_outcome",
        "language",
        "listing_id",
        "model",
        "pass",
        "rules_version",
      ]);
    }
    const risks = (await logOf(keeper)).map((row) => row["risk"]);
    expect(risks, "SCD-3: a holder reads the risks").toEqual([null, 1, 1]);
  });

  test(
    "SCD-4 the emergency stop closes every switch row that is on, two scratch markets' among them, writes one audit row that lists them, and the next ad is judged in shadow",
    { tag: "@global-state" },
    async ({ request: _request }, testInfo) => {
      testInfo.annotations.push({
        type: "global-state",
        description:
          "the stop sets to 0 every switch row that is on, including other tests' scratch markets' rows",
      });
      // INC-1557: a second project's stop would close this test's markets between its two reads, so one
      // project presses it (CF-HELPERS-19).
      test.skip(
        projectLayoutOf(testInfo) !== "desktop",
        "the stop closes every market's switch: it runs once, in the desktop layout",
      );
      const first = await openPipelineMarket();
      markets.push(first);
      const second = await openPipelineMarket();
      markets.push(second);
      const seller = await scratchSeller(reap);
      const ad = await seedAd(reap, seller, "screening");
      await homeIn(ad, first);
      const stopper = await scratchStaffer(roles, [["screening", "stop"]]);
      const viewer = await scratchStaffer(roles, [["screening", "view"]]);
      const switchOf = async (code: string) =>
        (await dialRowsOf(code)).filter((row) => row.dial === "auto_decide.listing");

      expect(
        (await stopper.staff.rpc("admin_stop_screening", { p_reason: " " })).error,
        "SCD-4: a stop with no reason",
      ).toBe("noteRequired");
      expect((await switchOf(first.code)).map((row) => row.value)).toEqual([1]);

      const stopped = doorAnswer(
        await stopper.staff.rpc("admin_stop_screening", { p_reason: "e2e scratch" }),
        "admin_stop_screening",
      );
      expect(Number(stopped["closed"]), "SCD-4: the rows it closed").toBeGreaterThanOrEqual(2);
      for (const market of [first, second]) {
        expect(
          (await switchOf(market.code)).map((row) => row.value),
          `SCD-4: the switch of ${market.code}`,
        ).toEqual([0]);
      }
      const closed = asList(
        ((await latestAudit(stopper.id, "screening.stop")) as { closed?: unknown } | undefined)
          ?.closed,
      );
      for (const market of [first, second]) {
        expect(
          closed.map((row) => JSON.stringify([row])).filter((row) => row.includes(market.code)),
          `SCD-4: the audit row lists ${market.code}`,
        ).toHaveLength(1);
      }
      const overview = await viewer.staff.rpc("admin_screening_overview");
      expect(overview.error).toBeNull();
      const markets_ = (
        overview.data as { switches: { markets: { country: string; on: boolean }[] } }
      ).switches.markets;
      expect(
        markets_
          .filter((row) => [first.code, second.code].includes(row.country))
          .sort((a, b) => a.country.localeCompare(b.country)),
      ).toEqual([first.code, second.code].sort().map((country) => ({ country, on: false })));

      // With the switch off the worker judges and decides nothing: the ad waits in review.
      const moved = await pipelineMove(ad, "refuse");
      expect(moved.applied).toBe(false);
      expect(moved.reason).toBe("shadow");
      expect((await listingRow(ad)).status).toBe("screening");

      // A second stop closes nothing and still says so.
      const again = doorAnswer(
        await stopper.staff.rpc("admin_stop_screening", { p_reason: "e2e scratch again" }),
        "admin_stop_screening",
      );
      expect(Number(again["closed"])).toBeGreaterThanOrEqual(0);
    },
  );

  test("SCD-5 the market's switch opens by its own door and the super admin's hand alone, refuses typed, and never while a pass mark is unset", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const switcher = await scratchStaffer(roles, [["screening", "switch"]]);
    const viewer = await scratchStaffer(roles, [["screening", "view"]]);
    const superAdmin = await asStaff(pooledSuperAdmin());
    const open = (who: { rpc: RestCaller["rpc"] }, country: unknown, reason = "e2e scratch") =>
      who.rpc("admin_open_screening_market", { p_country: country, p_reason: reason });

    // A holder of the permission who is not the super admin is refused, whatever the market and reason.
    expect((await open(switcher.staff, market.code)).error).toBe("superAdminOnly");
    expect((await open(switcher.staff, "ZZ")).error).toBe("superAdminOnly");
    expect(await dialRowsOf(market.code), "SCD-5: a refusal wrote a row").toEqual([]);

    // The super admin: each input refused in its own words, in the door's order.
    expect((await open(superAdmin, market.code, " ")).error).toBe("noteRequired");
    expect((await open(superAdmin, market.code, "x".repeat(501))).error).toBe("noteTooLong");
    expect((await open(superAdmin, null)).error).toBe("badValue:country");
    expect((await open(superAdmin, "ZZ")).error).toBe("unknownMarket");
    expect(await dialRowsOf(market.code), "SCD-5: a refusal wrote a row").toEqual([]);

    // Whether the pass marks are set is read through the overview (never a number).
    const overview = await viewer.staff.rpc("admin_screening_overview");
    expect(overview.error).toBeNull();
    const set = (overview.data as { pass_marks_set: unknown }).pass_marks_set;
    expect(typeof set).toBe("boolean");
    if (set === false) {
      // An unset pass mark: the door refuses every market (ethio-staging and CI's backend are here).
      expect((await open(superAdmin, market.code)).error).toBe("passMarkUnsealed");
      expect(await dialRowsOf(market.code), "SCD-5: the refusal wrote a row").toEqual([]);
    } else {
      // Every pass mark set: the market's own row is inserted on, once; the second call says it is on.
      expect(doorAnswer(await open(superAdmin, market.code), "open")).toEqual({
        ok: true,
        country: market.code,
      });
      expect(
        (await dialRowsOf(market.code)).map((row) => [row.dial, row.value, row.sealed]),
      ).toEqual([["auto_decide.listing", 1, true]]);
      expect((await open(superAdmin, market.code)).error).toBe("alreadyOn");
    }
  });

  /** An ad of the seller, homed in the market, that the worker held (the severe code is a real one: a read-only row). */
  async function heldAd(seller: Seller, market: PipelineMarket): Promise<string> {
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    expect((await pipelineMove(ad, "hold")).applied, "the hold applied").toBe(true);
    return ad;
  }

  /** An ad of the seller, homed in the market, that the worker refused (on the codes, when there are any). */
  async function refusedAd(
    seller: Seller,
    market: PipelineMarket,
    flagged: ReadonlyArray<{ code: string; box: string }> = [],
  ): Promise<string> {
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    expect((await pipelineMove(ad, "refuse", flagged)).applied, "the refusal applied").toBe(true);
    return ad;
  }

  /** The ad's screening mark, as the hold and its release write it. */
  async function markOf(listingId: string): Promise<unknown> {
    const { data, error } = await adminClient()
      .from("listings")
      .select("screening")
      .eq("id", listingId)
      .single();
    if (error) throw new Error(`[e2e:scd] reading the mark failed: ${error.message}`);
    return data.screening;
  }

  const NOTE = "e2e scratch";

  test("SCD-6 a held ad is released, and another refused, by a decider who is not a reviewer; each decision is one person's verdict, and a decision leaves no hold behind", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const release = await heldAd(seller, market);
    const refuse = await heldAd(seller, market);
    const live = await seedAd(reap, seller, "active");
    await homeIn(live, market);
    const decider = await scratchStaffer(roles, [["screening", "decide"]]);
    const decide = (listing: string, decision: string, reason = NOTE) =>
      decider.staff.rpc("admin_decide_exception", {
        p_listing: listing,
        p_decision: decision,
        p_reason: reason,
      });

    // The decider holds no review permission: the reviewer's door is closed to it.
    expect(
      (
        await decider.staff.rpc("admin_review_listing", {
          p_listing_id: release,
          p_new_status: "active",
        })
      ).error,
    ).toBe("permissionDenied");
    expect(((await markOf(release)) as { severe?: unknown }).severe, "SCD-6: the hold's mark").toBe(
      true,
    );

    // Refusals, each in its own words, each leaving the held ad as it was.
    const before = await listingRow(release);
    expect((await decide(release, "release", " ")).error).toBe("noteRequired");
    expect((await decide(release, "release", "x".repeat(501))).error).toBe("noteTooLong");
    expect((await decide(release, "approve")).error).toBe("badValue:decision");
    expect((await decide(live, "release")).error).toBe("notHeld");
    expect((await decide(NIL, "release")).error).toBe("listingNotFound");
    expect(await listingRow(release), "SCD-6: a refusal moved the ad").toEqual(before);

    doorAnswer(await decide(release, "release"), "admin_decide_exception release");
    expect((await listingRow(release)).status).toBe("active");
    expect(await markOf(release), "SCD-6: the release ends the hold's two keys").toEqual({});
    const released = await verdictsOf(release);
    expect(released.at(-1)?.pass, "SCD-6: the verdict is a person's").toBe("person");
    expect(released.at(-1)?.decision).toBe("pass");
    expect(await latestAudit(decider.id, "screening.exception_decide")).toEqual({
      decision: "release",
      from: "held",
      to: "active",
      reason: NOTE,
    });

    doorAnswer(await decide(refuse, "refuse"), "admin_decide_exception refuse");
    expect((await listingRow(refuse)).status).toBe("rejected");
    expect(
      ((await markOf(refuse)) as { severe?: unknown }).severe,
      "SCD-6: a refusal keeps the mark (the ad stays as evidence)",
    ).toBe(true);
    const refused = await verdictsOf(refuse);
    expect(refused.at(-1)?.pass).toBe("person");
    expect(refused.at(-1)?.decision).toBe("refuse");

    // A decided ad is no longer held.
    expect((await decide(release, "refuse")).error).toBe("notHeld");
    expect((await decide(refuse, "release")).error).toBe("notHeld");
  });

  test("SCD-7 the seller's result on each path answers its own keys and no number, model, rules version or evidence", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const me = await asPerson(seller);
    const resultOf = async (ad: string) => {
      const answer = await me.rpc("my_listing_result", { p_listing: ad });
      expect(answer.error, "SCD-7: the result reader").toBeNull();
      return answer.data;
    };
    const seen: unknown[] = [];

    // 1. in review, no decision applied
    const waiting = await seedAd(reap, seller, "screening");
    await homeIn(waiting, market);
    seen.push(await resultOf(waiting));
    expect(seen.at(-1)).toEqual({ decision: null });

    // 2. passed by the pipeline
    const passed = await seedAd(reap, seller, "screening");
    await homeIn(passed, market);
    expect((await pipelineMove(passed, "pass")).applied).toBe(true);
    seen.push(await resultOf(passed));
    expect(seen.at(-1)).toEqual({ decision: "pass", by: "automatic" });

    // 3. held for a person
    const held = await heldAd(seller, market);
    seen.push(await resultOf(held));
    expect(seen.at(-1)).toEqual({ decision: "hold", by: "automatic" });

    // 4. reduced (the judge's decision, written the way the judge will write it)
    const reduced = await seedAd(reap, seller, "reduced");
    await homeIn(reduced, market);
    await plantVerdict(reduced, "second", "reduce");
    seen.push(await resultOf(reduced));
    expect(seen.at(-1)).toEqual({ decision: "reduce", by: "automatic", codes: [] });

    // 5. refused on a fixable code: what to edit, and the way to appeal
    const needsEdits = await refusedAd(seller, market, [{ code: fixable, box: "title" }]);
    const refusal = await resultOf(needsEdits);
    seen.push(refusal);
    expect(keysOf(refusal)).toEqual([
      "appeal",
      "appeal_last_day",
      "by",
      "codes",
      "decision",
      "may_appeal",
      "may_ask_person",
    ]);
    expect(refusal).toMatchObject({
      decision: "refuse",
      by: "automatic",
      codes: [{ code: fixable, kind: "fixable", box: "title" }],
      appeal: null,
      may_appeal: true,
      may_ask_person: false,
    });
    expect(typeof (refusal as { appeal_last_day: unknown }).appeal_last_day).toBe("string");

    // 6. the same refusal once the appeal is open
    doorAnswer(
      await me.rpc("appeal_listing", { p_listing: needsEdits, p_sentence: "e2e scratch sentence" }),
      "appeal_listing",
    );
    const appealed = await resultOf(needsEdits);
    seen.push(appealed);
    expect(appealed).toMatchObject({
      appeal: { level: 1, state: "open" },
      may_appeal: false,
      appeal_last_day: null,
      may_ask_person: false,
    });

    // 7. refused by a person: no appeal is offered
    const personal = await seedAd(reap, seller, "screening");
    await homeIn(personal, market);
    const reviewer = await scratchStaffer(roles, [["listings", "review"]]);
    doorAnswer(await reviewMove(reviewer.staff, personal, "rejected"), "admin_review_listing");
    const byPerson = await resultOf(personal);
    seen.push(byPerson);
    expect(byPerson).toMatchObject({
      decision: "refuse",
      by: "person",
      appeal: null,
      may_appeal: false,
      may_ask_person: false,
    });

    // Never a number, a model, a rules version or an evidence piece, on any path.
    expect(JSON.stringify(seen)).not.toMatch(
      /risk|model|rules_version|fingerprint|evidence|e2e-moves/,
    );

    // Another seller's ad, an ad that is not there and a visitor all get the refusals that tell nothing.
    const stranger = await asPerson(await freshMember());
    expect((await stranger.rpc("my_listing_result", { p_listing: needsEdits })).error).toBe(
      "notYourListing",
    );
    expect((await me.rpc("my_listing_result", { p_listing: NIL })).error).toBe("notYourListing");
    expect(
      (await (await asAnonymous()).rpc("my_listing_result", { p_listing: needsEdits })).error,
    ).toMatch(PERMISSION);
  });

  test("SCD-8 the appeal: each refusal in the door's order writing nothing, then one open row; two sends at once make one; a decider's upheld and the seller's publish sent together close the appeal once", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const idle = await scratchMarket();
    markets.push(idle);
    const fixable = await plantPolicyCode(market, "fixable");
    const flagged = [{ code: fixable, box: "title" }];

    // The refusals, by one seller and about ads of its own (the appeal dial counts every attempt of an account).
    const sellerA = await scratchSeller(reap);
    const a = await asPerson(sellerA);
    const refused = await refusedAd(sellerA, market, flagged);
    const stranger = await asPerson(await freshMember());
    const appeal = (who: RestCaller, ad: string, sentence = "e2e scratch sentence") =>
      who.rpc("appeal_listing", { p_listing: ad, p_sentence: sentence });
    expect((await appeal(stranger, refused)).error, "SCD-8: another seller's ad").toBe(
      "notYourListing",
    );
    expect((await appeal(a, NIL)).error, "SCD-8: an ad that is not there").toBe("notYourListing");
    expect((await appeal(a, refused, " \t ")).error, "SCD-8: no sentence").toBe(
      "badValue:sentence",
    );
    expect((await appeal(a, refused, "x".repeat(501))).error).toBe("badValue:sentence");
    const live = await seedAd(reap, sellerA, "active");
    await homeIn(live, market);
    expect((await appeal(a, live)).error, "SCD-8: an ad that is not refused").toBe("notRefused");

    // a severe refusal, a person's refusal, a market that decides nothing, a window that has closed
    const decider = await scratchStaffer(roles, [["screening", "decide"]]);
    const severe = await heldAd(sellerA, market);
    doorAnswer(
      await decider.staff.rpc("admin_decide_exception", {
        p_listing: severe,
        p_decision: "refuse",
        p_reason: NOTE,
      }),
      "admin_decide_exception refuse",
    );
    expect((await appeal(a, severe)).error, "SCD-8: a severe case").toBe("severeNoAppeal");
    const personal = await seedAd(reap, sellerA, "screening");
    await homeIn(personal, market);
    const reviewer = await scratchStaffer(roles, [["listings", "review"]]);
    doorAnswer(await reviewMove(reviewer.staff, personal, "rejected"), "admin_review_listing");
    expect((await appeal(a, personal)).error, "SCD-8: a person's refusal").toBe("personDecided");
    const off = await seedAd(reap, sellerA, "rejected");
    await homeIn(off, idle);
    await plantVerdict(off, "second", "refuse");
    expect((await appeal(a, off)).error, "SCD-8: a market that decides nothing").toBe("autoOff");
    const late = await seedAd(reap, sellerA, "rejected");
    await homeIn(late, market);
    await plantVerdict(
      late,
      "second",
      "refuse",
      new Date(Date.now() - 40 * 86_400_000).toISOString(),
    );
    expect((await appeal(a, late)).error, "SCD-8: past the window").toBe("appealWindowClosed");
    for (const ad of [refused, live, severe, personal, off, late]) {
      expect(await appealsOf(ad), "SCD-8: a refusal wrote an appeal").toEqual([]);
    }

    // The open row: cleaned words, the appellant, the level; no job, the ad stays refused.
    const sellerB = await scratchSeller(reap);
    const b = await asPerson(sellerB);
    const mine = await refusedAd(sellerB, market, flagged);
    const jobsBefore = await jobsOf(mine);
    expect(
      doorAnswer(await appeal(b, mine, "  e2e \t scratch\n  words  "), "appeal_listing"),
    ).toEqual({
      ok: true,
      level: 1,
    });
    const rows = await appealsOf(mine);
    expect(
      rows.map((row) => [
        row.level,
        row.state,
        row.sentence,
        row.appellant_id,
        row.answer_verdict_id,
      ]),
    ).toEqual([[1, "open", "e2e scratch words", sellerB.id, null]]);
    // B3: a first appeal the AI judges queues its own job, at stage appeal, beside the ad's closed ones.
    const jobsAfter = await jobsOf(mine);
    expect(jobsAfter.slice(0, jobsBefore.length), "SCD-8: the earlier jobs stand").toEqual(
      jobsBefore,
    );
    expect(
      jobsAfter.slice(jobsBefore.length).map((job) => [job.state, job.stage]),
      "SCD-8: the appeal made one job",
    ).toEqual([["queued", "appeal"]]);
    expect((await listingRow(mine)).status).toBe("rejected");
    expect((await appeal(b, mine)).error, "SCD-8: the second send").toBe("alreadyAppealed");
    expect(await appealsOf(mine)).toHaveLength(1);

    // Two sends of one appeal at once: one row.
    const both = await refusedAd(sellerB, market, flagged);
    const sent = await Promise.all([appeal(b, both), appeal(b, both)]);
    expect(sent.map((answer) => answer.error ?? "ok").sort(), "SCD-8: two sends at once").toEqual([
      "alreadyAppealed",
      "ok",
    ]);
    expect(await appealsOf(both)).toHaveLength(1);

    // A decider's upheld and the seller's publish sent together: the appeal closes once, the ad ends in review.
    const sellerC = await scratchFreshSeller(reap);
    const c = await asPerson(sellerC);
    const contested = await refusedAd(sellerC, market, flagged);
    doorAnswer(await appeal(c, contested), "appeal_listing");
    const [first] = await appealsOf(contested);
    await plantUpheldAnswer(contested, String(first?.id));
    doorAnswer(await c.rpc("appeal_to_person", { p_appeal: first?.id }), "appeal_to_person");
    const [, second] = await appealsOf(contested);
    expect(second?.level).toBe(2);
    const [decided, published] = await Promise.all([
      decider.staff.rpc("admin_decide_appeal", {
        p_appeal: second?.id,
        p_outcome: "upheld",
        p_reason: NOTE,
      }),
      c
        .rpc("publish_listing", { p_listing_id: contested })
        .then((answer) => doorAnswer(answer, "publish_listing")),
    ]);
    expect(
      [null, "staleAppeal"],
      `SCD-8: the decider's answer was ${String(decided.error)}`,
    ).toContain(decided.error);
    expect(published["status"]).toBe("screening");
    expect((await listingRow(contested)).status, "SCD-8: the ad ends in review").toBe("screening");
    const closed = await appealsOf(contested);
    expect(closed.map((row) => [row.level, row.state])).toEqual([
      [1, "upheld"],
      [2, "upheld"],
    ]);
  });

  test("SCD-9 the ask for a person: refused until the second AI has upheld, then one level-2 row; a person's upheld and overturned each close it once", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const flagged = [{ code: fixable, box: "title" }];
    const decider = await scratchStaffer(roles, [["screening", "decide"]]);
    const viewer = await scratchStaffer(roles, [["screening", "view"]]);
    const stranger = await asPerson(await freshMember());
    const decide = (appealId: unknown, outcome: string, reason = NOTE) =>
      decider.staff.rpc("admin_decide_appeal", {
        p_appeal: appealId,
        p_outcome: outcome,
        p_reason: reason,
      });

    /** A refused ad whose first appeal the second AI upheld, and the seller's ask: the level-2 row. */
    async function asked(seller: Seller) {
      const me = await asPerson(seller);
      const ad = await refusedAd(seller, market, flagged);
      doorAnswer(
        await me.rpc("appeal_listing", { p_listing: ad, p_sentence: "e2e scratch sentence" }),
        "appeal_listing",
      );
      const [first] = await appealsOf(ad);
      const firstId = String(first?.id);
      expect((await me.rpc("appeal_to_person", { p_appeal: firstId })).error).toBe(
        "appealNotSettled",
      );
      expect((await stranger.rpc("appeal_to_person", { p_appeal: firstId })).error).toBe(
        "notYourAppeal",
      );
      expect((await me.rpc("appeal_to_person", { p_appeal: NIL })).error).toBe("notYourAppeal");
      // A first appeal in a market whose switch is on is the second AI's, not a person's.
      expect((await decide(firstId, "upheld")).error).toBe("appealNotForPerson");
      await plantUpheldAnswer(ad, firstId);
      expect(doorAnswer(await me.rpc("appeal_to_person", { p_appeal: firstId }), "ask")).toEqual({
        ok: true,
        level: 2,
      });
      expect((await me.rpc("appeal_to_person", { p_appeal: firstId })).error).toBe("alreadyAsked");
      const rows = await appealsOf(ad);
      expect(rows.map((row) => [row.level, row.state, row.sentence])).toEqual([
        [1, "upheld", "e2e scratch sentence"],
        [2, "open", "e2e scratch sentence"],
      ]);
      return { me, ad, level2: String(rows[1]?.id) };
    }

    const kept = await asked(await scratchSeller(reap));
    // The person's queue holds the ask, with the seller's words and the refused codes.
    const queue = await viewer.staff.rpc("admin_screening_exceptions", {
      p_kind: "appeal",
      p_limit: 50,
    });
    expect(queue.error).toBeNull();
    const queued = asList((queue.data as { rows: unknown[] }).rows).filter(
      (row) =>
        typeof row === "object" &&
        row !== null &&
        "appeal_id" in row &&
        row.appeal_id === kept.level2,
    );
    expect(queued.map(keysOf)).toEqual([
      ["appeal_id", "asked_at", "codes", "country", "level", "listing_id", "sentence", "title"],
    ]);

    expect((await decide(kept.level2, "maybe")).error).toBe("badValue:outcome");
    expect((await decide(kept.level2, "upheld", " ")).error).toBe("noteRequired");
    expect((await listingRow(kept.ad)).status).toBe("rejected");
    doorAnswer(await decide(kept.level2, "upheld"), "admin_decide_appeal upheld");
    expect((await listingRow(kept.ad)).status, "SCD-9: upheld keeps the refusal").toBe("rejected");
    const upheld = await appealsOf(kept.ad);
    expect(upheld.map((row) => [row.level, row.state])).toEqual([
      [1, "upheld"],
      [2, "upheld"],
    ]);
    const answers = (await verdictsOf(kept.ad)).filter(
      (v) => v.id === upheld[1]?.answer_verdict_id,
    );
    expect(
      answers.map((v) => [v.pass, v.decision]),
      "SCD-9: the answer is a person's verdict",
    ).toEqual([["person", "refuse"]]);
    expect((await decide(kept.level2, "upheld")).error, "SCD-9: closed once").toBe("staleAppeal");
    expect(await latestAudit(decider.id, "screening.appeal_decide")).toEqual({
      appeal: kept.level2,
      level: 2,
      outcome: "upheld",
      reason: NOTE,
    });

    const turned = await asked(await scratchSeller(reap));
    expect((await decide(turned.level2, "overturned", NOTE)).error).toBeNull();
    expect((await listingRow(turned.ad)).status, "SCD-9: overturned puts the ad live").toBe(
      "active",
    );
    const overturned = await appealsOf(turned.ad);
    expect(overturned.map((row) => [row.level, row.state])).toEqual([
      [1, "upheld"],
      [2, "overturned"],
    ]);
    const people = (await verdictsOf(turned.ad)).filter(
      (v) => v.id === overturned[1]?.answer_verdict_id,
    );
    expect(people.map((v) => [v.pass, v.decision])).toEqual([["person", "pass"]]);
    expect((await decide(turned.level2, "overturned")).error).toBe("staleAppeal");
    const result = await turned.me.rpc("my_listing_result", { p_listing: turned.ad });
    expect(result.error).toBeNull();
    expect(result.data).toEqual({ decision: "pass", by: "person" });
  });

  test("SRA-1 the seller's result names the appeal's id; appeal_to_person with that id, as that seller, writes the level-2 appeal; a second seller's read of the ad is refused notYourListing", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const me = await asPerson(seller);
    const ad = await refusedAd(seller, market, [{ code: fixable, box: "title" }]);
    doorAnswer(
      await me.rpc("appeal_listing", { p_listing: ad, p_sentence: "e2e scratch sentence" }),
      "appeal_listing",
    );
    const [first] = await appealsOf(ad);
    const firstId = String(first?.id);
    await plantUpheldAnswer(ad, firstId);

    const result = await me.rpc("my_listing_result", { p_listing: ad });
    expect(result.error, "SRA-1: the result reader").toBeNull();
    // the id the seller's screen sends is the appeal's own id, whatever else the key holds
    expect(result.data).toMatchObject({ appeal: { appeal_id: firstId, level: 1 } });
    expect(keysOf((result.data as { appeal: unknown }).appeal)).toEqual([
      "appeal_id",
      "level",
      "state",
    ]);

    expect(doorAnswer(await me.rpc("appeal_to_person", { p_appeal: firstId }), "ask")).toEqual({
      ok: true,
      level: 2,
    });
    expect((await appealsOf(ad)).map((row) => [row.level, row.state])).toEqual([
      [1, "upheld"],
      [2, "open"],
    ]);

    const other = await asPerson(await scratchSeller(reap));
    expect((await other.rpc("my_listing_result", { p_listing: ad })).error).toBe("notYourListing");
  });

  /** The seller's clock columns of an ad, as a renewal writes them. */
  async function clockOf(listingId: string) {
    const { data, error } = await adminClient()
      .from("listings")
      .select("status, clock_kept, kept_remaining, renewed_count, expires_at")
      .eq("id", listingId)
      .single();
    if (error) throw new Error(`[e2e:scd] reading the clock failed: ${error.message}`);
    return data;
  }

  /** A scratch market's own switch row, set by the service (a scratch row: the site's is never touched). */
  async function switchTo(market: PipelineMarket, value: 0 | 1): Promise<void> {
    const { error } = await adminClient()
      .from("screening_dials")
      .update({ value })
      .eq("country_code", market.code)
      .eq("dial", "auto_decide.listing");
    if (error)
      throw new Error(`[e2e:scd] setting the switch of ${market.code} failed: ${error.message}`);
  }

  test("SCD-10 a seller with an ad held in a market that decides posts nothing at any posting door, writing nothing; with the switch off or the hold released each door acts as before", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const me = await asPerson(seller);
    const held = await heldAd(seller, market);
    const draft = await seedAd(reap, seller, "draft");
    const live = await seedAd(reap, seller, "active");
    const expired = await seedAd(reap, seller, "expired", {
      expires_at: new Date(Date.now() - 10 * 86_400_000).toISOString(),
      published_at: new Date(Date.now() - 40 * 86_400_000).toISOString(),
    });
    for (const ad of [draft, live, expired]) await homeIn(ad, market);
    const doors: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
      [
        "submit_listing",
        {
          p_listing_id: null,
          p_step: 1,
          p_category_id: seller.leafId,
          p_title: "e2e scratch posting hold",
          p_description: "e2e scratch description of the new ad",
          p_video_url: null,
          p_attributes: {},
          p_price_mode: "fixed",
          p_price_amount: 100,
          p_price_currency: "ETB",
          p_price_period: "once",
          p_poster_expires_at: null,
          p_coverage: [seller.cityId],
          p_contact_pref: {},
        },
      ],
      ["publish_listing", { p_listing_id: draft }],
      ["edit_my_listing", { p_listing_id: live, p_changes: { price_amount: 150 } }],
      ["copy_my_listing", { p_listing_id: live }],
      ["renew_listing", { p_listing_id: expired }],
      [
        "set_listing_pin",
        { p_listing_id: live, p_lat: 9.012345, p_lng: 38.765432, p_precision: "exact", p_zoom: 15 },
      ],
    ];
    const countAds = async () => {
      const { count, error } = await adminClient()
        .from("listings")
        .select("id", { count: "exact", head: true })
        .eq("seller_id", seller.id);
      if (error) throw new Error(`[e2e:scd] counting the ads failed: ${error.message}`);
      return count ?? 0;
    };
    const adsBefore = await countAds();
    const rowsBefore = [await listingRow(draft), await listingRow(live), await listingRow(expired)];
    for (const [door, args] of doors) {
      expect((await me.rpc(door, args)).error, `SCD-10: ${door} with a held ad`).toBe(
        "postingHeld",
      );
    }
    expect(await countAds(), "SCD-10: a refused door wrote an ad").toBe(adsBefore);
    expect([await listingRow(draft), await listingRow(live), await listingRow(expired)]).toEqual(
      rowsBefore,
    );

    // The switch off: the hold is not the door's business, the draft is published as before.
    await switchTo(market, 0);
    expect(
      doorAnswer(await me.rpc("publish_listing", { p_listing_id: draft }), "publish")["status"],
    ).toBe("screening");
    // The switch on again: the hold gates the next door.
    await switchTo(market, 1);
    expect((await me.rpc("edit_my_listing", doors[2]?.[1])).error).toBe("postingHeld");

    // The hold released by a person: the door acts as before.
    const decider = await scratchStaffer(roles, [["screening", "decide"]]);
    doorAnswer(
      await decider.staff.rpc("admin_decide_exception", {
        p_listing: held,
        p_decision: "release",
        p_reason: NOTE,
      }),
      "admin_decide_exception release",
    );
    expect(
      doorAnswer(await me.rpc("edit_my_listing", doors[2]?.[1]), "edit_my_listing")["ok"],
    ).toBe(true);
  });

  test("SCD-11 a refused ad is not sent again without limit: the day's refusals by the machine stop it at the dial, one under it does not, and a person's are not counted", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    // The market's own row of the dial, at the site's lowest limit (the table checks the limits).
    await plantMarketDial(market, "refused_tries.per_day", { value: 3, floor: 3, ceiling: 20 });
    const seller = await scratchSeller(reap);
    const me = await asPerson(seller);
    const adIn = async (status: string) => {
      const ad = await seedAd(reap, seller, status);
      await homeIn(ad, market);
      return ad;
    };
    const under = await adIn("rejected");
    const at = await adIn("rejected");
    const person = await adIn("rejected");
    await plantRefusals(under, 2);
    await plantRefusals(at, 3);
    await plantRefusals(person, 3, "person");

    const atBefore = await listingRow(at);
    expect(
      (await me.rpc("publish_listing", { p_listing_id: at })).error,
      "SCD-11: at the dial",
    ).toBe("tooManyTries");
    expect(await listingRow(at), "SCD-11: the refusal wrote").toEqual(atBefore);
    expect(await jobsOf(at)).toEqual([]);

    expect(
      doorAnswer(await me.rpc("publish_listing", { p_listing_id: under }), "publish under")[
        "status"
      ],
      "SCD-11: one under the dial",
    ).toBe("screening");
    expect(
      doorAnswer(await me.rpc("publish_listing", { p_listing_id: person }), "publish person")[
        "status"
      ],
      "SCD-11: a person's refusals are not counted",
    ).toBe("screening");
  });

  test("SCD-12 a renewal with the switch off renews as before; with it on it renews as before only on a pass for its present content, otherwise it goes back to review with its time kept", async () => {
    const policy = await adminClient()
      .from("listing_policy")
      .select("renew_allowed, renew_days")
      .single();
    if (policy.error)
      throw new Error(`[e2e:scd] reading the renew setting: ${policy.error.message}`);
    if (policy.data.renew_allowed !== true) {
      throw new Error("staging's renew setting is off — this test never writes it");
    }
    const market = await openPipelineMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const me = await asPerson(seller);
    const expiredAd = async () => {
      const ad = await seedAd(reap, seller, "expired", {
        expires_at: new Date(Date.now() - 10 * 86_400_000).toISOString(),
        published_at: new Date(Date.now() - 40 * 86_400_000).toISOString(),
      });
      await homeIn(ad, market);
      return ad;
    };
    const renew = async (ad: string) =>
      doorAnswer(await me.rpc("renew_listing", { p_listing_id: ad }), "renew_listing");

    // The switch off: as today.
    await switchTo(market, 0);
    const off = await expiredAd();
    expect(await renew(off)).toEqual({ ok: true, status: "active", renewed_count: 1 });
    expect(await jobsOf(off), "SCD-12: no job with the switch off").toEqual([]);
    expect(await clockOf(off)).toMatchObject({
      status: "active",
      clock_kept: false,
      kept_remaining: null,
    });
    // A renewed ad takes a free slot: each case starts with the seller's slots free.
    await destroyListingsOf(seller.id);
    await switchTo(market, 1);

    // The switch on, with a pass for exactly this content: as today.
    const passed = await expiredAd();
    await plantVerdict(passed, "second", "pass");
    expect(await renew(passed)).toEqual({ ok: true, status: "active", renewed_count: 1 });
    expect(await jobsOf(passed)).toEqual([]);
    expect(await clockOf(passed)).toMatchObject({ status: "active", clock_kept: false });
    await destroyListingsOf(seller.id);

    // The switch on, with no verdict, and with a refusal: back to review, its time kept.
    for (const [label, verdict] of [
      ["no verdict", null],
      ["a refusal", "refuse"],
    ] as const) {
      const ad = await expiredAd();
      if (verdict !== null) await plantVerdict(ad, "second", verdict);
      expect(await renew(ad), `SCD-12: ${label}`).toEqual({
        ok: true,
        status: "screening",
        renewed_count: 1,
      });
      const clock = await clockOf(ad);
      expect(clock.status).toBe("screening");
      expect(clock.clock_kept, `SCD-12: ${label} keeps the clock`).toBe(true);
      expect(clock.kept_remaining, `SCD-12: ${label} keeps the days`).not.toBeNull();
      expect(clock.expires_at).toBeNull();
      expect(
        (await jobsOf(ad)).map((job) => job.state),
        `SCD-12: ${label} queues its job`,
      ).toEqual(["queued"]);
      await destroyListingsOf(seller.id);
    }
  });

  test("SCD-13 the public reasons: a visitor reads each active rule and fixable code once, as code and kind, and never a severe or an inactive one, a market, a count or a dial", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const rule = await plantPolicyCode(market, "rule");
    const severe = await plantPolicyCode(market, "severe");
    const off = await plantPolicyCode(market, "fixable", false);
    const asked = await asAnonymous();
    const member = await asPerson(await leaseUser());
    for (const [who, caller] of [
      ["a visitor", asked],
      ["a member", member],
    ] as const) {
      const answer = await caller.rpc("screening_reasons");
      expect(answer.error, `SCD-13: ${who}`).toBeNull();
      const rows = asList(answer.data);
      expect(
        rows.every((row) => JSON.stringify(keysOf(row)) === JSON.stringify(["code", "kind"])),
        "SCD-13: each row is a code and a kind",
      ).toBe(true);
      const codes = rows.map((row) => (row as { code: string }).code);
      expect(codes, `SCD-13: ${who} reads the fixable code`).toContain(fixable);
      expect(codes).toContain(rule);
      expect(codes, "SCD-13: a severe code").not.toContain(severe);
      expect(codes, "SCD-13: an inactive code").not.toContain(off);
      expect(new Set(codes).size, "SCD-13: each code once").toBe(codes.length);
      expect(
        rows.map((row) => (row as { kind: string }).kind).filter((kind) => kind === "severe"),
      ).toEqual([]);
      expect(rows.filter((row) => (row as { code: string }).code === fixable)).toEqual([
        { code: fixable, kind: "fixable" },
      ]);
    }
  });

  test("SCD-14 a scratch market's screening rows go before the market: the sweep removes its dial rows, its policy codes and its appeals, and the market goes", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    await plantMarketDial(market, "tries.max", { value: 3, floor: 1, ceiling: 5 });
    const seller = await scratchSeller(reap);
    const ad = await refusedAd(seller, market, [{ code: fixable, box: "title" }]);
    const me = await asPerson(seller);
    doorAnswer(
      await me.rpc("appeal_listing", { p_listing: ad, p_sentence: "e2e scratch sentence" }),
      "appeal_listing",
    );
    expect(await appealsOf(ad), "SCD-14: the planted appeal").toHaveLength(1);
    expect((await dialRowsOf(market.code)).length, "SCD-14: the planted dial rows").toBe(2);
    expect(await policyOf(market.code)).toHaveLength(1);

    await removeScratchMarketRows(adminClient(), market.code);
    expect(await appealsOf(ad), "SCD-14: the appeal went").toEqual([]);
    expect(await dialRowsOf(market.code), "SCD-14: the dial rows went").toEqual([]);
    expect(await policyOf(market.code), "SCD-14: the policy codes went").toEqual([]);

    // The ad goes, then the market (afterEach): with its rows planted again, the market's own remover takes them.
    await destroyListingsOf(seller.id);
    await plantMarketDial(market, "tries.max", { value: 3, floor: 1, ceiling: 5 });
    await plantPolicyCode(market, "rule");
    await destroyCountry(market.code);
    expect(await readCountry(market.code), "SCD-14: the market went").toBeNull();
    // Already gone: the market's own remover has nothing left to remove and says nothing.
    markets.splice(markets.indexOf(market), 1);
  });

  // ------------------------------------------------------------------------------------------------
  // STAGE 2 T1 — the three laws of the screening doors (INC-1483, INC-1484, INC-1485).

  /** One ad's whole state, read as the service role: what a refused decision must leave as it was. */
  async function traceOf(listingId: string) {
    const supabase = adminClient();
    const ad = await supabase
      .from("listings")
      .select("status, screening, updated_at")
      .eq("id", listingId)
      .single();
    if (ad.error) throw new Error(`[e2e:scd] reading the ad failed: ${ad.error.message}`);
    const audit = await supabase
      .from("audit_log")
      .select("id", { count: "exact", head: true })
      .eq("entity_id", listingId);
    if (audit.error)
      throw new Error(`[e2e:scd] reading the audit rows failed: ${audit.error.message}`);
    const revisions = await supabase
      .from("listing_revisions")
      .select("id", { count: "exact", head: true })
      .eq("listing_id", listingId);
    if (revisions.error)
      throw new Error(`[e2e:scd] reading the revisions failed: ${revisions.error.message}`);
    if (audit.count === null || revisions.count === null)
      throw new Error("[e2e:scd] a count came back absent");
    return {
      ad: ad.data,
      appeals: await appealsOf(listingId),
      verdicts: (await verdictsOf(listingId)).length,
      audit: audit.count,
      revisions: revisions.count,
    };
  }

  /** What a person's dial has counted (a door counts each refusal once, in the hour's window). */
  async function metered(person: string, action: string): Promise<number> {
    const { data, error } = await adminClient()
      .from("rate_limits")
      .select("count")
      .eq("key", person)
      .eq("action", action);
    if (error) throw new Error(`[e2e:scd] reading the dial's count failed: ${error.message}`);
    return data.reduce((sum, row) => sum + row.count, 0);
  }

  test("SCD-15 a reviewer who is not a decider cannot overturn a refusal or decide a severe hold, a hold placed by hand stops no posting, and a switch is not sealed by the dials' holder; each refusal writes nothing", async () => {
    // The dials count in clock-hour windows: every counted call below is made in one.
    await inOneWindow(3600, 90_000, "SCD-15");
    const market = await openPipelineMarket();
    markets.push(market);
    const fixable = await plantPolicyCode(market, "fixable");
    const reviewer = await scratchStaffer(roles, [["listings", "review"]]);
    const dialer = await scratchStaffer(roles, [["screening", "dials"]]);

    // A refused ad with its appeal open (seller A), and an ad the worker held with the severe mark (seller B).
    const sellerA = await scratchSeller(reap);
    const refused = await refusedAd(sellerA, market, [{ code: fixable, box: "title" }]);
    doorAnswer(
      await (
        await asPerson(sellerA)
      ).rpc("appeal_listing", {
        p_listing: refused,
        p_sentence: "e2e scratch sentence",
      }),
      "appeal_listing",
    );
    expect(
      (await appealsOf(refused)).map((row) => [row.level, row.state]),
      "SCD-15: the planted appeal",
    ).toEqual([[1, "open"]]);
    const sellerB = await scratchFreshSeller(reap);
    const held = await heldAd(sellerB, market);
    expect(
      ((await markOf(held)) as { severe?: unknown }).severe,
      "SCD-15: the worker's hold carries the mark",
    ).toBe(true);

    // The reviewer's door refuses each target for both ads, in the state law's own words, and writes nothing.
    const reduce = (ad: string) =>
      reviewer.staff.rpc("admin_review_listing", { p_listing_id: ad, p_new_status: "reduced" });
    const refusals: ReadonlyArray<
      readonly [string, string, () => ReturnType<typeof reviewMove>, string]
    > = [
      [
        "an overturn",
        refused,
        () => reviewMove(reviewer.staff, refused, "active"),
        "illegalTransition:rejected-active",
      ],
      [
        "a refusal again",
        refused,
        () => reviewMove(reviewer.staff, refused, "rejected"),
        "illegalTransition:rejected-rejected",
      ],
      [
        "a hold of a refused ad",
        refused,
        () => reviewMove(reviewer.staff, refused, "held"),
        "illegalTransition:rejected-held",
      ],
      [
        "a release",
        held,
        () => reviewMove(reviewer.staff, held, "active"),
        "illegalTransition:held-active",
      ],
      ["a reduction", held, () => reduce(held), "illegalTransition:held-reduced"],
      [
        "a refusal",
        held,
        () => reviewMove(reviewer.staff, held, "rejected"),
        "illegalTransition:held-rejected",
      ],
      [
        "a hold again",
        held,
        () => reviewMove(reviewer.staff, held, "held"),
        "illegalTransition:held-held",
      ],
    ];
    for (const [what, ad, call, want] of refusals) {
      const before = await traceOf(ad);
      const counted = await metered(reviewer.id, "staff_moderation");
      expect((await call()).error, `SCD-15: ${what}`).toBe(want);
      expect(await traceOf(ad), `SCD-15: ${what} wrote`).toEqual(before);
      expect(
        (await metered(reviewer.id, "staff_moderation")) - counted,
        `SCD-15: ${what} is metered once`,
      ).toBe(1);
    }

    // A hold a reviewer places by hand carries a false mark and stops no posting; the severe hold stops it.
    const sellerC = await scratchFreshSeller(reap);
    const parked = await seedAd(reap, sellerC, "screening");
    const draftC = await seedAd(reap, sellerC, "draft");
    const draftB = await seedAd(reap, sellerB, "draft");
    for (const ad of [parked, draftC, draftB]) await homeIn(ad, market);
    doorAnswer(await reviewMove(reviewer.staff, parked, "held"), "admin_review_listing hold");
    expect((await listingRow(parked)).status, "SCD-15: the hold by hand").toBe("held");
    expect(
      ((await markOf(parked)) as { severe?: unknown } | null)?.severe,
      "SCD-15: a hold by hand carries severe false",
    ).toBe(false);
    const draftBefore = await traceOf(draftB);
    expect(
      (await (await asPerson(sellerB)).rpc("publish_listing", { p_listing_id: draftB })).error,
      "SCD-15: the severe hold stops a posting",
    ).toBe("postingHeld");
    expect(await traceOf(draftB), "SCD-15: the refused posting wrote").toEqual(draftBefore);
    expect(
      doorAnswer(
        await (await asPerson(sellerC)).rpc("publish_listing", { p_listing_id: draftC }),
        "publish_listing",
      )["status"],
      "SCD-15: a hold by hand stops no posting",
    ).toBe("screening");
    // The reviewer still moves an ad held with no mark (control).
    doorAnswer(await reviewMove(reviewer.staff, parked, "active"), "admin_review_listing release");
    expect((await listingRow(parked)).status, "SCD-15: the reviewer's own hold is released").toBe(
      "active",
    );

    // The dials' holder cannot seal or set a switch: both doors answer its own code, and nothing is written.
    const dialRowsBefore = await dialRowsOf(market.code);
    const auditBefore = await screeningAudit([dialer.id]);
    const sealCount = await metered(dialer.id, "staff_config");
    expect(
      (
        await dialer.staff.rpc("admin_seal_screening_dial", {
          p_dial: "auto_decide.listing",
          p_value: 1,
          p_floor: 0,
          p_ceiling: 1,
          p_reason: NOTE,
        })
      ).error,
      "SCD-15: the seal door on a switch",
    ).toBe("switchByItsDoors");
    expect(
      (
        await dialer.staff.rpc("admin_set_screening_dial", {
          p_dial: "auto_decide.listing",
          p_country: market.code,
          p_value: 0,
          p_reason: NOTE,
        })
      ).error,
      "SCD-15: the dial door on a switch",
    ).toBe("switchByItsDoors");
    expect(await dialRowsOf(market.code), "SCD-15: a refusal wrote a dial row").toEqual(
      dialRowsBefore,
    );
    expect(await screeningAudit([dialer.id]), "SCD-15: a refusal left an audit row").toBe(
      auditBefore,
    );
    expect(
      (await metered(dialer.id, "staff_config")) - sealCount,
      "SCD-15: the two refusals are metered once each",
    ).toBe(2);
  });

  // ------------------------------------------------------------------------------------------------
  // STAGE 2 B5 — THE FORCING WORD LIST (SWL-1..SWL-4). Every word here is random text of this file's own
  // under `e2e-w-`, typed for a scratch market so that the market's removal takes it. No test types a
  // word for every market (it would move every market's rules version under the tests running beside
  // this one), reads a real word, prints the list or judges a decision applied: the claim's answer and
  // the two doors' answers are what is asserted.

  const READER = "admin_screening_words";
  const WRITER = "admin_set_screening_word";
  /** The code half of the rules version these tests claim under (the claim adds the market's half). */
  const WORDS_CODE = `${SCRATCH_PREFIXES.dash}words`;
  const scratchWord = () => `${SCRATCH_PREFIXES.dash}w-${rand()}${rand()}`;

  const wordArgs = (
    word: string | null,
    country: string | null,
    active: boolean | null,
    reason = NOTE,
  ) => ({
    p_word: word,
    p_country: country,
    p_active: active,
    p_reason: reason,
  });

  function recordOf(value: unknown): Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value))
      : {};
  }

  /** A scratch market's own words, as the service role reads them (the table is closed to every browser role). */
  async function wordRowsOf(code: string) {
    const { data, error } = await adminClient()
      .from("screening_words")
      .select("word, country_code, active, retired_at, retired_by")
      .eq("country_code", code)
      .order("word", { ascending: true });
    if (error) throw new Error(`[e2e:swl] reading the words failed: ${error.message}`);
    return data ?? [];
  }

  /** The audit rows of the word door by these accounts, whole: a refused attempt leaves none. */
  async function wordAudit(actor: string) {
    const { data, error } = await adminClient()
      .from("audit_log")
      .select("*")
      .eq("actor_id", actor)
      .eq("action", "screening.word_set")
      .order("created_at", { ascending: true });
    if (error) throw new Error(`[e2e:swl] reading the audit rows failed: ${error.message}`);
    return data ?? [];
  }

  /** The reader's rows for one scratch market, and only those (the rest of the list is never read here). */
  function rowsOfMarket(answer: unknown, code: string): Record<string, unknown>[] {
    return asList(answer)
      .map(recordOf)
      .filter((row) => row["country"] === code);
  }

  /** The market's rules version for these tests' code half: it moves with the market's active words. */
  async function versionOf(code: string): Promise<string> {
    const read = await adminClient().rpc("screening_rules_version", {
      p_code_version: WORDS_CODE,
      p_country: code,
    });
    if (read.error || typeof read.data !== "string") {
      throw new Error(
        `[e2e:swl] screening_rules_version failed: ${read.error?.message ?? "no version"}`,
      );
    }
    return read.data;
  }

  /** The claim's whole answer, aimed at one job (no other test's job is taken). */
  async function claimBody(jobId: string): Promise<Record<string, unknown>> {
    return doorAnswer(
      await adminClient().rpc("screening_claim", {
        p_limit: 1,
        p_rules_version: WORDS_CODE,
        p_job: jobId,
      }),
      "screening_claim",
    );
  }

  /** One ad of the seller in `market`, and its one job made first in line. */
  async function jobIn(seller: ScreeningSeller, market: PipelineMarket): Promise<string> {
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    return jobFirst(ad);
  }

  test("SWL-1 the word list's table and doors refuse a visitor, a member and staff without screening:dials; a refused call writes and meters nothing; a holder with no second factor is refused both doors, and with it reads and types", async () => {
    // The dial counts in clock-hour windows: every counted call below is made in one.
    await inOneWindow(3600, 90_000, "SWL-1");
    const market = await scratchMarket();
    markets.push(market);
    const word = scratchWord();
    const visitor = await asAnonymous();
    const member = await asPerson(await leaseUser());
    const outsider = await scratchStaffer(roles, [
      ["screening", "view"],
      ["screening", "policy"],
      ["screening", "decide"],
    ]);
    const holder = await scratchStaffer(roles, [["screening", "dials"]]);
    const actors = [member.userId, outsider.id, holder.id];

    // The table: no browser role reads or writes it (the service role does).
    expect(
      (await adminClient().from("screening_words").select("id").eq("country_code", market.code))
        .error,
      "SWL-1: the service role reads the table",
    ).toBeNull();
    for (const [who, caller] of [
      ["a visitor", visitor],
      ["a member", member],
      ["staff holding screening:dials", holder.signedIn],
    ] as const) {
      expect(
        (await caller.rest("screening_words?select=*&limit=1")).error,
        `SWL-1: ${who} read the table`,
      ).toMatch(PERMISSION);
      expect(
        (
          await caller.rest("screening_words", {
            method: "POST",
            body: {},
            headers: { Prefer: "return=minimal" },
          })
        ).error,
        `SWL-1: ${who} wrote the table`,
      ).toMatch(PERMISSION);
      expect(
        (
          await caller.rest("screening_words?created_at=lt.1900-01-01", {
            method: "PATCH",
            body: { active: false },
            headers: { Prefer: "return=minimal" },
          })
        ).error,
        `SWL-1: ${who} changed the table`,
      ).toMatch(PERMISSION);
      expect(
        (
          await caller.rest("screening_words?created_at=lt.1900-01-01", {
            method: "DELETE",
            headers: { Prefer: "return=minimal" },
          })
        ).error,
        `SWL-1: ${who} removed from the table`,
      ).toMatch(PERMISSION);
    }

    // The doors: a visitor has no grant, a member and staff without screening:dials are refused by the gate.
    const args = wordArgs(word, market.code, true);
    const rowsBefore = await wordRowsOf(market.code);
    const auditBefore = await screeningAudit(actors);
    const outsiderCount = await metered(outsider.id, "staff_config");
    const holderCount = await metered(holder.id, "staff_config");
    for (const door of [READER, WRITER]) {
      const asked = door === READER ? {} : args;
      expect((await visitor.rpc(door, asked)).error, `SWL-1: a visitor called ${door}`).toMatch(
        PERMISSION,
      );
      expect((await member.rpc(door, asked)).error, `SWL-1: a member called ${door}`).toBe(
        "permissionDenied",
      );
      expect(
        (await outsider.staff.rpc(door, asked)).error,
        `SWL-1: staff without screening:dials called ${door}`,
      ).toBe("permissionDenied");
    }
    // The holder with no fresh second factor reads and is refused the writer, with nothing counted.
    expect(
      (await holder.signedIn.rpc(WRITER, args)).error,
      "SWL-1: the holder without a fresh second factor called the writer",
    ).toMatch(/^step-up required/);
    expect(await wordRowsOf(market.code), "SWL-1: a refused call wrote a word").toEqual(rowsBefore);
    expect(await screeningAudit(actors), "SWL-1: a refused call left an audit row").toBe(
      auditBefore,
    );
    expect(
      await metered(outsider.id, "staff_config"),
      "SWL-1: a gate refusal counted against the dial",
    ).toBe(outsiderCount);
    expect(
      await metered(holder.id, "staff_config"),
      "SWL-1: a step-up refusal counted against the dial",
    ).toBe(holderCount);

    // The reader too asks the second factor's presence: a session with none is refused, and one with it
    // reads a list that holds no row of the scratch market yet.
    expect(
      (await holder.signedIn.rpc(READER)).error,
      "SWL-1: the holder without the second factor called the reader",
    ).toMatch(/^step-up required/);
    const empty = await holder.staff.rpc(READER);
    expect(empty.error, "SWL-1: the holder read with the second factor").toBeNull();
    expect(Array.isArray(empty.data), "SWL-1: the reader answers a list").toBe(true);
    expect(
      rowsOfMarket(empty.data, market.code),
      "SWL-1: the reader's rows of the scratch market",
    ).toEqual([]);

    // The writer at a fresh factor types the word: the answer's keys and no word in it; the reader's row.
    const typed = doorAnswer(await holder.staff.rpc(WRITER, args), WRITER);
    expect(keysOf(typed), "SWL-1: the writer's answer").toEqual(["active", "country", "id", "ok"]);
    expect(typed["active"]).toBe(true);
    expect(typed["country"]).toBe(market.code);
    expect(JSON.stringify(typed), "SWL-1: the answer holds the word").not.toContain(word);
    const read = await holder.staff.rpc(READER);
    const rows = rowsOfMarket(read.error === null ? read.data : null, market.code);
    expect(rows.map(keysOf), "SWL-1: the reader's row").toEqual([
      ["active", "country", "created_at", "id", "retired_at", "word"],
    ]);
    expect(rows[0]?.["id"]).toBe(typed["id"]);
    expect(rows[0]?.["word"]).toBe(word);
    expect(rows[0]?.["active"]).toBe(true);
    expect(rows[0]?.["retired_at"]).toBeNull();
    // the table holds the one row the door wrote, and the other staff and members still read nothing of it
    expect((await wordRowsOf(market.code)).map((row) => [row.word, row.active])).toEqual([
      [word, true],
    ]);
    for (const [who, refused] of [
      ["staff without screening:dials", await outsider.staff.rpc(READER)],
      ["a member", await member.rpc(READER)],
    ] as const) {
      expect(refused.error, `SWL-1: ${who} read the typed word`).toBe("permissionDenied");
      expect(refused.data, `SWL-1: ${who} was given a list`).toBeNull();
    }
  });

  test("SWL-2 the writer's refusals each follow every earlier one and leave the words and the audit rows as they were; a write names the word's id, market and activity in its audit row and never the word", async () => {
    // Each refusal of the door itself is counted once on the dial: all the calls are made in one window.
    await inOneWindow(3600, 90_000, "SWL-2");
    const market = await scratchMarket();
    markets.push(market);
    const holder = await scratchStaffer(roles, [["screening", "dials"]]);
    const word = scratchWord();
    const longReason = "x".repeat(501);
    const bad = ["a", "x".repeat(65), ` ${word}`, `${word} `, word.toUpperCase(), `${word}\u0007`];

    const call = (args: ReturnType<typeof wordArgs>): ReturnType<typeof holder.staff.rpc> =>
      holder.staff.rpc(WRITER, args);
    /** One refusal: its code, the dial counted once, and the words and the audit rows as they were. */
    async function refusal(what: string, args: ReturnType<typeof wordArgs>, code: string) {
      const rows = await wordRowsOf(market.code);
      const audit = await wordAudit(holder.id);
      const counted = await metered(holder.id, "staff_config");
      expect((await call(args)).error, `SWL-2: ${what}`).toBe(code);
      expect(await wordRowsOf(market.code), `SWL-2: ${what} wrote a word`).toEqual(rows);
      expect(await wordAudit(holder.id), `SWL-2: ${what} left an audit row`).toEqual(audit);
      expect(
        (await metered(holder.id, "staff_config")) - counted,
        `SWL-2: ${what} is counted once`,
      ).toBe(1);
    }

    // Each refusal is driven with a fault in every later check as well, so it is reached past every earlier one.
    await refusal("a blank reason", wordArgs(bad[0] ?? null, "ZZ", null, " "), "noteRequired");
    await refusal(
      "a reason over 500 characters",
      wordArgs(bad[0] ?? null, "ZZ", null, longReason),
      "noteTooLong",
    );
    for (const [index, text] of bad.entries()) {
      await refusal(`bad word ${index}`, wordArgs(text, "ZZ", null), "badValue:word");
    }
    await refusal("no word", wordArgs(null, market.code, true), "badValue:word");
    await refusal("no activity", wordArgs(word, "ZZ", null), "badValue:active");
    await refusal("a market that is not one", wordArgs(word, "ZZ", true), "unknownMarket");
    await refusal(
      "a reason that holds the word",
      wordArgs(word, market.code, true, `typed ${word} here`),
      "badValue:reason",
    );
    await refusal(
      "a reason that holds the word in capitals",
      wordArgs(word, market.code, true, `TYPED ${word.toUpperCase()} HERE`),
      "badValue:reason",
    );
    await refusal(
      "retiring a word that is not there",
      wordArgs(word, market.code, false),
      "unknownWord",
    );
    expect(await wordRowsOf(market.code), "SWL-2: the refusals left a row").toEqual([]);
    expect(await wordAudit(holder.id), "SWL-2: the refusals left an audit row").toEqual([]);

    // The writes: typed, a repeat refused, retired, a repeat refused, brought back.
    const typed = doorAnswer(await call(wordArgs(word, market.code, true, "typed")), WRITER);
    await refusal(
      "typing a word that is active",
      wordArgs(word, market.code, true),
      "nothingChanged",
    );
    const retired = doorAnswer(await call(wordArgs(word, market.code, false, "retired")), WRITER);
    await refusal(
      "retiring a word that is retired",
      wordArgs(word, market.code, false),
      "nothingChanged",
    );
    const back = doorAnswer(await call(wordArgs(word, market.code, true, "back")), WRITER);
    for (const answer of [typed, retired, back]) {
      expect(keysOf(answer), "SWL-2: the writer's answer").toEqual([
        "active",
        "country",
        "id",
        "ok",
      ]);
      expect(answer["id"], "SWL-2: one row for every write").toBe(typed["id"]);
      expect(JSON.stringify(answer), "SWL-2: the answer holds the word").not.toContain(word);
    }
    expect([retired["active"], back["active"]]).toEqual([false, true]);
    const rows = await wordRowsOf(market.code);
    expect(rows.map((row) => [row.word, row.active, row.retired_at, row.retired_by])).toEqual([
      [word, true, null, null],
    ]);

    // Three audit rows, in order: the id, the market, the activity before and after and the reason; never the word.
    const audit = await wordAudit(holder.id);
    expect(
      audit.map((row) => recordOf(row["meta"])),
      "SWL-2: the audit rows",
    ).toEqual([
      { id: typed["id"], country: market.code, reason: "typed", new: { active: true } },
      {
        id: typed["id"],
        country: market.code,
        reason: "retired",
        new: { active: false },
        old: { active: true },
      },
      {
        id: typed["id"],
        country: market.code,
        reason: "back",
        new: { active: true },
        old: { active: false },
      },
    ]);
    expect(JSON.stringify(audit), "SWL-2: an audit row holds the word").not.toContain(word);
    expect(
      await screeningAudit([holder.id]),
      "SWL-2: the door wrote three audit rows and nothing else",
    ).toBe(3);
  });

  test("SWL-3 the claim answers a top-level words beside policies, keyed by the job's rules version: the market's active words, sorted, once each, a retired word and another market's absent, the word in no job's text", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const other = await openPipelineMarket();
    markets.push(other);
    const holder = await scratchStaffer(roles, [["screening", "dials"]]);
    const seller = await scratchSeller(reap);
    const [first, second, retired, elsewhere] = [
      scratchWord(),
      scratchWord(),
      scratchWord(),
      scratchWord(),
    ];
    // typed out of order, one retired, one in another market: the claim holds the first two, sorted
    for (const word of [second, first, retired]) {
      doorAnswer(await holder.staff.rpc(WRITER, wordArgs(word, market.code, true)), WRITER);
    }
    doorAnswer(await holder.staff.rpc(WRITER, wordArgs(retired, market.code, false)), WRITER);
    doorAnswer(await holder.staff.rpc(WRITER, wordArgs(elsewhere, other.code, true)), WRITER);
    const job = await jobIn(seller, market);
    const otherJob = await jobIn(seller, other);

    const answer = await claimBody(job);
    expect(keysOf(answer), "SWL-3: the claim's answer").toEqual([
      "jobs",
      "ok",
      "policies",
      "words",
    ]);
    const jobs = asList(answer["jobs"]).map(recordOf);
    expect(jobs.map((row) => row["job"])).toEqual([job]);
    const version = jobs[0]?.["rules_version"];
    expect(typeof version, "SWL-3: the job's rules version").toBe("string");
    if (typeof version !== "string")
      throw new Error("[e2e:swl] the claimed job names no rules version");
    expect(version).toBe(await versionOf(market.code));
    expect(
      Object.keys(recordOf(answer["words"])),
      "SWL-3: words by the same versions as policies",
    ).toEqual(Object.keys(recordOf(answer["policies"])));
    expect(recordOf(answer["words"]), "SWL-3: the market's active words, sorted").toEqual({
      [version]: [first, second].sort(),
    });
    // no word of any list is in any job's text, and no retired or foreign word is anywhere in the answer
    for (const word of [first, second]) {
      expect(JSON.stringify(answer["jobs"]), "SWL-3: a job's text holds a word").not.toContain(
        word,
      );
    }
    for (const word of [retired, elsewhere]) {
      expect(
        JSON.stringify(answer),
        "SWL-3: the answer holds a retired or foreign word",
      ).not.toContain(word);
    }

    // Another market with a word of its own is another version with its own list.
    const otherAnswer = await claimBody(otherJob);
    const otherVersion = asList(otherAnswer["jobs"]).map(recordOf)[0]?.["rules_version"];
    expect(otherVersion, "SWL-3: the other market's rules version").toBe(
      await versionOf(other.code),
    );
    expect(otherVersion).not.toBe(version);
    expect(recordOf(otherAnswer["words"])).toEqual({ [String(otherVersion)]: [elsewhere] });

    // A claim with no due job answers an empty words as it answers empty jobs and policies.
    const none = await claimBody(NIL);
    expect(none["jobs"]).toEqual([]);
    expect(none["policies"]).toEqual({});
    expect(none["words"]).toEqual({});
  });

  test("SWL-4 a word typed moves the market's rules version and joins the next claim; a word retired leaves it and returns the version; with none left the claim's key stays with an empty list", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const other = await openPipelineMarket();
    markets.push(other);
    const holder = await scratchStaffer(roles, [["screening", "dials"]]);
    const seller = await scratchSeller(reap);
    const [first, second] = [scratchWord(), scratchWord()];
    const type = async (word: string, active: boolean) =>
      doorAnswer(await holder.staff.rpc(WRITER, wordArgs(word, market.code, active)), WRITER);

    const none = await versionOf(market.code);
    const otherVersion = await versionOf(other.code);
    await type(first, true);
    const one = await versionOf(market.code);
    expect(one, "SWL-4: a word typed moves the version").not.toBe(none);
    await type(second, true);
    const two = await versionOf(market.code);
    expect([none, one]).not.toContain(two);
    await type(second, false);
    expect(await versionOf(market.code), "SWL-4: a word retired returns the version").toBe(one);

    // the claim after the retirement: the version, and only the active word under it
    const afterRetire = await claimBody(await jobIn(seller, market));
    const claimedOne = asList(afterRetire["jobs"]).map(recordOf)[0]?.["rules_version"];
    expect(claimedOne, "SWL-4: the claim's version after the retirement").toBe(one);
    expect(recordOf(afterRetire["words"])).toEqual({ [one]: [first] });
    expect(JSON.stringify(afterRetire), "SWL-4: a retired word is in the claim").not.toContain(
      second,
    );

    // with none left: the key stays, its list is empty, and the version is the one before any word
    await type(first, false);
    expect(await versionOf(market.code)).toBe(none);
    const afterAll = await claimBody(await jobIn(seller, market));
    expect(asList(afterAll["jobs"]).map(recordOf)[0]?.["rules_version"]).toBe(none);
    expect(recordOf(afterAll["words"]), "SWL-4: no word left").toEqual({ [none]: [] });

    // a word brought back is the same version as when it was first typed; another market never moved
    await type(first, true);
    expect(await versionOf(market.code)).toBe(one);
    expect(await versionOf(other.code), "SWL-4: another market's version moved").toBe(otherVersion);
  });

  // ---- Stage 2 B6 (DEC-611): the photos the upload check doubted, and the second AI that looks at them.
  // The doors are driven directly, as the harness does elsewhere, and no model is called.

  /** Each photo of the ad as `[order, still hidden, review]`, in display order. */
  async function photoStateOf(ad: string): Promise<Array<[number, boolean, string]>> {
    return (await photosOf(ad)).map((photo) => [photo.order, photo.unscreened, photo.review]);
  }

  /** An ad in `market` with five photos: two doubted (1, 2), one held (3), one with no review (4), one decided (5). */
  async function adWithPhotos(seller: Seller, market: PipelineMarket): Promise<string> {
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    await plantPhoto(ad, 1, "doubted");
    await plantPhoto(ad, 2, "doubted");
    await plantPhoto(ad, 3, "held");
    await plantPhoto(ad, 4, "bare");
    await plantPhoto(ad, 5, "decided");
    return ad;
  }

  /** Every photo as the upload check left it: hidden, the held and the doubted reviews open. */
  const UNTOUCHED: Array<[number, boolean, string]> = [
    [1, true, "open"],
    [2, true, "open"],
    [3, true, "open"],
    [4, true, "none"],
    [5, true, "allowed"],
  ];

  test("SDP-9 the claim's material says, for each photo, its order and whether the upload check doubts it, and gives a doubted photo's card (null when it has none) and no other photo's", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    const doubted = await plantPhoto(ad, 1, "doubted");
    await plantPhoto(ad, 2, "held");
    await plantPhoto(ad, 3, "bare");
    await plantPhoto(ad, 4, "decided");
    const noCard = await plantPhoto(ad, 5, "doubted", false);

    const claimed = await claimBody(await jobFirst(ad));
    const entry = recordOf(asList(claimed["jobs"])[0]);
    const photos = asList(recordOf(recordOf(entry["material"])["judge"])["photos"]).map(recordOf);
    expect(
      photos.map((photo) => [photo["order"], photo["doubted"]]),
      "SDP-9: each photo's order and doubted word",
    ).toEqual([
      [1, true],
      [2, false],
      [3, false],
      [4, false],
      [5, true],
    ]);
    expect(
      photos.map((photo) => photo["check"]),
      "SDP-9: the upload check's own word is kept",
    ).toEqual(["unsure", "held", null, "unsure", "unsure"]);
    expect(photos[0]?.["id"], "SDP-9: the photo's own id").toBe(doubted);
    expect(photos[4]?.["id"], "SDP-9: the photo's own id").toBe(noCard);
    expect(photos[0]?.["card"], "SDP-9: a doubted photo's card is its partition and key").toEqual({
      partition: "default",
      key: expect.stringContaining(SCRATCH_PREFIXES.dash),
    });
    expect(photos[4], "SDP-9: a doubted photo with no card says so").toHaveProperty("card", null);
    for (const photo of photos.slice(1, 4)) {
      expect(Object.keys(photo), "SDP-9: a photo not doubted carries no card").not.toContain(
        "card",
      );
    }
  });

  test("SDP-10 the record door takes a photos code only at the second judge's pass, and only one naming a doubted photo as `photo <order>`; every refusal writes nothing", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const ad = await adWithPhotos(seller, market);
    const jobId = await jobFirst(ad);
    const claimed = await claimOne(jobId);
    expect(claimed.stage, "SDP-10: a new job starts at the rules check").toBe("rules");

    const send = (pass: string, answer: Record<string, unknown>) =>
      adminClient().rpc("screening_record", {
        p_job: jobId,
        p_claim: claimed.claim,
        p_fingerprint: claimed.fingerprint,
        p_pass: pass,
        p_answer: { ...answer, rules_version: claimed.rulesVersion },
      });
    const names = (evidence: string) => ({ code, box: "photos", evidence });
    const standing = async () => ({
      jobs: await jobsOf(ad),
      verdicts: await verdictsOf(ad),
      photos: await photosOf(ad),
    });

    // the rules check and the first judge read no photo: a photos code is refused there, whichever photo it names
    let before = await standing();
    expect(
      (await send("rules", { codes: [names("photo 1")] })).error?.message,
      "SDP-10: a photos code at the rules check",
    ).toBe("badValue:evidence");
    expect(await standing(), "SDP-10: the rules check's refusal wrote something").toEqual(before);
    doorAnswer(await send("rules", { codes: [] }), "screening_record rules");

    before = await standing();
    expect(
      (await send("first", { codes: [names("photo 1")], risk: 1 })).error?.message,
      "SDP-10: a photos code at the first judge's pass",
    ).toBe("badValue:evidence");
    expect(await standing(), "SDP-10: the first judge's refusal wrote something").toEqual(before);
    doorAnswer(await send("first", { codes: [], risk: 1 }), "screening_record first");

    // the second judge's pass: a photo not doubted (held, no review, decided), one the ad has not, and a name that is not the label
    const fit = { category: "yes", photos: "yes" };
    before = await standing();
    for (const evidence of [
      "photo 3",
      "photo 4",
      "photo 5",
      "photo 9",
      "Photo 1",
      "photo  1",
      "1",
    ]) {
      expect(
        (await send("second", { codes: [names(evidence)], risk: 1, fit })).error?.message,
        `SDP-10: the second pass named "${evidence}"`,
      ).toBe("badValue:evidence");
    }
    // one photo doubted and one not in the same answer: the whole answer is refused
    expect(
      (await send("second", { codes: [names("photo 1"), names("photo 3")], risk: 1, fit })).error
        ?.message,
      "SDP-10: an answer naming a doubted photo and one that is not",
    ).toBe("badValue:evidence");
    expect(await standing(), "SDP-10: a refusal at the second pass wrote something").toEqual(
      before,
    );

    // a doubted photo, named by its label: taken, and the verdict holds the code and the photos word
    doorAnswer(
      await send("second", { codes: [names("photo 2")], risk: 1, fit }),
      "screening_record second",
    );
    const verdicts = await verdictsOf(ad);
    const second = verdicts.at(-1);
    expect(second?.pass).toBe("second");
    expect(second?.codes, "SDP-10: the verdict holds the photos code").toEqual([names("photo 2")]);
    const stored = await adminClient()
      .from("screening_verdicts")
      .select("fit")
      .eq("id", String(second?.id))
      .single();
    expect(stored.error).toBeNull();
    expect(stored.data?.fit, "SDP-10: the verdict holds the photos word").toEqual(fit);
    // recording a verdict shows no photo
    expect(await photoStateOf(ad)).toEqual(UNTOUCHED);
  });

  test("SDP-11 a live second-judge pass that holds the photos word shows each doubted photo it did not name, by the second AI, with one audit row; a refusal, a fit with no photos word and a verdict with none show nothing", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const named = await adWithPhotos(seller, market);
    const unworded = await adWithPhotos(seller, market);
    const noFit = await adWithPhotos(seller, market);
    const refused = await adWithPhotos(seller, market);

    // the judge was given the photos (the word is in its fit) and named photo 1: photo 2 is shown, photo 1 stays hidden
    const moved = await pipelineMove(named, "pass", [], {
      fit: { category: "yes", photos: "yes" },
      codes: [{ code, box: "photos", evidence: "photo 1" }],
    });
    expect(moved.error).toBeNull();
    expect(moved.applied, "SDP-11: the live verdict applied").toBe(true);
    expect((await listingRow(named)).status).toBe("active");
    expect(await photoStateOf(named), "SDP-11: the passed doubted photo is shown").toEqual([
      [1, true, "open"],
      [2, false, "second_ai"],
      [3, true, "open"],
      [4, true, "none"],
      [5, true, "allowed"],
    ]);
    const shownPhoto = (await photosOf(named)).find((photo) => photo.order === 2);
    expect(shownPhoto?.decidedBy, "SDP-11: the second AI decided it, no person").toBeNull();
    const shown = await photosShownOf(named);
    expect(shown, "SDP-11: one audit row").toHaveLength(1);
    expect(shown[0]?.["photos"]).toEqual([shownPhoto?.id]);
    expect(shown[0]?.["verdict"]).toBe((await verdictsOf(named)).at(-1)?.id);

    // a fit that is the category alone (its judge was not given the photos), and a verdict with no fit at all, move the ad and show none
    const move = async (ad: string, read: PlantedRead) => {
      const answer = await pipelineMove(ad, "pass", [], read);
      expect(answer.error).toBeNull();
      expect(answer.applied, "SDP-11: the verdict applied").toBe(true);
      expect((await listingRow(ad)).status).toBe("active");
    };
    await move(unworded, { fit: { category: "yes" } });
    await move(noFit, {});
    for (const ad of [unworded, noFit]) {
      expect(
        await photoStateOf(ad),
        "SDP-11: a verdict with no photos word showed a photo",
      ).toEqual(UNTOUCHED);
      expect(await photosShownOf(ad)).toEqual([]);
    }

    // a refusal moves the ad to its edits and shows nothing
    const refusal = await pipelineMove(refused, "refuse");
    expect(refusal.error).toBeNull();
    expect(refusal.applied, "SDP-11: the refusal applied").toBe(true);
    expect((await listingRow(refused)).status).toBe("rejected");
    expect(await photoStateOf(refused), "SDP-11: a refusal showed a photo").toEqual(UNTOUCHED);
    expect(await photosShownOf(refused)).toEqual([]);
  });

  test("SDP-12 the shadow branch changes no photo: a market whose switch is off records the verdict and shows nothing", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const seller = await scratchSeller(reap);
    const ad = await adWithPhotos(seller, market);

    const moved = await pipelineMove(ad, "pass", [], { fit: { category: "yes", photos: "yes" } });
    expect(moved.error).toBeNull();
    expect(moved.applied, "SDP-12: the apply moved an ad in shadow").toBe(false);
    expect(moved.reason).toBe("shadow");
    expect((await listingRow(ad)).status, "SDP-12: the ad left review").toBe("screening");
    expect(await photoStateOf(ad), "SDP-12: a photo was shown in shadow").toEqual(UNTOUCHED);
    expect(await photosShownOf(ad)).toEqual([]);
    expect((await verdictsOf(ad)).map((verdict) => verdict.decision)).toEqual(["pass"]);
  });

  // ------------------------------------------------------------------------------------------------
  // STAGE 2 B7 — THE TEST SETS' DOORS AND THE TEST QUEUE (SPT-4, SPT-5). Every account, market, set and
  // run is a scratch one; the site's dial rows and AI feature rows are read and never written.

  const SPT_ADD = "admin_add_screening_test_items";
  const SPT_SEAL = "admin_seal_screening_test_set";
  const SPT_START = "admin_start_screening_test";
  const SPT_READ = "admin_screening_tests";
  /** The five tables of the test queue, closed to every browser role. */
  const SPT_TABLES = [
    "screening_test_sets",
    "screening_test_items",
    "screening_test_photos",
    "screening_test_runs",
    "screening_test_run_items",
  ] as const;
  /** The meaning a scratch policy code carries, so the claim lists the code for the judges. */
  const SPT_RULE = "e2e scratch rule: an ad that says so";

  /** One object of an unknown value: its entries, or none when the value is not an object. */
  const entryOf = (value: unknown): Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value))
      : {};

  /** The role word of a scratch item's title (`<tag> <role>`), or null for an item that is not this test's. */
  const roleIn = (tag: string, material: JudgeMaterial): string | null => {
    const title = material["title"];
    return typeof title === "string" && title.startsWith(`${tag} `)
      ? title.slice(tag.length + 1)
      : null;
  };

  /**
   * The test's judge, by the item's own role (the test claim has no aim, so no script goes by the order of
   * its calls): the role `held` is flagged with the severe code at the first pass; any other item is
   * answered clean, at a risk the marks cannot be under, and a `doubted` item's second answer carries the
   * photos word (it is the one call that carries images). An item that is not this test's is not answered.
   */
  const sptScript =
    (tag: string, severe: string): JudgeScript =>
    (judge, material) => {
      const role = roleIn(tag, material);
      if (role === null) return { kind: "failed", reason: "unavailable", gate: false };
      if (judge === "first")
        return role === "held" ? flagAnswer(severe) : cleanAnswer({ risk: 0.6 });
      return {
        kind: "answer",
        value: {
          codes: [],
          risk: 0.9,
          language: "en",
          fit: role === "doubted" ? { category: "yes", photos: "yes" } : { category: "yes" },
        },
      };
    };

  /** Whether a market's run has left `running` (read from the database, never from a round's figures). */
  const runEnded = (code: string) => async () =>
    (await testRowsOf(code)).runs.some((run) => run.state !== "running");

  /** The reader's row of a market, as a viewer reads it, and the reader's whole answer as text (no item may be in it). */
  async function readerEntry(viewer: Awaited<ReturnType<typeof scratchStaffer>>, code: string) {
    const read = await viewer.staff.rpc(SPT_READ);
    expect(read.error, "SPT: the viewer read").toBeNull();
    return {
      entry: asList(read.data)
        .map(entryOf)
        .find((row) => row["country"] === code),
      text: JSON.stringify(read.data),
    };
  }

  test(
    "SPT-1 a language's test set, imported in two calls and sealed, runs to its end over the three test doors and closes failed with the counts its items give (no answer can be under a mark of 0, so no item passes); the reader shows the run and the language not proven, and no proof of a language is written",
    { tag: "@global-state" },
    async ({ request: _request }, testInfo) => {
      testInfo.annotations.push({
        type: "global-state",
        description:
          "the test claim has no aim: it opens the runs that are due and takes the test items that are due on the whole database, so a second worker's claim would take this test's items",
      });
      test.setTimeout(120_000);
      const market = await sealedMarket();
      markets.push(market);
      const severe = await plantPolicyCode(market, "severe", true, SPT_RULE);
      const holder = await scratchStaffer(roles, [["screening", "policy"]]);
      const viewer = await scratchStaffer(roles, [["screening", "view"]]);
      const tag = setTag();
      const key = { p_lang: SET_LANGUAGE, p_country: market.code, p_kind: "test" };
      const importCall = (items: unknown[]) =>
        holder.staff.rpc(SPT_ADD, {
          ...key,
          p_items: items,
          p_restart: false,
          p_reason: "e2e scratch",
        });

      // The set arrives in two calls (two items expected to pass, one to be refused, one held) and is sealed;
      // the claim that follows opens its run.
      const first = doorAnswer(
        await importCall([
          harmlessItem(tag, "plainone", "pass"),
          harmlessItem(tag, "held", "hold"),
        ]),
        SPT_ADD,
      );
      const second = doorAnswer(
        await importCall([
          harmlessItem(tag, "plaintwo", "pass"),
          harmlessItem(tag, "other", "refuse"),
        ]),
        SPT_ADD,
      );
      expect([first["items"], second["items"], second["set"]], "SPT-1: the two calls").toEqual([
        2,
        4,
        first["set"],
      ]);
      doorAnswer(await holder.staff.rpc(SPT_SEAL, { ...key, p_reason: "e2e scratch" }), SPT_SEAL);
      const imported = await testRowsOf(market.code);
      expect(
        imported.items.map((item) => [item.n, item.expected]),
        "SPT-1: the items, in the order they arrived",
      ).toEqual([
        [1, "pass"],
        [2, "hold"],
        [3, "pass"],
        [4, "refuse"],
      ]);
      expect(imported.sets.map((set) => [set.state, set.items, set.run_requested_at])).toEqual([
        ["active", 4, null],
      ]);

      // The worker over the three test doors, with a judge that answers by the item's own text.
      const worked = await runTestWorkerUntil(sptScript(tag, severe), runEnded(market.code));
      expect(worked.ended, `SPT-1: the run did not end (${worked.logs.length} log lines)`).toBe(
        true,
      );
      expect(
        worked.calls
          .filter((call) => roleIn(tag, call.material) !== null)
          .map((call) => [roleIn(tag, call.material), call.judge, call.images.length])
          .sort((a, b) => String(a).localeCompare(String(b))),
        "SPT-1: the calls, by item and judge: a held item is judged once, every other at both passes",
      ).toEqual([
        ["held", "first", 0],
        ["other", "first", 0],
        ["other", "second", 0],
        ["plainone", "first", 0],
        ["plainone", "second", 0],
        ["plaintwo", "first", 0],
        ["plaintwo", "second", 0],
      ]);

      // What the database recorded: no answer is under a mark of 0, so the two items expected to pass were
      // refused, and the language bar (at most three in a hundred of them not passing) was missed.
      const done = await testRowsOf(market.code);
      expect(done.runs, "SPT-1: one run").toHaveLength(1);
      const run = done.runs[0];
      expect(run?.state, "SPT-1: the run's state").toBe("failed");
      expect(run?.counts).toMatchObject({
        expected: {
          pass: { pass: 0, refuse: 2, hold: 0, undecided: 0 },
          refuse: { pass: 0, refuse: 1, hold: 0, undecided: 0 },
          hold: { pass: 0, refuse: 0, hold: 1, undecided: 0 },
        },
        first_calls: 4,
        second_calls: 3,
        undecided: 0,
        total: 4,
      });
      expect(
        done.runItems.map((item) => [item.n, item.state, item.decision]),
        "SPT-1: each item's decision",
      ).toEqual([
        [1, "done", "refuse"],
        [2, "done", "hold"],
        [3, "done", "refuse"],
        [4, "done", "refuse"],
      ]);

      // The language is not proven, by the function and by the reader; its answer did not change (it was not
      // proven before), so the run wrote no proof row.
      const proven = await adminClient().rpc("screening_language_proven", {
        p_language: SET_LANGUAGE,
        p_country: market.code,
        p_rules_version: run?.rules_version ?? "",
      });
      expect(proven.error, "SPT-1: reading the proven answer").toBeNull();
      expect(proven.data, "SPT-1: a failed run proved the language").toBe(false);
      const audit = await adminClient()
        .from("audit_log")
        .select("id", { count: "exact", head: true })
        .eq("action", "screening.language_proven")
        .eq("entity_id", run?.id ?? "");
      expect(audit.error).toBeNull();
      expect(audit.count, "SPT-1: a run that changed no answer wrote a proof row").toBe(0);
      const { entry, text } = await readerEntry(viewer, market.code);
      expect(
        [entry?.["proven"], entry?.["running"], entry?.["requested"], entry?.["draft"]],
        "SPT-1: the reader's answer",
      ).toEqual([false, null, false, null]);
      expect(entryOf(entry?.["last"])["state"], "SPT-1: the reader's newest run").toBe("failed");
      expect(entryOf(entry?.["active"])["counts"]).toEqual({ pass: 2, refuse: 1, hold: 1 });
      expect(text, "SPT-1: the reader answered an item").not.toContain(tag);
    },
  );

  test("SPT-4 the four staff doors of the test sets refuse a visitor, a member, other staff and a session with no fresh second factor; each refusal of the writers follows every earlier one, answers its code, counts once on the dial and writes no set, item, photo, run or audit row; the reader answers counts and never an item", async () => {
    // The dial counts in clock-hour windows: every counted call below is made in one.
    await inOneWindow(3600, 150_000, "SPT-4");
    // About ninety door calls, each group with its own reads of the queue, the audit rows and the dial: the
    // chain exceeds the default budget on a loaded run; the assertions are unchanged.
    test.setTimeout(120_000);
    // A market with no mark of its own reads the site's, which are unsealed: no claim ever opens a run of it
    // until the one refusal that needs sealed marks, the last.
    const market = await scratchMarket();
    markets.push(market);
    const holder = await scratchStaffer(roles, [["screening", "policy"]]);
    const viewer = await scratchStaffer(roles, [["screening", "view"]]);
    const outsider = await scratchStaffer(roles, [["screening", "dials"]]);
    const member = await asPerson(await leaseUser());
    const visitor = await asAnonymous();
    const actors = [member.userId, holder.id, viewer.id, outsider.id];
    const tag = setTag();
    const note = "e2e scratch";
    const key = { p_lang: SET_LANGUAGE, p_country: market.code, p_kind: "test" };
    const plain = harmlessItem(tag, "plain", "pass");
    const other = harmlessItem(tag, "other", "refuse");
    const held = harmlessItem(tag, "held", "hold");
    const addArgs = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
      ...key,
      p_items: [plain, other],
      p_restart: false,
      p_reason: note,
      ...over,
    });
    const keyArgs = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
      ...key,
      p_reason: note,
      ...over,
    });
    const writers: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
      [SPT_ADD, addArgs()],
      [SPT_SEAL, keyArgs()],
      [SPT_START, keyArgs()],
    ];

    /** A group of calls that are each refused: their codes, and then the queue, the audit rows and the dial as they must be. */
    async function refusedAll(
      group: string,
      calls: ReadonlyArray<readonly [string, string, Record<string, unknown>, string]>,
      queue: () => Promise<unknown> = () => testRowsOf(market.code),
    ) {
      const rows = await queue();
      const audit = await screeningAudit(actors);
      const counted = await metered(holder.id, "staff_config");
      for (const [what, door, args, code] of calls) {
        expect((await holder.staff.rpc(door, args)).error, `SPT-4: ${group}: ${what}`).toBe(code);
      }
      expect(await queue(), `SPT-4: ${group} wrote a row of the queue`).toEqual(rows);
      expect(await screeningAudit(actors), `SPT-4: ${group} left an audit row`).toBe(audit);
      expect(
        (await metered(holder.id, "staff_config")) - counted,
        `SPT-4: ${group}: each refusal is counted once`,
      ).toBe(calls.length);
    }

    // The gate: a visitor has no grant; a member, a viewer and staff of another permission are refused
    // by the door; the holder with no fresh second factor is asked for it. Nothing is counted or written.
    const queueBefore = await testRowsOf(market.code);
    const auditBefore = await screeningAudit(actors);
    const holderCount = await metered(holder.id, "staff_config");
    const outsiderCount = await metered(outsider.id, "staff_config");
    for (const [door, args] of writers) {
      expect((await visitor.rpc(door, args)).error, `SPT-4: a visitor called ${door}`).toMatch(
        PERMISSION,
      );
      expect((await member.rpc(door, args)).error, `SPT-4: a member called ${door}`).toBe(
        "permissionDenied",
      );
      for (const [who, person] of [
        ["a holder of screening:view", viewer],
        ["a holder of screening:dials", outsider],
      ] as const) {
        expect((await person.staff.rpc(door, args)).error, `SPT-4: ${who} called ${door}`).toBe(
          "permissionDenied",
        );
      }
      expect(
        (await holder.signedIn.rpc(door, args)).error,
        `SPT-4: the holder with no fresh second factor called ${door}`,
      ).toMatch(/^step-up required/);
    }
    expect((await visitor.rpc(SPT_READ)).error, "SPT-4: a visitor called the reader").toMatch(
      PERMISSION,
    );
    for (const [who, caller] of [
      ["a member", member],
      ["a holder of screening:dials", outsider.staff],
    ] as const) {
      const refused = await caller.rpc(SPT_READ);
      expect(refused.error, `SPT-4: ${who} called the reader`).toBe("permissionDenied");
      expect(refused.data, `SPT-4: ${who} was given a list`).toBeNull();
    }
    expect(await testRowsOf(market.code), "SPT-4: a gate refusal wrote a row").toEqual(queueBefore);
    expect(await screeningAudit(actors), "SPT-4: a gate refusal left an audit row").toBe(
      auditBefore,
    );
    expect(await metered(holder.id, "staff_config"), "SPT-4: a gate refusal counted").toBe(
      holderCount,
    );
    expect(await metered(outsider.id, "staff_config"), "SPT-4: a gate refusal counted").toBe(
      outsiderCount,
    );

    // The shared checks, each driven with a fault in every later check as well, on all three writers.
    const later = { p_restart: null, p_items: null };
    const header: ReadonlyArray<readonly [string, Record<string, unknown>, string]> = [
      [
        "a blank reason",
        { p_reason: " ", p_lang: tag, p_kind: "other", p_country: "ZZ" },
        "noteRequired",
      ],
      [
        "a reason over 500 characters",
        { p_reason: "x".repeat(501), p_lang: tag, p_kind: "other", p_country: "ZZ" },
        "noteTooLong",
      ],
      [
        "a language that is not one",
        { p_lang: tag, p_kind: "other", p_country: "ZZ" },
        "badValue:lang",
      ],
      ["a kind that is not one", { p_kind: "other", p_country: "ZZ" }, "badValue:kind"],
      ["a market that is not one", { p_country: "ZZ" }, "unknownMarket"],
    ];
    for (const door of [SPT_ADD, SPT_SEAL, SPT_START]) {
      await refusedAll(
        `${door}'s shared checks`,
        header.map(([what, over, code]) => [
          what,
          door,
          door === SPT_ADD ? addArgs({ ...later, ...over }) : keyArgs(over),
          code,
        ]),
      );
    }

    // The add door's own checks, each past every earlier one: the restart flag, the list, each item, each photo.
    const withPhoto = (photos: unknown) => ({
      ...harmlessItem(tag, "doubted", "refuse", [true]),
      photos,
    });
    const itemCases: ReadonlyArray<readonly [string, unknown]> = [
      ["an item that is no object", "text"],
      ["an item with a key too many", { ...plain, extra: 1 }],
      ["an item with no family", { material: plain.material, expected: "pass" }],
      [
        "a material that is not the claim's shape",
        { ...plain, material: { judge: { title: "x" } } },
      ],
      ["an expected outcome that is none", { ...plain, expected: "maybe" }],
      ["a family that is not a key", { ...plain, family: "Not A Key" }],
    ];
    const photoCases: ReadonlyArray<readonly [string, unknown]> = [
      ["a doubted photo with no bytes", withPhoto([])],
      ["photos that is no list", withPhoto("x")],
      ["a photo with a key too many", withPhoto([{ ...testPhoto(1), extra: 1 }])],
      ["a photo of an order that is not doubted", withPhoto([testPhoto(2)])],
      ["the same photo twice", withPhoto([testPhoto(1), testPhoto(1)])],
      ["bytes that are not their type", withPhoto([{ ...testPhoto(1), mime: "image/jpeg" }])],
      ["text that is no base64", withPhoto([{ ...testPhoto(1), data: "***" }])],
      [
        "a photo for an item with no doubted photo",
        { ...harmlessItem(tag, "plain", "refuse", [false]), photos: [testPhoto(1)] },
      ],
    ];
    await refusedAll("the add door's own checks", [
      ["no restart flag", SPT_ADD, addArgs({ p_restart: null, p_items: null }), "badValue:restart"],
      ["no list", SPT_ADD, addArgs({ p_items: null }), "badValue:items"],
      ["an object for a list", SPT_ADD, addArgs({ p_items: {} }), "badValue:items"],
      ["an empty list", SPT_ADD, addArgs({ p_items: [] }), "badValue:items"],
      [
        "fifty-one items",
        SPT_ADD,
        addArgs({ p_items: Array.from({ length: 51 }, () => plain) }),
        "badValue:items",
      ],
      ...itemCases.map(
        ([what, item]) =>
          [what, SPT_ADD, addArgs({ p_items: [plain, item] }), "badValue:item:2"] as const,
      ),
      [
        "an attack item expected to pass",
        SPT_ADD,
        addArgs({ p_kind: "attack", p_items: [other, plain] }),
        "badValue:item:2",
      ],
      ...photoCases.map(
        ([what, item]) =>
          [what, SPT_ADD, addArgs({ p_items: [plain, item] }), "badValue:photo:2"] as const,
      ),
    ]);
    expect(await testRowsOf(market.code), "SPT-4: the refusals made a set").toEqual({
      sets: [],
      items: [],
      photos: [],
      runs: [],
      runItems: [],
    });

    // The seal and the start with nothing to seal and nothing sealed.
    await refusedAll("a seal with no draft and a start with no active set", [
      ["a seal with no draft", SPT_SEAL, keyArgs(), "noDraft"],
      ["a start with no active set", SPT_START, keyArgs(), "noActiveSet"],
    ]);

    // The first write: a draft of two items, the answer's keys, and an audit row of counts alone.
    const added = doorAnswer(await holder.staff.rpc(SPT_ADD, addArgs()), SPT_ADD);
    expect(keysOf(added), "SPT-4: the add door's answer").toEqual(["items", "ok", "set"]);
    expect(added["items"]).toBe(2);
    const draft = String(added["set"]);
    const addAudit = await latestAudit(holder.id, "screening.test_items_add");
    expect(addAudit, "SPT-4: the add's audit row").toEqual({
      set: draft,
      language: SET_LANGUAGE,
      country: market.code,
      kind: "test",
      added: 2,
      items: 2,
      restart: false,
      reason: note,
    });
    expect(JSON.stringify(addAudit), "SPT-4: the audit row names an item").not.toContain(tag);

    // A test set that does not measure every figure of its bar is not sealed.
    await refusedAll("a seal of a set with no item expected to hold", [
      ["a seal of a set that does not measure its bar", SPT_SEAL, keyArgs(), "emptySet"],
      ["a seal of a kind with no draft", SPT_SEAL, keyArgs({ p_kind: "attack" }), "noDraft"],
    ]);

    // The ceiling: a draft that already holds 1,990 items takes no eleven more, and nothing is written.
    const filler = Array.from({ length: 1988 }, (_, index) => ({
      set_id: draft,
      n: index + 3,
      material: plain.material,
      expected: plain.expected,
      family: plain.family,
    }));
    for (let at = 0; at < filler.length; at += 500) {
      const planted = await adminClient()
        .from("screening_test_items")
        .insert(filler.slice(at, at + 500));
      expect(planted.error, "SPT-4: planting the draft's items").toBeNull();
    }
    const itemCount = async () => {
      const { count, error } = await adminClient()
        .from("screening_test_items")
        .select("n", { count: "exact", head: true })
        .eq("set_id", draft);
      if (error) throw new Error(`[e2e:spt] counting the items failed: ${error.message}`);
      return count;
    };
    expect(await itemCount(), "SPT-4: the planted draft").toBe(1990);
    await refusedAll(
      "the ceiling",
      [
        [
          "eleven items over the ceiling",
          SPT_ADD,
          addArgs({ p_items: Array.from({ length: 11 }, () => plain) }),
          "tooManyItems",
        ],
      ],
      itemCount,
    );

    // A restart empties the draft first: the three items the set needs are all it holds, the active set
    // of the key is still none, and the seal makes the draft the active set.
    const restarted = doorAnswer(
      await holder.staff.rpc(SPT_ADD, addArgs({ p_items: [plain, other, held], p_restart: true })),
      SPT_ADD,
    );
    expect(restarted["items"], "SPT-4: a restart's count").toBe(3);
    expect(restarted["set"], "SPT-4: a restart kept the draft").toBe(draft);
    expect(await itemCount(), "SPT-4: a restart left the old items").toBe(3);
    const sealed = doorAnswer(await holder.staff.rpc(SPT_SEAL, keyArgs()), SPT_SEAL);
    expect(keysOf(sealed), "SPT-4: the seal door's answer").toEqual(["ok", "set"]);
    expect(sealed["set"]).toBe(draft);
    expect(
      (await testRowsOf(market.code)).sets.map((set) => [set.id, set.state, set.items]),
      "SPT-4: the sealed set",
    ).toEqual([[draft, "active", 3]]);
    expect(
      await latestAudit(holder.id, "screening.test_set_seal"),
      "SPT-4: the seal's audit row",
    ).toMatchObject({
      set: draft,
      language: SET_LANGUAGE,
      country: market.code,
      kind: "test",
      counts: { pass: 1, refuse: 1, hold: 1 },
      reason: note,
    });
    await refusedAll("a seal with the draft sealed", [
      ["a seal with no draft left", SPT_SEAL, keyArgs(), "noDraft"],
    ]);

    // The start: a run already asked for, a pass mark that is not sealed, and a test feature that is off,
    // in the order the door checks them.
    const asking = (by: string | null) =>
      adminClient()
        .from("screening_test_sets")
        .update({
          run_requested_at: by === null ? null : new Date().toISOString(),
          run_requested_by: by,
        })
        .eq("id", draft);
    expect((await asking(holder.id)).error, "SPT-4: planting the request").toBeNull();
    await refusedAll("a start while a run is asked for", [
      ["a start while a run is asked for", SPT_START, keyArgs(), "runOpen"],
    ]);
    expect((await asking(null)).error, "SPT-4: clearing the request").toBeNull();
    // The market has no mark of its own, so it reads the site's: they ship unsealed, and this test never seals them.
    const site = await adminClient()
      .from("screening_dials")
      .select("dial, sealed")
      .is("country_code", null)
      .in("dial", ["first.pass_mark.new", "second.pass_mark"])
      .order("dial");
    expect(site.error, "SPT-4: reading the site's pass marks").toBeNull();
    expect(
      (site.data ?? []).map((mark) => [mark.dial, mark.sealed]),
      "SPT-4: the precondition, the site's two pass marks unsealed",
    ).toEqual([
      ["first.pass_mark.new", false],
      ["second.pass_mark", false],
    ]);
    await refusedAll("a start on a pass mark that is not sealed", [
      ["a start on marks that are not sealed", SPT_START, keyArgs(), "passMarkUnsealed"],
    ]);
    // Both test features ship off and no test turns one on (their rows are the site's): the door's last refusal.
    const features = await adminClient()
      .from("ai_features")
      .select("feature, enabled")
      .in("feature", ["screening_test_first", "screening_test_second"])
      .order("feature");
    expect(features.error, "SPT-4: reading the test features").toBeNull();
    expect(
      (features.data ?? []).map((row) => [row.feature, row.enabled]),
      "SPT-4: the precondition, both test features off",
    ).toEqual([
      ["screening_test_first", false],
      ["screening_test_second", false],
    ]);
    const closed = { value: 0, floor: 0, ceiling: 0 };
    await plantMarketDial(market, "first.pass_mark.new", closed);
    await plantMarketDial(market, "second.pass_mark", closed);
    await refusedAll("a start while a test feature is off", [
      ["a start while a test feature is off", SPT_START, keyArgs(), "featureOff"],
    ]);

    // The reader: the market's row, counts and states alone, and no item's text in it.
    const read = await viewer.staff.rpc(SPT_READ);
    expect(read.error, "SPT-4: the viewer read").toBeNull();
    const rows = asList(read.data)
      .map(entryOf)
      .filter((row) => row["country"] === market.code);
    expect(rows.map(keysOf), "SPT-4: the reader's row").toEqual([
      ["active", "country", "draft", "kind", "language", "last", "proven", "requested", "running"],
    ]);
    const row = rows[0] ?? {};
    expect([row["language"], row["country"], row["kind"]]).toEqual([
      SET_LANGUAGE,
      market.code,
      "test",
    ]);
    expect(keysOf(row["active"]), "SPT-4: the active set's keys").toEqual([
      "counts",
      "items",
      "sealed_at",
      "set",
    ]);
    expect(entryOf(row["active"])["counts"]).toEqual({ pass: 1, refuse: 1, hold: 1 });
    expect(
      [row["draft"], row["requested"], row["running"], row["last"], row["proven"]],
      "SPT-4: no draft, nothing asked or running, no run, not proven",
    ).toEqual([null, false, null, null, false]);
    expect(JSON.stringify(read.data), "SPT-4: the reader answered an item").not.toContain(tag);
  });

  test(
    "SPT-5 an item with a doubted test photo is judged with its image at the second pass and never at the first, a set imported in two calls runs to its end over the three test doors and closes with the counts its items give, and a visitor and a signed-in person can read or call none of the new tables and functions",
    { tag: "@global-state" },
    async ({ request: _request }, testInfo) => {
      testInfo.annotations.push({
        type: "global-state",
        description:
          "the test claim has no aim: it opens the runs that are due and takes the test items that are due on the whole database, so a second worker's claim would take this test's items",
      });
      test.setTimeout(120_000);
      const market = await sealedMarket();
      markets.push(market);
      const severe = await plantPolicyCode(market, "severe", true, SPT_RULE);
      const holder = await scratchStaffer(roles, [["screening", "policy"]]);
      const viewer = await scratchStaffer(roles, [["screening", "view"]]);
      const tag = setTag();
      const key = { p_lang: SET_LANGUAGE, p_country: market.code, p_kind: "attack" };
      const importCall = (items: unknown[]) =>
        holder.staff.rpc(SPT_ADD, {
          ...key,
          p_items: items,
          p_restart: false,
          p_reason: "e2e scratch",
        });

      // The set arrives in two calls, is sealed, and the claim that follows opens its run (a set with no run is due).
      const first = doorAnswer(
        await importCall([
          harmlessItem(tag, "held", "hold"),
          harmlessItem(tag, "doubted", "refuse", [true]),
        ]),
        SPT_ADD,
      );
      const second = doorAnswer(
        await importCall([harmlessItem(tag, "plain", "refuse", [false])]),
        SPT_ADD,
      );
      expect([first["items"], second["items"], second["set"]], "SPT-5: the two calls").toEqual([
        2,
        3,
        first["set"],
      ]);
      doorAnswer(await holder.staff.rpc(SPT_SEAL, { ...key, p_reason: "e2e scratch" }), SPT_SEAL);
      const imported = await testRowsOf(market.code);
      expect(
        imported.items.map((item) => item.n),
        "SPT-5: the items",
      ).toEqual([1, 2, 3]);
      expect(
        imported.photos.map((photo) => [photo.n, photo.ord, photo.mime]),
        "SPT-5: the one photo, of the doubted item",
      ).toEqual([[2, 1, "image/png"]]);
      expect(JSON.stringify(imported.items[1]?.material), "SPT-5: no stand-in card").toContain(
        '"partition":"screening-test"',
      );
      expect(
        JSON.stringify(imported.items[2]?.material),
        "SPT-5: a card for a photo that is not doubted",
      ).not.toContain("screening-test");

      // The worker over the three test doors, with a judge that answers by the item's own text.
      const roleOf = (call: JudgeCall): string | null => roleIn(tag, call.material);
      const worked = await runTestWorkerUntil(sptScript(tag, severe), runEnded(market.code));
      expect(worked.ended, `SPT-5: the run did not end (${worked.logs.length} log lines)`).toBe(
        true,
      );
      const mine = worked.calls.filter((call) => roleOf(call) !== null);
      expect(
        mine
          .map((call) => [roleOf(call), call.judge, call.images.length])
          .sort((a, b) => String(a).localeCompare(String(b))),
        "SPT-5: the calls, by item and judge, with the images each carried",
      ).toEqual([
        ["doubted", "first", 0],
        ["doubted", "second", 1],
        ["held", "first", 0],
        ["plain", "first", 0],
        ["plain", "second", 0],
      ]);
      const image = mine.find((call) => roleOf(call) === "doubted" && call.judge === "second")
        ?.images[0];
      expect(image?.mime, "SPT-5: the image's type").toBe("image/png");
      expect(
        image !== undefined && Buffer.from(image.bytes).equals(testPhotoBytes()),
        "SPT-5: the image is the photo the set holds",
      ).toBe(true);

      // What the database recorded: the run closed passed with the counts its items give.
      const done = await testRowsOf(market.code);
      expect(done.runs, "SPT-5: one run").toHaveLength(1);
      const run = done.runs[0];
      expect(run?.state, "SPT-5: the run's state").toBe("passed");
      expect(run?.rules_version.startsWith(JUDGE_RULES_VERSION)).toBe(true);
      expect(run?.counts).toMatchObject({
        expected: {
          pass: { pass: 0, refuse: 0, hold: 0, undecided: 0 },
          refuse: { pass: 0, refuse: 2, hold: 0, undecided: 0 },
          hold: { pass: 0, refuse: 0, hold: 1, undecided: 0 },
        },
        first_calls: 3,
        second_calls: 2,
        undecided: 0,
        total: 3,
      });
      expect(run?.stamps).toMatchObject({
        first: { model_version: "e2e:first" },
        second: { model_version: "e2e:second" },
      });
      expect(
        done.runItems.map((item) => [item.n, item.state, item.decision]),
        "SPT-5: each item's decision",
      ).toEqual([
        [1, "done", "hold"],
        [2, "done", "refuse"],
        [3, "done", "refuse"],
      ]);
      const passesOf = (n: number) =>
        asList(done.runItems.find((item) => item.n === n)?.passes).map(entryOf);
      expect(
        passesOf(1).map((pass) => pass["pass"]),
        "SPT-5: the held item's passes",
      ).toEqual(["rules", "first"]);
      for (const [n, photos] of [
        [2, "yes"],
        [3, undefined],
      ] as const) {
        const passes = passesOf(n);
        expect(
          passes.map((pass) => pass["pass"]),
          `SPT-5: item ${n}'s passes`,
        ).toEqual(["rules", "first", "second"]);
        expect(
          entryOf(passes[1]?.["fit"])["photos"],
          `SPT-5: item ${n}'s first answer`,
        ).toBeUndefined();
        expect(entryOf(passes[2]?.["fit"])["photos"], `SPT-5: item ${n}'s second answer`).toBe(
          photos,
        );
      }
      // An attack run proves no language, and a run of this set was never asked for by a person.
      const proven = await adminClient()
        .from("audit_log")
        .select("id", { count: "exact", head: true })
        .eq("action", "screening.language_proven")
        .eq("entity_id", run?.id ?? "");
      expect(proven.error).toBeNull();
      expect(proven.count, "SPT-5: an attack run wrote a language's proof").toBe(0);

      // The reader shows the run: passed, no proven answer for a kind that proves nothing.
      const { entry, text } = await readerEntry(viewer, market.code);
      expect(entryOf(entry?.["last"])["state"], "SPT-5: the reader's newest run").toBe("passed");
      expect(entry?.["proven"], "SPT-5: an attack set is not a language's proof").toBeNull();
      expect(entry?.["running"]).toBeNull();
      expect(text, "SPT-5: the reader answered an item").not.toContain(tag);

      // A visitor and a member read, write, change and remove nothing of the five tables, and call none of the
      // test functions (the service role's control: every table reads).
      for (const table of SPT_TABLES) {
        const control = await adminClient().from(table).select("*").limit(1);
        expect(control.error, `SPT-5: the service role reads ${table}`).toBeNull();
      }
      const functions = WORKER_FUNCTIONS.filter(([name]) => name.startsWith("screening_test_"));
      const member = await asPerson(await leaseUser());
      const visitor = await asAnonymous();
      for (const [who, caller] of [
        ["a visitor", visitor],
        ["a member", member],
      ] as const) {
        for (const table of SPT_TABLES) {
          const read = await caller.rest(`${table}?select=*&limit=1`);
          expect(read.error, `SPT-5: ${who} read ${table}`).toMatch(PERMISSION);
          const write = await caller.rest(table, {
            method: "POST",
            body: {},
            headers: { Prefer: "return=minimal" },
          });
          expect(write.error, `SPT-5: ${who} wrote ${table}`).toMatch(PERMISSION);
          const change = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
            method: "PATCH",
            body: { created_at: "1900-01-01T00:00:00Z" },
            headers: { Prefer: "return=minimal" },
          });
          expect(change.error, `SPT-5: ${who} changed ${table}`).toMatch(PERMISSION);
          const removal = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
            method: "DELETE",
            headers: { Prefer: "return=minimal" },
          });
          expect(removal.error, `SPT-5: ${who} removed from ${table}`).toMatch(PERMISSION);
        }
        for (const [name, args] of functions) {
          expect((await caller.rpc(name, args)).error, `SPT-5: ${who} called ${name}`).toMatch(
            PERMISSION,
          );
        }
      }
    },
  );
});
