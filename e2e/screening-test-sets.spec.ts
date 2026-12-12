import { expect, test } from "./fixtures";
import { doorAnswer } from "./helpers/door-answer";
import { asAnonymous, asPerson } from "./helpers/door-callers";
import { laneSeeded } from "./helpers/lane-seed";
import { inOneWindow } from "./helpers/rate-window";
import {
  plantMarketDial,
  plantPolicyCode,
  reapScreening,
  scratchMarket,
  scratchStaffer,
  screeningReap,
} from "./helpers/screening-paths";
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
import { adminClient, leaseUser } from "./helpers/users";
import {
  PERMISSION,
  WORKER_FUNCTIONS,
  screeningAudit,
  latestAudit,
  keysOf,
  asList,
  metered,
  recordOf,
} from "./helpers/screening-reads";

/**
 * STAGE 2 B7 — THE TEST SETS' DOORS AND THE TEST QUEUE (SPT-1, SPT-4, SPT-5), split out of
 * e2e/screening-pipeline.spec.ts (INC-1564). Every account, market, set and run is a scratch one; the site's
 * dial rows and AI feature rows are read and never written.
 */

test.describe("SCREENING PIPELINE — the test sets and the test queue (stage 2, B7)", () => {
  // One collector for the file's scratch rows (the shared screening helpers' own): the sellers whose
  // ads go, the markets with their switches, the roles, the places and the category branches.
  const reap = screeningReap();
  const { roles, markets } = reap;

  test.afterEach(async () => {
    await reapScreening(reap);
  });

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
        .map(recordOf)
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
      expect(recordOf(entry?.["last"])["state"], "SPT-1: the reader's newest run").toBe("failed");
      expect(recordOf(entry?.["active"])["counts"]).toEqual({ pass: 2, refuse: 1, hold: 1 });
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
    // The market has no mark of its own, so it reads the site's: they ship unsealed, and this test never seals them. A backend that carries
    // the lane seed (e2e/helpers/lane-seed.ts, DEC-627) has the second one sealed, and the first stays unsealed, so the door's refusal holds.
    const seeded = await laneSeeded();
    test.info().annotations.push({
      type: "branch",
      description: seeded
        ? "SPT-4: the lane seed seals the site's second mark, the first stays unsealed"
        : "SPT-4: the migrations' two site marks, both unsealed",
    });
    const site = await adminClient()
      .from("screening_dials")
      .select("dial, sealed")
      .is("country_code", null)
      .in("dial", ["first.pass_mark.new", "second.pass_mark"])
      .order("dial");
    expect(site.error, "SPT-4: reading the site's pass marks").toBeNull();
    expect(
      (site.data ?? []).map((mark) => [mark.dial, mark.sealed]),
      "SPT-4: the precondition, the site's first pass mark unsealed and its second sealed only by the lane seed",
    ).toEqual([
      ["first.pass_mark.new", false],
      ["second.pass_mark", seeded],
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
      .map(recordOf)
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
    expect(recordOf(row["active"])["counts"]).toEqual({ pass: 1, refuse: 1, hold: 1 });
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
        asList(done.runItems.find((item) => item.n === n)?.passes).map(recordOf);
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
          recordOf(passes[1]?.["fit"])["photos"],
          `SPT-5: item ${n}'s first answer`,
        ).toBeUndefined();
        expect(recordOf(passes[2]?.["fit"])["photos"], `SPT-5: item ${n}'s second answer`).toBe(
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
      expect(recordOf(entry?.["last"])["state"], "SPT-5: the reader's newest run").toBe("passed");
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
