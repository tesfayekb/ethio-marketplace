import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { listingPath } from "../src/features/ad-page/address";
import { en } from "../src/i18n/locales/en";
import { fill } from "../src/lib/fill";
import { destroyCountry, scratchCountryCode, seedCountry } from "./helpers/countries";
import { doorAnswer } from "./helpers/door-answer";
import { asPerson, type RestCaller } from "./helpers/door-callers";
import { findFixtures, meterFinds, openFindList, type FindScene } from "./helpers/find-scene";
import { updateListingRow } from "./helpers/listing-seed";
import { rand } from "./helpers/posting";
import {
  authFields,
  expectNoHorizontalOverflow,
  gotoReady,
  layoutBoxes,
  signInViaSession,
  stillPage,
  waitForHydration,
} from "./helpers/ui";
import { adminClient, createUser, leaseUser, type TestUser } from "./helpers/users";

/**
 * STAGE 5, LANE C5C — SAVED ADS, SAVED SEARCHES AND THE DAILY NOTICE, asked through the doors a
 * signed-in person's browser may call; their screens are pressed at the end of this file. The five
 * limits are every member's at once, so no test here changes one or fills one: the migrations' own
 * proofs do, under a rollback. The matcher and the teller are the scheduled jobs' own functions, run
 * here as the service for the test's own searches and person alone.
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

/**
 * STAGE 5, LANE L5C — WHAT A BUYER KEEPS, AS A BUYER PRESSES IT: the heart on a card, a saved
 * search from the find bar to its page, the note and the price of the day under a saved ad, and the
 * ads this device opened. The doors themselves are SVN-1 to SVN-5, above.
 */
test.describe("WHAT A BUYER KEEPS", () => {
  const { scene, ad, cleanup } = findFixtures();
  test.afterEach(cleanup);

  const WIDTHS = [360, 768, 1280] as const;
  /** Every width a person holds: nothing scrolls sideways and `then` stands. */
  async function atEveryWidth(page: Page, then: (width: number) => Promise<void>) {
    const before = page.viewportSize();
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 800 });
      await expectNoHorizontalOverflow(page);
      await then(width);
    }
    if (before !== null) await page.setViewportSize(before);
  }

  const cardOf = (page: Page, id: string) =>
    page.locator(`[data-testid="listing-card"][data-listing="${id}"]`);
  const heartOf = (page: Page, id: string) => cardOf(page, id).getByTestId("listing-card-heart");

  async function publicOf(id: string) {
    const { data, error } = await adminClient()
      .from("listings")
      .select("public_id, title")
      .eq("id", id)
      .single();
    if (error) throw new Error(`the ad's public id: ${error.message}`);
    const publicId = data.public_id as string;
    return { publicId, path: listingPath(data.title as string, publicId) };
  }
  const savedAds = async (person: TestUser) => {
    const { data, error } = await adminClient()
      .from("saved_listings")
      .select("listing_id")
      .eq("user_id", person.id);
    if (error) throw new Error(`the saved ads: ${error.message}`);
    return data.map((row) => row.listing_id as string);
  };
  const savedSearches = async (person: TestUser, seed: FindScene) => {
    const { data, error } = await adminClient()
      .from("saved_searches")
      .select("name, alerts")
      .eq("user_id", person.id)
      .eq("category_id", seed.leaf);
    if (error) throw new Error(`the saved searches: ${error.message}`);
    return data;
  };
  async function signInHere(page: Page, person: TestUser) {
    await waitForHydration(page);
    const fields = authFields(page);
    await fields.email.fill(person.email);
    await fields.password.fill(person.password);
    await fields.submit.click();
  }

  test("HRT-1 signed in, a heart on a card saves the ad and takes it back without opening it, is remembered after a reload, and is a finger wide at every width uf:S1.57", async ({
    page,
  }) => {
    const seed = await scene();
    const [one, two] = [await ad(seed), await ad(seed)];
    const buyer = await leaseUser();
    await signInViaSession(page, buyer.email, buyer.password);
    await meterFinds(page, seed);
    await openFindList(page, seed);
    await expect(heartOf(page, one)).toHaveAttribute("data-state", "unsaved");
    await heartOf(page, one).click();
    await expect(heartOf(page, one)).toHaveAttribute("data-state", "saved");
    await expect(heartOf(page, one)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => savedAds(buyer)).toEqual([one]);
    expect(new URL(page.url()).pathname).toBe(`/c/${seed.slug}`);
    await page.reload();
    await expect(heartOf(page, one)).toHaveAttribute("data-state", "saved");
    await expect(heartOf(page, two)).toHaveAttribute("data-state", "unsaved");
    await atEveryWidth(page, async (width) => {
      const { heart } = await layoutBoxes({ heart: heartOf(page, one) });
      expect(heart.width, `the heart's width at ${width}`).toBeGreaterThanOrEqual(44);
      expect(heart.height, `the heart's height at ${width}`).toBeGreaterThanOrEqual(44);
    });
    await heartOf(page, one).click();
    await expect(heartOf(page, one)).toHaveAttribute("data-state", "unsaved");
    await expect.poll(() => savedAds(buyer)).toEqual([]);
  });

  test("HRT-2 signed out, a heart signs the visitor in and the ad is saved on return to the same list; a seller's own ad says why it cannot be saved, on the card, until it is closed uf:S1.57 uf:S1.58", async ({
    page,
    browser,
  }) => {
    const seed = await scene();
    const id = await ad(seed);
    const { publicId } = await publicOf(id);
    const buyer = await leaseUser();
    await meterFinds(page, seed);
    await openFindList(page, seed);
    await expect(heartOf(page, id)).toHaveAttribute("data-state", "signedOut");
    await heartOf(page, id).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe("/auth");
    expect(new URL(page.url()).searchParams.get("return")).toBe(`/c/${seed.slug}#save-${publicId}`);
    await signInHere(page, buyer);
    await expect.poll(() => new URL(page.url()).pathname).toBe(`/c/${seed.slug}`);
    await expect(heartOf(page, id)).toHaveAttribute("data-state", "saved");
    await expect.poll(() => savedAds(buyer)).toEqual([id]);
    expect(new URL(page.url()).hash).toBe("");

    const context = await browser.newContext({ viewport: page.viewportSize() ?? undefined });
    try {
      const own = await context.newPage();
      await signInViaSession(own, seed.seller.email, seed.seller.password);
      await meterFinds(own, seed);
      await openFindList(own, seed);
      await expect(heartOf(own, id)).toHaveAttribute("data-state", "unsaved");
      await heartOf(own, id).click();
      const notice = cardOf(own, id).getByTestId("listing-card-heart-notice");
      await expect(notice).toContainText(en["adPage.save.own"]);
      await expect(heartOf(own, id)).toHaveAttribute("data-state", "unsaved");
      await atEveryWidth(own, async () => expect(notice).toBeVisible());
      await notice.getByTestId("listing-card-heart-notice-close").click();
      await expect(notice).toHaveCount(0);
    } finally {
      await context.close();
    }
  });

  test("SSH-1 a list that asks something offers Save this search; it is saved under its name, stands on the account's page, is renamed, silenced, opened on the same list and deleted uf:S1.59 uf:S31.2 uf:S31.3 uf:S31.4 uf:S31.5", async ({
    page,
  }) => {
    const seed = await scene();
    await ad(seed);
    const buyer = await leaseUser();
    await signInViaSession(page, buyer.email, buyer.password);
    await meterFinds(page, seed);
    await openFindList(page, seed);
    await expect(page.getByTestId("find-filters")).toBeVisible();
    await expect(page.getByTestId("save-search")).toHaveCount(0);
    await openFindList(page, seed, "cur=USD&pmax=50");
    await page.getByTestId("save-search").click();
    const name = page.getByTestId("save-search-name");
    await expect(name).not.toHaveValue("");
    await name.fill("");
    await page.getByTestId("save-search-send").click();
    await expect(page.getByTestId("save-search-refused")).not.toBeEmpty();
    await name.fill("Under fifty");
    await atEveryWidth(page, async () =>
      expect(page.getByTestId("save-search-send")).toBeInViewport(),
    );
    await page.getByTestId("save-search-send").click();
    await expect(page.getByTestId("save-search-done")).toBeVisible();
    await expect
      .poll(() => savedSearches(buyer, seed))
      .toEqual([{ name: "Under fifty", alerts: true }]);

    await page.getByTestId("save-search-open").click();
    await expect.poll(() => new URL(page.url()).pathname).toBe("/account/saved-searches");
    const row = page.locator('li[data-testid^="saved-search-"]');
    await expect(row).toHaveCount(1);
    await atEveryWidth(page, async () =>
      expect(row.getByTestId("saved-search-delete")).toBeVisible(),
    );
    await row.getByTestId("saved-search-rename").click();
    await row.getByTestId("saved-search-name").fill("Cheap ones");
    await row.getByTestId("saved-search-name-save").click();
    await expect(row.getByTestId("saved-search-open")).toContainText("Cheap ones");
    const tell = row.getByTestId("saved-search-tell");
    await expect(tell).toHaveAttribute("aria-checked", "true");
    await tell.click();
    await expect(tell).toHaveAttribute("aria-checked", "false");
    await expect
      .poll(() => savedSearches(buyer, seed))
      .toEqual([{ name: "Cheap ones", alerts: false }]);

    await row.getByTestId("saved-search-open").click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(`/c/${seed.slug}`);
    const address = new URL(page.url()).searchParams;
    expect([address.get("cur"), address.get("pmax")]).toEqual(["USD", "50"]);

    await gotoReady(page, "/account/saved-searches");
    await row.getByTestId("saved-search-delete").click();
    await page.getByTestId("saved-search-delete-yes").click();
    await expect(page.getByTestId("saved-searches-empty")).toBeVisible();
    expect(await savedSearches(buyer, seed)).toEqual([]);
  });

  test("SSH-2 signed out, Save this search signs the visitor in and opens on return; the button then says it is kept, and its press where it is uf:S1.59", async ({
    page,
  }) => {
    const seed = await scene();
    await ad(seed);
    const buyer = await leaseUser();
    await meterFinds(page, seed);
    await openFindList(page, seed, "cur=USD&pmax=50");
    await page.getByTestId("save-search").click();
    await expect.poll(() => new URL(page.url()).pathname).toBe("/auth");
    await signInHere(page, buyer);
    await expect.poll(() => new URL(page.url()).pathname).toBe(`/c/${seed.slug}`);
    await page.getByTestId("save-search-send").click();
    await expect(page.getByTestId("save-search-done")).toHaveText(en["savedSearch.saved"]);
    expect(new URL(page.url()).hash).toBe("");
    await page.keyboard.press("Escape");
    // the button says so, now and after a reload; its press says where the search is
    await expect(page.getByTestId("save-search")).toHaveAttribute("data-kept", "true");
    await page.reload();
    await expect(page.getByTestId("save-search")).toHaveAttribute("data-kept", "true");
    await page.getByTestId("save-search").click();
    await expect(page.getByTestId("save-search-done")).toHaveText(en["savedSearch.already"]);
    expect(await savedSearches(buyer, seed)).toHaveLength(1);
  });

  test("SKP-6 a saved ad whose price moved shows the price of the day it was saved, and keeps a note that only a press writes, changes and takes away uf:S12.9 uf:S12.10", async ({
    page,
  }) => {
    const seed = await scene();
    const id = await ad(seed);
    const buyer = await leaseUser();
    await signInViaSession(page, buyer.email, buyer.password);
    await meterFinds(page, seed);
    await openFindList(page, seed);
    await heartOf(page, id).click();
    await expect.poll(() => savedAds(buyer)).toEqual([id]);
    const moved = await adminClient().from("listings").update({ price_amount: 7 }).eq("id", id);
    expect(moved.error, "the ad's new price").toBeNull();
    await gotoReady(page, "/account/saved");
    const item = page.getByTestId("saved-item");
    await expect(item).toHaveCount(1);
    await expect(item.getByTestId("saved-price-then")).toContainText("10");
    await item.getByTestId("saved-note-open").click();
    await item.getByTestId("saved-note-box").fill("ask about the papers");
    await atEveryWidth(page, async () => expect(item.getByTestId("saved-note-save")).toBeVisible());
    await item.getByTestId("saved-note-save").click();
    await expect(item.getByTestId("saved-note")).toHaveText("ask about the papers");
    await page.reload();
    await expect(item.getByTestId("saved-note")).toHaveText("ask about the papers");
    await item.getByTestId("saved-note-open").click();
    await item.getByTestId("saved-note-box").fill("");
    await item.getByTestId("saved-note-save").click();
    await expect(item.getByTestId("saved-note")).toHaveCount(0);
  });

  test("RCV-1 the ads this device opened stand under the next one, never the open ad itself, and Clear forgets them; a new device shows none uf:S2.47", async ({
    page,
    browser,
  }) => {
    const seed = await scene();
    const [one, two] = [await publicOf(await ad(seed)), await publicOf(await ad(seed))];
    const row = page.getByTestId("recent-ads");
    const near = async () => page.getByTestId("recent-anchor").scrollIntoViewIfNeeded();
    await gotoReady(page, one.path);
    await expect(page.getByTestId("recent-anchor")).toHaveCount(0);
    await gotoReady(page, two.path);
    await near();
    const links = row.getByTestId("listing-card-link");
    await expect(links).toHaveCount(1);
    await expect(links).toHaveAttribute("href", one.path);
    await atEveryWidth(page, async () => expect(row).toBeVisible());
    await row.getByTestId("recent-clear").click();
    await expect(row).toHaveCount(0);
    await gotoReady(page, one.path);
    await expect(page.getByTestId("recent-anchor")).toHaveCount(0);

    const context = await browser.newContext({ viewport: page.viewportSize() ?? undefined });
    try {
      const other = await context.newPage();
      await gotoReady(other, two.path);
      await expect(other.getByTestId("recent-anchor")).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
});

/**
 * STAGE 5, LANE L5K — COMPARE, pressed as a visitor presses it (DEC-948): ads chosen on a list, on
 * an ad's page and among the saved ads; the comparison read, narrowed, turned, shared and left. The
 * ads are the scene's own, in a scratch category with three filters; the list lives in the test's
 * own browser and nowhere else.
 */
test.describe("Compare (lane L5K)", () => {
  const { scene, ad, cleanup } = findFixtures();
  test.afterEach(cleanup);

  /** The least a category needs to compare. */
  const THREE = ["single_select", "number", "boolean"] as const;

  /** An ad of the scene with its answers, by its public id. */
  async function publicAd(seed: FindScene, choice: string, number: number) {
    const [select = "", amount = "", flag = ""] = seed.keys;
    const id = await ad(seed, {
      attributes: { [select]: choice, [amount]: number, [flag]: true },
    });
    const { data, error } = await adminClient()
      .from("listings")
      .select("public_id, title")
      .eq("id", id)
      .single();
    if (error) throw new Error(`the ad's public id: ${error.message}`);
    const publicId = data.public_id as string;
    return { id, publicId, path: listingPath(data.title as string, publicId) };
  }
  const tickOf = (page: Page, id: string) =>
    page.locator(`[data-testid="listing-card"][data-listing="${id}"]`).getByTestId("compare-tick");
  const row = (page: Page, key: string | undefined) =>
    page.locator(`[data-testid="compare-row"][data-key="${key}"]`);
  const chosen = (count: number) => fill(en["compare.chosen"], { count, most: 4 });
  const comparison = (ads: ReadonlyArray<{ publicId: string }>) =>
    `/compare-ads?ads=${ads.map((held) => held.publicId).join(",")}`;
  const addressOf = (page: Page) => {
    const { pathname, search } = new URL(page.url());
    return decodeURIComponent(pathname + search);
  };

  test("CPR-1 on a list: Compare draws the ticks, a fifth ad is refused in words, Done keeps the four, the comparison opens with them and leads back to the same list with its order uf:S1.61 uf:S1.62 uf:S1.63 uf:S32.1 uf:S32.2 uf:S32.3 uf:S32.5", async ({
    page,
  }) => {
    const seed = await scene(THREE);
    const ads = [];
    for (const [choice, number] of [
      ["a", 1],
      ["b", 2],
      ["c", 3],
      ["a", 4],
      ["b", 5],
    ] as const)
      ads.push(await publicAd(seed, choice, number));
    const [one, two, three, four, five] = ads as [
      (typeof ads)[number],
      (typeof ads)[number],
      (typeof ads)[number],
      (typeof ads)[number],
      (typeof ads)[number],
    ];
    await meterFinds(page, seed);
    await openFindList(page, seed, "sort=new");
    await expect(page.getByTestId("compare-bar")).toHaveCount(0);
    await page.getByTestId("compare-choose").click();
    const bar = page.getByTestId("compare-bar");
    await expect(bar.getByTestId("compare-count")).toHaveText(chosen(0));
    await bar.getByTestId("compare-open").click();
    await expect(bar.getByTestId("compare-said")).toHaveText(en["compare.few"]);
    for (const held of [one, two, three, four]) await tickOf(page, held.id).click();
    await expect(bar.getByTestId("compare-count")).toHaveText(chosen(4));
    await tickOf(page, five.id).click();
    await expect(bar.getByTestId("compare-said")).toHaveText(fill(en["compare.full"], { most: 4 }));
    await expect(tickOf(page, five.id)).toHaveAttribute("aria-checked", "false");
    expect(new URL(page.url()).pathname, "a tick opened its ad").toBe(`/c/${seed.slug}`);
    await tickOf(page, four.id).click();
    await expectNoHorizontalOverflow(page);
    await bar.getByTestId("compare-done").click();
    await expect(tickOf(page, one.id)).toHaveCount(0);
    await page.reload();
    await expect(bar.getByTestId("compare-open")).toHaveText(
      fill(en["compare.open"], { count: 3 }),
    );
    await bar.getByTestId("compare-open").click();

    await expect.poll(() => addressOf(page)).toBe(comparison([one, two, three]));
    const heads = page.getByTestId("compare-head");
    await expect(heads).toHaveCount(3);
    await expect(heads.nth(0).getByTestId("compare-head-link")).toHaveAttribute("href", one.path);
    // the photo keeps a card's shape, on a phone and on a wide screen (the operator's walk of 29 December)
    const { photo } = await layoutBoxes({ photo: heads.nth(0).getByTestId("compare-photo") });
    expect(photo.width / photo.height).toBeCloseTo(4 / 3, 1);
    const [choice, number, flag] = seed.keys;
    await expect(row(page, choice).getByTestId("compare-cell")).toHaveText(["a", "b", "c"]);
    await expect(row(page, flag)).toHaveCount(1);
    await page.getByTestId("compare-differences").click();
    await expect(row(page, flag)).toHaveCount(0);
    await expect(row(page, number)).toHaveCount(1);
    await heads.nth(2).getByTestId("compare-remove").dispatchEvent("click");
    await expect.poll(() => addressOf(page)).toBe(comparison([one, two]));
    await expect(heads).toHaveCount(2);

    await page.getByTestId("compare-more").click();
    await expect.poll(() => addressOf(page)).toBe(`/c/${seed.slug}?sort=new`);
    await expect(tickOf(page, two.id)).toHaveAttribute("aria-checked", "true");
    await tickOf(page, five.id).click();
    await bar.getByTestId("compare-open").click();
    await expect.poll(() => addressOf(page)).toBe(comparison([one, two, five]));
    await page.getByTestId("compare-back").click();
    await expect.poll(() => addressOf(page)).toBe(`/c/${seed.slug}?sort=new`);
    await bar.getByTestId("compare-clear").click();
    await expect(bar).toHaveCount(0);
  });

  test("CPR-2 a shared comparison opens for anyone: a phone turns its pair by the arrows and a swipe and keeps one ad in view, a wide screen draws every ad; Contact leads to the ad, and an ad taken down keeps its column and says so uf:S32.4 uf:S32.5 uf:S32.6 uf:S32.7", async ({
    page,
    context,
  }) => {
    const seed = await scene(THREE);
    const ads = [
      await publicAd(seed, "a", 1),
      await publicAd(seed, "b", 2),
      await publicAd(seed, "c", 3),
    ] as const;
    await updateListingRow(ads[1].id, { status: "removed" }, { tag: "cpr" });
    await gotoReady(page, comparison(ads));
    const heads = page.getByTestId("compare-head");
    const seen = () => heads.evaluateAll((all) => all.map((head) => head.clientWidth > 0));
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect.poll(seen).toEqual([true, true, true]);
    await expect(heads.nth(1).getByTestId("compare-gone")).toHaveText(en["compare.gone"]);
    await expectNoHorizontalOverflow(page);
    await page.setViewportSize({ width: 360, height: 800 });
    await expect.poll(seen).toEqual([true, true, false]);
    await expectNoHorizontalOverflow(page);
    await page.getByTestId("compare-later").click();
    await expect.poll(seen).toEqual([false, true, true]);
    await page.getByTestId("compare-earlier").click();
    await expect.poll(seen).toEqual([true, true, false]);
    // a finger moving from right to left
    await page.getByTestId("compare-table").evaluate((table) => {
      const at = (x: number) =>
        new Touch({ identifier: 1, target: table, clientX: x, clientY: 300 });
      table.dispatchEvent(new TouchEvent("touchstart", { touches: [at(280)], bubbles: true }));
      table.dispatchEvent(new TouchEvent("touchend", { changedTouches: [at(80)], bubbles: true }));
    });
    await expect.poll(seen).toEqual([false, true, true]);
    await heads.nth(2).getByTestId("compare-keep").click();
    await expect.poll(seen).toEqual([true, false, true]);

    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByTestId("compare-share").click();
    await expect(page.getByTestId("compare-share-said")).toHaveText(en["adPage.share.copied"]);
    const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    expect(copied.pathname + copied.search).toBe(comparison(ads));
    await page.getByTestId("compare-contact").nth(0).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(ads[0].path);
    expect(new URL(page.url()).hash).toBe("#contact");
  });

  test("CPR-3 an ad's page adds it, and an ad of another category offers a new comparison; the saved ads take ticks too uf:S2.48 uf:S1.62 uf:S12.11", async ({
    page,
  }) => {
    const [seed, other] = [await scene(THREE), await scene(THREE)];
    const [one, two] = [await publicAd(seed, "a", 1), await publicAd(seed, "b", 2)];
    const apart = await publicAd(other, "a", 1);
    await gotoReady(page, apart.path);
    const add = page.getByTestId("compare-add");
    await add.click();
    await expect(add).toHaveAttribute("aria-pressed", "true");
    await gotoReady(page, one.path);
    await expect(add).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("compare-bar")).toHaveCount(0);
    await add.click();
    await expect(page.getByTestId("compare-said")).toHaveText(en["compare.other"]);
    await page.getByTestId("compare-anew").click();
    await expect(add).toHaveAttribute("aria-pressed", "true");

    // the other category's seller saved the first category's two ads
    const buyer = other.seller;
    const kept = await adminClient()
      .from("saved_listings")
      .insert([one, two].map((held) => ({ user_id: buyer.id, listing_id: held.id })));
    expect(kept.error, "CPR-3: the saved ads").toBeNull();
    await signInViaSession(page, buyer.email, buyer.password);
    await gotoReady(page, "/account/saved");
    // a note being written leaves the ad beside it as tall as it was
    const besideIt = async () => {
      const card = page.locator(`[data-testid="listing-card"][data-listing="${one.id}"]`);
      return Math.round((await layoutBoxes({ card })).card.height);
    };
    await expect(tickOf(page, one.id)).toHaveCount(0);
    const before = await besideIt();
    await page
      .getByTestId("saved-item")
      .filter({ has: page.locator(`[data-listing="${two.id}"]`) })
      .getByTestId("saved-note-open")
      .click();
    await expect(page.getByTestId("saved-note-box")).toBeVisible();
    expect(await besideIt()).toBe(before);
    await page.getByTestId("compare-choose").click();
    await expect(tickOf(page, one.id)).toHaveAttribute("aria-checked", "true");
    await tickOf(page, two.id).click();
    await page.getByTestId("compare-open").click();
    await expect.poll(() => addressOf(page)).toBe(comparison([one, two]));
    await page.getByTestId("compare-back").click();
    await expect.poll(() => new URL(page.url()).pathname).toBe("/account/saved");
  });

  test("CPR-5 a category of one filter offers no Compare, on its list and on its ad's page, while one of three does (DEC-878) uf:S1.61 uf:S2.48", async ({
    page,
  }) => {
    const [bare, full] = [await scene(["boolean"]), await scene(THREE)];
    const id = await ad(bare);
    const one = await publicAd(full, "a", 1);
    await gotoReady(page, one.path);
    await expect(page.getByTestId("compare-add")).toBeVisible();
    await gotoReady(page, `/c/${full.slug}`);
    await expect(page.getByTestId("compare-choose")).toBeVisible();
    await meterFinds(page, bare);
    await gotoReady(page, `/c/${bare.slug}`);
    const card = page.locator(`[data-testid="listing-card"][data-listing="${id}"]`);
    await expect(card).toBeVisible();
    // what would have come after the paint has come
    await stillPage(card, { what: "CPR-5's list" });
    await expect(page.getByTestId("compare-choose")).toHaveCount(0);
    await card.getByTestId("listing-card-link").click();
    const share = page.getByTestId("listing-share-open");
    await expect(share).toBeVisible();
    await stillPage(share, { what: "CPR-5's ad" });
    await expect(page.getByTestId("compare-add")).toHaveCount(0);
  });

  test("CPR-4 a search's tools stand in one row on a phone and on a wide screen, each named; a kept search says so uf:S1.23 uf:S1.55 uf:S1.59 uf:S1.61", async ({
    page,
  }) => {
    const seed = await scene(THREE);
    const one = await publicAd(seed, "a", 1);
    const words = `zel${rand().replace(/\d/g, (digit) => "ghijkmnopr".charAt(Number(digit)))}`;
    await updateListingRow(one.id, { title: words }, { tag: "cpr" });
    await meterFinds(page, seed);
    await gotoReady(page, `/c/${seed.slug}?q=${words}`);
    const tools = [
      "find-filters",
      "find-sort",
      "compare-choose",
      "save-search",
      "search-clear-all",
    ] as const;
    for (const width of [360, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const row: Record<string, Locator> = {};
      for (const tool of tools) {
        const button = page.getByTestId(tool);
        await expect(button).toBeVisible();
        await expect(button, `${tool} has no name`).toHaveAccessibleName(/\S/);
        row[tool] = button;
      }
      for (const [tool, button] of Object.entries(row))
        await expect
          .poll(
            () =>
              button.evaluate((node) =>
                [...node.querySelectorAll("span")].some(
                  (word) =>
                    word.getBoundingClientRect().width > 8 &&
                    /\p{L}{3}/u.test(word.textContent ?? ""),
                ),
              ),
            { message: `${tool} shows no word at ${width}` },
          )
          .toBe(true);
      const tops = Object.values(await layoutBoxes(row)).map(({ y }) => Math.round(y));
      expect(new Set(tops).size, `one row at ${width}`).toBe(1);
      await expectNoHorizontalOverflow(page);
    }
  });
});
