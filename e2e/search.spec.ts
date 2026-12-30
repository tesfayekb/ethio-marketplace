import { createHash } from "node:crypto";
import type { APIRequestContext, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { failRead } from "./helpers/failing-read";
import { seedListingRow } from "./helpers/listing-seed";
import { destroyLocation, seedScratchChain } from "./helpers/locations";
import {
  RUN,
  destroyCategoryBranch,
  leaseSeller,
  rand,
  seedCategoryBranch,
} from "./helpers/posting";
import { inOneWindow } from "./helpers/rate-window";
import { gotoReady } from "./helpers/ui";
import { adminClient } from "./helpers/users";

/**
 * Cursor stage 5 (C5B, contract 7) — THE SEARCH THROUGH ITS ROUTE (SRCH-1..SRCH-6, SDN-1..SDN-3), signed
 * out, on scratch ads in a scratch category of a scratch city. Each test's searches meter on its own address
 * (`x-e2e-catalog-find-key`); afterEach removes that address's counters and the test's rows. SRW-1 to
 * SRW-7 (L5B, L5B3) search as a person does, from the header's box; the engine's own reach is judged by
 * scripts/search-quality.
 */

type SearchBody = {
  cards?: Array<{ id: string }>;
  next?: string | null;
  find?: { f: unknown[] };
  words?: Array<{ typed: string; kind: string }>;
  corrected?: string | null;
  usedQuery?: string;
  relaxed?: boolean;
  count?: number | null;
  error?: string;
};

const addressKeyOf = (tag: string) => createHash("sha256").update(`e2e:${tag}`).digest("hex");
/** Letters alone: a word a search reads whole, and no phone number to a content rule. */
const word = (start: string) =>
  `${start}${rand().replace(/\d/g, (digit) => "ghijkmnopr".charAt(Number(digit)))}`.slice(0, 14);

test.describe("SEARCH ROUTE", () => {
  const regions: string[] = [];
  const branches: string[][] = [];
  const addresses: string[] = [];
  /** The words a test searched for that nothing holds: counted rows of its own. */
  const misses: string[] = [];

  test.afterEach(async () => {
    const db = adminClient();
    for (const branch of branches.splice(0)) await destroyCategoryBranch(branch);
    for (const slug of regions.splice(0)) await destroyLocation(slug);
    for (const address of addresses.splice(0)) {
      const removed = await db.from("rate_limits").delete().eq("key", address);
      expect(removed.error, "SRCH counter cleanup").toBeNull();
    }
    // `qqxvwz` is the word several of these tests ask for because nothing holds it
    for (const missed of ["qqxvwz", ...misses.splice(0)]) {
      const removed = await db.from("search_misses").delete().eq("word_norm", missed);
      expect(removed.error, "SRCH counted word cleanup").toBeNull();
    }
  });

  async function scene() {
    const seller = await leaseSeller();
    const { parent, leaf } = await seedCategoryBranch();
    branches.push([parent.slug, leaf.slug]);
    const chain = await seedScratchChain("ET");
    regions.push(chain.region.slug);
    const tag = `e2e-srch-${rand()}`;
    addresses.push(addressKeyOf(tag));
    return { seller, leaf: leaf.id, slug: leaf.slug, place: chain.city.id, tag };
  }
  type Scene = Awaited<ReturnType<typeof scene>>;

  let minute = 0;
  /** One ad of the scene, published a minute earlier than the one before. */
  async function ad(
    seed: Scene,
    title: string,
    fields: { status?: string; tier?: string; amount?: number } = {},
  ): Promise<string> {
    minute += 1;
    const status = fields.status ?? "active";
    const row = await seedListingRow(
      {
        category_id: seed.leaf,
        seller_id: seed.seller.id,
        location_id: seed.place,
        home_country_code: "ET",
        title: `${title} e2e-srch-${RUN}`,
        description: "e2e scratch listing for the search route",
        status,
        published_at:
          status === "draft" ? null : new Date(Date.now() - minute * 60_000).toISOString(),
        price_mode: "fixed",
        price_amount: fields.amount ?? 10,
        price_currency: "USD",
        attributes: {},
        ...(fields.tier === undefined ? {} : { tier: fields.tier }),
      },
      { tag: "srch", beyondFreeSlots: "level" },
    );
    return row.id;
  }

  async function ask(
    request: APIRequestContext,
    seed: Scene,
    q: string,
    params: Record<string, string> = {},
    path: "/api/search" | "/api/feed/count" = "/api/search",
  ) {
    const query = new URLSearchParams({ q, category: seed.leaf, place: seed.place, ...params });
    const response = await request.get(`${path}?${query.toString()}`, {
      headers: { "x-e2e-catalog-find-key": seed.tag },
    });
    return { status: response.status(), body: (await response.json()) as SearchBody };
  }
  const idsOf = (body: SearchBody) => (body.cards ?? []).map((card) => card.id);

  /** The words entered in the word list, as its job would, so a reading or a misspelling of them is known. */
  async function countWords(...words: string[]) {
    const { error } = await adminClient().rpc(
      "search_terms_rebuild" as never,
      { p_only: words } as never,
    );
    expect(error, "SRCH word list").toBeNull();
  }

  /** The scene's address past its hourly searches: the next one from it is refused `rateLimited`. */
  async function spendSearches(
    seed: Scene,
    test: string,
    action: "search:address" | "suggest:address" = "search:address",
  ) {
    await inOneWindow(3600, 20_000, test);
    const hour = 3_600_000;
    const counter = await adminClient()
      .from("rate_limits")
      .upsert(
        {
          key: addressKeyOf(seed.tag),
          action,
          window_start: new Date(Math.floor(Date.now() / hour) * hour).toISOString(),
          // far past any configured limit; only this test's own address
          count: 1_000_000,
        },
        { onConflict: "key,action,window_start" },
      );
    expect(counter.error, `${test}: the counter could not be set`).toBeNull();
  }

  /** The page's searches and counts metered on the scene's own address. */
  async function meter(page: Page, seed: Scene) {
    for (const path of ["**/api/search**", "**/api/feed**"])
      await page.route(path, (route) =>
        route.continue({
          headers: { ...route.request().headers(), "x-e2e-catalog-find-key": seed.tag },
        }),
      );
  }
  /** The header's box: the bar's own field, or on a phone the row its icon opens. */
  const boxOf = (page: Page) =>
    page.getByTestId(
      (page.viewportSize()?.width ?? 0) < 768 ? "search-input" : "search-inline-input",
    );
  /** Words typed into the header's box and sent, as a person does. */
  async function search(page: Page, words: string) {
    if ((page.viewportSize()?.width ?? 0) < 768) await page.getByTestId("search-toggle").click();
    await boxOf(page).fill(words);
    await boxOf(page).press("Enter");
  }
  /** The finder's list is rebuilt by its own job, so the page is told the scratch category here. */
  const nameCategory = (page: Page, seed: Scene) =>
    page.route("**/api/catalog/find**", (route) =>
      route.fulfill({ json: { ok: true, results: [{ leaf_id: seed.leaf, matches: [] }] } }),
    );
  /** Words typed into the header's box and not sent. */
  async function typeWords(page: Page, words: string) {
    const phone = (page.viewportSize()?.width ?? 0) < 768;
    if (phone && !(await boxOf(page).isVisible())) await page.getByTestId("search-toggle").click();
    // Emptied first: words the box already holds are no typing.
    await boxOf(page).fill("");
    await boxOf(page).fill(words);
  }
  /** The form of the header's box on this screen. */
  const formOf = (page: Page) =>
    page.getByTestId((page.viewportSize()?.width ?? 0) < 768 ? "search-row" : "search-inline");
  const shown = (page: Page) =>
    page
      .getByTestId("listing-card")
      .evaluateAll((cards) => cards.map((card) => card.getAttribute("data-listing") ?? ""));
  const addressOf = (page: Page) => new URL(page.url());

  test("SRW-1 words typed in the header open the ads that hold them, headed by the words; from a category they stay in it, a new search starts without the old filters, and a reload and Back keep each uf:S1.43 uf:S1.44", async ({
    page,
  }) => {
    const seed = await scene();
    const [wanted, other] = [word("zel"), word("qua")];
    const first = await ad(seed, wanted, { amount: 10 });
    const second = await ad(seed, other, { amount: 20 });
    await meter(page, seed);
    await gotoReady(page, "/");
    await search(page, wanted);
    await expect(page.getByTestId("feed-heading")).toContainText(wanted);
    expect(addressOf(page).pathname).toBe("/");
    expect(addressOf(page).searchParams.get("q")).toBe(wanted);
    await expect.poll(() => shown(page)).toEqual([first]);

    await gotoReady(page, `/c/${seed.slug}?cur=USD&pmax=15`);
    await expect.poll(() => shown(page)).toEqual([first]);
    await search(page, other);
    await expect.poll(() => shown(page)).toEqual([second]);
    expect(addressOf(page).pathname).toBe(`/c/${seed.slug}`);
    expect([...addressOf(page).searchParams.keys()]).toEqual(["q"]);
    await expect(page.getByTestId("find-count")).toContainText("1");

    await page.reload();
    await expect.poll(() => shown(page)).toEqual([second]);
    if ((page.viewportSize()?.width ?? 0) < 768) await page.getByTestId("search-toggle").click();
    await expect(boxOf(page)).toHaveValue(other);
    await page.goBack();
    await expect.poll(() => shown(page)).toEqual([first]);
    expect(addressOf(page).searchParams.get("pmax")).toBe("15");
  });

  test("SRW-2 a search inside a category goes to every category in one press, and from there to a category its words name uf:S1.48 uf:S1.49", async ({
    page,
  }) => {
    const seed = await scene();
    const wanted = word("zel");
    const id = await ad(seed, wanted);
    await meter(page, seed);
    await nameCategory(page, seed);
    await gotoReady(page, `/c/${seed.slug}?q=${wanted}`);
    await expect.poll(() => shown(page)).toEqual([id]);
    await page.getByTestId("search-everywhere").click();
    await expect.poll(() => addressOf(page).pathname).toBe("/");
    expect(addressOf(page).searchParams.get("q")).toBe(wanted);
    await expect.poll(() => shown(page)).toEqual([id]);

    await page.getByTestId(`search-category-${seed.slug}`).click();
    await expect.poll(() => addressOf(page).pathname).toBe(`/c/${seed.slug}`);
    expect(addressOf(page).searchParams.get("q")).toBe(wanted);
    await expect.poll(() => shown(page)).toEqual([id]);
  });

  test("SRW-3 a misspelling says which words it used, and a word no ad holds says which words the ads have uf:S1.45 uf:S1.46", async ({
    page,
  }) => {
    const seed = await scene();
    const right = word("zeltronik");
    const id = await ad(seed, right);
    await countWords(right);
    await meter(page, seed);
    await gotoReady(page, `/c/${seed.slug}`);
    await search(page, `${right.slice(0, 5)}${right.slice(6)}`);
    await expect.poll(() => shown(page)).toEqual([id]);
    await expect(page.getByTestId("search-reading")).toContainText(right);
    await search(page, `${right} qqxvwz`);
    await expect(page.getByTestId("search-reading")).toContainText(right);
    await expect(page.getByTestId("search-reading")).not.toContainText("qqxvwz");
    await expect.poll(() => shown(page)).toEqual([id]);
    // the count is of the ads shown, not of the words as typed
    await expect(page.getByTestId("find-count")).toContainText("1");
  });

  test("SRW-4 a search that finds nothing names its words and what else to try; with a filter beside the words, taking it away brings the ad uf:S1.47", async ({
    page,
  }) => {
    const seed = await scene();
    const wanted = word("zel");
    const id = await ad(seed, wanted, { amount: 90 });
    await meter(page, seed);
    await gotoReady(page, `/c/${seed.slug}`);
    await search(page, "qqxvwz");
    await expect(page.getByTestId("find-none")).toContainText("qqxvwz");
    await expect(page.getByTestId("search-none-hint")).toBeVisible();
    await expect(page.getByTestId("find-remove-last")).toHaveCount(0);
    expect(await shown(page)).toEqual([]);

    await gotoReady(page, `/c/${seed.slug}?q=${wanted}&cur=USD&pmax=15`);
    await expect(page.getByTestId("find-none")).toContainText(wanted);
    await page.getByTestId("find-remove-last").click();
    await expect.poll(() => shown(page)).toEqual([id]);
    expect([...addressOf(page).searchParams.keys()]).toEqual(["q"]);
  });

  test("SRW-5 an empty box asks nothing; a search that fails offers Retry, which brings the ads; one too many is said in words uf:S1.43 uf:S1.50", async ({
    page,
  }) => {
    const seed = await scene();
    const wanted = word("zel");
    const id = await ad(seed, wanted);
    await meter(page, seed);
    await gotoReady(page, `/c/${seed.slug}`);
    await search(page, "   ");
    await expect(boxOf(page)).toBeVisible();
    expect(addressOf(page).searchParams.has("q")).toBe(false);

    const read = await failRead(page, "/api/search");
    await boxOf(page).fill(wanted);
    await boxOf(page).press("Enter");
    await expect(page.getByTestId("feed-error")).toHaveAttribute("data-failure-reason", "server");
    read.on = false;
    await page.getByTestId("feed-retry").click();
    await expect.poll(() => shown(page)).toEqual([id]);

    await spendSearches(seed, "SRW-5");
    await gotoReady(page, `/c/${seed.slug}?q=${wanted}`);
    await expect(page.getByTestId("feed-error")).toHaveAttribute(
      "data-failure-reason",
      "rateLimited",
    );
  });

  test(
    "SRW-6 while words are typed the box lists the categories and the ads that match; a row opens its category or its ad, the last row and the Search button search, and Escape puts the list away uf:S1.52 uf:S1.53",
    { tag: "@webkit" },
    async ({ page }) => {
      const seed = await scene();
      const wanted = word("zel");
      const id = await ad(seed, wanted);
      await meter(page, seed);
      await nameCategory(page, seed);
      await gotoReady(page, "/");
      const matches = () => formOf(page).getByTestId("search-matches");

      // nothing was sent: the address has no words, and the matches are there
      await typeWords(page, wanted);
      await expect(matches().getByTestId(`search-match-category-${seed.slug}`)).toBeVisible();
      await expect(matches().getByTestId("search-match-ad")).toHaveCount(1);
      await expect(matches().getByTestId("search-match-ad")).toContainText(wanted);
      expect(addressOf(page).searchParams.has("q")).toBe(false);

      // Escape puts the list away (on a phone it closes the row)
      await boxOf(page).press("Escape");
      await expect(page.getByTestId("search-matches")).toHaveCount(0);

      // a category row opens that category as it is
      await typeWords(page, wanted);
      await matches().getByTestId(`search-match-category-${seed.slug}`).click();
      await expect.poll(() => addressOf(page).pathname).toBe(`/c/${seed.slug}`);
      await expect(page.getByTestId("search-matches")).toHaveCount(0);
      await expect.poll(() => shown(page)).toEqual([id]);
      // the category was opened without the words, so the box holds none
      if ((page.viewportSize()?.width ?? 0) >= 768) await expect(boxOf(page)).toHaveValue("");

      // an ad row opens the ad
      await typeWords(page, wanted);
      await matches().getByTestId("search-match-ad").click();
      await expect.poll(() => addressOf(page).pathname.startsWith("/l/")).toBe(true);
      await expect(page.getByTestId("search-matches")).toHaveCount(0);

      // the last row searches every ad for the words
      await typeWords(page, wanted);
      await matches().getByTestId("search-match-all").click();
      await expect.poll(() => addressOf(page).pathname).toBe("/");
      await expect.poll(() => addressOf(page).searchParams.get("q")).toBe(wanted);
      await expect.poll(() => shown(page)).toEqual([id]);

      // the Search button asks as Enter does
      await gotoReady(page, `/c/${seed.slug}`);
      await typeWords(page, wanted);
      await formOf(page).getByTestId("search-submit").click();
      await expect.poll(() => addressOf(page).searchParams.get("q")).toBe(wanted);
      expect(addressOf(page).pathname).toBe(`/c/${seed.slug}`);
      await expect(page.getByTestId("search-matches")).toHaveCount(0);
      await expect.poll(() => shown(page)).toEqual([id]);
    },
  );

  test("SRW-7 a search no ad answers leads on by the categories its words name, each opened as it is; when the categories cannot be looked up the search still answers and nothing is said about it uf:S1.51 uf:S1.48", async ({
    page,
  }) => {
    const seed = await scene();
    const wanted = word("zel");
    const id = await ad(seed, wanted);
    await meter(page, seed);
    await nameCategory(page, seed);
    await gotoReady(page, "/?q=qqxvwz");
    await expect(page.getByTestId("find-none")).toContainText("qqxvwz");
    await page.getByTestId(`search-category-${seed.slug}`).click();
    await expect.poll(() => addressOf(page).pathname).toBe(`/c/${seed.slug}`);
    expect(addressOf(page).searchParams.has("q")).toBe(false);
    await expect.poll(() => shown(page)).toEqual([id]);

    // the category lookup fails: the ads come, no failure is drawn, and the typed matches still list the ad
    const finder = await failRead(page, "/api/catalog/find");
    await gotoReady(page, `/?q=${wanted}`);
    await expect.poll(() => shown(page)).toEqual([id]);
    await expect(page.getByTestId("search-categories-failed")).toHaveCount(0);
    // the ad found names its own category, with no look-up
    await expect(page.getByTestId(`search-category-${seed.slug}`)).toHaveCount(1);
    await typeWords(page, wanted);
    await expect(formOf(page).getByTestId("search-match-ad")).toHaveCount(1);
    await expect(formOf(page).getByRole("alert")).toHaveCount(0);
    expect(finder.on).toBe(true);
  });

  test("SRW-8 the box's × takes the words and their results away and keeps the category; Clear search above the results does the same, from every category too uf:S1.54 uf:S1.55", async ({
    page,
  }) => {
    const seed = await scene();
    const wanted = word("zel");
    const [found, other] = [await ad(seed, wanted), await ad(seed, word("oth"))];
    await meter(page, seed);
    const phone = (page.viewportSize()?.width ?? 0) < 768;
    const results = async () => {
      await gotoReady(page, `/c/${seed.slug}?q=${wanted}&cur=USD`);
      await expect.poll(() => shown(page)).toEqual([found]);
    };
    const whole = async () => {
      await expect.poll(() => addressOf(page).pathname).toBe(`/c/${seed.slug}`);
      expect([...addressOf(page).searchParams.keys()]).toEqual([]);
      await expect.poll(async () => (await shown(page)).sort()).toEqual([found, other].sort());
      await expect(page.getByTestId("feed-heading")).not.toContainText(wanted);
    };

    await results();
    if (phone) await page.getByTestId("search-toggle").click();
    await expect(boxOf(page)).toHaveValue(wanted);
    await formOf(page).getByTestId("search-clear").click();
    await expect(boxOf(page)).toHaveValue("");
    await expect(page.getByTestId("search-clear")).toHaveCount(0);
    await whole();

    await results();
    await page.getByTestId("search-clear-all").click();
    await whole();

    await gotoReady(page, `/?q=${wanted}`);
    await expect.poll(() => shown(page)).toEqual([found]);
    await page.getByTestId("search-clear-all").click();
    await expect.poll(() => addressOf(page).searchParams.has("q")).toBe(false);
    expect(addressOf(page).pathname).toBe("/");
  });

  test("SRCH-1 an ad is found by a word of its title the moment it is posted, and by its new word alone once it is edited", async ({
    request,
  }) => {
    const seed = await scene();
    const [first, second] = [word("zel"), word("qua")];
    const id = await ad(seed, first);
    await ad(seed, word("oth"));
    const found = await ask(request, seed, first.toUpperCase());
    expect(found.status).toBe(200);
    expect(idsOf(found.body)).toEqual([id]);
    expect(found.body).toMatchObject({
      words: [{ typed: first, kind: "exact" }],
      corrected: null,
      relaxed: false,
      find: { f: [] },
    });
    const edited = await adminClient().from("listings").update({ title: second }).eq("id", id);
    expect(edited.error).toBeNull();
    expect(idsOf((await ask(request, seed, second)).body)).toEqual([id]);
    expect(idsOf((await ask(request, seed, first)).body)).toEqual([]);
  });

  test("SRCH-2 an Amharic word finds an ad titled in it however its letters are typed, in the singular, and in Latin letters", async ({
    request,
  }) => {
    const seed = await scene();
    const id = await ad(seed, "ሐዲስ ፋኖሶች");
    await countWords("ሐዲስ", "ፋኖሶች", "ፋኖስ");
    for (const typed of ["ፋኖሶች", "ፋኖስ", "ሀዲስ", "የፋኖስ", "fanos"]) {
      expect(idsOf((await ask(request, seed, typed)).body), typed).toEqual([id]);
    }
  });

  test("SRCH-3 a misspelling answers the ad and says what it used", async ({ request }) => {
    const seed = await scene();
    const right = word("zeltronik");
    const id = await ad(seed, right);
    await countWords(right);
    const wrong = `${right.slice(0, 5)}${right.slice(6)}`;
    const r = await ask(request, seed, wrong);
    expect(idsOf(r.body)).toEqual([id]);
    expect(r.body.corrected).toBe(right);
  });

  test("SRCH-4 a matching Premium ad leads a newer Regular one; Newest puts the newer first; the pages meet with no repeat", async ({
    request,
  }) => {
    const seed = await scene();
    const shared = word("zel");
    const newer = await ad(seed, shared);
    const premium = await ad(seed, shared, { tier: "premium" });
    expect(idsOf((await ask(request, seed, shared)).body)).toEqual([premium, newer]);
    expect(idsOf((await ask(request, seed, shared, { sort: "new" })).body)).toEqual([
      newer,
      premium,
    ]);
    const one = await ask(request, seed, shared, { size: "1" });
    const two = await ask(request, seed, shared, { size: "1", after: one.body.next ?? "" });
    expect([...idsOf(one.body), ...idsOf(two.body)]).toEqual([premium, newer]);
  });

  test("SRCH-5 a filter narrows the results, and the count answers the same words and filter", async ({
    request,
  }) => {
    const seed = await scene();
    const shared = word("zel");
    const cheap = await ad(seed, shared, { amount: 10 });
    await ad(seed, shared, { amount: 900 });
    const price = { cur: "USD", pmax: "100" };
    expect(idsOf((await ask(request, seed, shared, price)).body)).toEqual([cheap]);
    expect((await ask(request, seed, shared, price, "/api/feed/count")).body.count).toBe(1);
    expect((await ask(request, seed, shared, {}, "/api/feed/count")).body.count).toBe(2);
  });

  test("SRCH-6 with a word nothing holds the other words answer and say so; with none at all the page is empty", async ({
    request,
  }) => {
    const seed = await scene();
    const known = word("zel");
    const id = await ad(seed, known);
    const some = await ask(request, seed, `${known} qqxvwz`);
    expect(idsOf(some.body)).toEqual([id]);
    expect(some.body).toMatchObject({ relaxed: true, usedQuery: known });
    const none = await ask(request, seed, "qqxvwz");
    expect([none.status, idsOf(none.body)]).toEqual([200, []]);
  });

  test("SRCH-9 a word nothing holds is counted with no mark of who asked once a second address asks for it; a typed read and a number count nothing (DEC-861)", async ({
    request,
  }) => {
    const seed = await scene();
    const letters = word("qqx");
    misses.push(letters);
    const db = adminClient();
    const kept = async () => {
      const read = await db
        .from("search_misses")
        .select("asks, many, mark, state")
        .eq("word_norm", letters);
      if (read.error) throw new Error(`[e2e:srch] the counted words: ${read.error.message}`);
      return read.data;
    };
    await ask(request, seed, letters, { for: "typing" });
    expect(await kept(), "SRCH-9: a typed read was counted").toEqual([]);
    await ask(request, seed, `${letters} 0911223344`);
    expect(await kept()).toEqual([
      { asks: 1, many: false, mark: expect.stringMatching(/^[0-9a-f]{32}$/), state: "waiting" },
    ]);
    await ask(request, await scene(), letters);
    expect(await kept()).toEqual([{ asks: 2, many: true, mark: null, state: "waiting" }]);
    const number = await db.from("search_misses").select("word_norm").eq("word_norm", "0911223344");
    expect([number.error, number.data]).toEqual([null, []]);
  });

  test("SRCH-7 an ad is found by its place's names beside its own word; an everyday word and a phrase of its category answer it, and once an ad of the category writes the word that ad alone does", async ({
    request,
  }) => {
    const seed = await scene();
    const [own, place, first, second] = ["zel", "plc", "fix", "pip"].map(word) as [
      string,
      string,
      string,
      string,
    ];
    // a fixed end with a vowel: English drops a plural's s only after one, and random letters may hold none (INC-2037)
    const everyday = `${word("wrk")}olin`;
    const db = adminClient();
    const named = await db
      .from("locations")
      .update({ aliases: [place] })
      .eq("id", seed.place);
    expect(named.error).toBeNull();
    const id = await ad(seed, own);
    expect(idsOf((await ask(request, seed, `${own} ${place}`)).body)).toEqual([id]);

    const put = await db.from("category_words").insert([
      { category_id: seed.leaf, lang: "en", word: everyday, fit: "main", source: "curator" },
      {
        category_id: seed.leaf,
        lang: "en",
        word: `${first} ${second}`,
        fit: "main",
        source: "curator",
      },
    ]);
    expect(put.error).toBeNull();
    const one = await ask(request, seed, `${everyday}s ${place}`);
    expect(idsOf(one.body)).toEqual([id]);
    expect(one.body).toMatchObject({
      words: [{ kind: "category" }, { typed: place, kind: "exact" }],
      corrected: null,
      relaxed: false,
    });
    expect(idsOf((await ask(request, seed, `${first} ${second}`)).body)).toEqual([id]);

    const says = await ad(seed, everyday);
    const now = await ask(request, seed, everyday);
    expect(idsOf(now.body)).toEqual([says]);
    expect(now.body.words).toEqual([{ typed: everyday, kind: "exact" }]);
  });

  test("SRCH-8 the matches read while a buyer types spend a dial of their own: with it spent the search still answers, and the category finder answers a typed read", async ({
    request,
  }) => {
    const seed = await scene();
    const wanted = word("zel");
    const id = await ad(seed, wanted);
    await spendSearches(seed, "SRCH-8", "suggest:address");
    expect((await ask(request, seed, wanted, { for: "typing" })).status).toBe(429);
    const found = await ask(request, seed, wanted);
    expect([found.status, idsOf(found.body)]).toEqual([200, [id]]);
    // the category finder, asked while a person types and after, through its real counter (INC-2016)
    for (const how of ["", "&for=typing"]) {
      const finder = await request.get(`/api/catalog/find?q=${wanted}&lang=en${how}`, {
        headers: { "x-e2e-catalog-find-key": `srch-8-${seed.leaf}` },
      });
      expect([finder.status(), (await finder.json()).ok], how).toEqual([200, true]);
    }
  });

  test("SRH-1 a text written as a query, a statement or a pattern is read as plain words: no answer but an empty page, and a ninth word is not asked", async ({
    request,
  }) => {
    const seed = await scene();
    const known = word("zel");
    const id = await ad(seed, known);
    // the start of the ad's own word, marked as a query would mark it, and words the ad does not hold
    for (const hostile of [
      `${known.slice(0, 5)}:*`,
      `!${known.slice(0, 5)}`,
      "qqxvwz' OR 'a'='a",
      "qqxvwz'); DROP TABLE countries; --",
      "(((qqxvwz <-> & | !",
      'qqxvwz\\ "%_',
    ]) {
      const r = await ask(request, seed, hostile);
      expect([r.status, idsOf(r.body), r.body.error], hostile).toEqual([200, [], undefined]);
    }
    // the ad's own word with the marks around it is still that word
    expect(idsOf((await ask(request, seed, `"${known}" & (${known})`)).body)).toEqual([id]);
    // eight distinct words are read; a ninth is not asked, so nothing had to give way for it
    const eight = Array.from({ length: 8 }, () => word(""));
    const all = await ad(seed, eight.join(" "));
    const long = await ask(request, seed, `${eight.join(" ")} qqxvwz`);
    expect([long.status, idsOf(long.body)]).toEqual([200, [all]]);
    expect(long.body.relaxed).toBe(false);
    expect((long.body.words ?? []).map((read) => read.typed)).toEqual(eight);
  });

  test("SDN-1 a draft, a removed and a screening ad are found by none of their words and are in no count", async ({
    request,
  }) => {
    const seed = await scene();
    const shared = word("zel");
    const live = await ad(seed, shared);
    for (const status of ["draft", "removed", "screening"]) await ad(seed, shared, { status });
    expect(idsOf((await ask(request, seed, shared)).body)).toEqual([live]);
    expect((await ask(request, seed, shared, {}, "/api/feed/count")).body.count).toBe(1);
  });

  test("SDN-2 past the address's searchAddress limit a search answers 429 rateLimited with no card", async ({
    request,
  }) => {
    const seed = await scene();
    const known = word("zel");
    await ad(seed, known);
    await spendSearches(seed, "SDN-2");
    const r = await ask(request, seed, known);
    expect(r.status).toBe(429);
    expect(r.body).toMatchObject({ error: "rateLimited" });
    expect(r.body.cards).toBeUndefined();
  });

  test("SDN-3 an empty text, one of 81 characters, a bad cursor and a bad size are each refused by name", async ({
    request,
  }) => {
    const seed = await scene();
    const bad: Array<[string, Record<string, string>, string]> = [
      [" ", {}, "badQuery"],
      ["a".repeat(81), {}, "badQuery"],
      ["lamp", { after: Buffer.from('{"s":1,"i":"x"}').toString("base64url") }, "badCursor"],
      ["lamp", { size: "0" }, "badSize"],
    ];
    for (const [q, params, code] of bad) {
      const r = await ask(request, seed, q, params);
      expect([r.status, r.body.error], code).toEqual([400, code]);
    }
  });
});
