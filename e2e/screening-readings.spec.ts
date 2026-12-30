import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import { rand } from "./helpers/posting";
import {
  listingRow,
  plantPolicyCode,
  plantVerdict,
  reapScreening,
  scratchMarket,
  scratchSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
  verdictsOf,
} from "./helpers/screening-paths";
import { homeIn, openPipelineMarket, pipelineMove } from "./helpers/screening-moves";
import { metered } from "./helpers/screening-reads";
import { adminClient, leaseUser } from "./helpers/users";

/** The nil uuid: a reading or a code no row holds. */
const NIL = "00000000-0000-0000-0000-000000000000";

/**
 * CURSOR STAGE 2 B3 (Parts C and D) — THE LIST READ AFTERWARDS AND THE MEANING'S DOOR (SRL-4..SRL-7,
 * SME-1..SME-3), through the harness's staff callers: a scratch person holding exactly the permissions a
 * test names, signed in with a second factor (`staff`) or without (`signedIn`).
 *
 * No server module reads the readings (their screen is Lovable's, part C), so the unit tests SRL-1 to
 * SRL-3 have nothing to run on: the doors' own proofs and these tests carry them.
 *
 * Scratch rows only: no test writes a shipped row. SME-3 sets a meaning on a scratch code and only READS
 * the shipped pinned codes.
 *
 * cursor-judges-net (INC-1959 c) adds SNM-1 and SNM-2, the door of a market's own names. Every name is a
 * made-up word, written for a scratch market's own scratch code, so the market's removal takes it.
 */
test.describe("SCREENING READINGS AND MEANING — the doors of stage 2 B3", () => {
  const reap = screeningReap();
  const { roles, markets } = reap;
  const NOTE = "e2e scratch";

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  const keysOf = (value: unknown): string[] =>
    typeof value === "object" && value !== null && !Array.isArray(value)
      ? Object.keys(value).sort()
      : [];

  type ReadingRow = Record<string, unknown>;

  /** The reading of a verdict as a staff reader answers it, found by paging the list; undefined when absent. */
  async function readingOf(
    who: { staff: RestCaller },
    verdict: string,
    marked = false,
  ): Promise<ReadingRow | undefined> {
    for (let offset = 0; offset < 5000; offset += 50) {
      const page = await who.staff.rpc("admin_screening_readings", {
        p_marked: marked,
        p_limit: 50,
        p_offset: offset,
      });
      expect(page.error, "[e2e:srl] the readings reader").toBeNull();
      const body = page.data as { total: number; rows: ReadingRow[] };
      const found = body.rows.find((row) => row["verdict_id"] === verdict);
      if (found !== undefined) return found;
      if (offset + 50 >= body.total) return undefined;
    }
    return undefined;
  }

  async function reasonOf(verdict: string): Promise<unknown> {
    const answer = await adminClient().rpc("screening_reading_reason", { p_verdict: verdict });
    expect(answer.error, "[e2e:srl] screening_reading_reason").toBeNull();
    return answer.data;
  }

  /** An approving verdict of the ad's present content, and an applied job that names it (the count's own row). */
  async function approval(ad: string, applyIt: boolean): Promise<string> {
    const verdict = await plantVerdict(ad, "second", "pass");
    if (applyIt) {
      const job = await adminClient().from("screening_jobs").insert({
        item_kind: "listing",
        item_id: ad,
        listing_id: ad,
        state: "done",
        stage: "apply",
        outcome: "applied",
        applied_verdict_id: verdict,
        applied_at: new Date().toISOString(),
      });
      expect(job.error, "[e2e:srl] planting an applied job").toBeNull();
    }
    return verdict;
  }

  test("SRL-4 an applied refusal is on the list with its reason, its job's time and no risk for a reader without screening:dials; with it the risk is there", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    const moved = await pipelineMove(ad, "refuse", [{ code, box: "title" }]);
    expect(moved.applied, "SRL-4: the refusal applied").toBe(true);
    const verdict = (await verdictsOf(ad)).at(-1)?.id;
    expect(typeof verdict).toBe("string");

    const viewer = await scratchStaffer(roles, [["screening", "view"]]);
    const dialer = await scratchStaffer(roles, [
      ["screening", "view"],
      ["screening", "dials"],
    ]);
    const row = await readingOf(viewer, String(verdict));
    expect(row, "SRL-4: the refusal is on the list").toBeDefined();
    expect(keysOf(row)).toEqual([
      "applied_at",
      "at",
      "codes",
      "country",
      "decision",
      "listing_id",
      "mark",
      "marked_at",
      "marked_by",
      "marked_by_name",
      "pass",
      "reason",
      "title",
      "verdict_id",
    ]);
    expect(row).toMatchObject({
      listing_id: ad,
      country: market.code,
      decision: "refuse",
      reason: "refusal",
      mark: null,
      marked_at: null,
      marked_by: null,
      marked_by_name: null,
    });
    expect(typeof row?.["applied_at"], "SRL-4: the apply's time").toBe("string");
    const withRisk = await readingOf(dialer, String(verdict));
    expect(keysOf(withRisk), "SRL-4: a holder of screening:dials reads the risk").toEqual(
      [...keysOf(row), "risk"].sort(),
    );
  });

  test("SRL-5 the approvals join by count: of any five in a row one is read, and never by chance (the first 500 ads)", async () => {
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "active");
    const applied = await adminClient()
      .from("screening_jobs")
      .select("id", { count: "exact", head: true })
      .eq("outcome", "applied");
    expect(applied.error, "SRL-5: the applied count").toBeNull();
    expect(
      applied.count ?? 0,
      "SRL-5: the site-wide applied count has reached 480, so the ten approvals would leave the first 500 ads, where every approval is read; the one-in-five rule is judged only inside them",
    ).toBeLessThan(480);
    // Each approval is asked for its reason, then counted as applied; the answers repeat every fifth.
    const reasons: unknown[] = [];
    for (let n = 0; n < 10; n += 1) {
      const verdict = await approval(ad, false);
      reasons.push(await reasonOf(verdict));
      await approval(ad, true);
    }
    const sampled = reasons.flatMap((reason, index) => (reason === "sample" ? [index] : []));
    expect(
      reasons.every((reason) => reason === null || reason === "sample"),
      `SRL-5: the answers were ${JSON.stringify(reasons)}`,
    ).toBe(true);
    expect(sampled, `SRL-5: one in five, read ${JSON.stringify(reasons)}`).toHaveLength(2);
    expect((sampled[1] ?? 0) - (sampled[0] ?? 0), "SRL-5: five apart").toBe(5);
    // a refusal is always read
    const refusal = await plantVerdict(ad, "second", "refuse");
    expect(await reasonOf(refusal)).toBe("refusal");
  });

  test("SRL-6 a holder of screening:mark marks a reading wrong with the second factor; the audit row is read back, the newest mark stands, and the next approval joins the list", async () => {
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "active");
    const marker = await scratchStaffer(roles, [
      ["screening", "view"],
      ["screening", "mark"],
    ]);
    const first = await approval(ad, true);
    const planted = await adminClient()
      .from("screening_readings")
      .insert({ verdict_id: first, reason: "sample" });
    expect(planted.error, "SRL-6: planting the reading").toBeNull();

    // An approval that the count alone would not read (so the widening is what reads the next one).
    let plain: string | null = null;
    for (let n = 0; n < 5 && plain === null; n += 1) {
      const candidate = await approval(ad, false);
      if ((await reasonOf(candidate)) === null) plain = candidate;
      else await approval(ad, true);
    }
    expect(plain, "SRL-6: an approval the count leaves out").not.toBeNull();

    const mark = (verdict: string, how: string, reason = NOTE) =>
      marker.staff.rpc("admin_mark_reading", { p_verdict: verdict, p_mark: how, p_reason: reason });
    expect((await mark(NIL, "wrong")).error, "SRL-6: an unknown reading").toBe("unknownReading");
    expect((await mark(first, "maybe")).error).toBe("badValue:mark");
    expect((await mark(first, "wrong", " ")).error).toBe("noteRequired");
    expect((await mark(first, "wrong", "x".repeat(501))).error).toBe("noteTooLong");
    expect(
      (
        await marker.signedIn.rpc("admin_mark_reading", {
          p_verdict: first,
          p_mark: "wrong",
          p_reason: NOTE,
        })
      ).error,
      "SRL-6: no second factor",
    ).toMatch(/^step-up required/);
    expect((await readingOf(marker, first))?.["mark"], "SRL-6: refusals wrote nothing").toBeNull();

    doorAnswer(await mark(first, "wrong"), "admin_mark_reading wrong");
    expect(await latestAudit(marker.id, "screening.reading_mark")).toEqual({
      verdict: first,
      listing: ad,
      mark: "wrong",
      was: null,
      reason: NOTE,
    });
    const marked = await readingOf(marker, first, true);
    expect(marked).toMatchObject({ mark: "wrong", marked_by: marker.id });
    // INC-1529: the marker's name beside the id, as the audit reader names an actor.
    expect(marked, "SRL-6: the reading names its marker").toHaveProperty("marked_by_name");
    expect(
      await reasonOf(String(plain)),
      "SRL-6: the next approvals join the list after a wrong mark",
    ).toBe("sample");

    doorAnswer(await mark(first, "right"), "admin_mark_reading right");
    expect((await readingOf(marker, first, true))?.["mark"], "SRL-6: the newest mark stands").toBe(
      "right",
    );
    expect(await latestAudit(marker.id, "screening.reading_mark")).toMatchObject({
      mark: "right",
      was: "wrong",
    });
    expect(await auditCountOf(marker.id, "screening.reading_mark"), "SRL-6: two marks").toBe(2);
  });

  test("SRL-7 a reader without screening:view and a marker without screening:mark are refused; a mark moves no ad", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "fixable");
    const seller = await scratchSeller(reap);
    const ad = await seedAd(reap, seller, "screening");
    await homeIn(ad, market);
    expect((await pipelineMove(ad, "refuse", [{ code, box: "title" }])).applied).toBe(true);
    const verdict = String((await verdictsOf(ad)).at(-1)?.id);

    const member = await asPerson(await leaseUser());
    const outsider = await scratchStaffer(roles, [["listings", "review"]]);
    const viewer = await scratchStaffer(roles, [["screening", "view"]]);
    expect((await member.rpc("admin_screening_readings", {})).error).toBe("permissionDenied");
    expect((await outsider.staff.rpc("admin_screening_readings", {})).error).toBe(
      "permissionDenied",
    );
    for (const caller of [member, outsider.staff, viewer.staff]) {
      expect(
        (
          await caller.rpc("admin_mark_reading", {
            p_verdict: verdict,
            p_mark: "wrong",
            p_reason: NOTE,
          })
        ).error,
      ).toBe("permissionDenied");
    }
    const before = await listingRow(ad);
    const marker = await scratchStaffer(roles, [["screening", "mark"]]);
    doorAnswer(
      await marker.staff.rpc("admin_mark_reading", {
        p_verdict: verdict,
        p_mark: "right",
        p_reason: NOTE,
      }),
      "admin_mark_reading",
    );
    expect(await listingRow(ad), "SRL-7: a mark moved the ad").toEqual(before);
    // a bad window is refused
    for (const args of [{ p_limit: 0 }, { p_limit: 51 }, { p_offset: -1 }]) {
      expect((await viewer.staff.rpc("admin_screening_readings", args)).error).toMatch(
        /^badValue:/,
      );
    }
  });

  async function latestAudit(actor: string, action: string): Promise<unknown> {
    const { data, error } = await adminClient()
      .from("audit_log")
      .select("meta")
      .eq("actor_id", actor)
      .eq("action", action)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(`[e2e:srl] reading the audit row failed: ${error.message}`);
    return data?.[0]?.meta;
  }

  async function auditCountOf(actor: string, action: string): Promise<number> {
    const { count, error } = await adminClient()
      .from("audit_log")
      .select("id", { count: "exact", head: true })
      .eq("actor_id", actor)
      .eq("action", action);
    if (error || count === null)
      throw new Error(`[e2e:srl] counting the audit rows failed: ${error?.message}`);
    return count;
  }

  type PolicyRow = {
    code: string;
    kind: string;
    country: string | null;
    active: boolean;
    refuses: string;
    allows: string;
    pinned: boolean;
    names: { country: string | null; names: string }[];
  };

  async function policyRowOf(who: { staff: RestCaller }, code: string): Promise<PolicyRow> {
    const answer = await who.staff.rpc("admin_screening_policy");
    expect(answer.error, "[e2e:sme] the policy reader").toBeNull();
    const row = (answer.data as PolicyRow[]).find((entry) => entry.code === code);
    if (row === undefined) throw new Error(`[e2e:sme] ${code} is not on the policy list`);
    return row;
  }

  async function versionOf(country: string): Promise<string> {
    const answer = await adminClient().rpc("screening_policy_version", { p_country: country });
    if (answer.error || typeof answer.data !== "string")
      throw new Error(`[e2e:sme] the policy version: ${answer.error?.message ?? "no answer"}`);
    return answer.data;
  }

  test("SME-1 the policy door sets a code's meaning, the reader answers it with the pin, and the market's policy version moves", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "rule");
    const writer = await scratchStaffer(roles, [
      ["screening", "policy"],
      ["screening", "view"],
    ]);
    expect(await policyRowOf(writer, code)).toMatchObject({
      refuses: "",
      allows: "",
      pinned: false,
    });
    const versionBefore = await versionOf(market.code);
    const set = (refuses: string, allows: string, reason = NOTE) =>
      writer.staff.rpc("admin_set_screening_meaning", {
        p_code: code,
        p_refuses: refuses,
        p_allows: allows,
        p_reason: reason,
      });
    doorAnswer(await set("  A sale of planted things.  ", "A sale of allowed things."), "set");
    expect(await policyRowOf(writer, code)).toMatchObject({
      code,
      kind: "rule",
      country: market.code,
      active: true,
      refuses: "A sale of planted things.",
      allows: "A sale of allowed things.",
      pinned: false,
    });
    expect(await versionOf(market.code), "SME-1: a meaning is a new policy version").not.toBe(
      versionBefore,
    );
    expect(await latestAudit(writer.id, "screening.policy_meaning")).toEqual({
      code,
      reason: NOTE,
      old: { refuses: "", allows: "" },
      new: { refuses: "A sale of planted things.", allows: "A sale of allowed things." },
    });
    // a cleared meaning is a meaning too
    doorAnswer(await set("", ""), "clear");
    expect(await policyRowOf(writer, code)).toMatchObject({ refuses: "", allows: "" });
  });

  test("SME-2 a text over 600 characters, a control character and an allows with no refuses are refused with nothing written; an unknown code and a missing reason too", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "rule", true, "Refuses a thing.");
    const writer = await scratchStaffer(roles, [
      ["screening", "policy"],
      ["screening", "view"],
    ]);
    const member = await asPerson(await leaseUser());
    const before = await policyRowOf(writer, code);
    const auditBefore = await auditCountOf(writer.id, "screening.policy_meaning");
    const set = (over: Record<string, unknown>) =>
      writer.staff.rpc("admin_set_screening_meaning", {
        p_code: code,
        p_refuses: "A refusal.",
        p_allows: "An allowance.",
        p_reason: NOTE,
        ...over,
      });
    expect((await set({ p_refuses: "x".repeat(601) })).error).toBe("badValue:refuses");
    expect((await set({ p_allows: "x".repeat(601) })).error).toBe("badValue:allows");
    expect((await set({ p_refuses: "a\u0007b" })).error).toBe("badValue:refuses");
    expect((await set({ p_refuses: "", p_allows: "An allowance." })).error).toBe("badValue:allows");
    expect((await set({ p_code: "e2e_no_such_code" })).error).toBe("unknownCode");
    expect((await set({ p_reason: " " })).error).toBe("noteRequired");
    expect((await set({ p_reason: "x".repeat(501) })).error).toBe("noteTooLong");
    expect(
      (
        await member.rpc("admin_set_screening_meaning", {
          p_code: code,
          p_refuses: "A.",
          p_allows: "",
          p_reason: NOTE,
        })
      ).error,
    ).toBe("permissionDenied");
    expect(await policyRowOf(writer, code), "SME-2: a refusal wrote the row").toEqual(before);
    expect(await auditCountOf(writer.id, "screening.policy_meaning")).toBe(auditBefore);
    // 600 characters is the limit and passes
    doorAnswer(
      await set({ p_refuses: "x".repeat(600), p_allows: "y".repeat(600) }),
      "at the limit",
    );
  });

  test("SME-3 a meaning is set while the pin is not a column the door writes; the shipped pinned codes are read, with their pin standing", async () => {
    const market = await openPipelineMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "rule");
    const writer = await scratchStaffer(roles, [
      ["screening", "policy"],
      ["screening", "view"],
    ]);
    const listed = await writer.staff.rpc("admin_screening_policy");
    expect(listed.error, "SME-3: the policy reader").toBeNull();
    const pinned = (listed.data as PolicyRow[]).filter((row) => row.pinned);
    expect(pinned.length, "SME-3: the shipped pinned codes are on the list").toBeGreaterThan(0);
    // the scratch code's row after a meaning differs from its row before in the two texts only
    const before = await policyRowOf(writer, code);
    const text = `e2e scratch meaning ${rand()}`;
    doorAnswer(
      await writer.staff.rpc("admin_set_screening_meaning", {
        p_code: code,
        p_refuses: text,
        p_allows: "",
        p_reason: NOTE,
      }),
      "admin_set_screening_meaning",
    );
    expect(await policyRowOf(writer, code)).toEqual({ ...before, refuses: text, allows: "" });
    // read again after the write: every shipped pinned code stands with its pin
    const after = await writer.staff.rpc("admin_screening_policy");
    expect(after.error, "SME-3: the policy reader after the write").toBeNull();
    const stillPinned = (after.data as PolicyRow[]).filter((row) => row.pinned);
    expect(stillPinned.map((row) => row.code).sort()).toEqual(pinned.map((row) => row.code).sort());
  });

  const NAMES_ACTION = "screening.policy_names";
  const NAMES_REASON = "e2e scratch blorptav";
  const NAMES_REFUSAL = "A sale of quindlefraps.";

  /** A scratch code's names rows, as the service role reads them (the table is closed to browser roles). */
  async function storedNames(code: string) {
    const { data, error } = await adminClient()
      .from("screening_policy_names")
      .select("country_code, names")
      .eq("code", code);
    if (error) throw new Error(`[e2e:snm] reading the names failed: ${error.message}`);
    return data ?? [];
  }

  const namesArgs = (code: string, country: string, names: string) => ({
    p_code: code,
    p_country: country,
    p_names: names,
    p_reason: NAMES_REASON,
  });

  test("SNM-1 the names door sets a code's names in a market, the reader answers them, that market's policy version alone moves, and blank names take them away", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const other = await scratchMarket();
    markets.push(other);
    const code = await plantPolicyCode(market, "rule", true, NAMES_REFUSAL);
    const writer = await scratchStaffer(roles, [
      ["screening", "policy"],
      ["screening", "view"],
    ]);
    const names = `zorvindle ${rand()}, plimquast`;
    const set = (text: string) =>
      writer.staff.rpc("admin_set_screening_names", namesArgs(code, market.code, text));

    expect((await policyRowOf(writer, code)).names, "SNM-1: no names yet").toEqual([]);
    const before = await versionOf(market.code);
    const otherBefore = await versionOf(other.code);

    expect(doorAnswer(await set(`  ${names}  `), "admin_set_screening_names set")).toEqual({
      ok: true,
      code,
    });
    expect((await policyRowOf(writer, code)).names).toEqual([{ country: market.code, names }]);
    expect(await storedNames(code)).toEqual([{ country_code: market.code, names }]);
    expect(await versionOf(market.code), "SNM-1: names are a new policy version").not.toBe(before);
    expect(await versionOf(other.code), "SNM-1: another market's version moved").toBe(otherBefore);
    expect(await latestAudit(writer.id, NAMES_ACTION)).toEqual({
      code,
      country: market.code,
      reason: NAMES_REASON,
      old: { names: "" },
      new: { names },
    });

    doorAnswer(await set("   "), "admin_set_screening_names blank");
    expect((await policyRowOf(writer, code)).names, "SNM-1: blank took the names").toEqual([]);
    expect(await storedNames(code), "SNM-1: the row is gone").toEqual([]);
    expect(await versionOf(market.code), "SNM-1: the version returns").toBe(before);
    expect(await versionOf(other.code), "SNM-1: another market's version moved").toBe(otherBefore);
    expect(await latestAudit(writer.id, NAMES_ACTION)).toEqual({
      code,
      country: market.code,
      reason: NAMES_REASON,
      old: { names },
      new: { names: "" },
    });
    expect(await auditCountOf(writer.id, NAMES_ACTION), "SNM-1: two writes").toBe(2);
  });

  test("SNM-2 a member, staff without screening:policy and a holder without the second step are refused the names door, with nothing written", async () => {
    const market = await scratchMarket();
    markets.push(market);
    const code = await plantPolicyCode(market, "rule", true, NAMES_REFUSAL);
    const member = await asPerson(await leaseUser());
    const outsider = await scratchStaffer(roles, [
      ["screening", "view"],
      ["screening", "dials"],
    ]);
    const holder = await scratchStaffer(roles, [["screening", "policy"]]);
    const actors = [member.userId, outsider.id, holder.id];
    const audits = () => Promise.all(actors.map((actor) => auditCountOf(actor, NAMES_ACTION)));
    // The two scratch staffers are fresh accounts, so no window's edge can move their counts.
    const dials = () =>
      Promise.all([outsider.id, holder.id].map((actor) => metered(actor, "staff_config")));
    const auditBefore = await audits();
    const dialsBefore = await dials();
    const before = await versionOf(market.code);
    const args = namesArgs(code, market.code, "frumplewick");

    expect(
      (await member.rpc("admin_set_screening_names", args)).error,
      "SNM-2: a member called the door",
    ).toBe("permissionDenied");
    expect(
      (await outsider.staff.rpc("admin_set_screening_names", args)).error,
      "SNM-2: staff without screening:policy called the door",
    ).toBe("permissionDenied");
    expect(
      (await holder.signedIn.rpc("admin_set_screening_names", args)).error,
      "SNM-2: the holder without the second step called the door",
    ).toMatch(/^step-up required/);

    expect(await storedNames(code), "SNM-2: a refused call wrote names").toEqual([]);
    expect(await audits(), "SNM-2: a refused call left an audit row").toEqual(auditBefore);
    expect(await dials(), "SNM-2: a refused call counted against the dial").toEqual(dialsBefore);
    expect(await versionOf(market.code), "SNM-2: a refused call moved the version").toBe(before);

    // The same call by the holder with the second step lands: the refusals were the gates'.
    doorAnswer(await holder.staff.rpc("admin_set_screening_names", args), "with the second step");
    expect(await storedNames(code)).toEqual([{ country_code: market.code, names: "frumplewick" }]);
  });
});
