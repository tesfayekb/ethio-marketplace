import { expect, test } from "./fixtures";
import { destroyCountry, scratchCountryCode, seedCountry } from "./helpers/countries";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import { findFixtures, type FindScene } from "./helpers/find-scene";
import { updateListingRow } from "./helpers/listing-seed";
import { adminClient, createUser, leaseUser, type TestUser } from "./helpers/users";

/**
 * STAGE 5, LANE C5C — SAVED ADS, SAVED SEARCHES AND THE DAILY NOTICE, asked through the doors a
 * signed-in person's browser may call (their screens are lane L5C's). The five limits are every
 * member's at once, so no test here changes one or fills one: the migrations' own proofs do, under
 * a rollback. The matcher and the teller are the scheduled jobs' own functions, run here as the
 * service for the test's own searches and person alone.
 */

test.describe("saved ads and saved searches (cursor-s5-d)", () => {
  const { scene, ad, cleanup } = findFixtures();
  let market: string | null = null;
  test.afterEach(async () => {
    // the scene's leaf takes its saved searches with it, so nothing holds the scratch market
    await cleanup();
    if (market !== null) await destroyCountry(market);
    market = null;
  });

  const MINUTE = 60_000;
  const ago = (minutes: number) => new Date(Date.now() - minutes * MINUTE).toISOString();

  /** What the door says no with: a shell door's code, in the transport's message. */
  const refusal = async (caller: RestCaller, door: string, args: Record<string, unknown>) => {
    const { error } = await caller.rpc(door, args);
    return (error ?? "answered").split(":")[0]?.replace(/^.*\s/, "") ?? "";
  };
  const answer = async (caller: RestCaller, door: string, args: Record<string, unknown> = {}) =>
    doorAnswer(await caller.rpc(door, args), door);

  const searchesOf = async (caller: RestCaller) => {
    const { data, error } = await caller.rpc("my_saved_searches");
    expect(error, "my_saved_searches").toBeNull();
    return (data as { searches: Array<Record<string, unknown>> }).searches;
  };
  const cardsOf = async (caller: RestCaller) => {
    const { data, error } = await caller.rpc("my_saved_listings");
    expect(error, "my_saved_listings").toBeNull();
    return (data as { cards: Array<Record<string, unknown>> }).cards;
  };

  /** The scene's ad by its public id, first published `minutes` ago at `amount`. */
  async function shown(seed: FindScene, minutes: number, amount: number) {
    const id = await ad(seed);
    const set = await adminClient()
      .from("listings")
      .update({ published_first_at: ago(minutes), price_amount: amount })
      .eq("id", id)
      .select("public_id")
      .single();
    if (set.error) throw new Error(set.error.message);
    return { id, publicId: set.data.public_id as string };
  }
  /** A search of the scene's leaf for dollars up to `max`, saved `minutes` ago. */
  async function saved(buyer: RestCaller, seed: FindScene, max: number, minutes: number) {
    const made = await answer(buyer, "save_search", {
      p_name: "Under the scene",
      p_category_id: seed.leaf,
      p_location_id: seed.chain.city.id,
      p_find: { price: { cur: "USD", max } },
      p_alerts: true,
    });
    const id = String(made["id"]);
    const back = await adminClient()
      .from("saved_searches")
      .update({ created_at: ago(minutes), opened_at: ago(minutes) })
      .eq("id", id);
    expect(back.error, "the search's age").toBeNull();
    return id;
  }
  /** One run of the matcher for these searches alone, over the ads of the last `minutes` minutes. */
  async function match(searches: string[], minutes: number) {
    const run = await adminClient().rpc("saved_search_match", {
      p_only: searches,
      p_from: ago(minutes),
    });
    expect(run.error, "saved_search_match").toBeNull();
  }
  const hits = async (search: string) => {
    const { data, error } = await adminClient()
      .from("saved_search_hits")
      .select("listing_id, cause, told_at")
      .eq("search_id", search);
    if (error) throw new Error(error.message);
    return data;
  };

  test("SVN-1 a search is saved once, renamed, silenced, opened and deleted by its owner alone, and a find nobody could ask is refused in its own code", async () => {
    const seed = await scene(["single_select"]);
    // the scene's seller is the other person
    const [buyer, other] = [await asPerson(await leaseUser()), await asPerson(seed.seller)];
    const id = await saved(buyer, seed, 100, 1);
    const again = await answer(buyer, "save_search", {
      p_name: "Another name",
      p_category_id: seed.leaf,
      p_location_id: seed.chain.city.id,
      p_find: { sort: "new", price: { max: 100, cur: "USD" } },
      p_alerts: true,
    });
    expect([again["already"], again["id"]], "SVN-1 the same search again").toEqual([true, id]);
    const bad = (over: Record<string, unknown>) =>
      refusal(buyer, "save_search", {
        p_name: "x",
        p_category_id: seed.leaf,
        p_location_id: null,
        p_find: {},
        p_alerts: true,
        ...over,
      });
    expect(await bad({ p_name: " " })).toBe("nameRequired");
    expect(await bad({ p_find: { f: [{ k: "nobody", v: "x" }] } })).toBe("unknownFilter");
    expect(await bad({ p_find: { f: [{ k: seed.keys[0], v: "zz" }] } })).toBe("badFilterValue");
    expect(await bad({ p_category_id: null })).toBe("nothingAsked");
    // another person's search is nobody's: refused, and it stands as it was
    for (const [door, args] of [
      ["saved_search_set", { p_id: id, p_name: "Mine", p_alerts: null }],
      ["saved_search_opened", { p_id: id }],
      ["saved_search_delete", { p_id: id }],
    ] as const)
      expect(await refusal(other, door, args), `SVN-1 ${door} by another`).toBe("notYours");
    expect(await searchesOf(other), "SVN-1 another's list").toEqual([]);
    const set = await answer(buyer, "saved_search_set", {
      p_id: id,
      p_name: "  Lamps  ",
      p_alerts: false,
    });
    expect([set["name"], set["alerts"]]).toEqual(["Lamps", false]);
    await answer(buyer, "saved_search_opened", { p_id: id });
    const [row] = await searchesOf(buyer);
    expect(row, "SVN-1 the list's row").toMatchObject({
      id,
      name: "Lamps",
      categoryId: seed.leaf,
      locationId: seed.chain.city.id,
      find: { price: { cur: "USD", max: 100 } },
      alerts: false,
      pausedAt: null,
      readsCode: null,
      newCount: 0,
    });
    await answer(buyer, "saved_search_delete", { p_id: id });
    expect(await searchesOf(buyer), "SVN-1 after deleting").toEqual([]);
  });

  test("SVN-2 an ad shown since, in the place, the category and the range, is found once, and a price lowered into the range is found too", async () => {
    const seed = await scene();
    const buyer = await asPerson(await leaseUser());
    const before = await shown(seed, 90, 50);
    const dear = await shown(seed, 90, 300);
    const id = await saved(buyer, seed, 100, 60);
    const fits = await shown(seed, 30, 50);
    await shown(seed, 30, 101);
    await match([id], 120);
    expect(await hits(id), "SVN-2 only the ad that fits").toEqual([
      { listing_id: fits.id, cause: "new", told_at: null },
    ]);
    // the price of an older, dearer ad comes into the range; the one always in it only gets cheaper
    const db = adminClient();
    for (const one of [dear, before]) {
      const less = await db.from("listings").update({ price_amount: 40 }).eq("id", one.id);
      expect(less.error, "SVN-2 the lower price").toBeNull();
    }
    const aged = await db
      .from("listing_price_moves")
      .update({ moved_at: ago(10) })
      .in("listing_id", [dear.id, before.id]);
    expect(aged.error, "SVN-2 the move's age").toBeNull();
    await match([id], 20);
    await match([id], 120);
    const found = await hits(id);
    expect(found.map((hit) => [hit.listing_id, hit.cause]).sort(), "SVN-2 both readings").toEqual(
      [
        [fits.id, "new"],
        [dear.id, "price"],
      ].sort(),
    );
    expect((await searchesOf(buyer))[0]?.["newCount"], "SVN-2 the list's count").toBe(2);
  });

  test("SVN-3 one notice a day says how many, with its e-mail, and says nothing twice", async () => {
    const seed = await scene();
    // a new account, not a leased one: a pooled account keeps its notices (pool-reset-map), and
    // one notice a day would leave a second run of this test reading the first run's notice
    const person: TestUser = await createUser({ confirmed: true });
    const buyer = await asPerson(person);
    const kept = await shown(seed, 90, 80);
    await answer(buyer, "save_listing", { p_public_id: kept.publicId });
    const id = await saved(buyer, seed, 20, 60);
    const quiet = await saved(buyer, seed, 500, 60);
    await answer(buyer, "saved_search_set", { p_id: quiet, p_name: null, p_alerts: false });
    await shown(seed, 30, 10);
    await match([id, quiet], 120);
    const db = adminClient();
    const less = await db.from("listings").update({ price_amount: 70 }).eq("id", kept.id);
    expect(less.error, "SVN-3 the lower price").toBeNull();
    // the person's market is a scratch one that tells from midnight: the hour of the run decides nothing
    market = await scratchCountryCode();
    await seedCountry(market);
    const early = await db.from("countries").update({ saved_news_hour: 0 }).eq("code", market);
    expect(early.error, "SVN-3 the market's hour").toBeNull();
    for (const table of ["saved_searches", "saved_listings"] as const) {
      const home = await db
        .from(table)
        .update({ home_country_code: market })
        .eq("user_id", person.id);
      expect(home.error, `SVN-3 ${table}: the market`).toBeNull();
    }
    const told = async () => {
      const run = await db.rpc("saved_news_tell", { p_only: [person.id] });
      expect(run.error, "saved_news_tell").toBeNull();
      const { data, error } = await db
        .from("notices")
        .select("facts, notice_outbox(channel)")
        .eq("user_id", person.id)
        .eq("event", "ads.saved_news");
      if (error) throw new Error(error.message);
      return data;
    };
    // Its e-mail: the event has the line, and the outbox row follows the channel's own switch.
    // A channel that is off gets no row, and e-mail ships off (NCT-5); no real switch is touched.
    const line = await db
      .from("notice_event_channels")
      .select("channel, enabled, may_mute")
      .eq("event", "ads.saved_news");
    expect(line.error, "SVN-3 the event's channels' read").toBeNull();
    expect(line.data, "SVN-3 the event's channels").toEqual([
      { channel: "email", enabled: true, may_mute: true },
    ]);
    const email = await db
      .from("notice_channels")
      .select("enabled")
      .eq("channel", "email")
      .single();
    expect(email.error, "SVN-3 the e-mail switch").toBeNull();
    const first = await told();
    expect(first, "SVN-3 the notice").toEqual([
      {
        facts: { count: "2", ads: "1", drops: "1" },
        notice_outbox: email.data?.enabled ? [{ channel: "email" }] : [],
      },
    ]);
    expect((await hits(id)).every((hit) => hit.told_at !== null)).toBe(true);
    expect((await hits(quiet)).every((hit) => hit.told_at === null)).toBe(true);
    expect(await told(), "SVN-3 the second run").toEqual(first);
  });

  test("SVN-4 a saved ad keeps the price of the day and a note only its saver reads", async () => {
    const seed = await scene();
    const [buyer, seller] = [await asPerson(await leaseUser()), await asPerson(seed.seller)];
    const one = await shown(seed, 5, 80);
    const two = await shown(seed, 5, 30);
    await answer(buyer, "save_listing", { p_public_id: one.publicId });
    expect(
      await refusal(buyer, "save_listing_note", { p_public_id: two.publicId, p_note: "x" }),
    ).toBe("notSaved");
    expect(
      await refusal(buyer, "save_listing_note", {
        p_public_id: one.publicId,
        p_note: "n".repeat(301),
      }),
    ).toBe("tooLong");
    await answer(buyer, "save_listing_note", { p_public_id: one.publicId, p_note: " ask first " });
    const less = await adminClient().from("listings").update({ price_amount: 60 }).eq("id", one.id);
    expect(less.error, "SVN-4 the lower price").toBeNull();
    expect((await cardsOf(buyer))[0], "SVN-4 the saver's card").toMatchObject({
      publicId: one.publicId,
      priceAmount: 60,
      savedPrice: { amount: 80, currency: "USD" },
      note: "ask first",
    });
    // nobody else reads it, the ad's own seller neither
    expect(await cardsOf(seller), "SVN-4 the seller's own list").toEqual([]);
    for (const [caller, held] of [
      [buyer, [one.publicId]],
      [seller, []],
    ] as const) {
      const state = await caller.rpc("saved_state", { p_public_ids: [one.publicId, two.publicId] });
      expect(state.error, "SVN-4 saved_state").toBeNull();
      expect(state.data, "SVN-4 a page of hearts").toEqual({ saved: held });
    }
    await answer(buyer, "save_listing_note", { p_public_id: one.publicId, p_note: "" });
    expect((await cardsOf(buyer))[0]?.["note"], "SVN-4 the note taken away").toBeNull();
  });

  test("SVN-5 the cards of remembered ads: those still shown, in the order asked, at most thirty", async ({
    request,
  }) => {
    const seed = await scene();
    const [one, two, gone] = [
      await shown(seed, 5, 10),
      await shown(seed, 5, 20),
      await shown(seed, 5, 30),
    ];
    await updateListingRow(gone.id, { status: "removed" }, { tag: "svn" });
    const ask = (ids: string[]) =>
      request.get(`/api/feed/cards?ids=${ids.join(",")}`, {
        headers: { "x-e2e-catalog-find-key": seed.tag },
      });
    const answered = await ask([two.publicId, gone.publicId, one.publicId]);
    expect(answered.status()).toBe(200);
    const body = (await answered.json()) as { cards: Array<{ publicId: string }> };
    expect(
      body.cards.map((card) => card.publicId),
      "SVN-5 the cards",
    ).toEqual([two.publicId, one.publicId]);
    for (const ids of [Array.from({ length: 31 }, () => one.publicId), ["not-an-id"], [""]]) {
      const refused = await ask(ids);
      expect(refused.status(), `SVN-5 ${ids.length} ids`).toBe(400);
      expect(await refused.json()).toEqual({ error: "badIds" });
    }
  });
});
