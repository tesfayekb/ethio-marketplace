import { randomBytes } from "node:crypto";

import { expect, test } from "./fixtures";
import { asAnonymous, asPerson, type RestCaller } from "./helpers/door-callers";
import {
  addressHash,
  claimScratch,
  emitHeld,
  MAIL_EVENT,
  makeMailScratch,
  type MailScratch,
  offToken,
  outboxOf,
  reapMailScratch,
  reportOf,
  signedReport,
  suppressionCount,
  sweepStaleMail,
} from "./helpers/mail-scratch";
import {
  freshMember,
  reapScreening,
  scratchStaffer,
  screeningReap,
} from "./helpers/screening-paths";
import { adminClient } from "./helpers/users";

/**
 * CURSOR STAGE 3 A2 (DEC-700) — THE MAIL SENDER'S DOORS AND ROUTES, ON SCRATCH ROWS (MSD-10..14).
 *
 * The channel `email` ships off and no test turns it on, and no test changes a real event: a test makes
 * its own stream, its own channel (off but for the instants it emits or claims) and one join row of the
 * real member event `listing.held` to that channel (e2e/helpers/mail-scratch.ts says why no scratch
 * event is written). People are fresh accounts, so an outbox row, a notice and a preference are the
 * test's own (INC-377); a staff reader is a scratch role (G27). The delivery route and the off link
 * are called over HTTP with a body signed by the E2E build's own test secrets.
 *
 * What is proven elsewhere (LIMITS): the job's own run is not dispatched here — the harness holds no
 * job secret, and `job_call` posts to the site the Vault names, which is not this lane's server — so
 * the job's `not_configured` run, its stop on an outcome and its heartbeat are the unit tests
 * `src/server/jobs/notice-send.test.ts` (MSD-5); MSD-14 here proves the database's half: a stream with
 * no sender is claimed from by nobody.
 */

const PERMISSION = /permission denied|row-level security/i;
const ZERO = "00000000-0000-4000-8000-000000000000";
const REPORTS = "/api/public/mail-events";
const OFF = "/api/public/unsubscribe";

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The claim's answer read by shape: the rows, the sender when there is one, and the reason when it stopped. */
function readClaim(answer: unknown, what: string): { rows: Row[]; sender: unknown; why: unknown } {
  if (!isRow(answer) || !Array.isArray(answer["rows"]) || !("why" in answer))
    throw new Error(`[e2e:mail] ${what}: not a claim's answer: ${JSON.stringify(answer)}`);
  return { rows: answer["rows"].filter(isRow), sender: answer["sender"], why: answer["why"] };
}

test.describe("MAIL SENDER — the claim, the record, the delivery route and the off link (stage 3, a2)", () => {
  const reap = screeningReap();
  const made: Array<{ scratch: MailScratch; hashes: string[] }> = [];

  test.beforeAll(async () => {
    await sweepStaleMail();
  });

  test.afterEach(async () => {
    try {
      for (const { scratch, hashes } of made.splice(0)) await reapMailScratch(scratch, hashes);
    } finally {
      await reapScreening(reap);
    }
  });

  /** A scratch stream and channel the afterEach removes, with the addresses whose suppressions it removes. */
  async function scratchOf(options: { sender: boolean }, addresses: string[] = []) {
    const scratch = await makeMailScratch(options);
    made.push({ scratch, hashes: addresses.map(addressHash) });
    return scratch;
  }

  /** One row sent: emitted for the person, claimed, recorded `sent` with `providerId`; answers its id. */
  async function sentRow(scratch: MailScratch, personId: string, providerId: string) {
    const notice = await emitHeld(scratch, personId, `msd-${randomBytes(6).toString("hex")}`);
    expect(notice, "the emit wrote a notice").not.toBeNull();
    const claim = readClaim(await claimScratch(scratch), "claiming the row");
    const [row] = claim.rows;
    expect(claim.rows, "the claim holds the row").toHaveLength(1);
    const recorded = await adminClient().rpc("notice_outbox_record", {
      p_id: row?.["id"],
      p_claim: row?.["claim"],
      p_outcome: "sent",
      p_provider_id: providerId,
      p_failure: "",
    });
    expect(recorded.error, "recording the send").toBeNull();
    expect(recorded.data, "the send is recorded").toEqual({ recorded: true, state: "sent" });
    return String(row?.["id"]);
  }

  test("MSD-10 as the service role: a scratch member event told to a scratch person writes one outbox row, the claim answers it with the person's address and language, recording it sent closes it, and a holder of services:view counts it in sent_today for the scratch stream", async () => {
    const person = await freshMember();
    const scratch = await scratchOf({ sender: true });
    const viewer = await scratchStaffer(reap.roles, [["services", "view"]]);

    const notice = await emitHeld(scratch, person.id, `msd10-${randomBytes(6).toString("hex")}`);
    expect(notice, "MSD-10: the emit wrote a notice").not.toBeNull();
    const queued = await outboxOf(scratch);
    expect(
      queued.map((row) => [row.user_id, row.state]),
      "MSD-10: one outbox row, queued, for the person",
    ).toEqual([[person.id, "queued"]]);

    const claim = readClaim(await claimScratch(scratch), "MSD-10 the claim");
    expect(claim.why, "MSD-10: the claim ran").toBeNull();
    expect(claim.sender, "MSD-10: the stream's sender").toEqual({
      from_name: "E2E Desk",
      from_address: "desk@example.test",
      reply_to: null,
    });
    expect(claim.rows, "MSD-10: one row claimed").toHaveLength(1);
    const [row] = claim.rows;
    expect(row, "MSD-10: the row with the person's own address").toMatchObject({
      id: queued[0]?.id,
      address: person.email,
      event: MAIL_EVENT,
      audience: "member",
      user: person.id,
      may_mute: true,
    });
    expect(typeof row?.["language"], "MSD-10: the person's language").toBe("string");
    expect(typeof row?.["claim"], "MSD-10: the row's claim").toBe("string");

    const providerId = `e2e-ms-${randomBytes(6).toString("hex")}`;
    const recorded = await adminClient().rpc("notice_outbox_record", {
      p_id: row?.["id"],
      p_claim: row?.["claim"],
      p_outcome: "sent",
      p_provider_id: providerId,
      p_failure: "",
    });
    expect(recorded.error, "MSD-10: recording the send").toBeNull();
    expect(recorded.data, "MSD-10: the row is closed sent").toEqual({
      recorded: true,
      state: "sent",
    });
    const [closed] = await outboxOf(scratch);
    expect([closed?.state, closed?.provider_id], "MSD-10: the row holds the provider's id").toEqual(
      ["sent", providerId],
    );

    const streams = await viewer.staff.rpc("admin_mail_streams");
    expect(streams.error, "MSD-10: the holder reads the streams").toBeNull();
    const listed =
      isRow(streams.data) && Array.isArray(streams.data["streams"]) ? streams.data["streams"] : [];
    expect(
      listed.filter(isRow).find((entry) => entry["stream"] === scratch.stream),
      "MSD-10: the scratch stream counts the send today",
    ).toMatchObject({
      kind: "transactional",
      from_address: "desk@example.test",
      daily_budget: 100,
      sent_today: 1,
    });
  });

  test("MSD-11 the delivery route over HTTP with a body signed by the E2E build's test secret: a permanent bounce closes the row failed bounced and suppresses the address, the next row is skipped suppressed, the same report again answers 200 with one suppression row, and a bad signature answers 401 and changes nothing", async ({
    request,
  }) => {
    const person = await freshMember();
    const hash = addressHash(person.email);
    const scratch = await scratchOf({ sender: true }, [person.email]);
    const providerId = `e2e-ms-${randomBytes(6).toString("hex")}`;
    await sentRow(scratch, person.id, providerId);

    const bounce = signedReport(
      reportOf("email.bounced", providerId, { bounce: { type: "Permanent" } }),
    );
    const forged = signedReport(
      reportOf("email.bounced", providerId, { bounce: { type: "Permanent" } }),
      { secret: `whsec_${randomBytes(24).toString("base64")}` },
    );
    const before = await outboxOf(scratch);
    const refused = await request.post(REPORTS, { data: forged.body, headers: forged.headers });
    expect(refused.status(), "MSD-11: a bad signature").toBe(401);
    expect(await refused.json(), "MSD-11: the constant refusal").toEqual({ error: "unauthorized" });
    expect(await outboxOf(scratch), "MSD-11: no row changed").toEqual(before);
    expect(await suppressionCount(hash), "MSD-11: nothing suppressed").toBe(0);

    const answered = await request.post(REPORTS, { data: bounce.body, headers: bounce.headers });
    expect(answered.status(), "MSD-11: the signed report").toBe(200);
    expect(await answered.json(), "MSD-11: the answer names nothing").toEqual({ ok: true });
    const [first] = await outboxOf(scratch);
    expect(
      [first?.state, first?.last_failure],
      "MSD-11: the row is closed failed, bounced",
    ).toEqual(["failed", "bounced"]);
    expect(await suppressionCount(hash), "MSD-11: the address is suppressed once").toBe(1);

    await emitHeld(scratch, person.id, `msd11-${randomBytes(6).toString("hex")}`);
    const next = readClaim(await claimScratch(scratch), "MSD-11 the next claim");
    expect(next.rows, "MSD-11: a suppressed address is claimed by nobody").toEqual([]);
    const rows = await outboxOf(scratch);
    expect(
      rows.map((row) => [row.state, row.last_failure]),
      "MSD-11: the first row failed, the second skipped suppressed",
    ).toEqual([
      ["failed", "bounced"],
      ["skipped", "suppressed"],
    ]);

    const again = await request.post(REPORTS, { data: bounce.body, headers: bounce.headers });
    expect(again.status(), "MSD-11: the same report again").toBe(200);
    expect(await suppressionCount(hash), "MSD-11: still one suppression row").toBe(1);
    expect(await outboxOf(scratch), "MSD-11: the rows stand as they were").toEqual(rows);
  });

  test("MSD-12 the off link over HTTP: the GET answers 303 and the person's preferences are unchanged, the POST stores false and the next emit writes no outbox row for the channel, a fixed event answers notEditable and stores nothing, and an altered token answers 400", async ({
    request,
  }) => {
    const person = await freshMember();
    const scratch = await scratchOf({ sender: true });
    const token = offToken(person.id, MAIL_EVENT, scratch.channel);
    const query = `?t=${encodeURIComponent(token)}`;
    // J1: the off link's dial counts by address, so each run posts from its own fresh address and
    // never reads or spends another run's count (the repeat lane runs this test many times from
    // one runner address).
    const fromHere = { "x-forwarded-for": `198.51.100.1-msd12-${randomBytes(6).toString("hex")}` };
    const prefs = async (): Promise<unknown> => {
      const read = await adminClient()
        .from("profiles")
        .select("notification_prefs")
        .eq("user_id", person.id)
        .single();
      expect(read.error, "MSD-12: reading the preferences").toBeNull();
      return read.data?.notification_prefs;
    };
    expect(await prefs(), "MSD-12: a new account holds no setting").toEqual({});

    const seen = await request.get(`${OFF}${query}`, { maxRedirects: 0 });
    expect(seen.status(), "MSD-12: the GET").toBe(303);
    expect(seen.headers()["location"], "MSD-12: the confirm screen").toBe(
      `/notifications/off?t=${encodeURIComponent(token)}`,
    );
    expect(await prefs(), "MSD-12: a GET changes nothing").toEqual({});

    const off = await request.post(`${OFF}${query}`, { headers: fromHere });
    expect(off.status(), "MSD-12: the POST").toBe(200);
    expect(await off.json(), "MSD-12: switched off").toEqual({ ok: true });
    const stored = { [MAIL_EVENT]: { [scratch.channel]: false } };
    expect(await prefs(), "MSD-12: false is stored for the event and channel").toEqual(stored);

    const told = await emitHeld(scratch, person.id, `msd12-${randomBytes(6).toString("hex")}`);
    expect(told, "MSD-12: the notice is still told in the app").not.toBeNull();
    expect(await outboxOf(scratch), "MSD-12: no outbox row for the muted channel").toEqual([]);

    const fixed = offToken(person.id, MAIL_EVENT, "email");
    const fixedAnswer = await request.post(`${OFF}?t=${encodeURIComponent(fixed)}`, {
      headers: fromHere,
    });
    expect(fixedAnswer.status(), "MSD-12: a fixed event").toBe(200);
    expect(await fixedAnswer.json(), "MSD-12: its reason").toEqual({
      ok: false,
      reason: "notEditable",
    });
    expect(await prefs(), "MSD-12: a fixed event stores nothing").toEqual(stored);

    // The mac's first character holds six data bits; its last holds padding bits a decoder ignores.
    const [payload = "", mac = ""] = token.split(".");
    const altered = `${payload}.${mac.startsWith("A") ? "B" : "A"}${mac.slice(1)}`;
    const bad = await request.post(`${OFF}?t=${encodeURIComponent(altered)}`, {
      headers: fromHere,
    });
    expect(bad.status(), "MSD-12: an altered token").toBe(400);
    expect(await bad.json(), "MSD-12: the constant refusal").toEqual({ error: "badLink" });
    expect(await prefs(), "MSD-12: an altered token stores nothing").toEqual(stored);
  });

  /** Every table call a caller who may touch nothing is refused: read, write, change and remove. */
  async function closedTo(caller: RestCaller, who: string, table: string): Promise<void> {
    const read = await caller.rest(`${table}?select=*&limit=1`);
    expect(read.error, `MSD-13: ${who} read ${table}`).toMatch(PERMISSION);
    const write = await caller.rest(table, {
      method: "POST",
      body: {},
      headers: { Prefer: "return=minimal" },
    });
    expect(write.error, `MSD-13: ${who} wrote ${table}`).toMatch(PERMISSION);
    const change = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
      method: "PATCH",
      body: { created_at: "1900-01-01T00:00:00Z" },
      headers: { Prefer: "return=minimal" },
    });
    expect(change.error, `MSD-13: ${who} changed ${table}`).toMatch(PERMISSION);
    const removal = await caller.rest(`${table}?created_at=lt.1900-01-01`, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" },
    });
    expect(removal.error, `MSD-13: ${who} removed from ${table}`).toMatch(PERMISSION);
  }

  test("MSD-13 deny: a visitor and a member execute none of the four service functions and touch neither mail_suppressions nor mail_streams; a member and a staff user without the permission are refused both staff doors; a holder of services:view alone is refused the setter and writes no audit row", async () => {
    const anon = await asAnonymous();
    const member = await asPerson(await freshMember());
    const viewer = await scratchStaffer(reap.roles, [["services", "view"]]);
    const plain = await scratchStaffer(reap.roles, [["screening", "view"]]);
    const scratch = await scratchOf({ sender: true });
    const service = adminClient();

    const doors: ReadonlyArray<readonly [string, Row]> = [
      ["notice_outbox_claim", { p_channel: scratch.channel, p_limit: 1 }],
      [
        "notice_outbox_record",
        { p_id: ZERO, p_claim: ZERO, p_outcome: "sent", p_provider_id: "x", p_failure: "" },
      ],
      [
        "notice_delivery_record",
        { p_provider_id: "x", p_kind: "delivered", p_at: new Date().toISOString() },
      ],
      ["notice_unsubscribe", { p_user: ZERO, p_event: MAIL_EVENT, p_channel: scratch.channel }],
    ];
    for (const [who, caller] of [
      ["a visitor", anon],
      ["a member", member],
    ] as const) {
      for (const [door, args] of doors) {
        const answered = await caller.rpc(door, args);
        expect(answered.error, `MSD-13: ${who} called ${door}`).toMatch(PERMISSION);
        expect(answered.data, `MSD-13: ${door} answered ${who} nothing`).toBeNull();
      }
      for (const table of ["mail_suppressions", "mail_streams"]) await closedTo(caller, who, table);
    }

    const standing = await service.from("mail_streams").select("*").eq("stream", scratch.stream);
    expect(standing.error, "MSD-13: reading the stream as the service role").toBeNull();
    const setter = {
      p_stream: scratch.stream,
      p_from_name: "Other",
      p_from_address: "other@example.test",
      p_reply_to: null,
      p_daily_budget: 5,
    };
    const audited = async (): Promise<number> => {
      const counted = await service
        .from("audit_log")
        .select("id", { count: "exact", head: true })
        .eq("action", "notices.stream_set")
        .eq("entity_id", scratch.stream);
      expect(counted.error, "MSD-13: counting the audit rows").toBeNull();
      if (counted.count === null) throw new Error("MSD-13: the audit count was not answered");
      return counted.count;
    };
    for (const [who, caller] of [
      ["a member", member],
      ["a staff user without the permission", plain.staff],
    ] as const) {
      const read = await caller.rpc("admin_mail_streams");
      expect(read.error, `MSD-13: ${who} read the streams`).toBe("permissionDenied");
      expect(read.data, `MSD-13: ${who} is answered nothing`).toBeNull();
      const set = await caller.rpc("admin_mail_stream_set", setter);
      expect(set.error, `MSD-13: ${who} set a stream`).toBe("permissionDenied");
      expect(set.data, `MSD-13: ${who} is answered nothing`).toBeNull();
    }
    const alone = await viewer.staff.rpc("admin_mail_stream_set", setter);
    expect(alone.error, "MSD-13: a holder of services:view alone set a stream").toBe(
      "permissionDenied",
    );
    expect(alone.data, "MSD-13: the setter answered nothing").toBeNull();
    expect(await audited(), "MSD-13: no refusal wrote an audit row").toBe(0);
    const after = await service.from("mail_streams").select("*").eq("stream", scratch.stream);
    expect(after.error, "MSD-13: reading the stream again as the service role").toBeNull();
    expect(after.data, "MSD-13: the stream reads as before").toEqual(standing.data);
    const read = await viewer.staff.rpc("admin_mail_streams");
    expect(read.error, "MSD-13: the holder of services:view reads the streams").toBeNull();
  });

  test("MSD-14 a stream with no sender is claimed from by nobody: the claim answers noSender and leaves the row queued, and the real channel email ships off", async () => {
    const person = await freshMember();
    const scratch = await scratchOf({ sender: false });
    await emitHeld(scratch, person.id, `msd14-${randomBytes(6).toString("hex")}`);
    const claim = readClaim(await claimScratch(scratch), "MSD-14 the claim");
    expect(claim.rows, "MSD-14: no row claimed").toEqual([]);
    expect(claim.why, "MSD-14: the reason").toBe("noSender");
    expect(
      (await outboxOf(scratch)).map((row) => row.state),
      "MSD-14: the row stands queued",
    ).toEqual(["queued"]);
    const email = await adminClient()
      .from("notice_channels")
      .select("channel, enabled")
      .eq("channel", "email")
      .single();
    expect(email.error, "MSD-14: reading the real channel").toBeNull();
    expect(email.data, "MSD-14: the real channel stays off").toEqual({
      channel: "email",
      enabled: false,
    });
  });
});
