import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import { rand } from "./helpers/posting";
import { inOneWindow } from "./helpers/rate-window";
import {
  reapScreening,
  scratchMarket,
  scratchSeller,
  scratchStaffer,
  screeningReap,
  seedAd,
  type ScreeningSeller,
} from "./helpers/screening-paths";
import { SCRATCH_PREFIXES } from "./helpers/scratch";
import {
  homeIn,
  jobFirst,
  openPipelineMarket,
  type PipelineMarket,
} from "./helpers/screening-moves";
import { adminClient, leaseUser } from "./helpers/users";
import {
  NIL,
  PERMISSION,
  screeningAudit,
  keysOf,
  asList,
  NOTE,
  metered,
  recordOf,
  WORDS_CODE,
  claimBody,
} from "./helpers/screening-reads";

/**
 * STAGE 2 B5 — THE FORCING WORD LIST (SWL-1..SWL-4), split out of e2e/screening-pipeline.spec.ts (INC-1564).
 * Every word here is random text of this file's own under `e2e-w-`, typed for a scratch market so that the
 * market's removal takes it. No test types a word for every market (it would move every market's rules
 * version under the tests running beside this one), reads a real word, prints the list or judges a
 * decision applied: the claim's answer and the two doors' answers are what is asserted.
 */

test.describe("SCREENING PIPELINE — the forcing word list (stage 2, B5)", () => {
  // One collector for the file's scratch rows (the shared screening helpers' own): the sellers whose
  // ads go, the markets with their switches, the roles, the places and the category branches.
  const reap = screeningReap();
  const { roles, markets } = reap;

  test.afterEach(async () => {
    await reapScreening(reap);
  });

  const READER = "admin_screening_words";
  const WRITER = "admin_set_screening_word";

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
});
