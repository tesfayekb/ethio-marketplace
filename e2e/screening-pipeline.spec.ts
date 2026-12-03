import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson, type RestCaller } from "./helpers/door-callers";
import { seedListingRow } from "./helpers/listing-seed";
import { destroyLocation, seedScratchChain } from "./helpers/locations";
import {
  destroyCategoryBranch,
  destroyListingsOf,
  leaseSeller,
  RUN,
  rand,
  seedCategoryBranch,
} from "./helpers/posting";
import {
  homeIn,
  openPipelineMarket,
  pipelineMove,
  reapRoles,
  reviewMove,
  scratchReviewer,
  type PipelineMarket,
} from "./helpers/screening-moves";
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
 * place line and takes a cleared one (SCP-7, INC-1468 and DEC-554).
 *
 * Scratch rows only, removed in `afterEach` (J3). A site dial row is never written: the switch is a
 * scratch market's own row (e2e/helpers/screening-moves.ts, which holds both ways of moving an ad).
 */

const NIL = "00000000-0000-0000-0000-000000000000";
const PERMISSION = /permission denied|row-level security/i;

/** The tables the pipeline's first part made, closed to every browser role. */
const NEW_TABLES = [
  "screening_kinds",
  "screening_policy",
  "screening_dials",
  "screening_jobs",
  "screening_appeals",
  "screening_readings",
  "listing_translations",
] as const;

/** The worker's doors and the helpers beneath them, each with arguments of its own shape. */
const WORKER_FUNCTIONS: ReadonlyArray<readonly [string, Record<string, unknown>]> = [
  ["screening_claim", { p_limit: 1, p_rules_version: "x" }],
  [
    "screening_record",
    { p_job: NIL, p_fingerprint: "0".repeat(64), p_pass: "rules", p_answer: {} },
  ],
  ["screening_apply", { p_job: NIL }],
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
  ["screening_route", { p_job: NIL, p_pass: "rules", p_codes: [], p_risk: null, p_language: null }],
  ["screening_dial", { p_dial: "auto_decide.listing" }],
  ["screening_language_proven", { p_language: "en" }],
  ["screening_decision_status", { p_decision: "pass" }],
  ["screening_status_decision", { p_status: "active" }],
  ["screening_codes_ok", { p_codes: [] }],
];

test.describe("SCREENING PIPELINE — the base (stage 2, part 1)", () => {
  const sellers: string[] = [];
  const regions: string[] = [];
  const branches: string[][] = [];
  const roles: string[] = [];
  const markets: PipelineMarket[] = [];

  test.afterEach(async () => {
    for (const sellerId of sellers.splice(0)) await destroyListingsOf(sellerId);
    // A scratch market goes after the ads homed in it, its switch first.
    for (const market of markets.splice(0)) await market.remove();
    await reapRoles(roles);
    for (const slug of regions.splice(0)) await destroyLocation(slug);
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
  });

  /** A scratch seller with a public name, its own category branch and its own place. */
  async function scratchSeller() {
    const seller = await leaseSeller({ alias: true, named: true });
    sellers.push(seller.id);
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([String(parent.slug), String(leaf.slug)]);
    const chain = await seedScratchChain("ET");
    regions.push(String(chain.region.slug));
    return { ...seller, leafId: String(leaf.id), cityId: String(chain.city.id) };
  }

  type Seller = Awaited<ReturnType<typeof scratchSeller>>;

  /** A scratch ad of the seller in `status`, with its place; extra columns ride in `more`. */
  async function seedAd(seller: Seller, status: string, more: Record<string, unknown> = {}) {
    const live = status === "active";
    const published = new Date(Date.now() - 20 * 86_400_000).toISOString();
    const row = await seedListingRow(
      {
        category_id: seller.leafId,
        seller_id: seller.id,
        location_id: seller.cityId,
        home_country_code: "ET",
        title: `E2E screening ${RUN.replace(/[0-9]/g, "x")} ${rand().replace(/[0-9]/g, "q")}`,
        description: "e2e scratch listing for the screening pipeline",
        attributes: {},
        price_mode: "fixed",
        price_amount: 100,
        price_currency: "ETB",
        price_period: "once",
        price_set_at: published,
        contact_pref: { messages: true },
        status,
        tier: "regular",
        published_at: live ? published : null,
        published_first_at: live ? published : null,
        expires_at: live ? new Date(Date.now() + 10 * 86_400_000).toISOString() : null,
        ...more,
      },
      { tag: "scp", beyondFreeSlots: "level" },
    );
    const located = await adminClient()
      .from("listing_locations")
      .insert({ listing_id: row.id, location_id: seller.cityId, position: 1 });
    if (located.error) throw new Error(`[e2e:scp] coverage failed: ${located.error.message}`);
    return String(row.id);
  }

  async function jobsOf(listingId: string) {
    const { data, error } = await adminClient()
      .from("screening_jobs")
      .select("id, state, stage, outcome, fingerprint")
      .eq("item_id", listingId)
      .order("created_at", { ascending: true });
    if (error) throw new Error(`[e2e:scp] reading the jobs failed: ${error.message}`);
    return data ?? [];
  }

  async function verdictsOf(listingId: string) {
    const { data, error } = await adminClient()
      .from("screening_verdicts")
      .select("id, pass, decision, fingerprint, rules_version")
      .eq("item_id", listingId)
      .order("created_at", { ascending: true });
    if (error) throw new Error(`[e2e:scp] reading the verdicts failed: ${error.message}`);
    return data ?? [];
  }

  async function listingRow(listingId: string) {
    const { data, error } = await adminClient()
      .from("listings")
      .select("status, street_address, directions, pin_lat, pin_lng, updated_at")
      .eq("id", listingId)
      .single();
    if (error) throw new Error(`[e2e:scp] reading the listing failed: ${error.message}`);
    return data;
  }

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
    const seller = await scratchSeller();
    const me = await asPerson(seller);
    const ad = await seedAd(seller, "draft");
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
    const seller = await scratchSeller();
    const ad = await seedAd(seller, "screening");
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
    const seller = await scratchSeller();
    const refused = await seedAd(seller, "screening");
    const held = await seedAd(seller, "screening");
    const bare = await seedAd(seller, "screening");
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
    const seller = await scratchSeller();
    const ad = await seedAd(seller, "screening");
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
    const seller = await scratchSeller();
    const me = await asPerson(seller);
    const ad = await seedAd(seller, "active", {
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
});
